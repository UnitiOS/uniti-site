// Makes the tab icon and the share images from the design itself: the logo and the ASCII Atlas
// of the front page (for share-2.png, tools/atlas-share.txt), its colours and its fonts. Writes them into design/, which the build copies.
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

// The share image, 1200 x 630: the square's arrangement below, shrunk to 630 px high and centred, so that
// apps which cut a square from the middle (WhatsApp) show what the square shows. Its Atlas is
// tools/atlas-share.txt: ASCII made from a photo of the whole statue, framed exactly as the square
// frames the front page's Atlas, but whole where the front page's is cut (the right of the sphere).
const atlasShare = readFileSync(join(ROOT, 'tools', 'atlas-share.txt'), 'utf8').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const k = 630 / 800;
const share = `<!DOCTYPE html><html><head><meta charset="utf-8">${fonts}</head><body style="margin:0;background:#0A0A0A">
<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#0A0A0A">
<pre style="position:absolute;left:0;top:0;transform:scale(${0.95 * k});transform-origin:top left;margin:0;font-family:'Geist Mono',ui-monospace,monospace;font-size:7px;line-height:7.04px;letter-spacing:0;color:#EDEDEA;opacity:0.22;white-space:pre">${atlasShare}</pre>
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${44 * k}px">
<svg width="${260 * k}" height="${260 * k}" viewBox="-12 -12 24 24">${logo}</svg>
<div style="font-family:'Geist',system-ui,sans-serif;font-size:${96 * k}px;font-weight:500;letter-spacing:-0.035em;line-height:1;color:#FFFFFF">Project Uniti</div>
</div></div></body></html>`;

// The square share image, 800 x 800: the logo and the name large, in the middle, the Atlas faint behind.
// The pages no longer list it (two images make a gallery in Discord); it is kept as the model of share-2.png.
const square = `<!DOCTYPE html><html><head><meta charset="utf-8">${fonts}</head><body style="margin:0;background:#0A0A0A">
<div style="position:relative;width:800px;height:800px;overflow:hidden;background:#0A0A0A">
<pre style="position:absolute;right:-60px;top:-40px;transform:scale(0.95);transform-origin:top right;margin:0;font-family:'Geist Mono',ui-monospace,monospace;font-size:7px;line-height:7.04px;letter-spacing:0;color:#EDEDEA;opacity:0.22;white-space:pre">${atlas}</pre>
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px">
<svg width="260" height="260" viewBox="-12 -12 24 24">${logo}</svg>
<div style="font-family:'Geist',system-ui,sans-serif;font-size:96px;font-weight:500;letter-spacing:-0.035em;line-height:1;color:#FFFFFF">Project Uniti</div>
</div></div></body></html>`;

const work = workdir(join(ROOT, 'src', 'js', 'dc-lite.js'));
try {
  work.write('icon.svg', icon);
  for (const [name, size] of [['icon-32.png', 32], ['apple-touch-icon.png', 180]]) {
    const f = work.write(`${name}.html`, `<!DOCTYPE html><html><body style="margin:0;background:#0A0A0A"><img src="icon.svg" width="${size}" height="${size}" style="display:block"></body></html>`);
    screenshot(f, join(DESIGN, name), { width: size, height: size, budget: 1000 });
  }
  screenshot(work.write('share.html', share), join(DESIGN, 'share-2.png'), { width: 1200, height: 630, budget: 6000 });
  screenshot(work.write('share-square.html', square), join(DESIGN, 'share-square.png'), { width: 800, height: 800, budget: 6000 });
} finally { work.remove(); }
console.log('design/: icon.svg, icon-32.png, apple-touch-icon.png, share-2.png, share-square.png');
