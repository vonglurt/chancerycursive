/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: written math.
   Reads formulas in a short form of LaTeX and lays them out for the pen: powers and indices, fractions, roots,
   integrals and sums with their limits, limits, brackets that grow, matrices, cases, and lines aligned at "=".

   A power or an index is written with a finer pen (three quarters of the one before: 2.0, 1.5, 1.1 mm), so a small
   letter has the same weight for its size as a large one. A sign that must grow (∫ ∑ ∏ √, brackets, the fraction
   bar) has its pen path stretched, never its nib.

   js/poster.js calls window.KitMath.layout(...) and inks the result. Lengths here are in nib widths of the box's pen. */
(function () {
  'use strict';

  /* ---------------- names -> characters ---------------- */
  const SYMBOLS = Object.assign({}, window.KIT.shorthand, { ast: '*', lvert: '|', rvert: '|',      // the names: js/symbols.js
    '{': '{', '}': '}', '|': '‖', '%': '%', '$': '$', '#': '#', '&': '&', '_': '_', backslash: '\\' });
  const BIG = { int: '∫', iint: '∫∫', iiint: '∫∫∫', oint: '∮', sum: '∑', prod: '∏' };
  const BIG_CHARS = { '∫': 'int', '∮': 'oint', '∑': 'sum', '∏': 'prod' };
  const UNDER = ['lim', 'max', 'min', 'sup', 'inf', 'limsup', 'liminf'];      // their limits go underneath
  const FUNCTIONS = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp', 'det', 'gcd', 'lcm', 'arg', 'deg', 'dim', 'ker', 'rank', 'tr'];
  const SPACES = { ',': 1, ':': 1.4, ';': 1.8, ' ': 3, '!': -0.8, quad: 6, qquad: 12 };   // in fifths of the x-height
  const BB = { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ', P: 'ℙ' };
  const MATRIX = { matrix: ['', ''], pmatrix: ['(', ')'], bmatrix: ['[', ']'], Bmatrix: ['{', '}'], vmatrix: ['|', '|'], Vmatrix: ['‖', '‖'], cases: ['{', ''] };
  const PASS = ['mathbf', 'mathrm', 'mathit', 'mathcal', 'mathscr', 'boldsymbol', 'bm', 'operatorname', 'displaystyle', 'limits', 'nolimits', 'big', 'Big', 'bigg', 'Bigg'];

  const BIN = '+−±∓×÷·∘∪∩∧∨∖⊕⊗⊼⊽', REL = '=≠<>≤≥≪≫≈∼≅≡∝→←↔↦⇒⇐⇔∈∉∋⊂⊃⊆⊇∣∤∥∴∵≔≢⇏⊄⊢⊬⊨:', PUNCT = ',;';
  const PAIRS = { '(': ')', '[': ']', '{': '}', '⟨': '⟩', '⌊': '⌋', '⌈': '⌉' }, CLOSE = ')]}⟩⌋⌉';
  const classOf = c => (BIN.includes(c) ? 'bin' : REL.includes(c) ? 'rel' : PUNCT.includes(c) ? 'punct' : PAIRS[c] ? 'open' : CLOSE.includes(c) ? 'close' : 'ord');

  /* ---------------- text -> tokens -> a tree ---------------- */
  function tokens(src) {
    const out = [], cs = [...String(src)];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (c === '\\') {
        let name = '';
        while (i + 1 < cs.length && /[A-Za-z]/.test(cs[i + 1])) name += cs[++i];
        if (!name && i + 1 < cs.length) name = cs[++i];
        if (name) out.push({ cmd: name });
        while (/[A-Za-z]/.test(name) && cs[i + 1] === ' ') i++;                  // the space that ends a name is not a space
        continue;
      }
      const two = c + (cs[i + 1] || ''), three = two + (cs[i + 2] || '');
      if (three === '<=>') { out.push({ ch: '⇔' }); i += 2; continue; }
      const arrow = { '->': '→', '=>': '⇒', '<=': '≤', '>=': '≥', '!=': '≠' }[two];
      if (arrow) { out.push({ ch: arrow }); i++; continue; }
      if (c === '{' || c === '}' || c === '^' || c === '_' || c === '&') { out.push({ mark: c }); continue; }
      out.push({ ch: c === '-' ? '−' : c === '*' ? '·' : c === "'" || c === '’' ? '′' : c });
    }
    return out;
  }

  function parse(src) {
    const T = tokens(src); let i = 0;
    const is = (k, v) => T[i] && T[i][k] === v;
    /* one argument: a group in braces, or the next thing */
    function arg() {
      while (T[i] && T[i].ch === ' ') i++;
      if (is('mark', '{')) { i++; const r = row(t => t.mark === '}'); if (is('mark', '}')) i++; return r; }
      const a = atom(); return { k: 'row', items: a ? [a] : [] };
    }
    /* the words inside \text{...}, spaces and all */
    function words() {
      while (T[i] && T[i].ch === ' ') i++;
      if (!is('mark', '{')) { const t = T[i++]; return t ? t.ch || t.cmd || '' : ''; }
      i++; let depth = 1, s = '';
      while (T[i]) {
        const t = T[i++];
        if (t.mark === '{') depth++;
        else if (t.mark === '}') { if (!--depth) break; } else s += t.ch ? (t.ch === '−' ? '-' : t.ch === '′' ? "'" : t.ch) : t.mark || SYMBOLS[t.cmd] || (t.cmd === ' ' ? ' ' : '');
      }
      return s;
    }
    /* rows and cells up to the closing brace or \end */
    function grid(stop) {
      const rows = [[]];
      while (T[i] && !stop(T[i])) {
        const cell = row(t => stop(t) || t.mark === '&' || t.cmd === '\\' || t.cmd === 'cr');
        rows[rows.length - 1].push(cell);
        if (!T[i] || stop(T[i])) break;
        if (T[i].mark !== '&') rows.push([]);
        i++;
      }
      while (rows.length > 1 && rows[rows.length - 1].every(c => !c.items.length)) rows.pop();
      return rows;
    }
    function matrix(name, stop) {
      const m = MATRIX[name];
      return { k: 'matrix', rows: grid(stop), l: m[0], r: m[1], cases: name === 'cases' };
    }
    function command(c) {
      if (c === 'frac' || c === 'dfrac' || c === 'tfrac') { const n = arg(), d = arg(); return { k: 'frac', n: n, d: d }; }
      if (c === 'binom') { const n = arg(), d = arg(); return { k: 'matrix', rows: [[n], [d]], l: '(', r: ')' }; }
      if (c === 'sqrt') {
        let index = null;
        if (is('ch', '[')) { i++; index = row(t => t.ch === ']'); if (is('ch', ']')) i++; }
        return { k: 'sqrt', index: index, body: arg() };
      }
      if (c === 'bar' || c === 'overline') return { k: 'over', sign: 'bar', body: arg() };
      if (c === 'vec') return { k: 'over', sign: 'vec', body: arg() };
      if (c === 'dot' && is('mark', '{') || c === 'ddot') return { k: 'over', sign: c, body: arg() };      // a rate of change; a bare \dot is the multiplication dot
      if (c === 'hat' || c === 'widehat') return { k: 'over', sign: 'hat', body: arg() };
      if (c === 'text' || c === 'textrm' || c === 'textit' || c === 'mbox') return { k: 'text', s: words() };
      if (c === 'mathbb') { const s = words(); return { k: 'row', items: [...s].map(x => ({ k: 'ch', c: BB[x] || x, cls: 'ord' })) }; }
      if (c === 'mod' || c === 'bmod') return { k: 'text', s: ' mod ' };
      if (c === 'pmod') { const b = arg(); return { k: 'delim', l: '(', r: ')', body: { k: 'row', items: [{ k: 'text', s: 'mod ' }].concat(b.items) }, gap: 2 }; }
      if (c === 'left' || c === 'middle' || c === 'right') {
        const t = T[i++] || {}, ch = t.ch || SYMBOLS[t.cmd] || t.cmd || '';
        return { k: 'fence', side: c, c: ch === '.' ? '' : ch };
      }
      if (c === 'begin') {
        const name = words().replace(/\*$/, ''), stop = t => t.cmd === 'end', m = matrix(MATRIX[name] ? name : 'matrix', stop);
        if (T[i]) { i++; words(); }
        return m;
      }
      if (MATRIX[c]) { while (T[i] && T[i].ch === ' ') i++; if (is('mark', '{')) i++; const m = matrix(c, t => t.mark === '}'); if (is('mark', '}')) i++; return m; }
      if (c === 'dots' || c === 'ldots') return { k: 'text', s: '...' };
      if (SPACES[c] != null) return { k: 'space', w: SPACES[c] };
      if (BIG[c]) return { k: 'big', c: BIG[c], under: c === 'sum' || c === 'prod' };
      if (UNDER.includes(c)) return { k: 'name', s: c, under: true };
      if (FUNCTIONS.includes(c)) return { k: 'name', s: c };
      if (SYMBOLS[c]) return { k: 'ch', c: SYMBOLS[c], cls: classOf(SYMBOLS[c]) };
      if (PASS.includes(c)) return null;                                        // one hand writes them all: no bold, no upright
      return { k: 'text', s: c };                                              // an unknown name is written out, so it can be seen
    }
    function atom() {
      const t = T[i++];
      if (!t) return null;
      if (t.cmd) return command(t.cmd);
      if (t.mark === '{') { const r = row(x => x.mark === '}'); if (is('mark', '}')) i++; return r; }
      if (t.mark === '&') return { k: 'align' };
      if (t.mark) return null;
      if (t.ch === ' ') return { k: 'gap' };
      if (BIG_CHARS[t.ch]) return command(BIG_CHARS[t.ch]);
      return { k: 'ch', c: t.ch, cls: classOf(t.ch) };
    }
    function row(stop) {
      const items = [];
      while (T[i] && !stop(T[i])) {
        if (T[i].mark === '^' || T[i].mark === '_') {
          const up = T[i++].mark === '^', a = arg();
          let last = items.length - 1; while (last >= 0 && items[last].k === 'gap') last--;
          let base = last >= 0 ? items[last] : null;
          if (!base || base.k === 'align' || base.k === 'space') { base = { k: 'row', items: [] }; items.push(base); last = items.length - 1; }
          if (base.k !== 'scripts') { base = { k: 'scripts', base: base, sup: null, sub: null }; items[last] = base; }
          items.length = last + 1;
          const was = up ? base.sup : base.sub, next = was ? { k: 'row', items: was.items.concat(a.items) } : a;
          if (up) base.sup = next; else base.sub = next;
          continue;
        }
        if (T[i].cmd === '\\' || T[i].mark === '}') { i++; continue; }          // a stray break or brace
        const a = atom();
        if (a) items.push(a);
      }
      return { k: 'row', items: fences(items) };
    }
    return row(() => false);
  }

  /* brackets that match become one thing that holds what is between them, so they can grow with it. A prime or a
     power after the closing bracket belongs to the whole. Bars pair up in the order they come: |x - a| */
  function fences(items) {
    const coreOf = n => (n.k === 'scripts' ? n.base : n), out = [], open = [];
    const charOf = n => { const b = coreOf(n); return b.k === 'ch' || b.k === 'fence' ? b.c : null; };
    items.forEach(n => {
      const b = coreOf(n), c = charOf(n), bars = c === '|' || c === '‖';
      const top = open[open.length - 1];
      const closes = top && c != null && n.k !== 'align' && (b.k === 'fence' ? b.side === 'right' : top.fence ? false : bars ? top.c === c : PAIRS[top.c] === c);
      if (closes) {
        open.pop();
        const body = out.splice(top.at + 1), d = { k: 'delim', l: top.c, r: c, body: { k: 'row', items: body } };
        out[top.at] = n.k === 'scripts' ? { k: 'scripts', base: d, sup: n.sup, sub: n.sub } : d;
        return;
      }
      if (n.k !== 'scripts' && (b.k === 'fence' ? b.side === 'left' : c != null && (PAIRS[c] || bars))) open.push({ c: c, at: out.length, fence: b.k === 'fence' });
      out.push(b.k === 'fence' ? { k: 'ch', c: b.c, cls: 'ord' } : n);
    });
    return out.filter(n => n.k !== 'ch' || n.c);
  }

  /* ---------------- the tree -> strokes in place ----------------
     A box: w wide, h above the baseline, d below it, and its parts, each at x, y (y up) from the box's corner.
     env: { glyph(ch, level) -> {adv, up, dn, l, r} in the pen's own nib widths, raw(ch) -> upright pen paths in nib
     widths at the usual size, wide(ch) -> its width, pen(level) -> that pen over the box's pen, size -> x-height / 5,
     wsp -> a word space in fifths of the x-height } */
  const EDGE = 0.39;                              // half the nib's height as it is held
  const AXIS = 2.6;                               // the bar of a fraction, of + and =, in fifths of the x-height

  function layoutLine(tree, env) {
    const pf = lv => env.pen(lv), K = lv => env.pen(lv) * env.size;   // K: a fifth of the x-height at this level
    const empty = () => ({ w: 0, h: 0, d: 0, parts: [] });
    const put = (into, b, x, y) => {
      b.parts.forEach(p => into.parts.push(Object.assign({}, p, { x: p.x + x, y: p.y + y })));
      into.h = Math.max(into.h, b.h + y); into.d = Math.max(into.d, b.d - y);
    };
    const path = (polys, lv) => {                  // polys: upright points in nib widths of the box's pen
      const e = EDGE * pf(lv), ys = [].concat(...polys).map(p => p[1]), xs = [].concat(...polys).map(p => p[0]);
      return { w: Math.max(...xs) + e, h: Math.max(...ys) + e, d: e - Math.min(...ys), parts: [{ x: 0, y: 0, polys: polys, lv: lv }] };
    };
    const letters = (s, lv) => {
      const b = empty();
      [...s].forEach(c => {
        if (c === ' ') { b.w += env.wsp * K(lv); return; }
        [...env.normal(c)].forEach(ch => {
          const g = env.glyph(ch, lv); if (!g) return;
          put(b, { h: g.up * pf(lv), d: g.dn * pf(lv), parts: [{ x: 0, y: 0, ch: ch, lv: lv }] }, b.w, 0);
          b.w += (g.adv + env.track) * pf(lv);
        });
      });
      return b;
    };
    /* a character's pen path stretched to run from lo to hi, its width grown by much less */
    const stretch = (ch, lv, lo, hi) => {
      const raw = env.raw(ch), ys = [].concat(...raw).map(p => p[1]), a = Math.min(...ys), z = Math.max(...ys), k = K(lv), e = EDGE * pf(lv);
      const sy = (hi - lo - 2 * e) / ((z - a) * k), sx = k * Math.min(1.7, 1 + Math.max(0, sy - 1) * 0.3);
      const b = path(raw.map(P => P.map(p => [p[0] * sx, lo + e + (p[1] - a) * k * sy])), lv);
      b.w = env.wide(ch) * sx;
      return b;
    };
    const centerOn = (b, w) => { const o = empty(); put(o, b, (w - b.w) / 2, 0); o.w = w; return o; };

    function delim(l, r, body, lv) {
      const k = K(lv), ax = AXIS * k, b = empty();
      const reach = Math.max(body.h - ax, body.d + ax) + 0.35 * k, small = body.h <= 8.9 * k && body.d <= 4.2 * k, pad = l === '|' || l === '‖' ? 0.5 * k : 0;
      const one = c => (small ? letters(c, lv) : stretch(c, lv, ax - reach, ax + reach));
      if (l) { const L = one(l); put(b, L, 0, 0); b.w = L.w + (small ? 0 : 0.3 * k) + pad; }
      put(b, body, b.w, 0); b.w += body.w;
      if (r) { const R = one(r); b.w += pad * 0.4; put(b, R, b.w + (small ? 0 : 0.2 * k), 0); b.w += R.w + (small ? 0 : 0.2 * k); }
      return b;
    }
    function scripts(n, lv) {
      const k = K(lv), base = n.base, limits = base.k === 'big' && base.under || base.k === 'name' && base.under;
      const B = node(base, lv), sup = n.sup && inner(n.sup, lv + 1), sub = n.sub && inner(n.sub, lv + 1), b = empty();
      if (limits) {                                // over and under the sign, centered
        const w = Math.max(B.w, sup ? sup.w : 0, sub ? sub.w : 0), g = 0.9 * k;
        put(b, B, (w - B.w) / 2, 0);
        if (sup) put(b, sup, (w - sup.w) / 2, B.h + g + sup.d);
        if (sub) put(b, sub, (w - sub.w) / 2, -(B.d + g + sub.h));
        b.w = w;
        return b;
      }
      const big = base.k === 'big', tall = base.k === 'delim' || base.k === 'matrix' || base.k === 'frac' || base.k === 'sqrt';
      put(b, B, 0, 0);
      let up = sup ? Math.max(base.k === 'ch' && B.h > 6.5 * k ? 4.6 * k : 3.6 * k, big || tall ? B.h - 0.55 * sup.h : 0, sup.d + 2.2 * k) : 0;
      let dn = sub ? Math.max(1.6 * k, big || tall ? B.d - 0.3 * sub.h : 0, sub.h - 3.6 * k) : 0;
      if (sup && sub) { const gap = (up - sup.d) - (sub.h - dn); if (gap < 0.9 * k) { up += (0.9 * k - gap) / 2; dn += (0.9 * k - gap) / 2; } }
      const at = B.w + (big ? 0.2 * k : 0.1 * k);
      if (sup) put(b, sup, at + (big ? 0.9 * k : 0), up);
      if (sub) put(b, sub, big ? Math.max(0, at - 1.6 * k) : at, -dn);
      b.w = at + Math.max(sup ? sup.w + (big ? 0.9 * k : 0) : 0, sub ? sub.w - (big ? 1.6 * k : 0) : 0) + 0.3 * k;
      return b;
    }
    function matrix(n, lv) {
      const k = K(lv), cells = n.rows.map(r => r.map(c => inner(c, lv))), cols = Math.max(...cells.map(r => r.length)), b = empty();
      const wide = Array.from({ length: cols }, (_, j) => Math.max(...cells.map(r => (r[j] ? r[j].w : 0))));
      const gapX = 2.6 * k, gapY = 1.5 * k, hs = cells.map(r => Math.max(5 * k, ...r.map(c => c.h))), ds = cells.map(r => Math.max(0.4 * k, ...r.map(c => c.d)));
      const total = hs.reduce((a, h, i) => a + h + ds[i], 0) + gapY * (cells.length - 1);
      let y = AXIS * k + total / 2;
      cells.forEach((r, i) => {
        y -= hs[i]; let x = 0;
        r.forEach((c, j) => { put(b, n.cases ? c : centerOn(c, wide[j]), x, y); x += wide[j] + gapX; });
        y -= ds[i] + gapY;
      });
      b.w = wide.reduce((a, w) => a + w, 0) + gapX * (cols - 1);
      b.h = Math.max(b.h, AXIS * k + total / 2); b.d = Math.max(b.d, total / 2 - AXIS * k);
      return n.l || n.r ? delim(n.l, n.r, b, lv) : b;
    }
    function root(n, lv) {
      const k = K(lv), e = EDGE * pf(lv), body = inner(n.body, lv), b = empty();
      const top = Math.max(body.h, 5 * k) + 0.9 * k + e, low = -body.d - 0.2 * k + e, tall = top - low, mid = low + Math.min(0.45 * tall, 3.4 * k);
      let x = 0;
      if (n.index) { const ix = inner(n.index, lv + 2); x = Math.max(0, ix.w - 1.1 * k); put(b, ix, Math.max(0, 1.1 * k - ix.w), mid + 1.0 * k + ix.d); }
      const foot = x + 2.1 * k, peak = foot + 1.1 * k + 0.13 * tall, start = peak + 0.5 * k, end = start + body.w + 0.3 * k;
      put(b, path([[[x + 0.1 * k, mid - 0.5 * k], [x + 0.9 * k, mid]], [[x + 0.9 * k, mid], [foot, low]], [[peak, top], [foot, low]], [[peak, top], [end, top]]], lv), 0, 0);
      put(b, body, start, 0); b.w = end + 0.6 * k;
      return b;
    }
    function over(n, lv) {
      const k = K(lv), e = EDGE * pf(lv), body = inner(n.body, lv), b = empty(), y = Math.max(body.h, 5 * k) + 0.7 * k + e;
      const a = 0.2 * k, z = Math.max(a + 1.8 * k, body.w - 0.5 * k), m = (a + z) / 2;
      const spot = x => [[x - 0.18 * k, y + 0.55 * k], [x + 0.18 * k, y + 0.2 * k]];
      const P = n.sign === 'dot' ? [spot(m)] : n.sign === 'ddot' ? [spot(m - 0.75 * k), spot(m + 0.75 * k)] : n.sign === 'hat' ? [[[m - 0.9 * k, y], [m, y + 1.1 * k]], [[m, y + 1.1 * k], [m + 0.9 * k, y]]] :
        n.sign === 'vec' ? [[[a, y + 0.5 * k], [z, y + 0.5 * k]], [[z - 0.9 * k, y + 1.2 * k], [z, y + 0.5 * k]], [[z, y + 0.5 * k], [z - 0.9 * k, y - 0.2 * k]]] : [[[a, y], [z, y]]];
      put(b, body, 0, 0); put(b, path(P, lv), 0, 0); b.w = Math.max(body.w, z + e);
      return b;
    }
    function node(n, lv) {
      const k = K(lv), ax = AXIS * k, e = EDGE * pf(lv);
      switch (n.k) {
        case 'row': return inner(n, lv);
        case 'ch': return letters(n.c, lv);
        case 'text': return letters(n.s, lv);
        case 'name': return letters(n.s, lv);
        case 'scripts': return scripts(n, lv);
        case 'delim': return delim(n.l, n.r, inner(n.body, lv), lv);
        case 'matrix': return matrix(n, lv);
        case 'sqrt': return root(n, lv);
        case 'over': return over(n, lv);
        case 'big': {
          const b = empty(), half = (n.under ? 5.6 : 8.6) * k;
          [...n.c].forEach(c => { const g = stretch(c, lv, ax - half, ax + half); put(b, g, b.w, 0); b.w += g.w * (n.c.length > 1 ? 0.75 : 1); });
          return b;
        }
        case 'frac': {
          const N = inner(n.n, lv), D = inner(n.d, lv), w = Math.max(N.w, D.w, 3 * k) + 0.8 * k, b = empty(), g = 0.8 * k;
          put(b, N, 0.5 * k + (w - N.w) / 2, ax + e + g + N.d);
          put(b, D, 0.5 * k + (w - D.w) / 2, ax - e - g - D.h);
          put(b, path([[[0.5 * k, ax], [0.5 * k + w, ax]]], lv), 0, 0);
          b.w = w + 1.4 * k;
          return b;
        }
      }
      return empty();
    }
    /* a row: its parts side by side, with room around operators and relations. A sign with nothing before it
       (-3, or after "=") is the number's own and takes no room */
    function inner(r, lv) {
      const k = K(lv), b = empty(), tight = lv > 0 ? 0.45 : 1;
      let prev = null, gap = false, last = '';                    // last: the words just written, if they were words
      r.items.forEach(n => {
        if (n.k === 'align') return;
        if (n.k === 'gap') { gap = true; return; }
        if (n.k === 'space') { b.w += n.w * k; prev = prev || 'space'; gap = false; return; }
        const c = n.k === 'scripts' ? n.base : n;
        let cls = c.k === 'ch' ? c.cls : c.k === 'big' ? 'op' : c.k === 'name' ? 'name' : c.k === 'text' ? 'text' : 'ord';
        if (cls === 'bin' && (!prev || ['bin', 'rel', 'open', 'punct', 'op', 'space', 'name'].includes(prev))) cls = 'ord';
        let s = 0;
        if (prev) {
          if (cls === 'rel' || prev === 'rel') s = 1.9 * tight;
          else if (cls === 'bin' || prev === 'bin') s = 1.1 * tight;
          else if (prev === 'punct') s = 1.4 * tight;
          else if (prev === 'op') s = 0.8;
          else if (prev === 'name' && c.k !== 'delim') s = 1.8;
          else if (cls === 'op' || cls === 'name' && prev !== 'open') s = 1.3;
          else if (gap && (cls === 'text' && / $/.test(last) || cls === 'text' && /^ /.test(c.s) || prev === 'text' && / $/.test(last))) s = 0;
          else if (gap && (cls === 'text' || prev === 'text')) s = env.wsp * 0.8;
          else if (gap || prev === 'fence') s = 0.5;
        }
        if (c.k === 'delim' && c.gap) s = Math.max(s, c.gap);
        const B = node(n, lv);
        put(b, B, b.w + s * k, 0); b.w += s * k + B.w;
        prev = cls === 'ord' && c.k === 'delim' ? 'fence' : cls; last = c.k === 'text' ? c.s : ''; gap = false;
      });
      return b;
    }

    /* "&" marks the place where the lines of a solution line up */
    const at = tree.items.findIndex(n => n.k === 'align');
    if (at < 0) return inner(tree, 0);
    const L = inner({ items: tree.items.slice(0, at) }, 0), after = tree.items.slice(at + 1), R = inner({ items: [{ k: 'row', items: [] }].concat(after) }, 0), b = empty();
    const first = after.find(n => n.k !== 'gap'), lead = L.w && first && first.k === 'ch' && first.cls === 'rel' ? 1.9 * K(0) : 0;
    put(b, L, 0, 0); put(b, R, L.w + lead, 0); b.w = L.w + lead + R.w; b.mark = L.w + lead;
    return b;
  }

  /* every line of a box, stacked and aligned: { items: [{ch | polys, lv, x, y}], l, r, top, bottom } with x, y (y down)
     from the block's own origin, slant applied to each part's place */
  const trees = new Map();
  function treeOf(line) {
    let t = trees.get(line);
    if (!t) { if (trees.size > 400) trees.clear(); trees.set(line, t = parse(line)); }
    return t;
  }
  const linesOf = text => { const L = String(text || '').split(/\r?\n/); while (L.length && !L[L.length - 1].trim()) L.pop(); while (L.length && !L[0].trim()) L.shift(); return L; };

  function layout(text, env, align, gap) {
    const k = env.pen(0) * env.size, tan = env.tan;
    const L = linesOf(text).map(s => (s.trim() ? layoutLine(treeOf(s.trim()), env) : null));
    const mark = Math.max(0, ...L.map(b => (b && b.mark) || 0)), wide = Math.max(0, ...L.map(b => (b ? (b.mark != null ? mark - b.mark : 0) + b.w : 0)));
    const items = []; let y = 0, l = Infinity, r = -Infinity, top = null, bottom = 0, prev = null;
    L.forEach(b => {
      if (!b) { y += 5 * k; return; }
      if (prev) y += prev.d + b.h + Math.max(0, (1.8 + gap) * k);
      const x0 = b.mark != null ? mark - b.mark : align === 'left' || mark ? 0 : align === 'right' ? wide - b.w : (wide - b.w) / 2;
      b.parts.forEach(p => {
        const at = { ch: p.ch, lv: p.lv, x: x0 + p.x + p.y * tan, y: y - p.y };
        const e = EDGE * env.pen(p.lv);
        if (p.polys) {
          at.polys = p.polys.map(P => P.map(q => [q[0] + q[1] * tan, -q[1]]));
          at.polys.forEach(P => P.forEach(q => { l = Math.min(l, at.x + q[0] - e); r = Math.max(r, at.x + q[0] + e); }));
        } else { const g = env.glyph(p.ch, p.lv), f = env.pen(p.lv); l = Math.min(l, at.x + g.l * f); r = Math.max(r, at.x + g.r * f); }
        items.push(at);
      });
      if (top == null) top = y - b.h;
      bottom = y + b.d; prev = b;
    });
    return items.length ? { items: items, l: l, r: r, top: top, bottom: bottom } : { items: [], l: 0, r: 0, top: 0, bottom: 0 };
  }

  /* ---------------- the palette and the worked examples ---------------- */
  /* [button label, what it types ("|" is where the cursor goes), what it is] */
  const PALETTE = [
    ['Structures', [['a⁄b', '\\frac{|}{}', 'Fraction'], ['x²', '^{|}', 'Power'], ['xₙ', '_{|}', 'Index'], ['√', '\\sqrt{|}', 'Square root'], ['ⁿ√', '\\sqrt[n]{|}', 'Root'],
      ['∫', '\\int_{a}^{b} |\\,dx', 'Integral'], ['∑', '\\sum_{n=1}^{\\infty} |', 'Sum'], ['∏', '\\prod_{k=1}^{n} |', 'Product'], ['lim', '\\lim_{x \\to a} |', 'Limit'],
      ['( )', '\\pmatrix{| & b \\\\ c & d}', 'Matrix'], ['[ ]', '\\bmatrix{| & b \\\\ c & d}', 'Matrix, square brackets'], ['| |', '\\vmatrix{| & b \\\\ c & d}', 'Determinant'],
      ['{', '\\cases{| & x \\ge 0 \\\\ -x & x < 0}', 'Cases'], ['{ }', '\\{|\\}', 'Set braces'], ['x̄', '\\bar{|}', 'Bar'], ['v⃗', '\\vec{|}', 'Vector'], ['abc', '\\text{|}', 'Words'], ['&=', ' &= ', 'Line up at this sign']]]
  ];

  const EXAMPLES = [
    ['Calculus', [
      ['Definition of the derivative', "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}"],
      ['Definition of a limit', '\\lim_{x \\to a} f(x) = L \\iff\n\\forall \\varepsilon > 0 \\; \\exists \\delta > 0 :\n0 < |x - a| < \\delta \\Rightarrow |f(x) - L| < \\varepsilon'],
      ['Fundamental theorem, part 1', '\\frac{d}{dx} \\int_{a}^{x} f(t)\\,dt = f(x)'],
      ['Fundamental theorem, part 2', "\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)\n\\text{where } F' = f"],
      ['A famous limit', '\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1'],
      ['The number e', 'e = \\lim_{n \\to \\infty} \\left( 1 + \\frac{1}{n} \\right)^{n}'],
      ['L’Hôpital’s rule', "\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)}"],
      ['Taylor series', 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!} (x - a)^{n}'],
      ['The Gaussian integral', '\\int_{-\\infty}^{\\infty} e^{-x^{2}}\\,dx = \\sqrt{\\pi}']
    ]],
    ['Laplace transform', [
      ['Definition', '\\mathcal{L}\\{f(t)\\} = F(s) = \\int_{0}^{\\infty} e^{-st} f(t)\\,dt'],
      ['From the definition: an exponential', '\\mathcal{L}\\{e^{at}\\} &= \\int_{0}^{\\infty} e^{-st} e^{at}\\,dt\n&= \\int_{0}^{\\infty} e^{-(s - a)t}\\,dt\n&= \\frac{1}{s - a}, \\quad s > a'],
      ['The derivative rule', "\\mathcal{L}\\{f'(t)\\} = sF(s) - f(0)"]
    ]],
    ['Matrices', [
      ['The inverse of a 2 × 2 matrix', 'A = \\bmatrix{a & b \\\\ c & d}\nA^{-1} = \\frac{1}{ad - bc} \\bmatrix{d & -b \\\\ -c & a}'],
      ['Solve a system with the inverse', '2x + y = 5, \\quad x + 3y = 10\n\\bmatrix{2 & 1 \\\\ 1 & 3} \\bmatrix{x \\\\ y} = \\bmatrix{5 \\\\ 10}\nA^{-1} = \\frac{1}{5} \\bmatrix{3 & -1 \\\\ -1 & 2}\n\\bmatrix{x \\\\ y} = \\frac{1}{5} \\bmatrix{3 & -1 \\\\ -1 & 2} \\bmatrix{5 \\\\ 10} = \\bmatrix{1 \\\\ 3}'],
      ['Why it works', 'A\\vec{x} &= \\vec{b}\nA^{-1}A\\vec{x} &= A^{-1}\\vec{b}\n\\vec{x} &= A^{-1}\\vec{b}'],
      ['A 3 × 3 determinant', '\\vmatrix{a & b & c \\\\ d & e & f \\\\ g & h & i} = a(ei - fh) - b(di - fg) + c(dh - eg)']
    ]],
    ['Number theory', [
      ['Fermat’s little theorem', 'a^{p-1} \\equiv 1 \\pmod{p}'],
      ['Euler’s theorem', 'a^{\\varphi(n)} \\equiv 1 \\pmod{n}, \\quad \\gcd(a, n) = 1'],
      ['Bézout’s identity', '\\gcd(a, b) = ax + by, \\quad x, y \\in \\mathbb{Z}'],
      ['Euler’s product', '\\sum_{n=1}^{\\infty} \\frac{1}{n^{s}} = \\prod_{p} \\frac{1}{1 - p^{-s}}']
    ]],
    ['Sets', [
      ['Set builder', '\\{ x \\in \\mathbb{Z} : x^{2} < 10 \\} = \\{ -3, -2, \\dots, 3 \\}'],
      ['De Morgan’s laws', '\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}\n\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}'],
      ['The number sets', '\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R} \\subset \\mathbb{C}'],
      ['Inclusion and exclusion', '|A \\cup B| = |A| + |B| - |A \\cap B|']
    ]],
    ['Proofs', [
      ['The square root of 2 is irrational', '\\text{Suppose } \\sqrt{2} = \\frac{p}{q}, \\; \\gcd(p, q) = 1.\np^{2} = 2q^{2} \\Rightarrow 2 \\mid p, \\; p = 2k\n4k^{2} = 2q^{2} \\Rightarrow q^{2} = 2k^{2} \\Rightarrow 2 \\mid q\n\\text{But } \\gcd(p, q) = 1, \\text{ a contradiction.}\n\\therefore \\sqrt{2} \\notin \\mathbb{Q} \\; \\qed'],
      ['Sum of the first n numbers', 'S &= 1 + 2 + \\cdots + n\nS &= n + (n - 1) + \\cdots + 1\n2S &= n(n + 1)\n\\therefore S &= \\frac{n(n + 1)}{2} \\; \\qed'],
      ['The quadratic formula', 'ax^{2} + bx + c &= 0\n\\left( x + \\frac{b}{2a} \\right)^{2} &= \\frac{b^{2} - 4ac}{4a^{2}}\nx &= \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a} \\; \\qed'],
      ['Infinitely many primes', '\\text{Suppose the only primes are } p_{1}, p_{2}, \\dots, p_{n}.\nN = p_{1} p_{2} \\cdots p_{n} + 1\n\\text{No } p_{i} \\text{ divides } N, \\text{ since } N \\equiv 1 \\pmod{p_{i}}.\n\\text{So a prime factor of } N \\text{ is not on the list.}\n\\therefore \\text{ there are infinitely many primes. } \\qed'],
      ['Sum of the odd numbers, by induction', '1 + 3 + 5 + \\cdots + (2n - 1) = n^{2}\n\\text{Base: } n = 1, \\; 1 = 1^{2}\n\\text{Step: if } 1 + 3 + \\cdots + (2k - 1) = k^{2},\nk^{2} + (2k + 1) = (k + 1)^{2} \\; \\qed'],
      ['The geometric series', 'S &= 1 + r + r^{2} + \\cdots + r^{n}\nrS &= r + r^{2} + \\cdots + r^{n+1}\nS - rS &= 1 - r^{n+1}\nS &= \\frac{1 - r^{n+1}}{1 - r}, \\quad r \\ne 1 \\; \\qed'],
      ['The derivative of x² from the limit', '\\frac{d}{dx} x^{2} &= \\lim_{h \\to 0} \\frac{(x + h)^{2} - x^{2}}{h}\n&= \\lim_{h \\to 0} \\frac{2xh + h^{2}}{h}\n&= \\lim_{h \\to 0} (2x + h) = 2x \\; \\qed'],
      ['The Pythagorean theorem', '\\text{A square of side } a + b \\text{ holds a square of side } c\n\\text{and four right triangles, each of area } \\frac{ab}{2}.\n(a + b)^{2} = c^{2} + 4 \\cdot \\frac{ab}{2}\na^{2} + 2ab + b^{2} = c^{2} + 2ab\n\\therefore a^{2} + b^{2} = c^{2} \\; \\qed'],
      ['The real numbers are uncountable', '\\text{Suppose } x_{1}, x_{2}, x_{3}, \\dots \\text{ lists every real in } (0, 1).\n\\text{Make } y \\text{ digit by digit: digit } n \\text{ of } y \\text{ is } 5,\n\\text{or } 4 \\text{ when digit } n \\text{ of } x_{n} \\text{ is } 5.\n\\text{Then } y \\in (0, 1), \\text{ but } y \\ne x_{n} \\text{ for every } n.\n\\therefore (0, 1) \\text{ is uncountable. } \\qed']
    ]],
    ['Logic', [
      ['Modus ponens', 'p, \\; p \\implies q \\proves q'],
      ['The contrapositive', '(p \\implies q) \\iff (\\not q \\implies \\not p)'],
      ['De Morgan’s laws of logic', '\\not (p \\and q) \\iff \\not p \\or \\not q\n\\not (p \\or q) \\iff \\not p \\and \\not q'],
      ['Negating “for all” and “there exists”', '\\not \\forall x \\, P(x) \\iff \\exists x \\, \\not P(x)\n\\not \\exists x \\, P(x) \\iff \\forall x \\, \\not P(x)'],
      ['Law of the excluded middle', '\\proves p \\or \\not p'],
      ['Mathematical induction', 'P(1) \\and \\forall k \\, (P(k) \\implies P(k + 1))\n\\implies \\forall n \\in \\N, \\; P(n)'],
      ['Proof by contradiction', '(\\not p \\implies \\false) \\implies p'],
      ['There is exactly one', '\\exists ! \\, x : P(x)']
    ]],
    ['Electrical engineering', [
      ['Ohm’s law', 'V = IR'],
      ['Kirchhoff’s laws', '\\sum_{k} I_{k} = 0, \\quad \\sum_{k} V_{k} = 0'],
      ['Impedance of a series circuit', 'Z = R + j\\omega L + \\frac{1}{j\\omega C}'],
      ['A series circuit', '\\acsource\\resistor\\inductor\\capacitor\\ground'],
      ['Resonance', '\\omega_{0} = \\frac{1}{\\sqrt{LC}}'],
      ['A phasor', 'V = 120 \\angle 30\\degree'],
      ['Half adder', 'S = A \\xor B, \\quad C = A \\and B'],
      ['Maxwell’s equations', '\\nabla \\cdot \\vec{E} &= \\frac{\\rho}{\\varepsilon_{0}}\n\\nabla \\cdot \\vec{B} &= 0\n\\nabla \\times \\vec{E} &= - \\frac{\\partial \\vec{B}}{\\partial t}\n\\nabla \\times \\vec{B} &= \\mu_{0} \\vec{J} + \\mu_{0} \\varepsilon_{0} \\frac{\\partial \\vec{E}}{\\partial t}']
    ]],
    ['Famous formulas', [
      ['Euler’s identity', 'e^{i\\pi} + 1 = 0'],
      ['Pythagoras', 'a^{2} + b^{2} = c^{2}'],
      ['The quadratic formula', 'x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}'],
      ['Basel problem', '\\sum_{n=1}^{\\infty} \\frac{1}{n^{2}} = \\frac{\\pi^{2}}{6}'],
      ['Absolute value', '|x| = \\cases{x & x \\ge 0 \\\\ -x & x < 0}'],
      ['Euler’s formula', 'e^{ix} = \\cos x + i \\sin x'],
      ['Bayes’ theorem', 'P(A \\mid B) = \\frac{P(B \\mid A) \\, P(A)}{P(B)}'],
      ['The binomial theorem', '(x + y)^{n} = \\sum_{k=0}^{n} \\binom{n}{k} x^{k} y^{n-k}'],
      ['Newton’s second law', 'F = ma'],
      ['Mass and energy', 'E = mc^{2}']
    ]]
  ];

  window.KitMath = { parse: parse, layout: layout, PALETTE: PALETTE, EXAMPLES: EXAMPLES };
})();
