/* dc-lite: the small runtime of the Uniti pages, as given with the design.
   Supports {{binding}} templates, <sc-for list as>, <sc-if value>, onClick/onSubmit, ref,
   and component classes with state/setState/renderVals/componentDidMount.
   Added for the site: hydration of markup already rendered in the page (template data-hydrate). */
(function () {
  const RX = /\{\{\s*([^}]*?)\s*\}\}/g;
  const ONE = /^\{\{\s*([^}]*?)\s*\}\}$/;
  function lookup(expr, scope) {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    const parts = expr.split('.');
    let v = scope(parts[0]);
    for (let i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
    return v;
  }
  function interp(str, scope) {
    return str.replace(RX, (_, e) => { const v = lookup(e, scope); return v == null ? '' : String(v); });
  }
  function child(scope, name, value) { return (n) => (n === name ? value : scope(n)); }

  // bind(node, scope, ups): walks node, pushes updater fns into ups
  function bind(node, scope, ups) {
    if (node.nodeType === 3) {
      if (RX.test(node.data)) { RX.lastIndex = 0; const raw = node.data; ups.push(() => { const t = interp(raw, scope()); if (node.data !== t) node.data = t; }); }
      RX.lastIndex = 0;
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-for' || tag === 'sc-if') { block(node, scope, ups, tag); return; }
    for (const a of Array.from(node.attributes)) {
      const name = a.name, val = a.value;
      if (name.startsWith('hint-')) { node.removeAttribute(name); continue; }
      if (!val.includes('{{')) continue;
      node.removeAttribute(name);
      const one = ONE.exec(val);
      if (name === 'ref') { const e = one[1]; ups.push(() => { const f = lookup(e, scope()); if (typeof f === 'function' && node.__ref !== f) { node.__ref = f; f(node); } }); continue; }
      if (name.startsWith('on')) {
        const ev = name.slice(2).toLowerCase(), e = one[1];
        node.addEventListener(ev, (evt) => { const f = lookup(e, scope()); if (typeof f === 'function') f(evt); });
        continue;
      }
      ups.push(() => {
        if (one) {
          const v = lookup(one[1], scope());
          if (v === false || v == null) node.removeAttribute(name); else node.setAttribute(name, v === true ? '' : String(v));
        } else node.setAttribute(name, interp(val, scope()));
      });
    }
    for (const c of Array.from(node.childNodes)) bind(c, scope, ups);
  }

  function block(node, scope, ups, kind) {
    const tpl = document.createDocumentFragment();
    while (node.firstChild) tpl.appendChild(node.firstChild);
    const start = document.createComment(kind), end = document.createComment('/' + kind);
    node.replaceWith(start, end);
    blockAt(node, tpl, start, end, scope, ups, kind);
  }

  function blockAt(node, tpl, start, end, scope, ups, kind) {
    const expr = (ONE.exec((node.getAttribute(kind === 'sc-for' ? 'list' : 'value') || '').trim()) || [])[1];
    const as = node.getAttribute('as') || 'item';
    let inner = [], lastKey = null;
    ups.push(() => {
      const s = scope();
      const v = lookup(expr, s);
      const key = kind === 'sc-if' ? !!v : (Array.isArray(v) ? v.length : 0);
      if (key !== lastKey) {
        while (start.nextSibling !== end) start.nextSibling.remove();
        inner = [];
        const items = kind === 'sc-if' ? (v ? [null] : []) : (Array.isArray(v) ? v : []);
        items.forEach((_, i) => {
          const frag = tpl.cloneNode(true);
          const sc = kind === 'sc-if' ? scope : () => child(scope(), as, lookup(expr, scope())[i]);
          const u = [];
          for (const c of Array.from(frag.childNodes)) bind(c, sc, u);
          end.before(frag);
          inner.push(...u);
        });
        lastKey = key;
      }
      inner.forEach((f) => f());
    });
  }

  // Hydration: the page already holds the rendered markup (written by tools/build.mjs).
  // Walk the template and the rendered markup side by side, and attach the same updaters
  // and handlers to the nodes already there. <dc-static> in the template stands for one
  // rendered node that carries no binding.
  function mismatch(t, l) {
    const err = new Error('dc-lite: the page does not match its template near ' + (t && (t.localName || t.nodeName)) + ' / ' + (l && (l.localName || l.nodeName)));
    window.__dcHydrateError = err.message;
    throw err;
  }
  function hbind(t, l, scope, ups) {
    if (t.nodeType === 3) {
      if (l.nodeType !== 3) mismatch(t, l);
      if (RX.test(t.data)) { RX.lastIndex = 0; const raw = t.data; ups.push(() => { const v = interp(raw, scope()); if (l.data !== v) l.data = v; }); }
      RX.lastIndex = 0;
      return;
    }
    if (t.nodeType === 8) { if (l.nodeType !== 8) mismatch(t, l); return; }
    if (t.nodeType !== 1) return;
    if (t.localName === 'dc-static') return;
    if (l.nodeType !== 1 || l.localName !== t.localName) mismatch(t, l);
    for (const a of Array.from(t.attributes)) {
      const name = a.name, val = a.value;
      if (name.startsWith('hint-') || !val.includes('{{')) continue;
      const one = ONE.exec(val);
      if (name === 'ref') { const e = one[1]; ups.push(() => { const f = lookup(e, scope()); if (typeof f === 'function' && l.__ref !== f) { l.__ref = f; f(l); } }); continue; }
      if (name.startsWith('on')) {
        const ev = name.slice(2).toLowerCase(), e = one[1];
        l.addEventListener(ev, (evt) => { const f = lookup(e, scope()); if (typeof f === 'function') f(evt); });
        continue;
      }
      ups.push(() => {
        if (one) {
          const v = lookup(one[1], scope());
          if (v === false || v == null) l.removeAttribute(name); else l.setAttribute(name, v === true ? '' : String(v));
        } else l.setAttribute(name, interp(val, scope()));
      });
    }
    hchildren(t, l, scope, ups);
  }
  function hchildren(t, l, scope, ups) {
    let li = l.firstChild;
    for (const tc of Array.from(t.childNodes)) {
      const kind = tc.nodeType === 1 ? tc.localName : '';
      if (kind === 'sc-for' || kind === 'sc-if') {
        if (!li || li.nodeType !== 8 || li.data !== kind) mismatch(tc, li);
        const start = li;
        let end = start.nextSibling, depth = 0;
        while (end && !(end.nodeType === 8 && end.data === '/' + kind && depth === 0)) {
          if (end.nodeType === 8 && end.data === kind) depth++;
          if (end.nodeType === 8 && end.data === '/' + kind) depth--;
          end = end.nextSibling;
        }
        if (!end) mismatch(tc, start);
        const tpl = document.createDocumentFragment();
        for (const c of Array.from(tc.childNodes)) tpl.appendChild(c.cloneNode(true));
        blockAt(tc, tpl, start, end, scope, ups, kind);
        li = end.nextSibling;
        continue;
      }
      if (!li) mismatch(tc, null);
      hbind(tc, li, scope, ups);
      li = li.nextSibling;
    }
    if (li) mismatch(t, li);
  }

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) { Object.assign(this.state, typeof p === 'function' ? p(this.state) : p); this.__schedule && this.__schedule(); }
    renderVals() { return {}; }
  }

  function mount(Component, root, props) {
    const tpl = document.getElementById('dc-template');
    const comp = new Component(props || {});
    let vals = {};
    const scope = () => (n) => vals[n];
    const ups = [];
    const update = () => { vals = comp.renderVals() || {}; ups.forEach((f) => f()); };
    let queued = false;
    comp.__schedule = () => { if (queued) return; queued = true; Promise.resolve().then(() => { queued = false; update(); }); };
    if (tpl.hasAttribute('data-hydrate') && root.firstChild) {
      hchildren(tpl.content, root, scope, ups);
      update();
      update();
      window.__dcHydrated = true;
    } else {
      const frag = tpl.content.cloneNode(true);
      for (const c of Array.from(frag.childNodes)) bind(c, scope, ups);
      update();
      root.appendChild(frag);
      update();
    }
    if (comp.componentDidMount) comp.componentDidMount();
    return comp;
  }
  window.DCLogic = DCLogic;
  window.DCLite = { mount };
})();
