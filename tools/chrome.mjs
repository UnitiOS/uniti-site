// Shared helpers: run headless Chrome on a page and read the DOM it ends with.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

export const CHROME = CANDIDATES.find((p) => existsSync(p));
if (!CHROME) throw new Error('No Chrome found: set CHROME to its path.');

export const PAGES = ['index', 'open-source', 'next-stage', 'who-we-are', 'build-with-us'];

// Timers and animation frames do nothing, so the page stays in the state its first render left it in.
export const FREEZE = '<script>window.setTimeout=function(){return 0};window.setInterval=function(){return 0};window.requestAnimationFrame=function(){return 0};</script>\n';

// A work folder outside the repository, holding a page beside a copy of the runtime, the other
// scripts of its folder, and the design's images, so that the screenshots show them.
export function workdir(runtime) {
  const dir = mkdtempSync(join(tmpdir(), 'uniti-site-'));
  mkdirSync(join(dir, 'js'));
  for (const f of readdirSync(dirname(runtime))) if (f !== 'dc-lite.js') copyFileSync(join(dirname(runtime), f), join(dir, 'js', f));
  copyFileSync(runtime, join(dir, 'js', 'dc-lite.js'));
  const images = join(dirname(runtime), '..', '..', 'design');
  mkdirSync(join(dir, 'img'));
  for (const f of readdirSync(images)) if (f !== 'README.md') copyFileSync(join(images, f), join(dir, 'img', f));
  return {
    dir,
    write(name, html) { const p = join(dir, name); writeFileSync(p, html); return p; },
    remove() { rmSync(dir, { recursive: true, force: true }); },
  };
}

function profile() { return mkdtempSync(join(tmpdir(), 'uniti-chrome-')); }

// On a CI runner Chrome cannot use its sandbox; on this machine it keeps it.
const BASE = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', ...(process.env.CI ? ['--no-sandbox'] : [])];

export function dumpDom(file, { js = true, budget = 1500, width = 0, height = 900 } = {}) {
  const prof = profile();
  try {
    const args = [...BASE, `--user-data-dir=${prof}`, `--virtual-time-budget=${budget}`, '--dump-dom'];
    if (!js) args.push('--blink-settings=scriptEnabled=false');
    if (width) args.push(`--window-size=${width},${height}`);
    args.push(pathToFileURL(file).href);
    return execFileSync(CHROME, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  } finally { rmSync(prof, { recursive: true, force: true }); }
}

export function screenshot(file, out, { width, height, budget = 4000, reduce = false }) {
  const prof = profile();
  try {
    const args = [...BASE, `--user-data-dir=${prof}`, `--virtual-time-budget=${budget}`, `--window-size=${width},${height}`, `--screenshot=${out}`];
    if (reduce) args.push('--force-prefers-reduced-motion');
    args.push(pathToFileURL(file).href);
    execFileSync(CHROME, args, { stdio: 'ignore' });
  } finally { rmSync(prof, { recursive: true, force: true }); }
}

// Insert html just before the first occurrence of marker; fail loudly if it is missing.
export function insertBefore(html, marker, add) {
  const i = html.indexOf(marker);
  if (i < 0) throw new Error('Marker not found: ' + marker);
  return html.slice(0, i) + add + html.slice(i);
}

// Read the base64 JSON a page script left in <div id="__out">.
export function readOut(dom) {
  const m = /<div id="__out">([A-Za-z0-9+/=]*)<\/div>/.exec(dom);
  if (!m) throw new Error('The page left no result: did its script fail?');
  return JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'));
}

// A script that leaves a value in <div id="__out">, as base64 JSON.
export function emit(expr) {
  return `<script>(function(){var v=(${expr});var o=document.createElement('div');o.id='__out';o.textContent=btoa(unescape(encodeURIComponent(JSON.stringify(v))));document.body.appendChild(o);})();</script>\n`;
}

// Headless Chrome makes no window narrower than about 500 px, so a phone's width is given to a frame
// instead: the page is loaded in an iframe exactly that wide, which is what its layout sees.
export function framed(work, name, width, height, script = '') {
  return work.write(`frame-${name}`, `<!DOCTYPE html><html><body style="margin:0;overflow:hidden">` +
    `<iframe src="${name}" style="border:0;display:block;width:${width}px;height:${height}px"></iframe>${script}</body></html>`);
}

// In the frame, the page posts a value to the frame page, which keeps it where readOut finds it.
export const POST = (expr) => `<script>addEventListener('load',function(){setTimeout(function(){parent.postMessage((${expr}),'*')},100)})</script>\n`;
export const RECEIVE = `<script>addEventListener('message',function(e){var o=document.createElement('div');o.id='__out';o.textContent=btoa(unescape(encodeURIComponent(JSON.stringify(e.data))));document.body.appendChild(o)})</script>`;
