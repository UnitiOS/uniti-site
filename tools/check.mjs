// Checks that site/ is the design, unchanged:
//   1. each page attaches its script to the written markup with no error;
//   2. after the script runs, the page's markup is the same as the design's page;
//   4. without JavaScript, the page holds the same text as the design shows;
//   3. clicking every button and sending the form changes the page as it does in the design;
//   5. screenshots of the design and of the site, on a computer and a phone, are the same pixel for pixel;
//   6. on a phone, the menu opens from its button and closes with Esc, the focus going in and back.
//
//   node tools/check.mjs [page …]   (screenshots are left in .check/ to look at)
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, FREEZE, workdir, dumpDom, screenshot, insertBefore, readOut, emit, framed, POST, RECEIVE } from './chrome.mjs';
import { readPng, diff } from './png.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src'), SITE = join(ROOT, 'site'), OUT = join(ROOT, '.check');
const RUNTIME_TAG = '<script src="js/dc-lite.js"></script>';

// The markup of #app in a form that ignores attribute order and the sizes a canvas gives itself.
const CANON = `(function(){
  function walk(n){
    if (n.nodeType === 3) return JSON.stringify(n.data);
    if (n.nodeType === 8) return '<!--' + n.data + '-->';
    if (n.nodeType !== 1) return '';
    var attrs = Array.from(n.attributes).filter(function(a){ return !(n.localName === 'canvas' && (a.name === 'width' || a.name === 'height')); })
      .map(function(a){ return a.name + '=' + JSON.stringify(a.value); }).sort().join(' ');
    return '<' + n.localName + (attrs ? ' ' + attrs : '') + '>' + Array.from(n.childNodes).map(walk).join('') + '</' + n.localName + '>';
  }
  return walk(document.getElementById('app'));
})()`;
const TEXT = `document.getElementById('app').textContent.replace(/\\s+/g, ' ').trim()`;
// Click every button of the page in order, and send each form with an address filled in.
const ACT = '<script>document.querySelectorAll("#app input[type=email]").forEach(function(i){i.value="test@example.org"});' +
  'document.querySelectorAll("#app button:not([type=submit])").forEach(function(b){try{b.click()}catch(e){}});' +
  'document.querySelectorAll("#app form").forEach(function(f){f.requestSubmit()});</script>\n';
const ERRORS = '<script>window.__errors=[];window.addEventListener("error",function(e){window.__errors.push(String(e.message))});</script>\n';

