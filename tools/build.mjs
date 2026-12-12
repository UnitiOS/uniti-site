// Builds site/ from src/: each page is the design's page with its first render written
// into the markup, so the text is there without JavaScript; the design's own script then
// attaches to that markup (hydration) and runs the page exactly as before.
//
//   node tools/build.mjs
//
// src/ holds the design's pages as given; edit them there, never in site/.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, FREEZE, workdir, dumpDom, insertBefore, readOut, emit } from './chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src'), SITE = join(ROOT, 'site');
const RUNTIME = join(SRC, 'js', 'dc-lite.js');
const DESIGN = join(ROOT, 'design');
const APP = '<div id="app"></div>';
const RUNTIME_TAG = '<script src="js/dc-lite.js"></script>';
const TEMPLATE = /<template id="dc-template">([\s\S]*?)<\/template>/;
// The markup is written as a visitor with motion on first sees it, whatever this machine's
// own setting for reduced motion is, so every machine builds the same site/.
const MOTION_ON = '<script>(function(){var m=window.matchMedia.bind(window);window.matchMedia=function(q){return /prefers-reduced-motion/.test(q)?{matches:false,media:q,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){}}:m(q)}})();</script>\n';

// Runs in the page after its first render: the rendered markup, and the template reduced to
// a skeleton where every subtree with no binding becomes one <dc-static>.
const SNAPSHOT = `(function(){
  var app = document.getElementById('app').cloneNode(true);
  app.querySelectorAll('canvas').forEach(function(c){ c.removeAttribute('width'); c.removeAttribute('height'); });
  var t = document.getElementById('dc-template').content.cloneNode(true);
  function bound(n){
    if (n.nodeType === 3) return n.data.indexOf('{{') >= 0;
    if (n.nodeType !== 1) return false;
    for (var i = 0; i < n.attributes.length; i++) if (n.attributes[i].value.indexOf('{{') >= 0) return true;
    for (var c = n.firstChild; c; c = c.nextSibling) if (bound(c)) return true;
    return false;
  }
  function skeleton(n){
    Array.from(n.childNodes).forEach(function(c){
      if (c.nodeType !== 1 || c.localName === 'sc-for' || c.localName === 'sc-if') return;
      if (bound(c)) skeleton(c); else c.replaceWith(document.createElementNS(c.namespaceURI, 'dc-static'));
    });
  }
  skeleton(t);
  var d = document.createElement('div'); d.appendChild(t);
  return { app: app.innerHTML, skeleton: d.innerHTML };
})()`;

mkdirSync(join(SITE, 'js'), { recursive: true });
for (const f of readdirSync(join(SRC, 'js'))) copyFileSync(join(SRC, 'js', f), join(SITE, 'js', f));
// The design's assets (made by tools/brand.mjs), served from img/.
mkdirSync(join(SITE, 'img'), { recursive: true });
for (const f of readdirSync(DESIGN)) if (f !== 'README.md') copyFileSync(join(DESIGN, f), join(SITE, 'img', f));
const work = workdir(RUNTIME);
try {
  for (const page of PAGES) {
    const src = readFileSync(join(SRC, page + '.html'), 'utf8');
    if (!src.includes(APP) || !TEMPLATE.test(src)) throw new Error(page + ': not a page of the design (no #app or template).');
    let probe = insertBefore(src, RUNTIME_TAG, MOTION_ON + FREEZE);
    probe = insertBefore(probe, '</body>', emit(SNAPSHOT));
    const out = readOut(dumpDom(work.write(page + '.html', probe)));
    const html = src
      .replace(APP, () => '<div id="app">' + out.app + '</div>')
      .replace(TEMPLATE, () => '<template id="dc-template" data-hydrate>' + out.skeleton + '</template>');
    writeFileSync(join(SITE, page + '.html'), html);
    console.log(`${page}.html  ${Math.round(src.length / 1024)} KB -> ${Math.round(html.length / 1024)} KB`);
  }
} finally { work.remove(); }
