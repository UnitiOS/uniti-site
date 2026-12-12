// Makes the tab icon and the share image from the design itself: the logo and the ASCII Atlas
// of the front page, its colours and its fonts. Writes them into design/, which the build copies.
//
//   node tools/brand.mjs     (needs the network: the fonts come from Google Fonts, as in the pages)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { workdir, screenshot } from './chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DESIGN = join(ROOT, 'design');
const page = readFileSync(join(ROOT, 'src', 'index.html'), 'utf8');
const logo = /<svg width="26"[^>]*>(<path fill="#FFFFFF"[\s\S]*?)<\/svg>/.exec(page)[1];
const atlas = /<pre role="img"[^>]*>([\s\S]*?)<\/pre>/.exec(page)[1];
const fonts = /<link href="https:\/\/fonts\.googleapis\.com[^>]*>/.exec(page)[0];

// The icon: the logo in white on the design's black.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-14 -14 28 28"><rect x="-14" y="-14" width="28" height="28" fill="#0A0A0A"/>${logo}</svg>\n`;
writeFileSync(join(DESIGN, 'icon.svg'), icon);

// The share image, 1200 x 630: the name and the line of the front page, beside the whole Atlas.
const share = `<!DOCTYPE html><html><head><meta charset="utf-8">${fonts}</head><body style="margin:0;background:#0A0A0A">
<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#0A0A0A">
<pre style="position:absolute;right:0;top:0;transform:scale(0.7);transform-origin:top right;margin:0;font-family:'Geist Mono',ui-monospace,monospace;font-size:7px;line-height:7.04px;letter-spacing:0;color:#EDEDEA;opacity:0.92;white-space:pre">${atlas}</pre>
<div style="position:absolute;inset:0;background:linear-gradient(90deg,#0A0A0A 0%,rgba(10,10,10,.85) 38%,rgba(10,10,10,0) 65%)"></div>
<div style="position:absolute;left:80px;top:230px">
<div style="display:flex;align-items:center;gap:23.5px;font-family:'Geist',system-ui,sans-serif;font-size:56px;font-weight:500;letter-spacing:-0.03em;line-height:1;color:#EDEDEA"><svg width="60.5" height="60.5" viewBox="-12 -12 24 24">${logo}</svg>Project Uniti</div>
<p style="margin:34px 0 0;font-family:'Barlow',system-ui,sans-serif;font-size:30px;font-weight:500;letter-spacing:0.01em;color:#D6F53B">By humanity, for humanity.</p>
</div></div></body></html>`;

// The square share image, 800 x 800, for the apps that show a square (WhatsApp, Signal): the Atlas
// fills the square, the name and the line sit at its foot.
const square = `<!DOCTYPE html><html><head><meta charset="utf-8">${fonts}</head><body style="margin:0;background:#0A0A0A">
<div style="position:relative;width:800px;height:800px;overflow:hidden;background:#0A0A0A">
<pre style="position:absolute;right:-8px;top:0;transform:scale(0.84);transform-origin:top right;margin:0;font-family:'Geist Mono',ui-monospace,monospace;font-size:7px;line-height:7.04px;letter-spacing:0;color:#EDEDEA;opacity:0.92;white-space:pre">${atlas}</pre>
<div style="position:absolute;inset:0;background:linear-gradient(0deg,#0A0A0A 0%,rgba(10,10,10,.92) 24%,rgba(10,10,10,0) 52%)"></div>
<div style="position:absolute;left:64px;bottom:64px">
<div style="display:flex;align-items:center;gap:20px;font-family:'Geist',system-ui,sans-serif;font-size:52px;font-weight:500;letter-spacing:-0.03em;line-height:1;color:#EDEDEA"><svg width="56" height="56" viewBox="-12 -12 24 24">${logo}</svg>Project Uniti</div>
<p style="margin:26px 0 0;font-family:'Barlow',system-ui,sans-serif;font-size:30px;font-weight:500;letter-spacing:0.01em;color:#D6F53B">By humanity, for humanity.</p>
</div></div></body></html>`;

const work = workdir(join(ROOT, 'src', 'js', 'dc-lite.js'));
try {
  work.write('icon.svg', icon);
  for (const [name, size] of [['icon-32.png', 32], ['apple-touch-icon.png', 180]]) {
    const f = work.write(`${name}.html`, `<!DOCTYPE html><html><body style="margin:0;background:#0A0A0A"><img src="icon.svg" width="${size}" height="${size}" style="display:block"></body></html>`);
    screenshot(f, join(DESIGN, name), { width: size, height: size, budget: 1000 });
  }
  screenshot(work.write('share.html', share), join(DESIGN, 'share.png'), { width: 1200, height: 630, budget: 6000 });
  screenshot(work.write('share-square.html', square), join(DESIGN, 'share-square.png'), { width: 800, height: 800, budget: 6000 });
} finally { work.remove(); }
console.log('design/: icon.svg, icon-32.png, apple-touch-icon.png, share.png, share-square.png');