const SIZES = [{ name: 'computer', width: 1440 }, { name: 'phone', width: 390 }];
const failures = [];
const fail = (page, what) => { failures.push(`${page}: ${what}`); console.log(`  FAIL  ${what}`); };
const pass = (what) => console.log(`  ok    ${what}`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const design = workdir(join(SRC, 'js', 'dc-lite.js'));
const site = workdir(join(SITE, 'js', 'dc-lite.js'));
try {
  const only = process.argv.slice(2);
  for (const page of PAGES.filter((p) => !only.length || only.includes(p))) {
    console.log(page + '.html');
    const src = readFileSync(join(SRC, page + '.html'), 'utf8');
    const built = readFileSync(join(SITE, page + '.html'), 'utf8');

    // 1. Hydration, with time running as a visitor would see it.
    let run = insertBefore(built, RUNTIME_TAG, ERRORS);
    run = insertBefore(run, '</body>', emit('{ hydrated: window.__dcHydrated === true, error: window.__dcHydrateError || null, errors: window.__errors }'));
    const h = readOut(dumpDom(site.write(page + '.html', run)));
    if (h.hydrated && !h.error && !h.errors.length) pass('the script attaches to the written markup, no error');
    else fail(page, `hydration: ${h.error || h.errors.join('; ') || 'did not run'}`);

    // 2. Same markup as the design, both frozen after their first render.
    const frozen = (html) => insertBefore(insertBefore(html, RUNTIME_TAG, FREEZE), '</body>', emit(CANON));
    const a = readOut(dumpDom(design.write(page + '.html', frozen(src))));
    const b = readOut(dumpDom(site.write(page + '.html', frozen(built))));
    if (a === b) pass('markup after the script runs is the same as the design\'s');
    else {
      let i = 0; while (i < a.length && a[i] === b[i]) i++;
      fail(page, `markup differs at character ${i}: design "${a.slice(i, i + 80)}" / site "${b.slice(i, i + 80)}"`);
    }

    // 3. The same clicks give the same page.
    const acted = (html) => insertBefore(insertBefore(insertBefore(html, RUNTIME_TAG, FREEZE), '</body>', ACT), '</body>', emit(CANON));
    const ca = readOut(dumpDom(design.write(page + '.html', acted(src))));
    const cb = readOut(dumpDom(site.write(page + '.html', acted(built))));
    if (ca === cb && ca !== a) pass('clicking every button and sending the form: same result as the design');
    else if (ca === cb) pass('the page has nothing to click that changes it; same as the design');
    else fail(page, 'after the same clicks the page differs from the design');

    // 4. Without JavaScript: the same text as the design shows.
    const shown = readOut(dumpDom(design.write(page + '.html', insertBefore(insertBefore(src, RUNTIME_TAG, FREEZE), '</body>', emit(TEXT)))));
    const noScript = built.replace(/<script\b[\s\S]*?<\/script>\s*/g, '');
    const bare = readOut(dumpDom(site.write(page + '.html', insertBefore(noScript, '</body>', emit(TEXT)))));
    if (shown === bare) pass(`without JavaScript the page holds the same text (${shown.length} characters)`);
    else fail(page, 'without JavaScript the text differs from the design');

    // 6. The phone's menu (a window this narrow gets the phone's styles).
    const MENU = `(function(){var m=document.getElementById('u-menu'),b=document.querySelector('.u-mb-top');if(!m||!b)return 'no menu';` +
      `b.click();var r=[!m.hidden,b.getAttribute('aria-expanded')==='true',m.contains(document.activeElement)];` +
      `document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));r.push(m.hidden,b.getAttribute('aria-expanded')==='false',document.activeElement===b);return r.join(',')})()`;
    const menu = readOut(dumpDom(site.write(page + '.html', insertBefore(built, '</body>', emit(MENU))), { width: 390 }));
    if (menu === 'true,true,true,true,true,true') pass('on a phone the menu opens from its button and closes with Esc');
    else fail(page, `phone menu: ${menu} (open, marked open, focus inside, closed, marked closed, focus back)`);

    // 5. Pixels. Reduced motion stills the canvases; SVG and CSS animations are paused at the
    //    same moment in both. Text can render a hair differently from one run to the next, so both
    //    are shot again, up to three times; a pixel passes if it equals the design's in any of its runs.
    const still = '<script>document.querySelectorAll("svg").forEach(function(s){s.pauseAnimations();s.setCurrentTime(1)});document.getAnimations().forEach(function(a){a.pause();a.currentTime=1000});</script>\n';
    const stillSrc = insertBefore(src, '</body>', still), stillBuilt = insertBefore(built, '</body>', still);
    for (const s of SIZES) {
      // Each page is shown in a frame exactly s.width wide (see framed in chrome.mjs).
      design.write(page + '.html', insertBefore(src, '</body>', POST('document.documentElement.scrollHeight')));
      const tall = readOut(dumpDom(framed(design, page + '.html', s.width, 900, RECEIVE), { budget: 3000 }));
      const height = Math.min(16000, Math.max(900, tall));
      const shot = (w, html, name) => { const f = join(OUT, `${page}-${s.name}-${name}.png`); w.write(page + '.html', html); screenshot(framed(w, page + '.html', s.width, height), f, { width: s.width, height, reduce: true }); return f; };
      const refs = [readPng(shot(design, stillSrc, 'design'))];
      let d = diff(refs, readPng(shot(site, stillBuilt, 'site')));
      for (let run = 2; d.count > 0 && run <= 3; run++) {
        refs.push(readPng(shot(design, stillSrc, 'design-' + run)));
        d = diff(refs, readPng(shot(site, stillBuilt, 'site-' + run)));
      }
      if (d.count === 0) pass(`${s.name} (${s.width} px wide): identical to the design, pixel for pixel`);
      else fail(page, `${s.name}: ${d.count < 0 ? d.note : `${d.count} pixels differ, in the box ${d.box.join(',')}`}`);
    }
  }
} finally { design.remove(); site.remove(); }

console.log(failures.length ? `\n${failures.length} check(s) failed.` : '\nAll checks pass.');
console.log(`Screenshots: ${OUT}`);
process.exit(failures.length ? 1 : 0);
