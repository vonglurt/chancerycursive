/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: the page designer.
   One printed page made of boxes to drag and resize, each holding words, a picture or nothing (room for a painting).
   Only the letters print, as an inline, in solid black or as a single line: no ruling, no labels, no marks. The drawing is kit.js's own nib; here the pen
   paths are stretched (letter size, tall letters, tails, width) and the nib is not, so a letter of any size is
   still exactly one nib wide, edge to edge.
   kit.js calls window.KitPoster(K) once, with the helpers this file needs. */
(function () {
  'use strict';

  /* ---------------- the design's data ---------------- */
  const MARGIN = 3, MIN = 8, PAD = 3;          // mm: edge of the layouts, smallest box, room inside a box of words. Words start 6 mm in, about as near the edge as a home printer reaches
  const XH_MIN = 3, XH_MAX = 24;               // letter size: the x-height, in nib widths (5 is the kit's own)
  const TYPES = { none: 'Blank', text: 'Words', pic: 'Picture' };
  const TONES = { black: '#000000', gray: '#6b6b6b', light: '#a8a8a8' };
  const FONTS = { solid: 'Full Black Solid', inline: 'Inner Line', single: 'Single Line' };   // single: the path of the middle of the nib
  const WORDS = { text: '', nib: 2, fit: true, xh: 5, tall: 1, tail: 1, ws: 1, track: 0, wsp: 3.8, gap: 1, slant: 7, align: 'center', valign: 'middle', dir: 'across', math: false, code: false };   // code: a line never wraps, so a program keeps its shape
  const STYLE = Object.keys(WORDS).filter(k => !['text', 'dir', 'math', 'code'].includes(k));
  const MATH = window.KitMath, PENS = [1, 0.75, 0.56];   // math: the pens for the line, its powers, and powers of powers, as parts of the box's pen
  const PICTURE = { img: '', pfit: 'cover', zoom: 1, px: 0.5, py: 0.5, light: 0 };
  const RANGE = { nib: [0.5, 10], xh: [XH_MIN, XH_MAX], tall: [0.5, 4], tail: [0.5, 3], ws: [0.6, 1.6], track: [-1.5, 6], wsp: [1.5, 10], gap: [-6, 12], slant: [0, 20],
    zoom: [1, 4], px: [0, 1], py: [0, 1], light: [0, 0.9] };
  const ROLES = ['quote', 'by'];               // boxes a quote from the lists fills: its words, and who said them
  const ONEOF = { align: ['left', 'center', 'right'], valign: ['top', 'middle', 'bottom'], dir: ['across', 'up', 'down'], pfit: ['cover', 'contain'] };

  /* the layouts to start from: [content, x, y, w, h, direction], as fractions of the page inside its margin */
  const LAYOUTS = {
    meme: { name: 'Header and footer', t: [['text', 0, 0, 1, 0.2], ['none', 0, 0.2, 1, 0.6], ['text', 0, 0.8, 1, 0.2]], w: ['Calligraphy', 'for all'] },
    header: { name: 'Header', t: [['text', 0, 0, 1, 0.24], ['none', 0, 0.24, 1, 0.76]], w: ['Calligraphy for all'] },
    footer: { name: 'Footer', t: [['none', 0, 0, 1, 0.76], ['text', 0, 0.76, 1, 0.24]], w: ['Calligraphy for all'] },
    beside: { name: 'Words beside', t: [['none', 0, 0, 0.55, 1], ['text', 0.55, 0, 0.45, 1]], w: ['Anyone can learn calligraphy.'] },
    sides: { name: 'Up both sides', t: [['text', 0, 0, 0.2, 1, 'up'], ['none', 0.2, 0, 0.6, 1], ['text', 0.8, 0, 0.2, 1, 'down']], w: ['Calligraphy', 'for all'] },
    frame: { name: 'All around', t: [['text', 0, 0, 1, 0.16], ['text', 0, 0.16, 0.16, 0.68, 'up'], ['none', 0.16, 0.16, 0.68, 0.68], ['text', 0.84, 0.16, 0.16, 0.68, 'down'], ['text', 0, 0.84, 1, 0.16]],
      w: ['Calligraphy', 'One stroke at a time', 'One letter at a time', 'for all'] },
    over: { name: 'Over a picture', t: [['pic', 0, 0, 1, 1], ['text', 0.04, 0.03, 0.92, 0.2], ['text', 0.04, 0.77, 0.92, 0.2]], w: ['Calligraphy', 'for all'] },
    parts2: { name: 'Two parts', t: [['text', 0, 0, 1, 0.2], ['text', 0, 0.22, 0.49, 0.64], ['text', 0.51, 0.22, 0.49, 0.64], ['text', 0, 0.88, 1, 0.12]], w: ['Calligraphy', 'Part one', 'Part two', 'for all'] },
    triptych: { name: 'Triptych', t: [['text', 0, 0, 1, 0.2], ['text', 0, 0.22, 0.32, 0.64], ['text', 0.34, 0.22, 0.32, 0.64], ['text', 0.68, 0.22, 0.32, 0.64], ['text', 0, 0.88, 1, 0.12]], w: ['Calligraphy', 'Left', 'Shared', 'Right', 'for all'] },
    words: { name: 'Words only', t: [['text', 0, 0, 1, 1]], w: ['Calligraphy for all'] }
  };

  const SAMPLES = new Set([].concat(...Object.keys(LAYOUTS).map(k => LAYOUTS[k].w)));

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const r1 = n => Math.round(n * 10) / 10;
  const copy = o => JSON.parse(JSON.stringify(o));
  let nextId = 1;
  const num = (v, a, b, d) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d);
  /* a box from storage or a link, with every value checked */
  function cleanTile(o) {
    const t = { id: 't' + nextId++, type: TYPES[o && o.type] ? o.type : 'none', border: !!(o && o.border), kern: {} };
    o = o || {};
    if (o.panel && t.type === 'none') t.panel = true;
    t.x = num(o.x, 0, 2000, 0); t.y = num(o.y, 0, 2000, 0); t.w = num(o.w, MIN, 2000, 60); t.h = num(o.h, MIN, 2000, 30);
    [WORDS, PICTURE].forEach(D => Object.keys(D).forEach(k => {
      t[k] = RANGE[k] ? num(o[k], RANGE[k][0], RANGE[k][1], D[k]) : ONEOF[k] ? (ONEOF[k].includes(o[k]) ? o[k] : D[k]) : typeof o[k] === typeof D[k] ? o[k] : D[k];
    }));
    t.text = t.text.slice(0, 4000);
    t.role = t.type === 'text' && ROLES.includes(o.role) ? o.role : '';
    if (o.kern && typeof o.kern === 'object') Object.keys(o.kern).slice(0, 400).forEach(k => { const v = num(o.kern[k], -3, 3, 0); if ([...k].length === 2 && v) t.kern[k] = v; });
    return t;
  }
  /* the decoration layer (js/flourish.js): a border that grows from the edges into the white space of the page */
  const FL = window.KitFlourish;
  const BORDER_INK = { match: 'Match lettering', faint: 'Very faint', black: 'Full black' };
  const BORDER_TRACE = { color: '#dcdcdc', width: 0.1 };
  const DECO = { style: 'none', ink: 'match', profile: 'full', from: 'all', full: 'corners', reach: 30, gap: 8, density: 1, layers: 1, loops: 0.5, pen: 0.6, mirror: true, title: false, seed: 1 };
  const DRANGE = { reach: [8, 80, 1], gap: [1, 30, 0.5], density: [0.3, 2.5, 0.1], layers: [1, 4, 1], loops: [0, 1, 0.05], pen: [0.3, 3, 0.1] };
  function cleanDeco(o) {
    o = o && typeof o === 'object' ? o : {};
    const d = { style: FL.STYLES[o.style] ? o.style : 'none', from: FL.FROM[o.from] ? o.from : DECO.from, full: FL.FULL[o.full] ? o.full : DECO.full, mirror: o.mirror !== false, title: !!o.title, seed: Math.round(num(o.seed, 1, 99999, 1)) };
    d.profile = typeof o.profile === 'string' && Object.hasOwn(FL.PROFILES, o.profile) ? o.profile : DECO.profile;
    d.ink = o.ink === 'faint' || o.ink === 'black' ? o.ink : DECO.ink;
    Object.keys(DRANGE).forEach(k => { d[k] = num(o[k], DRANGE[k][0], DRANGE[k][1], DECO[k]); });
    d.layers = Math.round(d.layers);
    return d;
  }
  const decorated = p => !!p.deco && (p.deco.style !== 'none' || p.deco.title);
  const keepsDeco = p => decorated(p) || !!p.deco && (p.deco.ink === 'faint' || p.deco.ink === 'black' || p.deco.profile && p.deco.profile !== DECO.profile);
  const hasOrnaments = p => decorated(p) || p.tiles.some(t => t.border);
  function cleanDesign(o) {
    o = o && typeof o === 'object' ? o : {};
    return { made: !!o.made, orient: o.orient === 'landscape' ? 'landscape' : 'portrait', pw: num(o.pw, 50, 2000, 0), ph: num(o.ph, 50, 2000, 0),
      botanical: o.botanical === true, tone: TONES[o.tone] ? o.tone : 'black', font: FONTS[o.font] ? o.font : 'inline', line: num(o.line, 0.1, 0.6, 0.22), link: o.link !== false, snap: o.snap !== false,
      deco: cleanDeco(o.deco), tiles: Array.isArray(o.tiles) ? o.tiles.slice(0, 60).map(cleanTile) : [] };
  }

  /* templates (presets, in the code): whole designs to load. The kit's own are in presets.js; the ones you save are kept with the settings. */
  const PRESETS = window.KIT_PRESETS || [];
  const plateStyles = [...Object.keys(FL.PLATES), ...Object.keys(FL.GARDENS)];
  // Set aside a margin once, after every built-in collection has loaded.
  PRESETS.forEach(({ design, group }, i) => {
    // Keep panel geometry for rotation without printing the layout guides.
    const panels = design.tiles.filter(t => t.border).length >= 3;
    design.tiles = design.tiles.map(t => t.border
      ? { ...t, border: false, panel: t.type === 'none' } : t);
    if (!design.deco && group?.startsWith('Lean:')) {
      design.deco = { style: plateStyles[i % plateStyles.length], profile: 'thin', gap: 1.5,
        pen: 0.4, full: 'even', ink: 'black' };
    }
    if (design.deco || !/^(Quotes$|Mark Twain$|Gen Z slang$|Gen X slang$|[1-5]\. |Side by side$)/.test(group)) return;
    const margin = panels || group === 'Side by side' ? 8 : 12;
    const sx = (design.pw - 2 * margin) / design.pw, sy = (design.ph - 2 * margin) / design.ph;
    design.tiles = design.tiles.map(t => {
      const tile = { ...t, x: margin + sx * t.x, y: margin + sy * t.y, w: sx * t.w, h: sy * t.h };
      if (t.fit === false) tile.xh = Math.max(XH_MIN, r1((t.xh || 5) * 0.8));
      if (t.nib) tile.nib = Math.max(0.5, Math.floor(t.nib * Math.min(sx, sy) * 10) / 10);
      return tile;
    });
    design.deco = { style: plateStyles[i % plateStyles.length], profile: 'expanding', reach: 26, gap: 2,
      pen: 0.4, full: 'even', seed: 1 + i, ink: design.tone === 'light' ? 'faint' : 'black' };
  });
  const cleanName = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 40);
  const cleanPresets = a => (Array.isArray(a) ? a : []).slice(0, 100).filter(o => o && cleanName(o.name)).map(o => ({ name: cleanName(o.name), design: cleanDesign(o.design) }));
  /* a design as short as it can be written: settings at their usual value are left out, and so are pictures */
  function pack(p) {
    return Object.assign({ orient: p.orient, pw: p.pw, ph: p.ph, tone: p.tone, font: p.font, line: p.line }, p.botanical ? { botanical: true } : {}, keepsDeco(p) ? { deco: p.deco } : {}, { tiles: p.tiles.map(t => {
      const o = { type: t.type }, D = t.type === 'text' ? WORDS : t.type === 'pic' ? PICTURE : {};
      if (t.role) o.role = t.role;
      ['x', 'y', 'w', 'h'].forEach(k => { o[k] = r1(t[k]); });
      Object.keys(D).forEach(k => { if (k === 'nib' || k !== 'img' && t[k] !== D[k]) o[k] = t[k]; });
      if (t.panel) o.panel = true;
      if (t.border) o.border = true;
      if (t.type === 'text' && Object.keys(t.kern).length) o.kern = t.kern;
      return o;
    }) });
  }

  window.KitPoster = function (K) {
    const S = K.S, KIT = K.KIT, r2 = K.r2, esc = K.esc, mm = n => r1(n).toFixed(1) + ' mm';
    const D = () => S.poster;
    const size = () => K.paper();
    const tile = id => D().tiles.find(t => t.id === id);
    let sel = '', undo = [], redo = [], last = '';

    /* ---------------- letters stretched, nib kept ----------------
       Heights run from outer edge to outer edge. The kit's paths keep the nib's centre INSET nibs inside each line, so
       only the part between the insets stretches. Small letters stretch in three zones (tails, x-height, tall part);
       capitals and numerals stretch evenly from the baseline up, so a diagonal stays straight. A dot or an accent,
       a short stroke standing on its own, is moved and sized but not pulled long, and it stays as near the letter
       as it was: over the x-height, over the capital, or under the baseline. */
    const INSET = 0.35, EDGE = 0.39;           // EDGE: half the nib's height as it is held, at 45 degrees
    const loose = new WeakMap();
    function looseStrokes(g) {
      let L = loose.get(g);
      if (!L) {
        const Ps = g.s.map(s => K.centreline(s[1]));
        L = Ps.map((P, i) => {
          const ys = P.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
          if (Ps.length < 2 || hi - lo > 2.5) return null;
          const near = Ps.some((Q, j) => j !== i && Q.some(q => P.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.9)));
          return near ? null : (lo + hi) / 2;
        });
        loose.set(g, L);
      }
      return L;
    }
    const isCap = new Map();
    function capLike(ch, g) {                  // everything that is not a small letter and reaches above the x-height
      if (!isCap.has(ch)) isCap.set(ch, K.kindOf(ch) !== 'lc' && g.s.some(s => K.centreline(s[1]).some(p => p[1] > 5.2)));
      return isCap.get(ch);
    }
    /* a letter's strokes in nib widths (y up), and how far its ink reaches each way from its start on the baseline */
    function shape(ch, t, xh) {
      const g = KIT.glyphs[ch], k = xh / 5, A = 4 * k * t.tall, B = 4 * k * t.tail, cap = capLike(ch, g), even = g.src === 'circuit', free = even ? [] : looseStrokes(g), tan = Math.tan(t.slant * Math.PI / 180);
      const map = y => (even ? y * k : y < INSET ? INSET + (y - INSET) * B / 4 : cap ? INSET + (y - INSET) * (xh + A - 2 * INSET) / (9 - 2 * INSET) :
        y <= 5 - INSET ? INSET + (y - INSET) * (xh - 2 * INSET) / (5 - 2 * INSET) : xh - INSET + (y - 5 + INSET) * A / 4);
      let l = Infinity, r = -Infinity, up = -Infinity, dn = Infinity;
      const roof = cap ? 9 - INSET : 5 - INSET;
      const mid = c => (c > roof ? map(roof) + (c - roof) * k : c < INSET ? INSET + (c - INSET) * k : map(c));
      const Ps = g.s.map((s, i) => K.centreline(s[1]).map(p => {
        const y = free[i] == null ? map(p[1]) : mid(free[i]) + (p[1] - free[i]) * k, x = p[0] * t.ws * k + y * tan;
        if (x < l) l = x; if (x > r) r = x; if (y > up) up = y; if (y < dn) dn = y;
        return [x, y];
      }));
      /* a solid block grown past its own size gets more stems, or the pen's track would leave white stripes in it */
      if (g.solid) {
        const a = Ps[0], b = Ps[g.solid - 1], wide = b[0][0] - a[0][0], n = Math.ceil(wide / 0.6);
        for (let i = 1; i < n; i++) Ps.push(a.map(p => [p[0] + wide * i / n, p[1]]));
      }
      return { Ps: Ps, l: l - EDGE, r: r + EDGE, up: up + EDGE, dn: EDGE - dn, adv: g.w * t.ws * k };
    }

    /* ---------------- words -> lines that fit a box ---------------- */
    const plain = text => String(text || '').split(/\r?\n/).map(p => K.normalize(p));
    /* the spaces a line starts with, for words set from the left: code keeps its steps */
    const indents = t => String(t.text || '').split(/\r?\n/).map(p => (t.align === 'left' ? p.length - p.trimStart().length : 0));
    /* the box the letters are laid in: its inside, turned when the words run up or down the side */
    const room = t => { const w = Math.max(1, t.w - 2 * PAD), h = Math.max(1, t.h - 2 * PAD); return t.dir === 'across' ? { w: w, h: h } : { w: h, h: w }; };
    /* a box of math (js/math.js): the same letters, with finer pens for powers and indices */
    const penAt = (t, lv) => Math.max(0.2, r1(t.nib * PENS[Math.min(lv, 2)]));
    function mathAt(t, xh) {
      const R = room(t), W = R.w / t.nib, H = R.h / t.nib, shapes = new Map(), tan = Math.tan(t.slant * Math.PI / 180), k = xh / 5;
      const sh = ch => { let s = shapes.get(ch); if (!s && KIT.glyphs[ch]) shapes.set(ch, s = shape(ch, t, xh)); return s; };
      const m = MATH.layout(t.text, { size: k, tan: tan, wsp: t.wsp, track: t.track * k, pen: lv => penAt(t, lv) / t.nib, glyph: sh,
        raw: ch => KIT.glyphs[ch].s.map(s => K.centreline(s[1])), wide: ch => KIT.glyphs[ch].w, normal: c => (KIT.glyphs[c] ? c : K.normalize(c)) }, t.align, t.gap);
      const wide = m.r - m.l, tall = m.bottom - m.top;
      return { math: m.items, lines: [], shapes: shapes, ok: wide <= W + 0.05 && tall <= H + 0.05, xh: xh,
        x: t.align === 'left' ? -m.l : t.align === 'right' ? W - m.r : (W - m.l - m.r) / 2, y: (t.valign === 'top' ? 0 : t.valign === 'bottom' ? H - tall : (H - tall) / 2) - m.top };
    }
    function layoutAt(t, xh) {
      if (t.math) return mathAt(t, xh);
      const k = xh / 5, R = room(t), W = R.w / t.nib, H = R.h / t.nib, shapes = new Map(), tan = Math.tan(t.slant * Math.PI / 180);
      const sh = ch => { let s = shapes.get(ch); if (!s) shapes.set(ch, s = shape(ch, t, xh)); return s; };
      const measure = str => {
        const cs = [...str], at = []; let x = 0, l = Infinity, r = -Infinity, up = 0, dn = 0;
        cs.forEach((ch, i) => {
          if (ch === ' ' || !KIT.glyphs[ch]) { x += t.wsp * k; return; }
          const s = sh(ch), more = i < cs.length - 1 ? (t.track + (t.kern[ch + cs[i + 1]] || 0)) * k : 0;
          at.push([ch, x]);
          l = Math.min(l, x + s.l); r = Math.max(r, x + s.r); up = Math.max(up, s.up); dn = Math.max(dn, s.dn);
          x += s.adv + more;
        });
        return at.length ? { at: at, w: x, l: l, r: r, up: up, dn: Math.max(0, dn) } : { at: at, w: 0, l: 0, r: 0, up: xh, dn: 0 };
      };
      const wrap = limit => {
        const lines = [];
        const step = indents(t);
        plain(t.text).forEach((p, n) => {
          const inset = step[n] * t.wsp * k; let cur = '';
          if (t.code) { lines.push([p, inset]); return; }
          /* "..." and the sign that ends a proof stay with the word beside them */
          p.replace(/^\.\.\. /, '...\u00a0').replace(/ (\.\.\.|∎)(?= |$)/g, '\u00a0$1').split(' ').filter(Boolean).forEach(w => {
            const next = cur ? cur + ' ' + w : w;
            if (cur) { const m = measure(next); if (m.r - m.l > limit - inset) { lines.push([cur, inset]); cur = w; return; } }
            cur = next;
          });
          lines.push([cur, inset]);
        });
        while (lines.length && !lines[lines.length - 1][0]) lines.pop();
        while (lines.length && !lines[0][0]) lines.shift();
        return lines.map(l => Object.assign(measure(l[0]), { inset: l[1] }));
      };
      let lines, L, Rt, limit = W;
      /* lines that each fit can still stand wider together, one leaning out left and one right: wrap again, tighter */
      for (let i = 0; i < 4; i++) {
        lines = wrap(limit); L = 0; Rt = 0;
        if (!lines.length) return { lines: [], ok: true, xh: xh };
        L = Infinity; Rt = -Infinity;
        lines.forEach(m => {
          m.x = t.align === 'left' ? m.inset : t.align === 'right' ? -m.w : -m.w / 2 - tan * xh / 2;
          if (m.at.length) { L = Math.min(L, m.x + m.l); Rt = Math.max(Rt, m.x + m.r); }
        });
        if (Rt - L <= W + 0.01) break;
        limit -= Rt - L - W;
      }
      const n = lines.length;
      let pitch = 1;
      for (let i = 1; i < n; i++) pitch = Math.max(pitch, lines[i - 1].dn + lines[i].up);
      pitch = Math.max(1, pitch + t.gap * k);
      const tall = lines[0].up + pitch * (n - 1) + lines[n - 1].dn, wide = Rt - L;
      let x0 = t.align === 'left' ? -L : t.align === 'right' ? W - Rt : W / 2;
      if (wide <= W) x0 = clamp(x0, -L, W - Rt); else x0 = (W - wide) / 2 - L;
      const y0 = (t.valign === 'top' ? 0 : t.valign === 'bottom' ? H - tall : (H - tall) / 2) + lines[0].up;
      lines.forEach((m, i) => { m.x += x0; m.y = y0 + i * pitch; });
      return { lines: lines, shapes: shapes, ok: wide <= W + 0.05 && tall <= H + 0.05, xh: xh };
    }
    /* "Fill the box": the largest letters, in tenths of a nib, at which every word fits with this pen */
    function layout(t) {
      if (!t.fit) return layoutAt(t, t.xh);
      let lo = XH_MIN * 10, hi = XH_MAX * 10, best = null;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1, L = layoutAt(t, mid / 10);
        if (L.ok) { best = L; lo = mid + 1; } else hi = mid - 1;
      }
      return best || layoutAt(t, XH_MIN);
    }

    /* ---------------- drawing ---------------- */
    const glyphs = new Map(), laid = new Map();
    function inked(Ps, nib, draft, botanical = false) {           // pen paths in mm -> the track a nib leaves along them, as an inline or solid, or the line down its middle
      const p = D(), color = TONES[p.tone];
      if (p.font === 'single') return K.centerLine(Ps, color, p.line);
      if (p.font === 'solid') { const H = [].concat(...Ps.map(P => K.nibHulls(P, nib))); return draft ? '<path d="' + K.polyD(H) + '" fill="' + color + '"/>' : K.solid(H, color); }
      if (!draft) return K.inline([].concat(...Ps.map(P => K.nibHulls(P, nib))), color, p.line, botanical ? { Ps, nib } : null);
      /* while a box is being dragged: the nib's track in ink, then a nib one line smaller all round in white */
      const c = 2 * p.line / nib, part = (k, th) => K.polyD([].concat(...Ps.map(P => K.nibSteps(P, nib, k, th))));
      return '<path d="' + part(1, K.NIB_THICK) + '" fill="' + color + '"/>' + (c < 1 ? '<path d="' + part(1 - c, Math.max(0, K.NIB_THICK - c)) + '" fill="#ffffff"/>' : '');
    }
    function glyphSvg(ch, t, xh, sh, draft) {
      const p = D(), key = [ch, t.nib, xh, t.tall, t.tail, t.ws, t.slant, p.tone, p.font, p.line, p.botanical, draft, S.angle].join('|');
      let s = glyphs.get(key);
      if (s == null) {
        s = inked(sh.Ps.map(P => P.map(q => [q[0] * t.nib, -q[1] * t.nib])), t.nib, draft, p.botanical);
        if (glyphs.size > 900) glyphs.clear();
        glyphs.set(key, s);
      }
      return s;
    }
    function wordsSvg(t, draft) {
      const L = layout(t), n = t.nib; let s = '';
      laid.set(t.id, L);
      L.lines.forEach(m => m.at.forEach(a => {
        s += '<g transform="translate(' + r2((m.x + a[1]) * n) + ' ' + r2(m.y * n) + ')">' + glyphSvg(a[0], t, L.xh, L.shapes.get(a[0]), draft) + '</g>';
      }));
      (L.math || []).forEach(a => {
        const pen = penAt(t, a.lv), at = '<g transform="translate(' + r2((L.x + a.x) * n) + ' ' + r2((L.y + a.y) * n) + ')">';
        s += at + (a.polys ? inked(a.polys.map(P => P.map(q => [q[0] * n, q[1] * n])), pen, draft) : glyphSvg(a.ch, Object.assign({}, t, { nib: pen }), L.xh, L.shapes.get(a.ch), draft)) + '</g>';
      });
      return '<g transform="' + turnOf(t) + '">' + s + '</g>';
    }
    /* from the corner of the page to where a box's words start, turned when they run up or down the side */
    function turnOf(t) {
      return t.dir === 'up' ? 'translate(' + r2(t.x + PAD) + ' ' + r2(t.y + t.h - PAD) + ') rotate(-90)' :
        t.dir === 'down' ? 'translate(' + r2(t.x + t.w - PAD) + ' ' + r2(t.y + PAD) + ') rotate(90)' : 'translate(' + r2(t.x + PAD) + ' ' + r2(t.y + PAD) + ')';
    }
    /* where the whole picture lies, in mm from the box's corner, before the box crops it */
    function pictureBox(t, im) {
      const k = (t.pfit === 'cover' ? Math.max : Math.min)(t.w / im.w, t.h / im.h) * t.zoom, w = im.w * k, h = im.h * k;
      return { x: (t.w - w) * t.px, y: (t.h - h) * t.py, w: w, h: h };
    }
    function pictureSvg(t) {
      const im = images.get(t.img);
      if (!im) return '';
      const b = pictureBox(t, im), id = 'crop-' + t.id;
      const at = 'x="' + r2(t.x + b.x) + '" y="' + r2(t.y + b.y) + '" width="' + r2(b.w) + '" height="' + r2(b.h) + '"';
      return '<clipPath id="' + id + '"><rect x="' + r2(t.x) + '" y="' + r2(t.y) + '" width="' + r2(t.w) + '" height="' + r2(t.h) + '"/></clipPath>' +
        '<g clip-path="url(#' + id + ')" data-picture="' + t.id + '">' + (im.alpha ? '' : '<rect ' + at + ' fill="#ffffff"/>') +
        '<image ' + at + ' preserveAspectRatio="none" opacity="' + r2(1 - t.light) + '" href="' + esc(im.src) + '"/></g>';
    }
    /* ---------------- the decoration layer ----------------
       The mask is what the page already holds: each line of words where its ink is, each picture, blank and part.
       A border round the whole page is not in the way: the decoration grows from just inside it. */
    function decoPaths(p, lay) {
      const c = p.deco, W = p.pw, H = p.ph, rects = [], paths = [];
      if (!hasOrnaments(p) || !W || !H) return paths;
      const frames = p.tiles.filter(t => t.type === 'none' && t.border && t.w >= 0.8 * W && t.h >= 0.8 * H).sort((a, b) => a.w * a.h - b.w * b.h), f = frames[0];
      const root = f && !Object.hasOwn(FL.PLATES, c.style) ? { x: f.x + 1.5, y: f.y + 1.5, w: f.w - 3, h: f.h - 3 } : { x: MARGIN + 1, y: MARGIN + 1, w: W - 2 * MARGIN - 2, h: H - 2 * MARGIN - 2 };
      let head = null;
      p.tiles.forEach(t => { if (t.border) paths.push(FL.frame(t)); });
      p.tiles.forEach(t => {
        if (frames.includes(t) && !Object.hasOwn(FL.PLATES, c.style)) return;
        if (t.type !== 'text') { rects.push({ x: t.x, y: t.y, w: t.w, h: t.h }); return; }
        if (!t.text.trim()) return;
        const L = lay(t), n = t.nib, ink = t.math || t.dir !== 'across' ? [] : L.lines.filter(m => m.at.length).map(m => ({ x: t.x + PAD + (m.x + m.l) * n, y: t.y + PAD + (m.y - m.up) * n, w: (m.r - m.l) * n, h: (m.up + m.dn) * n }));
        if (!ink.length) { rects.push({ x: t.x + PAD, y: t.y + PAD, w: t.w - 2 * PAD, h: t.h - 2 * PAD }); return; }
        ink.forEach(r => rects.push(r));
        const x0 = Math.min(...ink.map(r => r.x)), y0 = Math.min(...ink.map(r => r.y)), size = L.xh * n;
        if (!head || size > head.size) head = { size: size, box: t, ink: { x: x0, y: y0, w: Math.max(...ink.map(r => r.x + r.w)) - x0, h: Math.max(...ink.map(r => r.y + r.h)) - y0 } };
      });
      if (c.title && head) { const tf = FL.title(head); paths.push(...tf.paths); rects.push(...tf.rects); }
      const panels = p.tiles.filter(t => t.panel && !t.border);
      if (c.style !== 'none') {
        const items = panels.length > 1 ? panels : p.tiles.filter(t => !frames.includes(t) && !t.panel);
        paths.push(...FL.dividers(items, c, p.tiles));
      }
      return paths.concat(FL.build(Object.assign({ w: W, h: H, root, rects }, c)));
    }
    let decoKey = '', decoInk = '', decoTimer = 0;
    function decoSvg() {
      const p = D();
      if (!hasOrnaments(p)) return '';
      const { ink, profile } = p.deco, pen = FL.profilePen(profile, p.deco.pen);
      const paths = decoPaths(p, t => laid.get(t.id) || layout(t));
      const key = JSON.stringify([paths, ink, pen, p.font, p.tone, p.line, S.angle]);
      if (key !== decoKey) {
        decoKey = key;
        if (ink === 'faint') decoInk = paths.length ? K.centerLine(paths, BORDER_TRACE.color, BORDER_TRACE.width) : '';
        else if (ink === 'black') decoInk = paths.map(P => K.solid(K.nibHulls(P, pen), TONES.black)).join('');
        else decoInk = paths.map(P => inked([P], pen, false)).join('');
      }
      return decoInk;
    }
    function decoNow() { clearTimeout(decoTimer); const g = host && host.querySelector('[data-deco]'); if (g) { const s = decoSvg(); if (g.dataset.key !== decoKey || !s) { g.innerHTML = s; g.dataset.key = s ? decoKey : ''; } } }
    const decoSoon = () => { clearTimeout(decoTimer); decoTimer = setTimeout(decoNow, 220); };
    /* a template as a page of the workbook, to trace: everything on it one faint line, the thinnest, where the middle of the
       nib travels. The page being designed is left as it was. Gives the drawing and the pens the words are written with */
    function tracePage(raw, orient) {
      const was = S.poster, P = size(), p = cleanDesign(Object.assign(copy(facingWay(raw, orient)), { made: true, tone: 'light', font: 'single', line: 0.1 }));
      if (p.pw && p.ph && (p.pw !== P.w || p.ph !== P.h)) {
        const kx = P.w / p.pw, ky = P.h / p.ph;
        p.tiles.forEach(t => { t.x *= kx; t.w = Math.max(MIN, t.w * kx); t.y *= ky; t.h = Math.max(MIN, t.h * ky); });
      }
      p.pw = P.w; p.ph = P.h;
      S.poster = p;
      try {
        const body = p.tiles.map(t => tileSvg(t, false)).join('');
        const paths = decoPaths(p, t => laid.get(t.id) || layout(t)), deco = paths.length ? K.centerLine(paths, TONES.light, p.line) : '';   // the border too, whatever its own ink
        return { svg: deco + body, color: TONES.light, edge: MARGIN, pens: [...new Set(p.tiles.filter(t => t.type === 'text' && t.text.trim()).map(t => t.nib))].sort((x, y) => x - y) };
      } finally { p.tiles.forEach(t => laid.delete(t.id)); S.poster = was; }
    }
    function tileSvg(t, draft) {
      return t.type === 'text' ? wordsSvg(t, draft) : t.type === 'pic' ? pictureSvg(t) : '';
    }

    /* ---------------- pictures ----------------
       Kept in this browser (IndexedDB), never sent anywhere. The design holds only each picture's id. */
    const images = new Map();
    const store = mode => new Promise((ok, no) => {
      const q = indexedDB.open('ccpk-pictures', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('p');
      q.onerror = () => no(q.error);
      q.onsuccess = () => { const tx = q.result.transaction('p', mode); tx.oncomplete = () => q.result.close(); ok(tx.objectStore('p')); };
    });
    const ask = rq => new Promise((ok, no) => { rq.onsuccess = () => ok(rq.result); rq.onerror = () => no(rq.error); });
    async function loadPictures() {
      const used = new Set([].concat(D().tiles, ...S.presets.map(p => p.design.tiles)).map(t => t.img).filter(Boolean));
      try {
        const s = await store('readwrite'), keys = await ask(s.getAllKeys());
        for (const k of keys) { if (used.has(k)) images.set(k, await ask(s.get(k))); else s.delete(k); }
      } catch (e) { /* storage unavailable: pictures last until the page is closed */ }
      if (used.size && S.view === 'poster') mount();
    }
    function readImage(src) {
      return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('not a picture')); im.src = src; });
    }
    /* 300 dots per inch over the long side of a sheet is all a printer can use */
    async function addPicture(file, t) {
      const url = URL.createObjectURL(file);
      try {
        const im = await readImage(url), w0 = im.naturalWidth || 1200, h0 = im.naturalHeight || 1200, k = Math.min(1, 3400 / Math.max(w0, h0));
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
        let alpha = false;
        if (!/jpe?g/.test(file.type)) {
          const px = g.getImageData(0, 0, c.width, c.height).data;
          for (let i = 3; i < px.length && !alpha; i += 4) alpha = px[i] < 250;
        }
        const rec = { w: c.width, h: c.height, alpha: alpha, src: alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.93) };
        const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
        images.set(id, rec);
        try { (await store('readwrite')).put(rec, id); } catch (e) { /* kept for this visit only */ }
        Object.assign(t, PICTURE, { type: 'pic', img: id }); sel = t.id; commit(); mount();
      } catch (e) { say('That file could not be read as a picture. Try a JPEG or PNG.'); } finally { URL.revokeObjectURL(url); }
    }
    /* the PDF maker does not crop, so each picture goes in already cropped to its box, at 300 dots per inch */
    async function flattenPictures(svg) {
      for (const g of svg.querySelectorAll('[data-picture]')) {
        const t = tile(g.getAttribute('data-picture')), im = t && images.get(t.img);
        if (im) {
          const b = pictureBox(t, im), x = Math.max(0, b.x), y = Math.max(0, b.y), w = Math.min(t.w, b.x + b.w) - x, h = Math.min(t.h, b.y + b.h) - y, d = 300 / 25.4;
          const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d));
          const q = c.getContext('2d'); q.imageSmoothingQuality = 'high';
          if (!im.alpha) { q.fillStyle = '#ffffff'; q.fillRect(0, 0, c.width, c.height); }
          q.globalAlpha = 1 - t.light;
          q.drawImage(await readImage(im.src), (b.x - x) * d, (b.y - y) * d, b.w * d, b.h * d);
          const el = document.createElementNS('http://www.w3.org/2000/svg', 'image');
          Object.entries({ x: t.x + x, y: t.y + y, width: w, height: h, preserveAspectRatio: 'none', href: im.alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.93) }).forEach(a => el.setAttribute(a[0], a[1]));
          g.before(el);
        }
        g.remove();
      }
      svg.querySelectorAll('clipPath').forEach(c => c.remove());
    }

    /* ---------------- layouts, and the page's own size ---------------- */
    /* a picture or a blank that comes to the margin goes on to the edge of the paper */
    function bleed(t, w, h) {
      if (t.type === 'text' || t.border || t.panel) return t;
      const x = t.x < MARGIN + 0.5 ? 0 : t.x, y = t.y < MARGIN + 0.5 ? 0 : t.y, r = t.x + t.w > w - MARGIN - 0.5 ? w : t.x + t.w, b = t.y + t.h > h - MARGIN - 0.5 ? h : t.y + t.h;
      return Object.assign(t, { x: x, y: y, w: r1(r - x), h: r1(b - y) });
    }
    function applyLayout(key) {
      const p = D(), P = size(), L = LAYOUTS[key] || LAYOUTS.meme, W = P.w - 2 * MARGIN, H = P.h - 2 * MARGIN;
      const all = p.tiles.filter(t => t.type === 'text'), pics = p.tiles.filter(t => t.type === 'pic' && t.img), style = {};
      if (all.length) STYLE.forEach(k => { style[k] = all[0][k]; });
      /* your own words move to the new layout, to the boxes read across first, then the sides; sample words are replaced */
      const own = all.filter(t => t.text.trim() && !SAMPLES.has(t.text)), slots = L.t.filter(a => a[0] === 'text');
      const words = new Map(slots.slice().sort((a, b) => !!a[5] - !!b[5]).map((a, i) => [a, own[i]]));
      let i = 0;
      p.tiles = L.t.map(a => {
        const at = { type: a[0], x: r1(MARGIN + a[1] * W), y: r1(MARGIN + a[2] * H), w: r1(a[3] * W), h: r1(a[4] * H) };
        if (a[0] === 'text') { const n = i++; return cleanTile(Object.assign({ nib: S.pen, slant: S.slant }, style, { text: own.length ? '' : L.w[n] }, words.get(a), at, { dir: a[5] || 'across', border: false })); }
        return bleed(cleanTile(pics.length ? Object.assign({}, pics.shift(), at, { type: 'pic' }) : at), P.w, P.h);
      });
      p.made = true; p.pw = P.w; p.ph = P.h;
      sel = (p.tiles.find(t => t.type === 'text') || p.tiles[0]).id;
    }
    /* full black solid means black: a gray can still be picked afterward, and leaving solid brings the old color back */
    let toneWas = '';
    function setFont(v) {
      const p = D();
      if (!FONTS[v] || v === p.font) return;
      if (v === 'solid') { toneWas = p.tone; p.tone = 'black'; }
      else if (p.font === 'solid' && toneWas) { if (p.tone === 'black') p.tone = toneWas; toneWas = ''; }
      p.font = v;
    }
    /* a preset replaces the whole page, words and all; Undo brings the old one back */
    function applyDesign(d) {
      ensure();
      const font = D().font;
      S.poster = cleanDesign(Object.assign(copy(d), { made: true, link: D().link, snap: D().snap, deco: keepsDeco(d) ? d.deco : D().deco }));
      if (D().font === 'inline') setFont(font);   // the font type stays while you try templates, unless a design was saved with its own
      sel = (D().tiles.find(t => t.type === 'text') || D().tiles[0] || { id: '' }).id;
      ensure();
    }
    /* the same design on the page turned the other way. Boxes keep to the margins. Room for a painting beside the
       words becomes room above them, and back again. Letters of a set size shrink if they no longer fit. */
    function turn(raw, orient) {
      const d = cleanDesign(copy(raw)), W = d.pw, H = d.ph;
      if (d.orient === orient || !W || !H) return d;
      d.orient = orient; d.pw = H; d.ph = W;
      const IN = (w, h) => ({ x: MARGIN, y: MARGIN, w: w - 2 * MARGIN, h: h - 2 * MARGIN }), A = IN(W, H), B = IN(H, W);
      const move = (t, a, b) => {
        const kx = b.w / a.w, ky = b.h / a.h;
        t.w = r1(clamp(t.w * kx, MIN, d.pw)); t.h = r1(clamp(t.h * ky, MIN, d.ph));
        t.x = r1(clamp(b.x + (t.x - a.x) * kx, 0, d.pw - t.w)); t.y = r1(clamp(b.y + (t.y - a.y) * ky, 0, d.ph - t.h));
      };
      if (stackPanels(d, A, B, move)) return thinner(d, true);
      const art = d.tiles.filter(t => t.type !== 'text' && !t.border), words = d.tiles.filter(t => !art.includes(t)), wide = orient === 'portrait';
      const [x, y, w, h] = wide ? ['x', 'y', 'w', 'h'] : ['y', 'x', 'h', 'w'];   // x, w: the way the painting and the words share the old page
      const a = art[0], lo = Math.min(...words.map(t => t[x])), hi = Math.max(...words.map(t => t[x] + t[w]));
      if (art.length === 1 && words.length && words.every(t => t.type === 'text' && t.dir === 'across') && a[h] > 0.8 * A[h] && a[w] < 0.7 * A[w] && (lo >= a[x] + a[w] - 0.7 || hi <= a[x] + 0.7)) {
        // A painting normally bleeds to the edge. Keep the decorated margin
        // when rotating a split picture-and-quotation layout.
        if (Object.hasOwn(FL.PLATES, d.deco.style)) {
          const inset = Math.min(12, Math.min(B.w, B.h) / 6);
          B.x += inset; B.y += inset;
          B.w -= 2 * inset; B.h -= 2 * inset;
        }
        const first = lo > a[x], part = r1(B[w === 'w' ? 'h' : 'w'] * a[w] / A[w]), gap = MARGIN, all = B[w === 'w' ? 'h' : 'w'], rest = all - part - gap;
        const slot = (from, len) => (wide ? { x: B.x, y: B.y + from, w: B.w, h: len } : { x: B.x + from, y: B.y, w: len, h: B.h });
        const top = Math.min(...words.map(t => t[y])), end = Math.max(...words.map(t => t[y] + t[h]));
        const was = wide ? { x: lo, y: top, w: hi - lo, h: end - top } : { x: top, y: lo, w: end - top, h: hi - lo };
        words.forEach(t => move(t, was, slot(first ? part + gap : 0, rest)));
        Object.assign(a, slot(first ? 0 : rest + gap, part));
      } else d.tiles.forEach(t => move(t, A, B));
      d.tiles.forEach(t => bleed(t, d.pw, d.ph));
      d.tiles.forEach((t, i) => {
        if (t.type !== 'text' || t.fit) return;
        const was = cleanTile(raw.tiles[i]);
        if (t.gap < 0 && layoutAt(t, t.xh).lines.length > layoutAt(was, was.xh).lines.length) t.gap = WORDS.gap;   // lines set close by eye would run into each other once they break elsewhere
        if (!layoutAt(t, t.xh).ok) t.xh = Math.min(t.xh, layout(Object.assign({}, t, { fit: true })).xh);
      });
      return thinner(d);
    }
    /* words that no longer fit their box at any size this pen can write get a finer pen */
    function thinner(d, again) {
      d.tiles.forEach(t => { if (t.type === 'text' && t.text.trim()) {
        while (t.nib > 0.5 && !layout(t).ok) t.nib = Math.max(0.5, r1(Math.min(t.nib - 0.1, t.nib * 0.88)));
        if (!t.fit) return;
        const L = layout(t);
        if (L.ok && (L.xh < 4 || (again && L.xh > 11))) t.nib = clamp(r1(t.nib * L.xh / 6), 0.5, 10);
        while (t.nib > 0.5 && !layout(t).ok) t.nib = Math.max(0.5, r1(t.nib - 0.1));
      } });
      return d;
    }
    /* parts that stand side by side, equal and boxed, stack when the page is stood up, and come back beside each other
       when it is laid down. In a wide part the heading goes to the left of what it heads; in a tall one, above it. */
    function stackPanels(d, A, B, move) {
      const same = (a, b) => Math.abs(a - b) < 0.7, up = d.orient === 'portrait', [y, w, h] = up ? ['y', 'w', 'h'] : ['x', 'w', 'h'];
      const boxed = d.tiles.filter(t => t.border || t.panel), first = boxed.find(a => boxed.filter(b => same(a[y], b[y]) && same(a.w, b.w) && same(a.h, b.h)).length > 1);
      if (!first) return false;
      const row = boxed.filter(b => same(first[y], b[y]) && same(first[w], b[w]) && same(first[h], b[h])), n = row.length;
      const inside = row.map(p => d.tiles.filter(t => t !== p && !row.includes(t) && t.x + t.w / 2 > p.x && t.x + t.w / 2 < p.x + p.w && t.y + t.h / 2 > p.y && t.y + t.h / 2 < p.y + p.h));
      const x0 = Math.min(...row.map(p => p.x)), y0 = Math.min(...row.map(p => p.y)), all = { type: 'none', x: x0, y: y0, w: Math.max(...row.map(p => p.x + p.w)) - x0, h: Math.max(...row.map(p => p.y + p.h)) - y0 };
      const order = row.map((p, i) => i).sort((a, b) => row[a].x - row[b].x || row[a].y - row[b].y), was = row.map(p => ({ x: p.x, y: p.y, w: p.w, h: p.h })), held = new Set([].concat(row, ...inside));
      d.tiles.forEach(t => { if (!held.has(t)) move(t, A, B); });
      move(all, A, B);
      const gap = 5, lw = up ? all.w : (all.w - gap * (n - 1)) / n, lh = up ? (all.h - gap * (n - 1)) / n : all.h;
      order.forEach((i, at) => {
        const to = { x: all.x + (up ? 0 : at * (lw + gap)), y: all.y + (up ? at * (lh + gap) : 0), w: lw, h: lh }, W2 = inside[i].filter(t => t.type === 'text');
        const put = (t, X, Y, wd, ht) => Object.assign(t, { x: r1(X), y: r1(Y), w: r1(wd), h: r1(ht) });
        const hd = W2.sort((a, b) => (Math.abs(a.y - b.y) > 0.7 ? a.y - b.y : a.x - b.x))[0], bodies = W2.slice(1);
        if (bodies.length && inside[i].length === W2.length) {
          const from = { x: Math.min(...bodies.map(b => b.x)), y: Math.min(...bodies.map(b => b.y)) };
          from.w = Math.max(...bodies.map(b => b.x + b.w)) - from.x; from.h = Math.max(...bodies.map(b => b.y + b.h)) - from.y;
          const column = bodies.length > 1 && bodies.every(b => same(b.x, bodies[0].x) && same(b.w, bodies[0].w));
          /* boxes one under another share the height by what they hold, at the new width: a formula by its lines, words by where they wrap */
          const holds = b => (b.math ? b.text.split('\n').reduce((s, l) => s + (/\\(frac|int|lim|sum)/.test(l) ? 2.1 : 1.15), 0) : Math.ceil(b.text.length / (body.w / 5.2)) * 0.75);
          const body = {}, spread = () => {
            if (!column) { bodies.forEach(b => move(b, from, body)); return; }
            const all = bodies.reduce((s, b) => s + holds(b), 0); let y = body.y;
            bodies.forEach(b => { const ht = body.h * holds(b) / all; put(b, body.x, y, body.w, ht); y += ht; });
          };
          if (lw > lh * 1.5) { put(hd, to.x + 2, to.y + 2, lw * 0.3 - 2, lh - 4); put(body, to.x + lw * 0.3, to.y + 2, lw * 0.7 - 2, lh - 4); spread(); }
          else { put(hd, to.x + 2, to.y + 2, lw - 4, lh * 0.15); put(body, to.x + 2, to.y + 3 + lh * 0.15, lw - 4, lh * 0.85 - 5); spread(); }
        } else inside[i].forEach(t => move(t, was[i], to));
        put(row[i], to.x, to.y, to.w, to.h);
      });
      return true;
    }
    /* a template each way, made once */
    const turns = new WeakMap();
    function facingWay(raw, orient) {
      if (!orient || raw.orient === orient) return raw;
      if (!turns.has(raw)) turns.set(raw, turn(raw, orient));
      return turns.get(raw);
    }
    /* turn the page being worked on; turning straight back brings back exactly what was there */
    let before = null;
    function turnPage(orient) {
      ensure();
      if (D().orient === orient) return;
      const at = D().tiles.findIndex(t => t.id === sel), now = copy(D()), back = before && before.after === JSON.stringify(D());
      S.poster = back ? cleanDesign(before.was) : turn(D(), orient);
      ensure();
      before = { was: now, after: JSON.stringify(D()) };
      sel = (D().tiles[at] || { id: '' }).id;
    }
    const role = r => D().tiles.find(t => t.role === r);
    const hasRoles = () => !!(role('quote') && role('by'));
    /* a quote in its box and its author in theirs; a long attribution breaks after the name */
    function fillRoles(text, by) {
      role('quote').math = role('by').math = false;
      role('quote').text = text;
      role('by').text = by && by.length > 30 ? by.replace(/,\s+/, ',\n') : by || '';
    }
    /* the first visit gets a layout; a new paper size or orientation stretches the boxes to it */
    function ensure() {
      const p = D(), P = size();
      if (!p.made) applyLayout('meme');
      if (p.pw !== P.w || p.ph !== P.h) {
        const kx = P.w / (p.pw || P.w), ky = P.h / (p.ph || P.h);
        p.tiles.forEach(t => { t.x *= kx; t.w = Math.max(MIN, t.w * kx); t.y *= ky; t.h = Math.max(MIN, t.h * ky); });
        p.pw = P.w; p.ph = P.h;
      }
      if (sel && !tile(sel)) sel = '';
      if (!last) last = JSON.stringify(p);
    }
    function sheet() {
      ensure();
      const P = size();
      return '<div class="sheet poster-sheet" style="--pw:' + P.w + 'mm;--ph:' + P.h + 'mm;--ratio:' + P.w / P.h + '"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + P.w + ' ' + P.h +
        '" width="' + P.w + 'mm" height="' + P.h + 'mm" role="img" aria-label="Your page design"><rect width="' + P.w + '" height="' + P.h + '" fill="#ffffff"/>' +
        (tiles => '<g data-deco="">' + decoSvg() + '</g>' + tiles)(D().tiles.map(t => '<g data-tile="' + t.id + '">' + tileSvg(t, false) + '</g>').join('')) + '</svg></div>';
    }

    /* ---------------- history ---------------- */
    function commit() {
      const now = JSON.stringify(D());
      if (now !== last) { undo.push(last); if (undo.length > 100) undo.shift(); redo = []; last = now; }
      K.save();
    }
    function travel(from, to) {
      if (!from.length) return;
      const at = D().tiles.findIndex(t => t.id === sel);
      to.push(last); last = from.pop();
      S.poster = cleanDesign(JSON.parse(last)); last = JSON.stringify(D());
      sel = (D().tiles[at] || { id: '' }).id;
      K.render();
    }

    /* ---------------- the page on screen: boxes to drag over the drawing ---------------- */
    const $ = s => document.querySelector(s);
    let host = null, layer = null, frame = null, guides = null;
    const say = s => { const n = $('#ps-say'); if (n) n.textContent = s; };
    const pct = (v, all) => (100 * v / all) + '%';
    function put(el, t) { const P = size(); el.style.left = pct(t.x, P.w); el.style.top = pct(t.y, P.h); el.style.width = pct(t.w, P.w); el.style.height = pct(t.h, P.h); }
    const covered = t => D().tiles.some(o => o !== t && o.type !== 'none' && o.x + o.w / 2 > t.x && o.x + o.w / 2 < t.x + t.w && o.y + o.h / 2 > t.y && o.y + o.h / 2 < t.y + t.h);
    const boxLabel = t => (t.type === 'none' ? covered(t) ? '' : 'Blank, ' + mm(t.w) + ' × ' + mm(t.h) : t.type === 'pic' && !images.has(t.img) ? 'Choose or drop a picture' : t.type === 'text' && !t.text.trim() ? 'Type your words' : '');
    function boxes() {
      layer.querySelectorAll('.pbox').forEach(b => b.remove());
      D().tiles.forEach((t, i) => {
        const b = document.createElement('div');
        b.className = 'pbox is-' + t.type; b.dataset.box = t.id; b.tabIndex = 0; b.setAttribute('role', 'button');
        b.setAttribute('aria-label', 'Box ' + (i + 1) + ', ' + TYPES[t.type] + (t.type === 'text' ? ': ' + K.clip(K.normalize(t.text), 40) : ''));
        b.innerHTML = '<span></span>';
        layer.insertBefore(b, guides);
      });
      place();
    }
    function place() {
      D().tiles.forEach(t => { const b = layer.querySelector('[data-box="' + t.id + '"]'); if (b) { put(b, t); b.classList.toggle('is-on', t.id === sel); b.firstChild.textContent = boxLabel(t); } });
      const t = tile(sel);
      frame.hidden = !t;
      if (t) { put(frame, t); frame.querySelector('.psize').textContent = mm(t.w) + ' × ' + mm(t.h); }
    }
    /* redraw these boxes only */
    function draw(list, draft) {
      (list || D().tiles).forEach(t => { const g = host.querySelector('[data-tile="' + t.id + '"]'); if (g) g.innerHTML = tileSvg(t, draft); });
      place();
      if (!draft) decoSoon();   // the decoration follows the words, a moment after them
    }
    function select(id) { if (sel !== id) { sel = id; place(); sync(); } }
    /* after a box is added, removed or restacked the page is drawn again; the focus stays on the box */
    function mount() {
      const box = $('#sheets');
      box.innerHTML = sheet();
      attach();
    }
    function attach() {
      host = $('#sheets .poster-sheet');
      layer = document.createElement('div'); layer.className = 'player ui';
      layer.innerHTML = '<div class="pguides"></div><div class="pframe" hidden><b class="psize"></b>' +
        ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(h => '<i data-h="' + h + '"></i>').join('') + '</div>';
      host.appendChild(layer);
      if (!$('#ps-kind').options.length) fillPresets();                 // drawn when the designer is first opened, not with every page of the kit
      guides = layer.querySelector('.pguides'); frame = layer.querySelector('.pframe');
      layer.addEventListener('pointerdown', startDrag);
      layer.addEventListener('focusin', e => { const b = e.target.closest('.pbox'); if (b) select(b.dataset.box); });
      layer.addEventListener('dblclick', () => { const t = tile(sel); if (t && t.type === 'text') { const a = $('#ps-text'); a.focus(); a.select(); } else if (t) $('#ps-file').click(); });
      layer.addEventListener('keydown', onBoxKey);
      layer.addEventListener('dragover', e => e.preventDefault());
      layer.addEventListener('drop', e => {
        e.preventDefault();
        const f = [...e.dataTransfer.files].find(x => /^image\//.test(x.type)), b = e.target.closest('.pbox');
        if (f) addPicture(f, b ? tile(b.dataset.box) : pictureTarget());
      });
      boxes(); sync();
    }
    /* where a pasted or dropped picture goes: the chosen box unless it holds words, else the first free one, else a new one */
    function pictureTarget() {
      const t = tile(sel), free = t && t.type !== 'text' ? t : D().tiles.find(x => x.type !== 'text');
      return free || newTile('pic');
    }
    function newTile(type) {
      const P = size(), n = D().tiles.length % 5, w = r1(P.w * 0.5), h = r1(P.h * 0.18), like = D().tiles.find(t => t.type === 'text');
      const style = {}; if (like) STYLE.forEach(k => { style[k] = like[k]; });
      const t = cleanTile(Object.assign({ nib: S.pen, slant: S.slant }, style, { type: type, text: type === 'text' ? 'Your words' : '', x: r1((P.w - w) / 2 + n * 4), y: r1((P.h - h) / 2 + n * 4), w: w, h: h }));
      D().tiles.push(t);
      return t;
    }

    /* edges that touch, so that dragging one line between boxes moves every box on it. From the dragged edge, take
       each box facing it across the line, then each box facing that one, until no more are found. */
    function facing(axis, t, side) {
      const a = axis, s = axis === 'x' ? 'w' : 'h', b = axis === 'x' ? 'y' : 'x', q = axis === 'x' ? 'h' : 'w', at = side ? t[a] + t[s] : t[a];
      const set = [{ t: t, side: side }];
      if (!D().link) return set;
      for (let i = 0; i < set.length; i++) {
        D().tiles.forEach(o => {
          if (set.some(m => m.t === o)) return;
          const m = set[i], edge = m.side ? o[a] : o[a] + o[s];
          if (Math.abs(edge - at) < 0.7 && Math.min(o[b] + o[q], m.t[b] + m.t[q]) - Math.max(o[b], m.t[b]) > 0.5) set.push({ t: o, side: m.side ? 0 : 1 });
        });
      }
      return set;
    }
    function snapLines(axis, skip) {
      const P = size(), all = axis === 'x' ? P.w : P.h, s = axis === 'x' ? 'w' : 'h', out = [0, MARGIN, all / 2, all - MARGIN, all];
      D().tiles.forEach(t => { if (!skip.includes(t)) out.push(t[axis], t[axis] + t[s], t[axis] + t[s] / 2); });
      return out;
    }
    const nearest = (v, lines, tol) => lines.reduce((best, l) => (Math.abs(l - v) <= tol && (best == null || Math.abs(l - v) < Math.abs(best - v)) ? l : best), null);
    function showGuides(gx, gy) {
      const P = size();
      guides.innerHTML = (gx == null ? '' : '<i style="left:' + pct(gx, P.w) + ';top:0;bottom:0;width:1px"></i>') + (gy == null ? '' : '<i style="top:' + pct(gy, P.h) + ';left:0;right:0;height:1px"></i>');
    }
    let drag = null;
    function startDrag(e) {
      if (e.button) return;
      const h = e.target.dataset.h, b = e.target.closest('.pbox');
      if (!h && !b) { select(''); return; }
      if (b) { select(b.dataset.box); b.focus({ preventScroll: true }); }
      e.preventDefault();
      const t = tile(sel), k = size().w / host.getBoundingClientRect().width;
      drag = { t: t, h: h || '', k: k, px: e.clientX, py: e.clientY, was: copy({ x: t.x, y: t.y, w: t.w, h: t.h }), moved: false, sets: {} };
      if (h) {
        if (/[ew]/.test(h)) drag.sets.x = facing('x', t, h.includes('e') ? 1 : 0);
        if (/[ns]/.test(h)) drag.sets.y = facing('y', t, h.includes('s') ? 1 : 0);
        ['x', 'y'].forEach(a => (drag.sets[a] || []).forEach(m => { m.lo = m.t[a]; m.hi = m.t[a] + m.t[a === 'x' ? 'w' : 'h']; }));
      }
      layer.setPointerCapture(e.pointerId);
      layer.onpointermove = moveDrag; layer.onpointerup = layer.onpointercancel = endDrag;
    }
    let queued = false, changed = [];
    function drawSoon(list) {
      changed = list;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; if (drag) draw(changed, true); });
    }
    function moveDrag(e) {
      const d = drag, P = size(), t = d.t, dx = (e.clientX - d.px) * d.k, dy = (e.clientY - d.py) * d.k, tol = D().snap && !e.altKey ? 7 * d.k : -1;
      if (!d.moved && Math.hypot(e.clientX - d.px, e.clientY - d.py) < 3) return;
      d.moved = true; layer.classList.add('is-dragging');
      const shown = { x: null, y: null };
      if (!d.h) {
        [['x', 'w', P.w, dx], ['y', 'h', P.h, dy]].forEach(([a, s, all, dv]) => {
          const lines = snapLines(a, [t]); let v = d.was[a] + dv, off = null;
          [0, t[s] / 2, t[s]].forEach(o => { const l = nearest(v + o, lines, tol); if (l != null && (off == null || Math.abs(l - v - o) < Math.abs(off))) { off = l - v - o; shown[a] = l; } });
          t[a] = r1(clamp(v + (off || 0), 0, Math.max(0, all - t[s])));
        });
        drawSoon([t]);
      } else {
        const touched = new Set([t]);
        [['x', 'w', P.w, dx], ['y', 'h', P.h, dy]].forEach(([a, s, all, dv]) => {
          const set = d.sets[a]; if (!set) return;
          let v = (set[0].side ? set[0].hi : set[0].lo) + dv;
          const l = nearest(v, snapLines(a, set.map(m => m.t)), tol); if (l != null) { v = l; shown[a] = l; }
          v = clamp(v, 0, all);
          set.forEach(m => { v = m.side ? Math.max(v, m.lo + MIN) : Math.min(v, m.hi - MIN); });
          v = r1(v);
          set.forEach(m => { if (m.side) m.t[s] = r1(v - m.t[a]); else { m.t[a] = v; m.t[s] = r1(m.hi - v); } touched.add(m.t); });
        });
        drawSoon([...touched]);
      }
      showGuides(shown.x, shown.y);
      syncSize();
    }
    function endDrag() {
      const moved = drag && drag.moved;
      drag = null; layer.onpointermove = layer.onpointerup = layer.onpointercancel = null;
      layer.classList.remove('is-dragging'); showGuides(null, null);
      if (moved) { draw(); commit(); sync(); }
    }
    function onBoxKey(e) {
      const t = tile(sel); if (!t || e.metaKey || e.ctrlKey) return;
      const P = size(), step = e.shiftKey ? 5 : 1, go = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (go) { e.preventDefault(); t.x = r1(clamp(t.x + go[0], 0, Math.max(0, P.w - t.w))); t.y = r1(clamp(t.y + go[1], 0, Math.max(0, P.h - t.h))); draw([t]); commit(); syncSize(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); act.remove(); }
      else if (e.key === 'Enter' && t.type === 'text') { e.preventDefault(); $('#ps-text').focus(); }
      else if (e.key === 'Escape') select('');
    }

    /* ---------------- the panel ---------------- */
    const k5 = t => ((laid.get(t.id) || {}).xh || t.xh) / 5;
    const signed = v => (v > 0.04 ? '+' : '') + mm(v);
    /* [value, label, step, what it reads] */
    const SLIDERS = [
      ['xh', 'Letter size', 0.1, t => r1(5 * k5(t)).toFixed(1) + ' nibs, ' + mm(5 * k5(t) * t.nib)],
      ['tall', 'Tall letters', 0.05, t => mm((5 + 4 * t.tall) * k5(t) * t.nib) + ' high'],
      ['tail', 'Tails', 0.05, t => mm(4 * t.tail * k5(t) * t.nib) + ' deep'],
      ['ws', 'Letter width', 0.01, t => Math.round(t.ws * 100) + '%'],
      ['track', 'Letter spacing', 0.1, t => signed(t.track * k5(t) * t.nib)],
      ['wsp', 'Word spacing', 0.1, t => mm(t.wsp * k5(t) * t.nib)],
      ['gap', 'Line spacing', 0.1, t => signed(t.gap * k5(t) * t.nib)],
      ['slant', 'Slant', 1, t => t.slant + '°']
    ];
    const PSLIDERS = [['zoom', 'Zoom', 0.01, t => Math.round(t.zoom * 100) + '%'], ['px', 'Left to right', 0.01, t => Math.round(t.px * 100) + '%'],
      ['py', 'Top to bottom', 0.01, t => Math.round(t.py * 100) + '%'], ['light', 'Lighten', 0.05, t => Math.round(t.light * 100) + '%']];
    const thumb = L => '<svg viewBox="0 0 34 44" aria-hidden="true"><rect x=".5" y=".5" width="33" height="43" rx="2"/>' + L.t.map(a => {
      const x = 4 + a[1] * 26, y = 4 + a[2] * 36, w = a[3] * 26, h = a[4] * 36;
      if (a[0] !== 'text') return '<rect class="p" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
      const tallBox = a[5], n = L.t.length === 1 ? 4 : a[4] > 0.5 && !tallBox ? 5 : 1;
      return tallBox ? '<path class="t" d="M' + (x + w / 2) + ' ' + (y + 2) + 'v' + (h - 4) + '"/>' :
        Array.from({ length: n }, (_, i) => '<path class="t" d="M' + (x + 3) + ' ' + (y + h * (i + 1) / (n + 1)) + 'h' + (w - 6) + '"/>').join('');
    }).join('') + '</svg>';
    /* a template's own page, small, written with the same broad nib as the page itself: thick and thin at 45 degrees.
       Each is painted when it comes into view, so a long list opens at once. */
    const waiting = [], painted = new WeakMap(), SHARP = 2.4;      // SHARP: canvas dots for each dot of the picture
    let watcher = null;
    function presetThumb(raw) {
      const id = waiting.push(raw) - 1, wide = raw.pw || (raw.orient === 'portrait' ? 215.9 : 279.4), tall = raw.ph || (raw.orient === 'portrait' ? 279.4 : 215.9);
      return '<canvas data-thumb="' + id + '" width="' + Math.round(116 * SHARP * wide / tall) + '" height="' + Math.round(116 * SHARP) + '" aria-hidden="true"></canvas>';
    }
    function paintThumb(c) {
      const raw = waiting[+c.dataset.thumb]; if (!raw) return;
      let d = painted.get(raw); if (!d) painted.set(raw, d = cleanDesign(raw));
      const g = c.getContext('2d'), z = c.width / d.pw;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
      d.tiles.forEach(t => {
        g.setTransform(z, 0, 0, z, 0, 0);
        if (t.type !== 'text') {
          if (!t.panel && !t.border) { g.fillStyle = '#e7e3fb'; g.fillRect(t.x, t.y, t.w, t.h); }
          return;
        }
        if (t.dir === 'up') { g.translate(t.x + PAD, t.y + t.h - PAD); g.rotate(-Math.PI / 2); } else if (t.dir === 'down') { g.translate(t.x + t.w - PAD, t.y + PAD); g.rotate(Math.PI / 2); } else g.translate(t.x + PAD, t.y + PAD);
        const L = layout(t), n = t.nib; g.fillStyle = '#111111'; g.beginPath();
        /* the nib's track; a hairline too fine for the screen is kept at about a dot */
        const ink = (P, k, x, y, up, pen) => K.nibSteps(P.map(q => [x + q[0] * k, y + up * q[1] * k]), pen, 1, clamp(0.9 / (pen * z), K.NIB_THICK, 0.4)).forEach(H => { H.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); });
        L.lines.forEach(m => m.at.forEach(a => L.shapes.get(a[0]).Ps.forEach(P => ink(P, n, (m.x + a[1]) * n, m.y * n, -1, n))));
        (L.math || []).forEach(a => {
          const x = (L.x + a.x) * n, y = (L.y + a.y) * n, pen = penAt(t, a.lv);
          if (a.polys) a.polys.forEach(P => ink(P, n, x, y, 1, pen)); else L.shapes.get(a.ch).Ps.forEach(P => ink(P, a.k || n, x, y, -1, pen));
        });
        g.fill();
      });
      if (hasOrnaments(d)) {
        g.setTransform(z, 0, 0, z, 0, 0); g.beginPath();
        const { ink, profile } = d.deco, pen = FL.profilePen(profile, d.deco.pen), paths = decoPaths(d, layout);
        if (ink === 'faint') {
          g.strokeStyle = BORDER_TRACE.color;
          g.lineWidth = BORDER_TRACE.width;
          g.lineCap = g.lineJoin = 'round';
          paths.forEach(P => P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        } else {
          g.fillStyle = ink === 'black' ? TONES.black : '#111111';
          const thickness = ink === 'black' ? K.NIB_THICK : clamp(0.9 / (pen * z), K.NIB_THICK, 0.5);
          paths.forEach(P => K.nibSteps(P, pen, 1, thickness).forEach(H => {
            H.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
            g.closePath();
          }));
          g.fill();
        }
      }
    }
    function paint(where) {
      const all = where.querySelectorAll('canvas[data-thumb]');
      if (watcher == null) watcher = window.IntersectionObserver ? new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { watcher.unobserve(e.target); paintThumb(e.target); } }), { rootMargin: '300px' }) : false;
      all.forEach(c => (watcher ? watcher.observe(c) : paintThumb(c)));
    }
    /* the templates, filed under tabs: the kit's groups in the order they come in presets.js, then yours, then all of them */
    const ALL = 'All', YOURS = 'Yours', ROOM = 'Blank layouts', groupOf = p => p.group || 'More';
    /* the kinds of page, for the list on the front page and the one in the designer */
    const SHELVES = [['Signs, quotes and art', /^(Signs|Decorated signs|Quotes|Mark Twain|Gen Z slang|Gen X slang|Blank layouts|Yours)$/], ['The great works', /^\d\. /], ['Side by side, and Lean', /^(Side by side|Lean)/], ['Formulas and proofs', /./]];
    const kinds = () => [...new Set(PRESETS.map(groupOf))].map(g => ({ name: g, n: PRESETS.filter(p => groupOf(p) === g).length })).concat({ name: ROOM, n: Object.keys(LAYOUTS).length }, S.presets.length ? { name: YOURS, n: S.presets.length } : []);
    function kindOptions(all) {
      const left = kinds();
      return SHELVES.map(([label, is]) => {
        const here = left.filter(k => is.test(k.name)); here.forEach(k => left.splice(left.indexOf(k), 1));
        return '<optgroup label="' + label + '">' + here.map(k => '<option value="' + esc(k.name) + '">' + esc(k.name) + ' (' + k.n + ')</option>').join('') + '</optgroup>';
      }).join('') + (all ? '<option value="' + ALL + '">Everything (' + (PRESETS.length + S.presets.length) + ')</option>' : '');
    }
    let from = null;                           // the kit's template this page was loaded from, while it is unchanged: a link can then name it
    let tab = '', way = '';                    // way: '' shows each template as designed, or all of them 'landscape' or 'portrait'
    /* the main words, ready to change */
    function chooseMain() { const W = D().tiles.filter(t => t.type === 'text'), area = t => t.w * t.h; if (W.length) sel = W.reduce((a, b) => (area(b) > area(a) ? b : a)).id; }
    function fillPresets() {
      const all = PRESETS.map((p, i) => ({ p: p, i: i, own: false, g: groupOf(p) })).concat(S.presets.map((p, i) => ({ p: p, i: i, own: true, g: YOURS })));
      const tabs = [...new Set(all.map(o => o.g))].concat(ALL, ROOM), find = $('#ps-tfind').value.trim().toLowerCase();
      if (!tabs.includes(tab)) tab = tabs[0];
      const words = o => [o.p.name, o.g].concat(o.p.design.tiles.map(t => t.text || '')).join(' ').replace(/’/g, "'").replace(/\s+/g, ' ').toLowerCase();
      const shown = all.filter(o => (find ? words(o).includes(find.replace(/’/g, "'")) : tab === ALL || o.g === tab));
      $('#ps-kind').innerHTML = kindOptions(true); $('#ps-kind').value = tab;
      $('#ps-presets').innerHTML = !find && tab === ROOM ? Object.keys(LAYOUTS).map(k => '<div><button type="button" class="tcard" data-layout="' + k + '"><span class="tpage">' + thumb(LAYOUTS[k]) + '</span><span>' + LAYOUTS[k].name + '</span></button></div>').join('') :
        shown.map(o => '<div><button type="button" class="tcard" data-i="' + o.i + '"' + (o.own ? ' data-own="1"' : '') + '><span class="tpage">' + presetThumb(facingWay(o.p.design, way)) + '</span><span>' + esc(o.p.name) + '</span></button>' +
        (o.own ? '<button type="button" class="pdel" data-del="" data-i="' + o.i + '" aria-label="Delete ' + esc(o.p.name) + '">×</button>' : '') + '</div>').join('') ||
        '<p class="note">No template has those words.</p>';
      paint($('#ps-presets'));
    }
    const saved = s => { $('#ps-saved').textContent = s; };
    const seg = (id, label, opts) => '<div class="field"><span class="label" id="' + id + '-l">' + label + '</span><div class="seg" role="group" aria-labelledby="' + id + '-l" id="' + id + '">' +
      opts.map(o => '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div>';
    const slider = s => '<label class="field slider"><span class="label">' + s[1] + ' <output id="ps-' + s[0] + '-out"></output></span><input type="range" id="ps-' + s[0] + '" min="' + RANGE[s[0]][0] + '" max="' + RANGE[s[0]][1] + '" step="' + s[2] + '"></label>';
    const actBtn = (a, label) => '<button type="button" class="ghost-btn" data-ps="' + a + '">' + label + '</button>';

    function build() {
      const bar = $('#poster-bar'), panel = $('#poster-panel');
      /* left: what to start from. Over the page: what to add. Right: the box you chose, then the whole page */
      bar.innerHTML =
        '<h3>Start from</h3><select id="ps-kind" aria-label="Kind of page"></select>' +
        '<input type="search" id="ps-tfind" placeholder="Find by name or words" aria-label="Find a template by its name or words" autocomplete="off">' +
        '<div class="seg" id="ps-tway" role="group" aria-label="Which way the templates face"><button type="button" data-v="">As designed</button><button type="button" data-v="landscape">Landscape</button><button type="button" data-v="portrait">Portrait</button></div>' +
        '<div class="tcards" id="ps-presets" role="group" aria-label="Templates"></div>';
      $('#poster-tools').innerHTML = '<div class="pbtns">' + actBtn('addText', 'Add words') + actBtn('addMath', 'Add math') + actBtn('addPic', 'Add a picture') + actBtn('addNone', 'Add a blank') + '</div>' +
        '<div class="pbtns">' + actBtn('undo', 'Undo') + actBtn('redo', 'Redo') + '</div>';
      const thePage = '<section class="ppage"><h3>The whole page</h3><div class="controls">' + seg('ps-orient', 'Orientation', [['portrait', 'Portrait'], ['landscape', 'Landscape']]) +
          '<label class="field"><span class="label">Font type</span><select id="ps-font">' + Object.keys(FONTS).map(k => '<option value="' + k + '">' + FONTS[k] + '</option>').join('') + '</select></label>' +
          '<label class="check" id="ps-fill-field"><input type="checkbox" id="ps-botanical"> Botanical inline fill</label>' +
          '<label class="field"><span class="label">Letter color</span><select id="ps-tone"><option value="black">Black</option><option value="gray">Gray</option><option value="light">Light gray</option></select></label>' +
          '<label class="field slider"><span class="label">Line thickness <output id="ps-line-out"></output></span><input type="range" id="ps-line" min="0.1" max="0.6" step="0.02"></label></div>' +
        '<label class="check"><input type="checkbox" id="ps-link"> Boxes that touch resize together</label><label class="check"><input type="checkbox" id="ps-snap"> Snap to edges and centers</label>' +
        '<h3>Decoration</h3><div class="controls">' +
          [['dstyle', 'Border', FL.STYLES], ['dink', 'Border ink', BORDER_INK], ['dprofile', 'Border profile', FL.PROFILES], ['dfrom', 'Grows from', FL.FROM], ['dfull', 'Fullest', FL.FULL]].map(a => '<label class="field"' + (a[0] === 'dstyle' ? '' : ' data-deco-more') + '><span class="label">' + a[1] + '</span><select id="ps-' + a[0] + '">' + Object.keys(a[2]).map(k => '<option value="' + k + '">' + a[2][k] + '</option>').join('') + '</select></label>').join('') + '</div>' +
        '<div class="psliders" data-deco-more>' + [['reach', 'Reach into the page'], ['gap', 'Space kept around the words'], ['density', 'How much'], ['layers', 'Nested bands'], ['loops', 'Loops and curls'], ['pen', 'Pen']].map(a => '<label class="field slider"><span class="label">' + a[1] + ' <output id="ps-d' + a[0] + '-out"></output></span><input type="range" id="ps-d' + a[0] + '" min="' + DRANGE[a[0]][0] + '" max="' + DRANGE[a[0]][1] + '" step="' + DRANGE[a[0]][2] + '"></label>').join('') + '</div>' +
        '<label class="check" data-deco-more><input type="checkbox" id="ps-dmirror"> The same on the left and the right</label>' +
        '<label class="check"><input type="checkbox" id="ps-dtitle"> A flourish on each side of the title</label>' +
        '<div class="pbtns" data-deco-more>' + actBtn('reseed', 'Another pattern') + '</div>' +
        '<h3>Keep this design</h3><input type="text" id="ps-name" maxlength="40" autocomplete="off" placeholder="Name this design" aria-label="Name for this design"><div class="pbtns">' +
          actBtn('savePreset', 'Save as a template') + actBtn('copyLink', 'Copy a link') + actBtn('copyPreset', 'Copy as text') + '</div><p class="note" id="ps-saved" aria-live="polite"></p></section>';
      panel.innerHTML =
        '<p class="note" id="ps-say" aria-live="polite"></p>' +
        '<p class="note" id="ps-empty">Click a box on the page to change it. Drag it to move it; drag its edges to resize it.</p>' +
        '<section id="ps-box"><h3>This box</h3>' + seg('ps-type', 'Content', [['none', 'None'], ['text', 'Words'], ['pic', 'Picture']]) +
          '<div id="ps-words">' +
            '<label class="field"><span class="label">Your words</span><textarea id="ps-text" rows="3" spellcheck="true"></textarea></label>' +
            '<label class="check"><input type="checkbox" id="ps-math"> Math: fractions, powers, roots, integrals, matrices</label>' +
            '<div id="ps-mathtools"><label class="field"><span class="label">Formulas to start from</span><select id="ps-example"><option value="">Pick a formula…</option>' +
              MATH.EXAMPLES.map((g, i) => '<optgroup label="' + esc(g[0]) + '">' + g[1].map((e, j) => '<option value="' + i + ':' + j + '">' + esc(e[0]) + '</option>').join('') + '</optgroup>').join('') + '</select></label>' +
              '<p class="note">Type x^2, a_n, \\frac{a}{b}, \\sqrt{x}, or press a button. Each line is a line of the solution; put &amp; before the sign where the lines should meet.</p></div>' +
            '<div class="psymbols"><div class="pfind"><input type="search" id="ps-find" placeholder="Find a symbol by name" aria-label="Find a symbol by name" autocomplete="off"><select id="ps-symgroup" aria-label="Kind of symbol">' +
              MATH.PALETTE.map(g => g[0]).concat(KIT.symbols.map(g => g.name)).map((n, i) => '<option value="' + i + '">' + esc(n) + '</option>').join('') + '</select></div><div id="ps-symbols"></div>' +
              '<p class="note" id="ps-symname" aria-live="polite">Each symbol has a name to type: \\forall, \\and, \\resistor.</p></div>' +
            '<div class="pquote"><select id="ps-coll" aria-label="Quote list"></select><select id="ps-quote" aria-label="Quote"></select>' + actBtn('random', 'Random') + '</div>' +
                        '<div class="controls"><div class="field"><span class="label" id="ps-nib-l">Pen for this box</span><div class="seg" role="group" aria-labelledby="ps-nib-l" id="ps-nibs">' +
              [1.5, 2, 3].map(n => '<button type="button" data-v="' + n + '">' + n.toFixed(1) + '</button>').join('') + '<input id="ps-nib" type="number" min="0.5" max="10" step="0.1" aria-label="Pen width in millimeters"> mm</div></div></div>' +
            '<p class="note" id="ps-advice" hidden></p>' +
            '<label class="check"><input type="checkbox" id="ps-fit"> Size the letters to fill the box</label>' +
            '<div class="psliders">' + SLIDERS.map(slider).join('') + '</div>' +
            '<div class="field" id="ps-kern"><span class="label">Space between two letters</span><div class="seg pkern"><span id="ps-pair">Put the cursor between two letters above.</span>' +
              '<button type="button" id="ps-closer" aria-label="Closer">−</button><button type="button" id="ps-wider" aria-label="Wider">+</button></div></div>' +
            '<div class="controls">' +
              '<label class="field"><span class="label">Align</span><select id="ps-align"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>' +
              '<label class="field"><span class="label">Place</span><select id="ps-valign"><option value="top">Top</option><option value="middle">Middle</option><option value="bottom">Bottom</option></select></label>' +
              '<label class="field"><span class="label">Direction</span><select id="ps-dir"><option value="across">Across</option><option value="up">Up the side</option><option value="down">Down the side</option></select></label></div>' +
            '<div class="pbtns">' + actBtn('same', 'Use this style in every box') + actBtn('plainStyle', 'Reset the letters') + '</div></div>' +
          '<div id="ps-pic"><input type="file" id="ps-file" accept="image/*" hidden><div class="pbtns">' + actBtn('choose', 'Choose a picture') + actBtn('clearPic', 'Remove it') + '</div>' +
            '<p class="note">You can also paste a picture, or drop one on the page. It stays in this browser.</p>' +
            '<label class="field"><span class="label">Fit</span><select id="ps-pfit"><option value="cover">Fill the box, cropped</option><option value="contain">Whole picture</option></select></label>' +
            '<div class="psliders">' + PSLIDERS.map(slider).join('') + '</div></div>' +
          '<p class="note" id="ps-none">Nothing prints here: the space is for your painting. Type its size below to match it.</p>' +
          '<div class="pgeo">' + [['x', 'Left'], ['y', 'Top'], ['w', 'Width'], ['h', 'Height']].map(a => '<label class="field"><span class="label">' + a[1] + ', mm</span><input type="number" id="ps-g' + a[0] + '" step="0.5" min="0"></label>').join('') + '</div>' +
          '<label class="check"><input type="checkbox" id="ps-border"> Add a scalloped outline</label>' +
          '<div class="pbtns">' + actBtn('splitH', 'Split side by side') + actBtn('splitV', 'Split top and bottom') + actBtn('twin', 'Duplicate') + actBtn('front', 'To front') + actBtn('back', 'To back') + actBtn('remove', 'Delete') + '</div></section>' + thePage;

      const on = (id, ev, fn) => $(id).addEventListener(ev, fn);
      const cur = fn => e => { const t = tile(sel); if (t) fn(t, e); };
      const redraw = t => { draw([t]); commit(); sync(); };
      on('#ps-kind', 'change', e => { tab = e.target.value; $('#ps-tfind').value = ''; fillPresets(); $('#ps-presets').scrollTop = $('#ps-presets').scrollLeft = 0; });
      on('#ps-tfind', 'input', fillPresets);
      on('#ps-presets', 'click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.layout) { applyLayout(b.dataset.layout); commit(); mount(); return; }
        const i = +b.dataset.i;
        if (b.dataset.del == null) {
          const p = (b.dataset.own ? S.presets : PRESETS)[i];
          applyDesign(facingWay(p.design, way)); from = { id: p.id, way: way, tiles: JSON.stringify(pack(D()).tiles) }; commit(); K.render();
          $('#ps-name').value = b.dataset.own ? p.name : ''; saved('');
        } else if (b.dataset.del) {                // the second press deletes
          const name = S.presets.splice(i, 1)[0].name; K.save(); fillPresets(); saved('Deleted “' + name + '”.');
        } else { b.dataset.del = '1'; b.textContent = 'Delete?'; }
      });
      on('#ps-presets', 'focusout', e => { if (e.target.dataset.del) { e.target.dataset.del = ''; e.target.textContent = '×'; } });
      on('#ps-name', 'input', () => saved(''));
      on('#ps-name', 'keydown', e => { if (e.key === 'Enter') act.savePreset(); });
      document.querySelectorAll('[data-ps]').forEach(b => b.addEventListener('click', () => act[b.dataset.ps]()));
      const pick = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) fn(b.dataset.v); });
      pick('#ps-orient', v => { turnPage(v); commit(); K.render(); });
      pick('#ps-tway', v => { way = v; press('#ps-tway', way); fillPresets(); });
      press('#ps-tway', way);
      pick('#ps-type', v => { const t = tile(sel); if (!t) return; t.type = v; commit(); mount(); if (v === 'text' && !t.text) $('#ps-text').focus(); });
      pick('#ps-nibs', v => { const t = tile(sel); if (t) { t.nib = +v; redraw(t); } });
      on('#ps-nib', 'change', cur((t, e) => { const v = parseFloat(e.target.value); if (v >= 0.5 && v <= 10) t.nib = r1(v); redraw(t); }));
      on('#ps-botanical', 'change', e => { D().botanical = e.target.checked; draw(); commit(); });
      on('#ps-font', 'change', e => { setFont(e.target.value); draw(); commit(); syncPage(); });
      on('#ps-tone', 'change', e => { D().tone = e.target.value; draw(); commit(); });
      on('#ps-line', 'input', e => { D().line = +e.target.value; draw(null, true); syncPage(); });
      on('#ps-line', 'change', () => { draw(); commit(); });
      /* the decoration */
      const deco = () => D().deco;
      [['dstyle', 'style'], ['dink', 'ink'], ['dprofile', 'profile'], ['dfrom', 'from'], ['dfull', 'full']].forEach(a => on('#ps-' + a[0], 'change', e => { deco()[a[1]] = e.target.value; decoNow(); commit(); syncPage(); }));
      Object.keys(DRANGE).forEach(k => { on('#ps-d' + k, 'input', e => { deco()[k] = +e.target.value; syncPage(); decoSoon(); }); on('#ps-d' + k, 'change', () => { decoNow(); commit(); }); });
      [['dmirror', 'mirror'], ['dtitle', 'title']].forEach(a => on('#ps-' + a[0], 'change', e => { deco()[a[1]] = e.target.checked; decoNow(); commit(); syncPage(); }));
      on('#ps-link', 'change', e => { D().link = e.target.checked; commit(); });
      on('#ps-snap', 'change', e => { D().snap = e.target.checked; commit(); });
      let tm;
      on('#ps-text', 'input', cur((t, e) => { t.text = e.target.value; draw([t]); syncWords(t); clearTimeout(tm); tm = setTimeout(commit, 500); }));
      ['keyup', 'click', 'focus'].forEach(ev => on('#ps-text', ev, syncKern));
      on('#ps-math', 'change', cur((t, e) => { t.math = e.target.checked; redraw(t); }));
      on('#ps-example', 'change', cur((t, e) => {
        const v = e.target.value.split(':'); if (v.length < 2) return;
        t.text = MATH.EXAMPLES[+v[0]][1][+v[1]][1]; t.math = true; t.fit = true; redraw(t); e.target.value = '';
      }));
      on('#ps-symgroup', 'change', cur(t => { $('#ps-find').value = ''; fillSymbols(t); }));
      on('#ps-find', 'input', cur(fillSymbols));
      on('#ps-find', 'keydown', e => { if (e.key === 'Enter') { const b = $('#ps-symbols button'); if (b) b.click(); } });   // Enter takes the first one found
      ['pointerover', 'focusin'].forEach(ev => on('#ps-symbols', ev, e => { const b = e.target.closest('button'); if (b) $('#ps-symname').textContent = b.title; }));
      $('#ps-symbols').addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });   // the cursor stays in the words
      on('#ps-symbols', 'click', cur((t, e) => { const b = e.target.closest('button'); if (b) insert(t, b.dataset.put); }));
      on('#ps-fit', 'change', cur((t, e) => { if (!e.target.checked) t.xh = (laid.get(t.id) || t).xh; t.fit = e.target.checked; redraw(t); }));
      SLIDERS.concat(PSLIDERS).forEach(s => {
        on('#ps-' + s[0], 'input', cur((t, e) => { t[s[0]] = +e.target.value; if (s[0] === 'xh') t.fit = false; draw([t], true); syncWords(t); syncPicture(t); }));
        on('#ps-' + s[0], 'change', cur(redraw));
      });
      ['align', 'valign', 'dir', 'pfit'].forEach(k => on('#ps-' + k, 'change', cur((t, e) => { t[k] = e.target.value; redraw(t); })));
      on('#ps-border', 'change', cur((t, e) => { t.border = e.target.checked; redraw(t); }));
      ['x', 'y', 'w', 'h'].forEach(k => on('#ps-g' + k, 'change', cur((t, e) => {
        const P = size(), v = parseFloat(e.target.value);
        if (isFinite(v)) {
          if (k === 'w') t.w = r1(clamp(v, MIN, P.w)); if (k === 'h') t.h = r1(clamp(v, MIN, P.h));
          if (k === 'x') t.x = r1(v); if (k === 'y') t.y = r1(v);
          t.x = r1(clamp(t.x, 0, P.w - t.w)); t.y = r1(clamp(t.y, 0, P.h - t.h));
        }
        redraw(t);
      })));
      /* kerning: the pair on each side of the cursor, wherever it comes in this box */
      [['#ps-closer', -0.1], ['#ps-wider', 0.1]].forEach(([id, by]) => {
        on(id, 'pointerdown', e => e.preventDefault());   // the cursor stays in the words
        on(id, 'click', cur(t => {
          const p = pairAt(t); if (!p) return;
          const v = r1(clamp((t.kern[p] || 0) + by, -3, 3)); if (v) t.kern[p] = v; else delete t.kern[p];
          draw([t]); commit(); syncWords(t);
        }));
      });
      on('#ps-file', 'change', e => { const f = e.target.files[0]; if (f) addPicture(f, pictureTarget()); e.target.value = ''; });
      $('#ps-coll').innerHTML = K.groupedOptions();
      const fillQuotes = () => { $('#ps-quote').innerHTML = '<option value="">Pick a quote…</option>' + list().items.map((q, i) => '<option value="' + i + '">' + esc(K.clip(K.normalize(q[0]), 60)) + '</option>').join(''); };
      on('#ps-coll', 'change', fillQuotes);
      on('#ps-quote', 'change', e => { if (e.target.value !== '') useQuote(list().items[+e.target.value]); });
      if (K.QUOTES.length) fillQuotes();
      document.addEventListener('paste', e => {
        if (S.view !== 'poster' || K.busy()) return;
        const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(x => /^image\//.test(x.type));
        if (f) { e.preventDefault(); addPicture(f, pictureTarget()); }
      });
      document.addEventListener('keydown', e => {
        if (S.view !== 'poster' || K.busy() || !(e.metaKey || e.ctrlKey) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range') return;
        const key = e.key.toLowerCase();
        if (key === 'z') { e.preventDefault(); travel(...(e.shiftKey ? [redo, undo] : [undo, redo])); }
        else if (key === 'y') { e.preventDefault(); travel(redo, undo); }
        else if (key === 'd' && tile(sel)) { e.preventDefault(); act.twin(); }
      });
    }
    /* a symbol as the pen writes it, for its button */
    function icon(ch) {
      const Ps = KIT.glyphs[ch].s.map(q => K.centreline(q[1]).map(p => [p[0] + p[1] * 0.12, -p[1]])), all = [].concat(...Ps), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
      const x = Math.min(...xs) - 0.5, y = Math.min(...ys, -6.5) - 0.5, w = Math.max(...xs) + 0.5 - x, h = Math.max(...ys, 0) + 0.5 - y;
      return '<svg viewBox="' + [x, y, w, h].map(r2).join(' ') + '" aria-hidden="true"><path d="' + K.polyD([].concat(...Ps.map(P => K.nibHulls(P, 1)))) + '"/></svg>';
    }
    /* the palette: the structures only make sense in a box of math, the signs can stand in any words */
    function fillSymbols(t) {
      const s = $('#ps-symgroup'), math = !!(t && t.math);
      s.options[0].hidden = s.options[0].disabled = !math;
      if (!math && s.value === '0') s.value = '1';
      const find = $('#ps-find').value.trim().toLowerCase().replace(/^\\/, ''), key = s.value + '|' + find; if ($('#ps-symbols').dataset.group === key) return;
      $('#ps-symbols').dataset.group = key;
      if (!find && +s.value < MATH.PALETTE.length) {
        $('#ps-symbols').innerHTML = MATH.PALETTE[+s.value][1].map(a => '<button type="button" data-put="' + esc(a[1]) + '" title="' + esc(a[2]) + '" aria-label="' + esc(a[2]) + '">' + esc(a[0]) + '</button>').join('');
        return;
      }
      const words = o => [o.name].concat(o.also, o.keys).map(w => w.toLowerCase());
      const rank = o => (words(o).includes(find) ? 0 : words(o).some(w => w.startsWith(find)) ? 1 : words(o).some(w => w.includes(find)) || o.ch === find ? 2 : 9);
      const items = find ? [].concat(...KIT.symbols.map(g => g.items)).filter(o => rank(o) < 9).sort((a, b) => rank(a) - rank(b)) : KIT.symbols[+s.value - MATH.PALETTE.length].items;
      $('#ps-symbols').innerHTML = items.map(o => {
        const name = o.name + (o.keys.length ? ': \\' + o.keys.join(' or \\') : '');
        return '<button type="button" data-put="' + (/[\ue000-\uf8ff]/.test(o.ch) ? '\\' + o.keys[0] + ' ' : esc(o.ch)) + '" title="' + esc(name) + '" aria-label="' + esc(name) + '">' + icon(o.ch) + '</button>';
      }).join('');
      if (find) $('#ps-symname').textContent = items.length ? $('#ps-symbols button').title : 'No symbol has that name.';
    }
    /* type into the words at the cursor; the "|" in a structure is where the chosen words, and then the cursor, go */
    function insert(t, what) {
      const a = $('#ps-text'), from = a.selectionStart, to = a.selectionEnd, hole = what.indexOf('|'), picked = a.value.slice(from, to);
      const put = hole < 0 ? what : what.slice(0, hole) + picked + what.slice(hole + 1);
      t.text = a.value = a.value.slice(0, from) + put + a.value.slice(to);
      const at = from + (hole < 0 ? put.length : hole + picked.length);
      a.focus(); a.setSelectionRange(at, at);
      draw([t]); commit(); syncWords(t);
    }
    const list = () => K.QUOTES.find(c => c.id === $('#ps-coll').value) || K.QUOTES[0];
    function useQuote(q) {
      const t = tile(sel); if (!t || !q) return;
      const by = list().id === 'pangrams' ? '' : q[1];
      if (t.role && hasRoles()) fillRoles(q[0], by); else { t.text = q[0] + (by ? '\n— ' + by : ''); t.math = false; }
      draw(); commit(); sync();
    }
    function pairAt(t) {
      const a = $('#ps-text'), i = a.selectionStart, one = s => K.normalize(s);
      if (i == null || i !== a.selectionEnd || !i) return '';
      const p = one([...a.value.slice(0, i)].pop() || '').slice(-1) + one([...a.value.slice(i)][0] || '').slice(0, 1);
      return [...p].length === 2 && [...p].every(c => KIT.glyphs[c]) ? p : '';
    }

    const act = {
      addText() { sel = newTile('text').id; commit(); mount(); },
      addMath() { const t = newTile('text'); Object.assign(t, { math: true, fit: true, text: MATH.EXAMPLES[0][1][0][1] }); sel = t.id; commit(); mount(); },
      addNone() { sel = newTile('none').id; commit(); mount(); },
      addPic() { sel = newTile('pic').id; commit(); mount(); $('#ps-file').click(); },
      undo() { travel(undo, redo); }, redo() { travel(redo, undo); },
      reseed() { D().deco.seed = 1 + Math.floor(Math.random() * 99998); decoNow(); commit(); },
      choose() { $('#ps-file').click(); },
      /* the same name again replaces the one you saved before */
      savePreset() {
        const name = cleanName($('#ps-name').value);
        if (!name) { saved('Type a name first.'); $('#ps-name').focus(); return; }
        const p = { name: name, design: cleanDesign(copy(D())) }, i = S.presets.findIndex(o => o.name.toLowerCase() === name.toLowerCase());
        if (i < 0) S.presets.push(p); else S.presets[i] = p;
        tab = YOURS; $('#ps-tfind').value = ''; K.save(); fillPresets(); saved(i < 0 ? 'Saved in this browser.' : 'Saved over “' + name + '”.');
      },
      /* a link that opens this page: by name while it is one of the kit's templates unchanged, or else with the whole design written into it */
      async copyLink() {
        const p = pack(D()), c = D().deco, base = location.href.split(/[?#]/)[0];
        const plain = !keepsDeco(D()) || !c.title && Object.keys(DECO).every(k => k === 'style' || k === 'from' || c[k] === DECO[k]);
        const same = !p.botanical && from && PRESETS.some(o => o.id === from.id) && JSON.stringify(p.tiles) === from.tiles && plain;
        const link = base + '?view=poster' + (same
          ? '&posterPreset=' + encodeURIComponent(from.id) + (from.way ? '&posterOrient=' + from.way : '') + (decorated(D()) ? '&posterBorder=' + c.style + (c.from !== DECO.from ? '&posterBorderFrom=' + c.from : '') : '')
          : '&posterDesign=' + btoa(unescape(encodeURIComponent(JSON.stringify(p)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')) + (same && D().font !== 'inline' && !PRESETS.find(o => o.id === from.id).design.font ? '&posterFont=' + D().font : '');
        const pics = D().tiles.some(t => t.type === 'pic' && t.img);
        try { await navigator.clipboard.writeText(link); saved('Link copied.' + (pics ? ' Pictures stay in this browser and are not in the link.' : '')); }
        catch (e) { saved('This browser did not allow copying. The link: ' + link); }
      },
      /* one line for presets.js, to build this design into the kit */
      async copyPreset() {
        const name = cleanName($('#ps-name').value) || 'My design', id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design';
        const group = hasRoles() ? 'Quotes' : D().tiles.some(t => t.type === 'text' && t.math) ? 'Formulas' : 'Pages';
        const text = '  ' + JSON.stringify({ id: id, name: name, group: group, design: pack(D()) });
        try { await navigator.clipboard.writeText(text); saved('Copied. Add it to js/presets.js to build it into the kit.'); }
        catch (e) { saved('This browser did not allow copying.'); }
      },
      clearPic() { const t = tile(sel); t.img = ''; commit(); mount(); },
      random() { const c = list(); $('#ps-quote').value = ''; useQuote(c.items[Math.floor(Math.random() * c.items.length)]); },
      same() { const t = tile(sel); D().tiles.forEach(o => { if (o.type === 'text' && o !== t) { STYLE.forEach(k => { o[k] = t[k]; }); o.kern = copy(t.kern); } }); draw(); commit(); },
      plainStyle() { const t = tile(sel); STYLE.forEach(k => { if (k !== 'nib') t[k] = WORDS[k]; }); t.kern = {}; draw([t]); commit(); sync(); },
      split(a, s) {
        const t = tile(sel); if (t[s] < 2 * MIN) { say('This box is too small to split.'); return; }
        const half = r1(t[s] / 2), o = cleanTile(Object.assign(copy(t), { role: '', type: t.type === 'none' ? 'text' : 'none', img: '', text: t.type === 'none' ? 'Your words' : '', math: false, [a]: r1(t[a] + half), [s]: r1(t[s] - half) }));
        t[s] = half; D().tiles.splice(D().tiles.indexOf(t) + 1, 0, o); sel = o.id; commit(); mount();
      },
      splitH() { act.split('x', 'w'); }, splitV() { act.split('y', 'h'); },
      twin() { const t = tile(sel), P = size(), o = cleanTile(Object.assign(copy(t), { role: '' })); o.x = r1(clamp(t.x + 5, 0, P.w - t.w)); o.y = r1(clamp(t.y + 5, 0, P.h - t.h)); D().tiles.push(o); sel = o.id; commit(); mount(); },
      front() { const a = D().tiles, t = tile(sel); a.push(a.splice(a.indexOf(t), 1)[0]); commit(); mount(); },
      back() { const a = D().tiles, t = tile(sel); a.unshift(a.splice(a.indexOf(t), 1)[0]); commit(); mount(); },
      remove() { const a = D().tiles; a.splice(a.indexOf(tile(sel)), 1); sel = ''; commit(); mount(); }
    };

    /* the panel follows the chosen box */
    const press = (id, v) => document.querySelectorAll(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
    function syncPage() {
      const p = D();
      press('#ps-orient', p.orient); $('#ps-font').value = p.font; $('#ps-tone').value = p.tone; $('#ps-line').disabled = p.font === 'solid'; $('#ps-line').value = p.line; $('#ps-line-out').textContent = p.line.toFixed(2) + ' mm';
      $('#ps-link').checked = p.link; $('#ps-snap').checked = p.snap;
      $('#ps-fill-field').hidden = p.font !== 'inline';
      $('#ps-botanical').checked = p.botanical;
      const c = p.deco, mmOut = v => v + ' mm';
      for (const option of $('#ps-dstyle').options) {
        option.hidden = ['loops', 'aztec', 'beads'].includes(option.value) && option.value !== c.style;
      }
      $('#ps-dstyle').value = c.style; $('#ps-dink').value = c.ink; $('#ps-dprofile').value = c.profile; $('#ps-dfrom').value = c.from; $('#ps-dfull').value = c.full; $('#ps-dmirror').checked = c.mirror; $('#ps-dtitle').checked = c.title;
      Object.keys(DRANGE).forEach(k => {
        $('#ps-d' + k).value = c[k];
        const value = k === 'pen' ? FL.profilePen(c.profile, c.pen) : c[k];
        $('#ps-d' + k + '-out').textContent = k === 'density' || k === 'loops'
          ? Math.round(value * 100) + '%' : k === 'layers' ? value : mmOut(value);
      });
      const vine = FL.VINES.test(c.style);
      document.querySelectorAll('[data-deco-more]').forEach(n => { n.hidden = c.style === 'none'; });
      $('#ps-dink').closest('label').hidden = !hasOrnaments(p);
      const original = c.profile === 'full';
      $('#ps-dloops').closest('label').hidden = !vine || !original;
      $('#ps-dlayers').closest('label').hidden = !(original && FL.ORNAMENTS.test(c.style) || c.profile === 'expanding' && !Object.hasOwn(FL.PLATES, c.style) && !Object.hasOwn(FL.GARDENS, c.style));
      const fixedPattern = original && (c.style === 'celtic' || c.style === 'guilloche');
      $('#ps-dfull').closest('label').hidden = c.style === 'none' || fixedPattern;
      $('[data-ps="reseed"]').closest('.pbtns').hidden = c.style === 'none' || fixedPattern || !original && !Object.hasOwn(FL.PLATES, c.style) && !Object.hasOwn(FL.GARDENS, c.style);
      $('[data-ps="undo"]').disabled = !undo.length; $('[data-ps="redo"]').disabled = !redo.length;
    }
    function syncSize() {
      const t = tile(sel); if (!t) return;
      ['x', 'y', 'w', 'h'].forEach(k => { $('#ps-g' + k).value = r1(t[k]); });
      if (t.type === 'text') syncWords(t);
    }
    function syncKern() {
      const t = tile(sel), p = t && t.type === 'text' ? pairAt(t) : '';
      $('#ps-pair').textContent = p ? '“' + [...p].join('” and “') + '”: ' + signed((t.kern[p] || 0) * k5(t) * t.nib) : 'Put the cursor between two letters above.';
      $('#ps-closer').disabled = $('#ps-wider').disabled = !p;
    }
    function syncWords(t) {
      if (t.type !== 'text') return;
      SLIDERS.forEach(s => { $('#ps-' + s[0]).value = s[0] === 'xh' ? 5 * k5(t) : t[s[0]]; $('#ps-' + s[0] + '-out').textContent = s[3](t); });
      $('#ps-fit').checked = t.fit; $('#ps-math').checked = t.math; fillSymbols(t);
      $('#ps-mathtools').hidden = !t.math; $('#ps-kern').hidden = $('#ps-words .pquote').hidden = t.math;
      /* the hand is drawn with an x-height of 5 nibs: say which pen gives that at this size, or that the words don't fit */
      const L = laid.get(t.id) || { ok: true }, xh = 5 * k5(t), best = clamp(r1(xh * t.nib / 5), 0.5, 10), a = $('#ps-advice');
      a.classList.toggle('pwarn', !L.ok);
      a.textContent = !L.ok ? '' + (t.math ? 'This math doesn’t' : 'These words don’t') + ' fit. Make the box bigger, the letters smaller, or the pen finer.' :
        !t.text.trim() || best === t.nib ? '' : xh < 4.2 ? 'These letters are crowded for this pen. A ' + best.toFixed(1) + ' mm pen suits this size.' :
        xh > 7 ? 'These letters are thin for this pen. A ' + best.toFixed(1) + ' mm pen gives the usual weight at this size.' : '';
      a.hidden = !a.textContent;
      syncKern();
    }
    function syncPicture(t) { if (t.type === 'pic') PSLIDERS.forEach(s => { $('#ps-' + s[0]).value = t[s[0]]; $('#ps-' + s[0] + '-out').textContent = s[3](t); }); }
    function sync() {
      const t = tile(sel);
      syncPage(); say('');
      $('#ps-empty').hidden = !!t; $('#ps-box').hidden = !t;
      if (!t) return;
      press('#ps-type', t.type);
      $('#ps-words').hidden = t.type !== 'text'; $('#ps-pic').hidden = t.type !== 'pic'; $('#ps-none').hidden = t.type !== 'none';
      $('#ps-border').checked = t.border; $('#ps-pfit').value = t.pfit;
      $('[data-ps="clearPic"]').disabled = !t.img;
      const a = $('#ps-text'); if (a.value !== t.text) a.value = t.text;
      press('#ps-nibs', t.nib); $('#ps-nib').value = t.nib.toFixed(1);
      ['align', 'valign', 'dir'].forEach(k => { $('#ps-' + k).value = t[k]; });
      syncPicture(t); syncSize();
    }

    return {
      clean: cleanDesign, cleanPresets: cleanPresets, sheet: sheet, attach: attach, start: () => { build(); loadPictures(); }, flattenPictures: flattenPictures,
      layout: key => { if (LAYOUTS[key]) applyLayout(key); }, layoutAt: layoutAt, fit: layout, thumbOf: presetThumb, face: (raw, orient) => cleanDesign(facingWay(raw, orient)),
      preset: (id, orient) => { const p = PRESETS.find(o => o.id === id); if (p) { const w = orient === 'landscape' || orient === 'portrait' ? orient : ''; applyDesign(facingWay(p.design, w)); if (p.id) from = { id: p.id, way: w, tiles: JSON.stringify(pack(D()).tiles) }; tab = groupOf(p); chooseMain(); } },
      design(code) { try { const d = JSON.parse(decodeURIComponent(escape(atob(String(code).replace(/-/g, '+').replace(/_/g, '/'))))); if (d && Array.isArray(d.tiles)) { applyDesign(d); if (d.font) setFont(d.font); chooseMain(); } } catch (e) { /* not a design: the page stays as it was */ } },
      font: setFont, trace: tracePage, templates: () => PRESETS.map(p => ({ name: p.name, group: groupOf(p), design: p.design })),
      border(style, from) { ensure(); S.poster.deco = cleanDeco(Object.assign({}, D().deco, { style: style }, from ? { from: from } : {})); },
      /* the dashboard's tile: every kind of page the designer can start from, a card for each page of a kind, and opening one */
      kindOptions: kindOptions, paint: paint,
      cards(kind) {
        const card = (key, svg, name) => '<button type="button" class="tcard" data-open="' + esc(key) + '"><span class="tpage">' + svg + '</span><span>' + esc(name) + '</span></button>';
        if (kind === ROOM) return Object.keys(LAYOUTS).map(k => card(k, thumb(LAYOUTS[k]), LAYOUTS[k].name)).join('');
        return (kind === YOURS ? S.presets : PRESETS.filter(p => groupOf(p) === kind)).map((p, i) => card(String(i), presetThumb(p.design), p.name)).join('');
      },
      open(kind, key) {
        ensure();
        if (kind === ROOM) applyLayout(key);
        else { const p = (kind === YOURS ? S.presets : PRESETS.filter(o => groupOf(o) === kind))[+key]; if (!p) return; applyDesign(p.design); }
        chooseMain();
        tab = kind; commit(); way = ''; press('#ps-tway', way); $('#ps-tfind').value = ''; fillPresets();
      },
      /* a quote from the Quotes sheets: into this page if it has boxes for a quote and its author, else into that preset */
      useQuote(text, by) {
        ensure();
        if (!hasRoles()) applyDesign(PRESETS.find(p => p.id === 'quote').design);
        fillRoles(text, by); sel = role('quote').id; commit();
      },
      /* words from another card go in the first box of words */
      useText(text) {
        ensure();
        const t = D().tiles.find(o => o.type === 'text') || newTile('text');
        t.text = text; t.math = false; sel = t.id; commit();
      },
      pens: () => [...new Set(D().tiles.filter(t => t.type === 'text').map(t => t.nib))].sort((a, b) => a - b)
    };
  };
})();
