/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: renderer and sheet builder.
   Letter and stroke data live in letters.js (window.KIT); the quote
   library for the Words sheets lives in quotes.js (window.KIT_QUOTES). */
(function () {
  'use strict';

  const VERSION = '1.24.0';   // printed on every sheet, so a page shows which release it came from
  const KIT = window.KIT;
  const QUOTES = window.KIT_QUOTES || [];
  const PAPER = {
    letter: { w: 215.9, h: 279.4, name: 'US Letter', fmt: 'letter' },
    a4: { w: 210, h: 297, name: 'A4', fmt: 'a4' }
  };
  const M = { t: 6, r: 6, b: 6, l: 6 };              // page margins, mm: grids run out to what a printer can reach
  const ZONE = { asc: 4, x: 5, desc: 4, gap: 1 };     // nib widths
  const PITCH = ZONE.asc + ZONE.x + ZONE.desc + ZONE.gap; // 14
  let SPACE = 3.8;                                    // word space in nibs (the Word spacing slider)
  let WORD_GAP = 3.8;                                 // space between words in a line
  let ITEM_GAP = 3.8 * 2.2;                           // space between names in a word list
  /* Sheet colors. Black & white is the default so every printer gives the same result:
     pure black models, light grey letters to trace, grey rules. */
  const PALETTES = {
    bw: {
      ink: '#000000', ghost: '#c4c4c4', wire: '#a8a8a8', prev: '#cdcdcd', accent: '#1a1a1a', arrow: '#555555', rose: '#444444',
      rule: '#9a9a9a', ruleDark: '#6b6b6b', light: '#bdbdbd', band: '#f7f7f7', slant: '#dcdcdc', ladder: '#c9c9c9',
      label: '#4a4a4a', faint: '#858585', hair: '#d0d0d0', card: '#f8f8f8', zebra: '',
      bandEnds: 5   // shade only a short, very light tab at each end of the x-height band
    },
    color: {
      ink: '#1c1726', ghost: '#f2b3c3', wire: '#e195aa', prev: '#cbc5d9', accent: '#3d2c9f', arrow: '#3d2c9f', rose: '#b4405f',
      rule: '#9fb0cb', ruleDark: '#5a6b8c', light: '#c3cde0', band: '#f4f6fa', slant: '#dfe5ef', ladder: '#c9c2ec',
      label: '#57546a', faint: '#8b8898', hair: '#d3d6e0', card: '#f7f7fa', zebra: '#f7f7fa',
      bandEnds: 0
    }
  };
  let C = PALETTES.bw;
  const F = {
    ui: 'IBM Plex Sans, system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif',
    disp: 'EB Garamond, Garamond, Georgia, Times New Roman, serif'
  };
  const SETS = {
    af: ['a–f', 'abcdef'], lc: ['a–z', 'abcdefghijklmnopqrstuvwxyz'],
    lcnum: ['a–z and 0–9', 'abcdefghijklmnopqrstuvwxyz0123456789'],
    uc: ['A–Z', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], num: ['0–9', '0123456789'],
    sym: ['symbols', '.,\'"!?:;-–—()/+=#%$'],
    all: ['a–z, A–Z, 0–9 and symbols', 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,\'"!?:;-–—()/+=#%$'],
    ext: ['Extras: accents, Greek, Cyrillic, symbols, math and ligatures', window.KIT.extras || ''],
    math: ['Math and logic symbols', window.KIT.math || ''],
    circuit: ['Electrical symbols', window.KIT.circuit || ''],
    custom: ['Custom', '']
  };
  const VIEWS = ['paper', 'strokes', 'letters', 'abc', 'alphabet', 'charmap', 'order', 'words', 'study', 'compose', 'workbook', 'tournament', 'tnrules', 'poster'];
  const VIEW_NAMES = { paper: 'Ruled paper', strokes: 'Basic strokes', letters: 'Review letters', abc: 'Capitals and small letters', alphabet: 'The alphabet', charmap: 'Character map', order: 'Stroke order and joins', words: 'Quotes', study: 'Random quote', compose: 'Your own text', workbook: 'Full workbook', tournament: 'Chess tournament', tnrules: 'All rules explained', poster: 'Page designer' };
  const COMP_DEFAULT = 'Congratulations!\nYou have completed\nChancery Cursive.';
  const COMP_OLD_DEFAULT = 'Anyone can learn calligraphy.\n\u2014 Ken Brown';
  const S = {
    view: 'workbook', trace: 'inline', modelLook: 'inline', pen: 2, paper: 'letter', orient: 'portrait', slant: 7, set: 'all', custom: 'gjy',
    coll: 'pangrams', quote: '0', layout: 'copy', text: 'Anyone can learn calligraphy.', angle: 45,
    ink: 'bw', studyColl: 'everything', studyPick: '', strokesShow: 'each',
    wscale: 1, track: 0, wordsp: 3.8, arrange: 'group', combos: 'both',
    paperGuides: 'full', compText: COMP_DEFAULT, compAlign: 'center', compModel: 'ghost',
    compGuides: 'edges', compEdge: 16, compCenter: false, compExtra: 0, compAppendix: false, compTitle: false, compSizing: false, compLabels: false, compLadder: false,
    wbSet: 'all', defaultsV: 2, wbN: 3, wbPicks: '', wbStrokes: true, wbLetters: true, wbOrder: true, wbQuotes: true, wbCompose: true, wbPaper: true, wbAlphabet: true, wbSigns: true,
    tnFormat: 'rr', tnSeats: 6, tnGuide: true, tnGuidePen: 2,
    tnNames: 'Franklin, Adams, Jefferson, Madison, Hamilton, Jay', tnFill: false, tnFillBlack: false, tnPractice: false,
    poster: { made: false, orient: 'portrait', tiles: [] },   // the page designer's boxes: js/poster.js
    presets: []                                               // the designs saved there
  };
  const DEFAULTS = JSON.parse(JSON.stringify(S));

  /* ---------------- small helpers ---------------- */
  const r2 = n => Math.round(n * 100) / 100;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const mm = n => (Math.round(n * 10) / 10).toString() + ' mm';
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
  const tanS = () => Math.tan(S.slant * Math.PI / 180);
  /* the chess tournament always prints landscape: its sheet is one wide page. The page designer keeps its own orientation */
  function paper() {
    const p = PAPER[S.paper] || PAPER.letter, land = S.view === 'poster' ? S.poster.orient === 'landscape' : S.orient === 'landscape' || S.view === 'tournament' || S.view === 'tnrules';
    return { w: land ? p.h : p.w, h: land ? p.w : p.h, name: p.name + (land ? ' landscape' : ' portrait'), fmt: p.fmt, land: land };
  }
  const kindOf = ch => (/\p{Ll}/u.test(ch) ? 'lc' : /\p{Lu}/u.test(ch) ? 'uc' : /[0-9]/.test(ch) ? 'num' : 'punct');
  const KIND = { lc: 'Lowercase', uc: 'Capital', num: 'Numeral', punct: 'Mark' };
  /* plain the text so every character has a glyph: curly quotes, accents, ellipses, ampersands */
  /* text to letter: a character the kit can write stays as it is (é, ñ, Ω, &); anything else falls back to the
     nearest letters it has (ß to ss, an accent it lacks dropped) */
  const FALLBACK = { 'æ': 'ae', 'Æ': 'Ae', 'œ': 'oe', 'Œ': 'Oe', 'ß': 'ss', '&': 'and', '‘': "'", '’': "'", 'ʼ': "'", '′': "'", '“': '"', '”': '"', '″': '"', '…': '...' };
  function normalize(s) {
    /* a symbol's name after a backslash becomes the symbol: \forall, \resistor (js/symbols.js) */
    const named = String(s || '').replace(/\\([A-Za-z]+) ?/g, (m, n) => (Object.prototype.hasOwnProperty.call(KIT.shorthand, n) ? KIT.shorthand[n] : m));
    const t = named.normalize('NFC').replace(/\s+/g, ' ').trim();
    return [...t].map(ch => (ch === ' ' || KIT.glyphs[ch]) ? ch : FALLBACK[ch] || ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join('');
  }

  function txt(x, y, s, size, color, o) {
    o = o || {};
    return '<text x="' + r2(x) + '" y="' + r2(y) + '" font-size="' + r2(size) + '" fill="' + color + '" font-family="' + (o.font || F.ui) + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') +
      (o.italic ? ' font-style="italic"' : '') + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + '>' + esc(s) + '</text>';
  }
  function line(x1, y1, x2, y2, color, w, dash) {
    return '<line x1="' + r2(x1) + '" y1="' + r2(y1) + '" x2="' + r2(x2) + '" y2="' + r2(y2) + '" stroke="' + color + '" stroke-width="' + w + '"' +
      (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function wrap(str, maxChars) {
    const out = []; let cur = '';
    str.split(/\s+/).forEach(w => {
      if (!cur) cur = w; else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w; else { out.push(cur); cur = w; }
    });
    if (cur) out.push(cur);
    return out;
  }

  /* ---------------- geometry: path -> centreline points ---------------- */
  function parse(d) {
    const tk = d.match(/[MLC]|-?\d*\.?\d+/g);
    const segs = []; let i = 0, cmd = 'M', cur = [0, 0];
    const num = () => parseFloat(tk[i++]);
    while (i < tk.length) {
      if (/[MLC]/.test(tk[i])) cmd = tk[i++];
      if (cmd === 'M') { cur = [num(), num()]; cmd = 'L'; }
      else if (cmd === 'L') { const b = [num(), num()]; segs.push({ t: 'L', a: cur, b: b }); cur = b; }
      else { const c1 = [num(), num()], c2 = [num(), num()], b = [num(), num()]; segs.push({ t: 'C', a: cur, c1: c1, c2: c2, b: b }); cur = b; }
    }
    return segs;
  }
  function flatten(segs) {
    const out = [segs[0].a.slice()];
    segs.forEach(s => {
      if (s.t === 'L') { out.push(s.b.slice()); return; }
      for (let k = 1; k <= 20; k++) {
        const t = k / 20, m = 1 - t, A = m * m * m, B = 3 * m * m * t, Cc = 3 * m * t * t, D = t * t * t;
        out.push([A * s.a[0] + B * s.c1[0] + Cc * s.c2[0] + D * s.b[0], A * s.a[1] + B * s.c1[1] + Cc * s.c2[1] + D * s.b[1]]);
      }
    });
    return out;
  }
  const lineCache = new Map();
  function centreline(d) {
    let p = lineCache.get(d);
    if (!p) { p = flatten(parse(d)); lineCache.set(d, p); }
    return p;
  }
  /* nib units (y up, upright) -> page mm (y down), with the italic slant applied */
  function place(d, ox, oy, u) {
    const t = tanS();
    const w = S.wscale;   // Letter width slider: narrows the path, never the nib
    return centreline(d).map(p => [ox + (p[0] * w + p[1] * t) * u, oy - p[1] * u]);
  }
  /* ---------------- the nib ----------------
     The nib is a rectangle u wide and NIB_THICK nibs thick, held at S.angle: the same nib the fonts are cut with.
     From one point of a path to the next it covers a convex hexagon, the hull of the nib at both ends of the step,
     and the steps together are the ink. A broad stroke is exactly u wide, edge to edge, and a hairline is the
     nib's thickness. All hulls wind the same way, so the non-zero fill rule paints them as one shape. */
  const NIB_THICK = 0.09;   // nib widths: the nib's own thickness, so hairlines never vanish
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    pts.forEach(p => { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  /* the hulls a nib k nibs wide and `thick` nibs thick covers along P (page mm) */
  function nibSteps(P, u, k, thick) {
    const a = S.angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const hx = 0.5 * k * u * ca, hy = -0.5 * k * u * sa;            // half the nib, along its edge (y runs down)
    const nx = 0.5 * thick * u * sa, ny = 0.5 * thick * u * ca;     // half its thickness, square to the edge
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const pts = [];
      [P[i], P[i + 1]].forEach(c => { [1, -1].forEach(sx => { [1, -1].forEach(sy => { pts.push([c[0] + sx * hx + sy * nx, c[1] + sx * hy + sy * ny]); }); }); });
      const H = hull(pts);
      if (H.length > 2) out.push(H);
    }
    return out;
  }
  const nibHulls = (P, u) => nibSteps(P, u, 1, NIB_THICK);
  const polyD = polys => polys.map(H => 'M' + H.map(v => r2(v[0]) + ' ' + r2(v[1])).join('L') + 'Z').join('');
  /* Clipper (js/vendor/clipper.js) merges the hulls into one clean outline and insets it. It works in whole
     numbers, so page millimetres are scaled to micrometres. */
  const CL = window.ClipperLib, CS = 1000;
  const toCL = polys => polys.map(H => H.map(v => ({ X: Math.round(v[0] * CS), Y: Math.round(v[1] * CS) })));
  const clD = paths => paths.map(H => 'M' + H.map(v => r2(v.X / CS) + ' ' + r2(v.Y / CS)).join('L') + 'Z').join('');
  function clipOp(type, subject, clipper) {
    const c = new CL.Clipper(), out = new CL.Paths();
    c.AddPaths(subject, CL.PolyType.ptSubject, true);
    if (clipper) c.AddPaths(clipper, CL.PolyType.ptClip, true);
    c.Execute(type, out, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
    return out;
  }
  const union = polys => clipOp(CL.ClipType.ctUnion, toCL(polys));
  function inset(paths, w) {                       // every edge moved w mm inward, corners rounded
    const co = new CL.ClipperOffset(2, 2), out = new CL.Paths();   // arcs true to 2 micrometres
    co.AddPaths(paths, CL.JoinType.jtRound, CL.EndType.etClosedPolygon);
    co.Execute(out, -w * CS);
    return out;
  }
  /* Letters to trace are an inline by default: the letter is white, so the pen has clean room, and a faint line
     runs just inside its edge. The line's outer edge is the edge of the nib's track, so the letter, line and all,
     is exactly as wide as the nib: trace it and the ink covers the letter and goes no further. Where a stroke is
     narrower than two lines (a hairline) the line fills it. Settings can switch to split nib or shaded letters. */
  const WIRE = 0.16;         // mm: the inline of a letter to trace
  const MODEL_WIRE = 0.22;   // mm: a black model letter's inline, a little bolder
  const wired = color => color === C.ghost && S.trace !== 'shaded';
  // Follow the original pen strokes, then intersect the miniature vines with
  // the inset glyph. The resulting vectors also work in the PDF renderer.
  function botanicalInk({ Ps, nib }, outline, w, color) {
    if (nib - 2 * w < 1.05) return '';
    const paper = inset(outline, w + 0.12);
    if (!paper.length) return '';
    const angle = S.angle * Math.PI / 180;
    const dx = Math.cos(angle), dy = -Math.sin(angle);
    const radius = (nib - 2 * w) * 0.37;
    const ink = [];
    const stroke = P => ink.push(...nibSteps(P, 0.12, 1, 0.62));
    for (const P of Ps) {
      let distance = 0;
      const stem = [];
      const offset = (p, d) => [p[0] + dx * d, p[1] + dy * d];
      const at = s => radius * 0.28 * Math.sin(s / radius * 2);
      let next = radius, sign = 1;
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], x = b[0] - a[0], y = b[1] - a[1];
        const len = Math.hypot(x, y);
        if (!len) continue;
        const count = Math.ceil(len / (radius * 0.32));
        for (let j = 0; j < count; j++) {
          const u = j / count;
          stem.push(offset([a[0] + x * u, a[1] + y * u], at(distance + u * len)));
        }
        while (next <= distance + len) {
          const u = (next - distance) / len;
          const p = [a[0] + x * u, a[1] + y * u];
          if (Math.abs(x * dy - y * dx) > 0.48 * len) {
            const leaf = [];
            for (let j = 0; j <= 16; j++) {
              const t = Math.PI * j / 16, v = Math.sin(t);
              const d = at(next) * (1 - v) + sign * radius * (v + 0.19 * Math.sin(2 * t));
              leaf.push(offset([p[0] + x / len * radius * v, p[1] + y / len * radius * v], d));
            }
            stroke(leaf);
            sign *= -1;
          }
          next += 1.52 * radius;
        }
        distance += len;
      }
      if (stem.length) {
        stem.push(offset(P[P.length - 1], at(distance)));
        stroke(stem);
      }
    }
    if (!ink.length) return '';
    const clipped = clipOp(CL.ClipType.ctIntersection, toCL(ink), paper);
    return clipped.length ? '<path d="' + clD(clipped) + '" fill="' + color + '" fill-rule="evenodd"/>' : '';
  }
  function inline(polys, color, w, botanical) {
    const U = union(polys), band = clipOp(CL.ClipType.ctDifference, U, inset(U, w));
    return '<path d="' + clD(U) + '" fill="#ffffff"/><path d="' + clD(band) + '" fill="' + color + '" fill-rule="evenodd"/>' +
      (botanical ? botanicalInk(botanical, U, w, color) : '');
  }
  /* split nib: each stroke in the trace tone with a channel two thirds of the nib wide cut down it in white,
     so broad strokes trace as two fine lines and hairlines stay single, like a split pen */
  const SPLIT = 2 / 3;
  function splitStroke(P, u, color) {
    return '<path d="' + polyD(nibHulls(P, u)) + '" fill="' + (color || C.wire) + '"/><path d="' + polyD(nibSteps(P, u, SPLIT, 0)) + '" fill="#ffffff"/>';
  }
  /* single line: only the path the middle of the nib follows, as one thin line. Pen paths in page mm */
  function centerLine(Ps, color, w) {
    return '<path d="' + Ps.map(P => 'M' + P.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L')).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /* solid: the whole track of the nib, filled */
  const solid = (polys, color) => '<path d="' + clD(union(polys)) + '" fill="' + color + '"/>';
  function ink(P, u, color) {
    if (wired(color)) return S.trace === 'split' ? splitStroke(P, u) : S.trace === 'single' ? centerLine([P], C.wire, WIRE) : inline(nibHulls(P, u), C.wire, WIRE);
    return '<path d="' + polyD(nibHulls(P, u)) + '" fill="' + color + '"/>';
  }
  /* whole letters: traces and black models can each be inline, split nib, a single line or solid (Settings); stroke diagrams
     stay solid. A letter is drawn once per size and look, at the origin, and moved into place. */
  const glyphCache = new Map();   // look and size -> (letter -> svg)
  function glyphAt(g, ox, oy, u, color) {
    const trace = wired(color), look = trace ? S.trace : color === C.ink ? S.modelLook : 'solid';
    const line = trace ? C.wire : C.ink;
    const key = [u, color, line, look, S.slant, S.wscale, S.angle].join('|');
    let byGlyph = glyphCache.get(key);
    if (!byGlyph) { if (glyphCache.size > 40) glyphCache.clear(); glyphCache.set(key, byGlyph = new WeakMap()); }
    let s = byGlyph.get(g);
    if (s == null) {
      const Ps = g.s.map(st => place(st[1], 0, 0, u));
      if (look === 'split') s = Ps.map(P => splitStroke(P, u, line)).join('');
      else if (look === 'inline') s = inline([].concat(...Ps.map(P => nibHulls(P, u))), line, trace ? WIRE : MODEL_WIRE);   // one inline round the whole letter
      else if (look === 'single') s = centerLine(Ps, line, trace ? WIRE : MODEL_WIRE);
      else s = solid([].concat(...Ps.map(P => nibHulls(P, u))), color);
      byGlyph.set(g, s);
    }
    return ox || oy ? '<g transform="translate(' + r2(ox) + ' ' + r2(oy) + ')">' + s + '</g>' : s;
  }
  function bounds(g) {
    const t = tanS(), w = S.wscale; let a = Infinity, b = -Infinity;
    g.s.forEach(st => centreline(st[1]).forEach(p => { const x = p[0] * w + p[1] * t; if (x < a) a = x; if (x > b) b = x; }));
    return { min: a - 0.45, max: b + 0.45, span: b - a + 0.9 };
  }
  const strokeGlyphs = {};
  const strokeGlyph = n => strokeGlyphs[n] || (strokeGlyphs[n] = { w: KIT.strokes[n].w, s: [[n, KIT.strokes[n].d]] });
  /* how far one letter moves the pen: its width scaled by Letter width, plus the Letter spacing (kerning) slider */
  const advance = g => g.w * S.wscale + S.track;
  const textWidth = str => { let w = 0; for (const ch of str) w += ch === ' ' || !KIT.glyphs[ch] ? SPACE : advance(KIT.glyphs[ch]); return w; };

  /* ---------------- sheet builder ---------------- */
  let SID = 0;
  function Sheet(label) {
    const id = 'k' + (++SID), defs = new Map(); let body = '';
    const api = {
      add(s) { body += s; },
      /* glyphs repeat a lot on a sheet, so each is drawn once in <defs> and placed with <use> */
      glyph(key, g, ox, oy, u, color) {
        const k = key + '|' + u + '|' + color + '|' + S.trace + '|' + S.modelLook;   // a sheet can hold one letter in two looks
        let ref = defs.get(k);
        if (!ref) { ref = { id: id + 'g' + defs.size, svg: '' }; ref.svg = '<g id="' + ref.id + '">' + glyphAt(g, 0, 0, u, color) + '</g>'; defs.set(k, ref); }
        body += '<use xlink:href="#' + ref.id + '" x="' + r2(ox) + '" y="' + r2(oy) + '"/>';
      },
      char(ch, ox, oy, u, color) { const g = KIT.glyphs[ch]; if (g) api.glyph(ch, g, ox, oy, u, color); return g ? advance(g) : SPACE; },
      text(str, ox, oy, u, color) { let x = ox; for (const ch of str) x += (ch === ' ' ? SPACE : api.char(ch, x, oy, u, color)) * u; return x - ox; },
      /* the sheet's drawing without its page: for a small copy inside another sheet */
      inner() { let d = ''; defs.forEach(v => { d += v.svg; }); return '<defs>' + d + '</defs>' + body; },
      html() {
        const P = paper(); let d = '';
        defs.forEach(v => { d += v.svg; });
        return '<div class="sheet" style="--pw:' + P.w + 'mm;--ph:' + P.h + 'mm"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + P.w + ' ' + P.h +
          '" width="' + P.w + 'mm" height="' + P.h + 'mm" role="img" aria-label="' + esc(label) + '"><rect width="' + P.w + '" height="' + P.h + '" fill="#ffffff"/><defs>' + d + '</defs>' + body + '</svg></div>';
      }
    };
    return api;
  }

  function specLine() {
    const u = S.pen;
    const custom = S.wscale !== 1 || S.track !== 0 || S.wordsp !== 3.8 ? ' · letters ' + Math.round(S.wscale * 100) + '% wide, spacing ' + (S.track >= 0 ? '+' : '') + S.track.toFixed(1) + ', words ' + S.wordsp.toFixed(1) : '';
    return u.toFixed(1) + ' mm nib · ' + S.slant + '° slant · x-height 5 nibs (' + mm(5 * u) + ') · ascender & descender 4 (' + mm(4 * u) +
      ') · gap 1 (' + mm(u) + ') · a line every 14 nibs (' + mm(14 * u) + ')' + custom;
  }
  /* one quiet line at the top of every sheet: its title, what it is, and the page number on the right.
     The page number is a token here; numberPages() fills it in once the whole set of sheets is known. */
  const HEAD_H = 6;
  const PAGE_TOKEN = '@@PAGE@@';
  function header(sh, title, sub) {
    const P = paper(), x0 = M.l, x1 = P.w - M.r, y = M.t, tw = title.length * 1.8 + 2.5;
    sh.add(txt(x0, y + 3.2, title, 3.9, C.ink, { font: F.disp, italic: true, weight: 500 }));
    if (sub) sh.add(txt(x0 + tw, y + 3.0, clip(sub, Math.max(12, Math.floor((x1 - x0 - tw - 60) / 1.1))), 2.0, C.faint));
    sh.add(txt(x1, y + 3.0, PAGE_TOKEN, 2.0, C.label, { anchor: 'end' }));
    return y + HEAD_H;
  }
  function numberPages(html) {
    const n = (html.match(/@@PAGE@@/g) || []).length; let i = 0;
    return html.replace(/@@PAGE@@/g, () => esc('Chancery Cursive' + (n > 1 ? ' · page ' + (++i) + ' of ' + n : '') + ' · v' + VERSION));
  }

  /* ---------------- ruling ---------------- */
  /* every guide is the same hairline; lines differ only in pattern. Baseline and waist solid, ascender dashed,
     descender and the number cap line dotted, slant guides a very light dash. */
  const LW = 0.12, DASH = '1.2 0.9', DOT = '0.25 0.75', SLANT_DASH = '0.8 1.4';
  function guideLines(x0, x1, top, u, num) {
    const yW = top + ZONE.asc * u, yB = yW + ZONE.x * u, yD = yB + ZONE.desc * u;
    return line(x0, top, x1, top, C.light, LW, DASH) +
      (num ? line(x0, yB - 7 * u, x1, yB - 7 * u, C.light, LW, DOT) : '') +
      line(x0, yW, x1, yW, C.rule, LW) + line(x0, yB, x1, yB, C.ruleDark, LW) + line(x0, yD, x1, yD, C.light, LW, DOT);
  }
  function slantLines(x0, x1, top, u, first, step) {
    const t = tanS(), yA = top, yD = top + 13 * u, lo = ZONE.desc * u * t, hi = 9 * u * t;
    let s = '';
    for (let bx = x0 + lo + first; bx + hi <= x1; bx += step) s += line(bx - lo, yD, bx + hi, yA, C.slant, LW, SLANT_DASH);
    return s;
  }
  function ruling(x0, x1, top, u, o) {
    o = o || {};
    const yW = top + ZONE.asc * u, yB = yW + ZONE.x * u;
    const band = (bx, bw) => '<rect x="' + r2(bx) + '" y="' + r2(yW) + '" width="' + r2(bw) + '" height="' + r2(ZONE.x * u) + '" fill="' + C.band + '"/>';
    const ends = C.bandEnds && x1 - x0 > 4 * C.bandEnds ? C.bandEnds : 0;
    let s = ends ? band(x0, ends) + band(x1 - ends, ends) : band(x0, x1 - x0);
    if (o.slant !== false) s += slantLines(x0, x1, top, u, 3 * u, 6 * u);
    s += guideLines(x0, x1, top, u, o.num);
    return { svg: s, base: yB };
  }
  /* the nib ladder: 13 squares of nib width (pen turned flat), stacked 4 / 5 / 4, plus the 1-nib gap */
  const LADDER_W = u => 2 * u + 9;
  function ladder(x, top, u) {
    let s = '';
    for (let k = 0; k < 13; k++) s += '<rect x="' + r2(x + (k % 2) * u) + '" y="' + r2(top + k * u) + '" width="' + r2(u) + '" height="' + r2(u) + '" fill="' + C.ladder + '"/>';
    s += '<rect x="' + r2(x + u + LW / 2) + '" y="' + r2(top + 13 * u + LW / 2) + '" width="' + r2(u - LW) + '" height="' + r2(u - LW) + '" fill="none" stroke="' + C.ladder + '" stroke-width="' + LW + '"/>';
    const fs = Math.max(2.1, Math.min(3, 1.15 * u));
    const bracket = (bx, a, b, lab) => {
      const y1 = top + a * u + 0.3, y2 = top + b * u - 0.3;
      return '<path d="M' + r2(bx - 0.6) + ' ' + r2(y1) + 'H' + r2(bx) + 'V' + r2(y2) + 'H' + r2(bx - 0.6) + '" fill="none" stroke="' + C.light + '" stroke-width="' + LW + '"/>' +
        txt(bx + 0.7, (y1 + y2) / 2 + fs * 0.36, lab, fs, C.faint, { weight: 600 });
    };
    const b1 = x + 2 * u + 1.1;
    s += bracket(b1, 0, 4, '4') + bracket(b1, 4, 9, '5') + bracket(b1, 9, 13, '4') + bracket(b1, 13, 14, '1');
    s += bracket(b1 + 3.8, 0, 9, '9');
    return s;
  }
  /* rule the page below yTop; a nib ladder sits in front of every line */
  function rowGeometry(u) {
    const P = paper(), t = tanS(), x1 = P.w - M.r;
    return { x: M.l + LADDER_W(u) + 1.2 + ZONE.desc * u * t, end: x1 - 1 - 9 * u * t, right: x1 };
  }
  function writingRows(sh, yTop, o) {
    const P = paper(), u = S.pen, x0 = M.l, x1 = P.w - M.r, lw = LADDER_W(u), g = rowGeometry(u);
    const n = Math.max(0, Math.floor((P.h - M.b - yTop + ZONE.gap * u) / (PITCH * u)));
    const rows = [];
    for (let i = 0; i < n; i++) {
      const top = yTop + i * PITCH * u, r = ruling(x0 + lw, x1, top, u, o);
      sh.add(r.svg + ladder(x0, top, u));   // the nib ladder runs down the margin, one per row
      rows.push({ top: top, base: r.base, x: g.x, end: g.end, right: g.right, u: u });
    }
    return rows;
  }

  /* ---------------- stroke-order pieces ---------------- */
  function chip(n, x, y, h) {
    const s = String(n), w = h * (s.length > 1 ? 1.5 : 1.08);
    return '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '" rx="' + r2(h * 0.22) + '" fill="' + C.accent + '"/>' +
      txt(x + w / 2, y + h * 0.74, s, h * 0.7, '#ffffff', { anchor: 'middle', weight: 600 });
  }
  const chipW = (n, h) => h * (String(n).length > 1 ? 1.5 : 1.08);
  /* squared distance from q to the segment a-b */
  function segDist2(q, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L)) : 0;
    const x = a[0] + t * dx - q[0], y = a[1] + t * dy - q[1];
    return x * x + y * y;
  }
  /* the arrow runs beside the stroke, on the side away from the letter's centre. Given `avoid` (the letter's
     strokes, page mm), it takes the side that crosses less of the letter's ink, so it stays just outside. */
  function arrow(P, u, centre, avoid) {
    const n = P.length; if (n < 2) return '';
    const L = [0];
    for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const total = L[n - 1]; if (total < 0.2) return '';
    const at = s => {
      let i = 1; while (i < n - 1 && L[i] < s) i++;
      const seg = (L[i] - L[i - 1]) || 1e-9, f = Math.min(1, Math.max(0, (s - L[i - 1]) / seg));
      return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f];
    };
    const K = 24, s0 = total * 0.08, s1 = total * 0.9, pts = [];
    for (let k = 0; k <= K; k++) pts.push(at(s0 + (s1 - s0) * k / K));
    const tang = pts.map((p, k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(K, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    });
    const off = 0.5 * u + 0.85, mid = K >> 1;
    const side = s => [pts[mid][0] - s * off * tang[mid][1], pts[mid][1] + s * off * tang[mid][0]];
    const dA = Math.hypot(side(1)[0] - centre[0], side(1)[1] - centre[1]), dB = Math.hypot(side(-1)[0] - centre[0], side(-1)[1] - centre[1]);
    const offset = s => pts.map((p, k) => [p[0] - s * off * tang[k][1], p[1] + s * off * tang[k][0]]);
    let sd = dA >= dB ? 1 : -1;
    if (avoid && avoid.length) {
      /* stay outside unless the outside runs across a good stretch of the letter's other ink */
      const lim = Math.pow(0.5 * u + 0.35, 2);
      const hits = O => O.filter(q => avoid.some(A => A.some((a, i) => i > 0 && segDist2(q, A[i - 1], a) < lim))).length;
      const hOut = hits(offset(sd)), hIn = hits(offset(-sd));
      if (hOut >= 5 && hOut >= hIn + 4) sd = -sd;
    }
    const O = offset(sd);
    const T = tang[K], E = O[K], ah = 0.45 * u + 0.75, N = [-T[1], T[0]];
    const tip = [E[0] + T[0] * ah * 0.55, E[1] + T[1] * ah * 0.55];
    const bl = [E[0] - T[0] * ah * 0.45 + N[0] * ah * 0.42, E[1] - T[1] * ah * 0.45 + N[1] * ah * 0.42];
    const br = [E[0] - T[0] * ah * 0.45 - N[0] * ah * 0.42, E[1] - T[1] * ah * 0.45 - N[1] * ah * 0.42];
    return '<path d="M' + O.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + '" fill="none" stroke="' + C.arrow + '" stroke-width="' + r2(0.07 * u + 0.12) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M' + r2(tip[0]) + ' ' + r2(tip[1]) + 'L' + r2(bl[0]) + ' ' + r2(bl[1]) + 'L' + r2(br[0]) + ' ' + r2(br[1]) + 'Z" fill="' + C.arrow + '"/>';
  }
  function startDot(p, u) {
    return '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="' + r2(0.2 * u + 0.38) + '" fill="' + C.accent + '" stroke="#ffffff" stroke-width="0.22"/>';
  }
  function miniGuides(x, top, u, w, num) {
    return guideLines(x, x + w, top, u, num);
  }
  /* one cell of a stroke-order strip: earlier strokes grey, this stroke black, dot at the start, arrow for direction */
  function stepCell(g, j, x, top, u, w, ch, chipH, noGuides) {
    const b = bounds(g), yB = top + 9 * u, ox = x + (w - b.span * u) / 2 - b.min * u;
    let s = noGuides ? '' : miniGuides(x, top, u, w, ch && kindOf(ch) === 'num');
    if (j >= g.s.length) return s + glyphAt(g, ox, yB, u, C.ink);
    for (let i = 0; i < j; i++) s += ink(place(g.s[i][1], ox, yB, u), u, C.prev);
    const P = place(g.s[j][1], ox, yB, u);
    s += ink(P, u, C.ink);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    g.s.forEach(st => place(st[1], ox, yB, u).forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
    s += arrow(P, u, [(x0 + x1) / 2, (y0 + y1) / 2]) + startDot(P[0], u);
    s += chip(g.s[j][0], x + 0.6, top + 0.3, chipH || 3.1);
    return s;
  }

  /* ---------------- sheets ---------------- */
  function sheetRuled() {
    const sh = Sheet('Ruled practice paper');
    if (S.paperGuides === 'edges') {
      const y = header(sh, 'Composition paper', 'Guidelines only at the edges, so the middle stays clean for centered work. ' + specLine());
      compRows(sh, y + 1, Infinity, 'edges', true);
    } else writingRows(sh, header(sh, 'Ruled practice paper', specLine()) + 1, {});
    return sh.html();
  }

  function fillRow(sh, row, key, g, mode) {
    const u = row.u, b = bounds(g), adv = b.span * u, gap = 2.4 * u;
    let x = row.x - b.min * u, k = 0;
    while (x + b.max * u <= row.end) {
      if (mode === 'model' && k > 0) break;
      const color = (mode === 'run' || mode === 'model') && k === 0 ? C.ink : C.ghost;
      if (mode !== 'alt' || k % 2 === 0) sh.glyph(key, g, x, row.base, u, color);
      x += adv + gap; k++;
    }
  }
  /* greedy word wrap in nib units; the first line can be shorter to leave room for an attribution */
  function wrapWords(words, room, firstRoom) {
    const lines = []; let cur = [], used = 0;
    words.forEach(w => {
      const ww = textWidth(w), lim = lines.length ? room : firstRoom;
      if (cur.length && used + WORD_GAP + ww > lim) { lines.push(cur); cur = []; used = 0; }
      used += (cur.length ? WORD_GAP : 0) + ww; cur.push(w);
    });
    if (cur.length) lines.push(cur);
    return lines;
  }
  /* a line is a list of words; a number in the list is an extra gap (in nibs) that replaces the word space */
  function drawWords(sh, row, toks, color) {
    let x = row.x, prevWord = false;
    toks.forEach(t => {
      if (typeof t === 'number') { x += t * row.u; prevWord = false; return; }
      if (prevWord) x += WORD_GAP * row.u;
      x += sh.text(t, x, row.base, row.u, color); prevWord = true;
    });
  }
  const unitWidth = un => un.reduce((a, w) => a + textWidth(w), 0) + WORD_GAP * (un.length - 1);
  /* word lists: whole names (never split) run along each line */
  function wrapUnits(units, room, gap) {
    const lines = []; let cur = [], used = 0;
    gap = gap || ITEM_GAP;
    units.forEach(un => {
      const w = unitWidth(un);
      if (cur.length && used + gap + w > room) { lines.push(cur); cur = []; used = 0; }
      if (cur.length) { cur.push(gap); used += gap; }
      un.forEach(x => cur.push(x)); used += w;
    });
    if (cur.length) lines.push(cur);
    return lines;
  }
  /* pack whole words onto one line, in order; a word that would overrun waits so a shorter one can finish the line */
  function packLine(words, room) {
    const fit = [], rest = []; let used = 0;
    words.forEach(w => {
      const need = (fit.length ? WORD_GAP : 0) + textWidth(w);
      if (used + need <= room) { fit.push(w); used += need; } else rest.push(w);
    });
    return { fit: fit, rest: rest };
  }
  /* fill the row with words; returns the words that did not fit */
  function wordsRow(sh, row, words, color) {
    const p = packLine(words, (row.end - row.x) / row.u);
    if (!p.fit.length) { if (words.length) drawWords(sh, row, [words[0]], color); return words.slice(1); }
    drawWords(sh, row, p.fit, color);
    return p.rest;
  }
  /* one word from each list in turn, so every letter shows up early */
  function interleave(lists) {
    const out = [];
    for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => { if (i < l.length) out.push(l[i]); });
    return out;
  }

  /* ---------------- stroke order drawn on the writing line, at full size ---------------- */
  function startMark(p, label, u) {
    const r = 0.28 * u + 0.6, s = label == null ? '' : String(label);
    return '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="' + r2(r) + '" fill="' + C.accent + '" stroke="#ffffff" stroke-width="0.25"/>' +
      (s ? txt(p[0], p[1] + r * 0.45, s, r * (s.length > 1 ? 0.95 : 1.25), '#ffffff', { anchor: 'middle', weight: 600 }) : '');
  }
  function centreOf(sets) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    sets.forEach(P => P.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
    return [(x0 + x1) / 2, (y0 + y1) / 2];
  }
  /* draw a letter stroke by stroke: colors[i] per stroke ('' leaves it out), an arrow on each stroke listed
     in `arrows`, and a start dot wherever labels[i] is set ('' gives a plain dot) */
  function strokesAt(g, ox, base, u, colors, arrows, labels) {
    const P = g.s.map(st => place(st[1], ox, base, u)), c = centreOf(P);
    let s = '';
    P.forEach((pts, i) => { if (colors[i]) s += ink(pts, u, colors[i]); });
    arrows.forEach(i => { s += arrow(P[i], u, c); });
    labels.forEach((l, i) => { if (l != null) s += startMark(P[i][0], l, u); });
    return s;
  }
  const upTo = n => Array.from({ length: n }, (_, i) => i);

  /* start points only: a dot where each stroke begins, a short lead showing which way it goes and the stroke's
     number set just behind the start, so the letter is written by hand at the right spacing without a trace */
  function startHints(g, ox, base, u) {
    const r = 0.1 * u + 0.28, w = r2(0.07 * u + 0.12), fs = 0.3 * u + 1.0;
    let out = '';
    g.s.forEach((st, i) => {
      const P = place(st[1], ox, base, u);
      if (!P.length) return;
      let total = 0;
      for (let k = 1; k < P.length; k++) total += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
      const lead = Math.min(1.6 * u, 0.6 * total);
      let T0 = [0, 1];
      if (lead > r + 0.4) {
        const pts = [P[0]]; let acc = 0;
        for (let k = 1; k < P.length; k++) {
          const d = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
          if (acc + d >= lead) { const f = (lead - acc) / (d || 1e-9); pts.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f]); break; }
          acc += d; pts.push(P[k]);
        }
        const E = pts[pts.length - 1], A = pts[Math.max(0, pts.length - 2)], l = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1;
        const T = [(E[0] - A[0]) / l, (E[1] - A[1]) / l], N = [-T[1], T[0]], ah = 0.3 * u + 0.5;
        const q = pts.find(p => Math.hypot(p[0] - P[0][0], p[1] - P[0][1]) > 0.3 * u) || E, lq = Math.hypot(q[0] - P[0][0], q[1] - P[0][1]) || 1;
        T0 = [(q[0] - P[0][0]) / lq, (q[1] - P[0][1]) / lq];
        const bl = [E[0] - T[0] * ah + N[0] * ah * 0.42, E[1] - T[1] * ah + N[1] * ah * 0.42];
        const br = [E[0] - T[0] * ah - N[0] * ah * 0.42, E[1] - T[1] * ah - N[1] * ah * 0.42];
        out += '<path d="M' + pts.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + '" fill="none" stroke="' + C.arrow + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M' + r2(E[0] + T[0] * ah * 0.2) + ' ' + r2(E[1] + T[1] * ah * 0.2) + 'L' + r2(bl[0]) + ' ' + r2(bl[1]) + 'L' + r2(br[0]) + ' ' + r2(br[1]) + 'Z" fill="' + C.arrow + '"/>';
      }
      const p = P[0], d = r + 0.62 * fs, lx = p[0] - T0[0] * d, ly = p[1] - T0[1] * d;
      out += '<circle cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="' + r2(r) + '" fill="' + C.accent + '"/>' +
        txt(lx, ly + fs * 0.36, String(i + 1), fs, C.arrow, { anchor: 'middle', weight: 600 });
    });
    return out;
  }
  function hintRow(sh, row, g) {
    const u = row.u, b = bounds(g), adv = b.span * u + 2.4 * u;
    for (let x = row.x - b.min * u; x + b.max * u <= row.end; x += adv) sh.add(startHints(g, x, row.base, u));
  }

  /* the letter built up stroke by stroke on the line itself.
     Looking row: earlier strokes grey, the new stroke in ink, its card number above, then the finished letter,
     then light copies showing every stroke's numbered start and direction.
     Tracing row: strokes 1, 1-2, 1-2-3 ... in light grey to trace in order, then the whole letter. */
  function buildRow(sh, row, ch, g, trace) {
    const u = row.u, b = bounds(g), n = g.s.length, gap = 3.2 * u, chipH = Math.min(3.4, 0.9 * u + 1.2);
    let x = row.x - b.min * u, k = 0;
    while (x + b.max * u <= row.end) {
      const j = k % (n + 1);
      if (!trace && k > n) {
        sh.add(strokesAt(g, x, row.base, u, g.s.map(() => C.ghost), upTo(n), g.s.map((_, i) => i + 1)));
      } else if (j === n) {
        sh.glyph(ch, g, x, row.base, u, trace ? C.ghost : C.ink);
      } else if (trace) {
        sh.add(strokesAt(g, x, row.base, u, g.s.map((_, i) => (i <= j ? C.ghost : '')), upTo(j + 1), g.s.map((_, i) => (i <= j ? i + 1 : null))));
      } else {
        sh.add(strokesAt(g, x, row.base, u, g.s.map((_, i) => (i < j ? C.prev : i === j ? C.ink : '')), [j], g.s.map((_, i) => (i === j ? i + 1 : null))));
        sh.add(chip(g.s[j][0], x + b.min * u, row.top + 0.3, chipH));
      }
      x += b.span * u + gap; k++;
    }
  }
  function recipeLine(sh, y, g) {
    const P = paper(), x0 = M.l, x1 = P.w - M.r;
    sh.add(txt(x0, y + 3.3, 'STROKES IN ORDER', 2.1, C.label, { weight: 600, ls: 0.3 }));
    let cx = x0 + 27;
    g.s.forEach((st, i) => {
      if (i) { sh.add(txt(cx + 0.9, y + 3.6, '+', 3, C.label, { anchor: 'middle' })); cx += 2.6; }
      sh.add(chip(st[0], cx, y + 0.6, 3.9)); cx += chipW(st[0], 3.9) + 0.9;
    });
    sh.add(txt(x1, y + 3.3, 'Numbered dot: where each stroke starts, in order. Arrow: which way to pull. Square: stroke number on the card.', 2.1, C.faint, { anchor: 'end' }));
    let ny = y + 6;
    if (g.note) { sh.add(txt(x0, ny + 2.3, g.note, 2.2, C.label)); ny += 3.4; }
    return ny;
  }
  function sheetLetter(ch) {
    const g = KIT.glyphs[ch], k = kindOf(ch);
    const sh = Sheet(KIND[k] + ' ' + ch);
    let y = header(sh, KIND[k] + ' ' + ch, specLine());
    y = recipeLine(sh, y, g) + 1;
    const rows = writingRows(sh, y, { num: k === 'num' });
    const words = KIT.words[ch] || [];
    /* the words line is filled edge to edge; with a very small pen the list starts again once every word is used */
    let wq = words.slice();
    if (rows.length) { const room = (rows[0].end - rows[0].x) / rows[0].u; while (words.length && unitWidth(wq) < room) wq = wq.concat(words); }
    /* after the build-up, the practice runs in threes: a line of light, thin inline letters, the same line as a
       single center line, then a blank line to write on. First the letter, then its sample words. */
    const plan = rows.length >= 7 ? ['build', 'steps', 'trace', 'center', 'blank', 'hints', 'words', 'wordsCenter', 'blank']
                                   : ['build', 'steps', 'trace', 'center', 'blank', 'words'];
    const asInline = fn => withState({ trace: 'inline' }, fn), asLine = fn => withState({ trace: 'single' }, fn);
    let shown = wq;
    rows.forEach((row, i) => {
      const m = plan[i] || 'blank';
      if (m === 'build') buildRow(sh, row, ch, g, false);
      else if (m === 'steps') buildRow(sh, row, ch, g, true);
      else if (m === 'trace') asInline(() => fillRow(sh, row, ch, g, m));
      else if (m === 'center') asLine(() => fillRow(sh, row, ch, g, m));
      else if (m === 'words') { if (wq.length) { shown = wq; wq = asInline(() => wordsRow(sh, row, wq, C.ghost)); } }
      else if (m === 'wordsCenter') { if (shown.length) asLine(() => wordsRow(sh, row, shown, C.ghost)); }
      else if (m === 'hints') hintRow(sh, row, g);
    });
    return sh.html();
  }

  function sheetReview(chars, label) {
    const sh = Sheet('Review ' + label);
    const y = header(sh, 'Review ' + label, specLine());
    const rows = writingRows(sh, y + 1, { num: /^[0-9]+$/.test(chars) });
    const allLower = /^[a-z]+$/.test(chars);
    const own = interleave([...chars].map(c => KIT.words[c] || []));
    let pool = allLower ? [...new Set(KIT.wordList.concat(own))].filter(w => [...w].every(c => chars.includes(c))) : [];
    if (pool.length < 4) pool = [...new Set(own)];
    let wq = pool.slice();
    rows.forEach((row, i) => {
      if (i === 0 || i === 1) {
        let x = row.x; const u = row.u;
        for (const c of chars) {
          const g = KIT.glyphs[c]; if (!g) continue;
          const b = bounds(g);
          if (x + b.span * u > row.end) break;
          sh.glyph(c, g, x - b.min * u, row.base, u, i === 0 ? C.ink : C.ghost);
          x += b.span * u + 2.6 * u;
        }
      } else if (i % 2 === 1 && pool.length) {
        if (!wq.length) wq = pool.slice();
        wq = wordsRow(sh, row, wq, C.ghost);
      }
    });
    return sh.html();
  }

  /* one review sheet per kind of character (a–z, A–Z, 0–9, symbols) so each one gets its own rows */
  function reviewSheets(chars) {
    const kinds = ['lc', 'uc', 'num', 'punct'].map(k => [...chars].filter(c => kindOf(c) === k).join('')).filter(Boolean);
    return kinds.filter(cs => cs.length > 1).map(cs => sheetReview(cs, setLabel(cs))).join('');
  }

  function usedIn(n) {
    const out = { lc: [], uc: [], num: [], punct: [] };
    Object.keys(KIT.glyphs).forEach(ch => { if (SETS.all[1].includes(ch) && KIT.glyphs[ch].s.some(st => st[0] === n)) out[kindOf(ch)].push(ch); });   // the core set; extras have their own sheets
    return out;
  }
  function sheetStrokeChart() {
    const P = paper(), sh = Sheet('The 14 basic strokes');
    const y = header(sh, 'The 14 basic strokes', 'Every letter in this kit is built from these 14 pen strokes. ' + S.slant + '° slant, pen at 45°.');
    const x0 = M.l, x1 = P.w - M.r, cols = P.land ? 6 : 4, rows = Math.ceil(16 / cols), gx = 3, gy = 3;
    const cw = (x1 - x0 - gx * (cols - 1)) / cols;
    const ch = Math.min(72, (P.h - M.b - y - gy * (rows - 1)) / rows), u = Math.min(1.75, (ch - 30) / 13.6);   // cards grow to fill the page
    const descChars = Math.floor((cw - 4) / 1.12), usedChars = Math.floor((cw - 4) / 1.05);
    for (let n = 1; n <= 14; n++) {
      const col = (n - 1) % cols, row = Math.floor((n - 1) / cols), cx = x0 + col * (cw + gx), cy = y + row * (ch + gy);
      const st = KIT.strokes[n], g = strokeGlyph(n), b = bounds(g), top = cy + 2.2;
      sh.add('<rect x="' + r2(cx) + '" y="' + r2(cy) + '" width="' + r2(cw) + '" height="' + r2(ch) + '" rx="1.2" fill="' + C.card + '"/>');
      sh.add(miniGuides(cx + 2, top, u, cw - 4, false));
      const ox = cx + (cw - b.span * u) / 2 - b.min * u, P0 = place(st.d, ox, top + 9 * u, u);
      sh.add(ink(P0, u, C.ink));
      let gx0 = Infinity, gx1 = -Infinity, gy0 = Infinity, gy1 = -Infinity;
      P0.forEach(p => { gx0 = Math.min(gx0, p[0]); gx1 = Math.max(gx1, p[0]); gy0 = Math.min(gy0, p[1]); gy1 = Math.max(gy1, p[1]); });
      sh.add(arrow(P0, u, [(gx0 + gx1) / 2 - 3, (gy0 + gy1) / 2]) + startDot(P0[0], u));
      const by = top + 13 * u + 1.4;
      sh.add('<rect x="' + r2(cx) + '" y="' + r2(by) + '" width="' + r2(cw) + '" height="5" fill="' + C.accent + '"/>');
      sh.add(txt(cx + cw / 2, by + 3.75, String(n), 3.6, '#ffffff', { anchor: 'middle', weight: 600 }));
      let ty = by + 9.2;
      sh.add(txt(cx + 2.2, ty, st.name, 3, C.ink, { weight: 600 }));
      ty += 3.6;
      wrap(st.desc, descChars).slice(0, 3).forEach(l => { sh.add(txt(cx + 2.2, ty, l, 2.2, C.label)); ty += 2.85; });
      const used = usedIn(n), parts = [];
      ['lc', 'uc', 'num'].forEach(k => { if (used[k].length) parts.push(used[k].join(' ')); });
      const usedLines = wrap('Used in: ' + parts.join('  ·  '), usedChars).slice(0, 2);
      usedLines.forEach((l, i) => sh.add(txt(cx + 2.2, cy + ch - 4.6 + i * 2.7 - (usedLines.length > 1 ? 1.2 : 0), l, 2.15, C.accent, { weight: i === 0 ? 500 : 400 })));
    }
    // notes fill the empty slots after card 14
    const startCol = 14 % cols, lastRow = Math.floor(14 / cols);
    const lx = x0 + startCol * (cw + gx), ly = y + lastRow * (ch + gy) + 3, noteChars = Math.floor(((cols - startCol) * (cw + gx) - 6) / 1.1);
    const notes = [
      ['Reading the cards', 'The dot is where the nib starts; the arrow shows the direction. Every stroke is a pull, so the pen never pushes against the grain of the paper.'],
      ['Thick and thin', 'Keep the pen at 45° and let direction do the work: a \\ stroke prints full width, a / stroke a hairline, uprights and flats about 70%.'],
      ['Spacing', 'Small letters are 5 nib widths tall, tall letters 9. Descenders drop 4, and lines sit 1 nib apart: 14 nibs from one line to the next.']
    ];
    let ny = ly;
    notes.forEach(nt => {
      sh.add(txt(lx, ny, nt[0], 2.7, C.ink, { weight: 600 })); ny += 3.3;
      wrap(nt[1], noteChars).forEach(l => { sh.add(txt(lx, ny, l, 2.2, C.label)); ny += 2.8; });
      ny += 1.6;
    });
    freehandFill(sh, Math.max(ny, y + rows * ch + (rows - 1) * gy) + 2);
    return sh.html();
  }

  /* ---------------- one sheet per stroke: the stroke alone, then inside the letters that use it ---------------- */
  const strokeLetters = n => { const u = usedIn(n); return u.lc.concat(u.uc, u.num); };
  function strokeRow(sh, row, n, trace) {
    const g = strokeGlyph(n), b = bounds(g), u = row.u, gap = 2.8 * u;
    let x = row.x - b.min * u, k = 0;
    while (x + b.max * u <= row.end) {
      if (trace) sh.add(strokesAt(g, x, row.base, u, [C.ghost], [0], [k === 0 ? n : '']));
      else if (k === 0) sh.add(strokesAt(g, x, row.base, u, [C.ink], [0], [n]));
      else sh.glyph('stroke' + n, g, x, row.base, u, C.ghost);
      x += b.span * u + gap; k++;
    }
  }
  /* letters that use stroke n: that stroke in ink with its numbered start and arrow, the rest grey.
     In the tracing version every stroke is light and the guide stays on stroke n. Returns what did not fit. */
  function contextRow(sh, row, n, list, trace) {
    const u = row.u, gap = 3.2 * u; let x = row.x, i = 0;
    for (; i < list.length; i++) {
      const g = KIT.glyphs[list[i]], b = bounds(g), ox = x - b.min * u;
      if (ox + b.max * u > row.end) break;
      const hit = g.s.map(st => st[0] === n);
      sh.add(strokesAt(g, ox, row.base, u, g.s.map((_, k) => (trace ? C.ghost : hit[k] ? C.ink : C.prev)),
        upTo(g.s.length).filter(k => hit[k]), g.s.map((_, k) => (hit[k] ? k + 1 : null))));
      x = ox + b.max * u + gap;
    }
    return list.slice(i);
  }
  function sheetStroke(n) {
    const st = KIT.strokes[n], sh = Sheet('Stroke ' + n + ': ' + st.name), P = paper(), x0 = M.l, x1 = P.w - M.r;
    let y = header(sh, 'Stroke ' + n + ': ' + st.name, st.desc + ' ' + specLine());
    const list = strokeLetters(n), used = usedIn(n), parts = [];
    ['lc', 'uc', 'num'].forEach(k => { if (used[k].length) parts.push(used[k].join(' ')); });
    sh.add(chip(n, x0, y + 0.5, 4));
    sh.add(txt(x0 + chipW(n, 4) + 2, y + 3.5, clip('Used in: ' + parts.join('  ·  '), 70), 2.4, C.label, { weight: 500 }));
    sh.add(txt(x1, y + 3.5, 'Dot: where the nib starts. Arrow: which way to pull. In the letters, this stroke is in black.', 2.1, C.faint, { anchor: 'end' }));
    y += 6.5;
    const rows = writingRows(sh, y, {});
    const plan = rows.length >= 7 ? ['model', 'trace', 'blank', 'context', 'contextTrace', 'blank', 'context', 'contextTrace']
                                   : ['model', 'trace', 'context', 'contextTrace', 'blank'];
    let rest = list.slice(), shown = [];
    rows.forEach((row, i) => {
      const m = plan[i] || 'blank';
      if (m === 'model') strokeRow(sh, row, n, false);
      else if (m === 'trace') strokeRow(sh, row, n, true);
      else if (m === 'context') { shown = rest; rest = contextRow(sh, row, n, rest, false); shown = shown.slice(0, shown.length - rest.length); }
      else if (m === 'contextTrace') contextRow(sh, row, n, shown, true);
    });
    return sh.html();
  }

  function sheetsDrill() {
    const out = []; let n = 1;
    while (n <= 14) {
      const sh = Sheet('Stroke drills');
      const y = header(sh, 'Stroke drills', 'One basic stroke per line: trace the light ones, then carry on unaided. ' + specLine());
      const rows = writingRows(sh, y + 1, {});
      rows.forEach(row => {
        if (n > 14) return;
        const h = Math.min(4.2, 1.6 * row.u);
        sh.add(chip(n, row.x - 0.5, row.top + 0.6, h));
        fillRow(sh, Object.assign({}, row, { x: row.x + chipW(n, h) + 2.5 }), 'stroke' + n, strokeGlyph(n), 'run');
        n++;
      });
      out.push(sh.html());
      if (!rows.length) break;
    }
    return out.join('');
  }

  /* ---------------- stroke order: grouped families, stroke names spelled out, then combination practice ---------------- */
  const KIND_PLURAL = { lc: 'Lowercase', uc: 'Capitals', num: 'Numerals', punct: 'Symbols' };
  const KIND_ORDER = ['lc', 'uc', 'num', 'punct'];
  /* letters grouped by the stroke they start with (within lowercase, capitals, numerals, symbols) */
  function orderGroups(chars, arrange) {
    const list = [...chars].filter(c => KIT.glyphs[c]), out = [];
    if (arrange !== 'group') {
      KIND_ORDER.forEach(k => {
        const of = list.filter(c => kindOf(c) === k);
        if (of.length) out.push({ title: '', label: KIND_PLURAL[k] + ': ' + of.join(' '), chars: of });
      });
      return out;
    }
    KIND_ORDER.forEach(k => {
      const byFirst = new Map();
      list.filter(c => kindOf(c) === k).forEach(c => {
        const f = KIT.glyphs[c].s[0][0];
        if (!byFirst.has(f)) byFirst.set(f, []);
        byFirst.get(f).push(c);
      });
      [...byFirst.keys()].sort((a, b) => a - b).forEach(f => {
        const title = KIND_PLURAL[k] + ' that start with stroke ' + f + ', ' + KIT.strokes[f].name.toLowerCase();
        out.push({ title: title, label: title + ': ' + byFirst.get(f).join(' '), chars: byFirst.get(f) });
      });
    });
    return out;
  }
  function sheetsOrder(chars) {
    const P = paper(), x0 = M.l, x1 = P.w - M.r, u = 1.3, capH = 3.4, rowH = 13 * u + 4.6 + capH, labelW = 33, cols = 5, bandH = 7;
    const cw = (x1 - x0 - labelW) / cols, out = [], groups = orderGroups(chars, S.arrange);
    const items = [];
    groups.forEach(gr => { if (gr.title) items.push({ band: gr }); gr.chars.forEach(c => items.push({ ch: c })); });
    let i = 0;
    while (i < items.length) {
      const sh = Sheet('Stroke order');
      let y = header(sh, 'Stroke order', 'Grey: strokes done. Black: the next stroke. Dot: start. Arrow: direction. Square: stroke number on the card. Under each step: the stroke by name.');
      ['Letter', 'Step 1', 'Step 2', 'Step 3', 'Step 4', 'Finished'].forEach((h, k) => {
        const hx = k === 0 ? x0 : x0 + labelW + (k - 1) * cw + cw / 2;
        sh.add(txt(hx, y + 2.2, h.toUpperCase(), 2.1, C.label, { weight: 600, ls: 0.3, anchor: k === 0 ? 'start' : 'middle' }));
      });
      y += 4.5;
      const bottom = P.h - M.b; let r = 0;
      while (i < items.length) {
        const it = items[i];
        if (it.band) {
          if (y + bandH + rowH > bottom) break;                  // never strand a group title at the foot of a page
          sh.add(line(x0, y + 0.4, x1, y + 0.4, C.ruleDark, LW));
          sh.add(txt(x0, y + 4.6, it.band.title, 2.9, C.ink, { weight: 600 }));
          sh.add(txt(x1, y + 4.6, it.band.chars.join('  '), 3.2, C.label, { anchor: 'end', font: F.disp, italic: true }));
          y += bandH; i++; r = 0; continue;
        }
        if (y + rowH > bottom) break;
        const ch = it.ch, g = KIT.glyphs[ch];
        if (C.zebra && r % 2 === 0) sh.add('<rect x="' + r2(x0) + '" y="' + r2(y) + '" width="' + r2(x1 - x0) + '" height="' + r2(rowH) + '" fill="' + C.zebra + '"/>');
        else if (!C.zebra) sh.add(line(x0, y + rowH, x1, y + rowH, C.hair, LW));
        sh.add(txt(x0 + 2, y + rowH / 2 + 2.4, ch, 9, C.ink, { font: F.disp, italic: true, weight: 500 }));
        let cx = x0 + 12;
        g.s.forEach(st => { sh.add(chip(st[0], cx, y + rowH / 2 - 2.6, 3.4)); cx += chipW(st[0], 3.4) + 0.8; });
        const steps = g.s.length;
        for (let k = 0; k < cols; k++) {
          const isFinal = k === cols - 1, j = isFinal ? steps : k;
          if (!isFinal && k >= steps) continue;
          const cx0 = x0 + labelW + k * cw + 1;
          sh.add(stepCell(g, j, cx0, y + 2.2, u, cw - 2, ch));
          const cap = isFinal ? 'finished' : KIT.strokes[g.s[j][0]].name;
          sh.add(txt(cx0 + (cw - 2) / 2, y + 2.2 + 13 * u + 2.9, (isFinal ? '' : (k + 1) + '. ') + cap, 2.1, isFinal ? C.faint : C.label, { anchor: 'middle' }));
        }
        y += rowH; i++; r++;
      }
      freehandFill(sh, y + 2);
      out.push(sh.html());
    }
    if (S.combos !== 'none') out.push(sheetsCombos(S.arrange === 'group' ? groups : orderGroups(chars, 'alpha')));
    return out.join('');
  }

  /* combination practice: every pair within a small group (aa ab ac ...), or n-letter-n for big ones, then words */
  const SYMBOL_LINES = ['Yes! No? Maybe.', 'Note: one; two, three.', 'It\'s "fine" (mostly).', 'well-known 1-2 and/or',
    '2 + 2 = 4', 'Rule #1: 100% effort', 'Price: $5', 'wait — what?', '1–9 a/b'];
  function comboContent(cs) {
    const all = k => cs.every(c => kindOf(c) === k), uniq = a => [...new Set(a)];
    if (all('lc')) {
      const pairs = cs.length <= 8 ? cs.flatMap(a => cs.map(b => a + b)) : cs.map(c => 'n' + c + 'n');
      let words = KIT.wordList.filter(w => [...w].every(c => cs.includes(c)));
      if (words.length < 6) words = uniq(words.concat(cs.flatMap(c => (KIT.words[c] || []).slice(0, 3))));
      return { pairs: pairs, words: words.slice(0, 30) };
    }
    if (all('uc')) return { pairs: cs.map(c => c + 'n'), words: uniq(cs.flatMap(c => (KIT.words[c] || []).slice(0, 1))).slice(0, 30) };
    if (all('num')) return { pairs: cs.length <= 10 ? cs.flatMap(a => cs.map(b => a + b)) : cs, words: uniq(cs.flatMap(c => (KIT.words[c] || []).slice(0, 3))).slice(0, 30) };
    return { pairs: [], words: SYMBOL_LINES.filter(l => cs.some(c => l.includes(c))) };
  }
  function sheetsCombos(groups) {
    const u = S.pen, g = rowGeometry(u), room = (g.end - g.x) / u, tasks = [];
    groups.forEach(gr => {
      const c = comboContent(gr.chars), start = tasks.length;
      let first = true;
      const push = lines => lines.forEach(ln => { tasks.push({ words: ln, by: '', pair: 2 }); tasks.push({ words: null, by: first ? gr.label : '' }); first = false; });
      if (c.pairs.length) push(wrapUnits(c.pairs.map(p => [p]), room, WORD_GAP * 1.4));
      if (c.words.length) {
        const units = c.words.map(w => normalize(w).split(' '));
        push(all_symbols(gr.chars) ? wrapUnits(units, room) : wrapWords(c.words, room, room));
      }
      if (tasks.length > start) tasks[start].keep = tasks.length - start;
    });
    if (!tasks.length) return '';
    const out = [], st = { i: 0 };
    for (let p = 0; p < 60 && st.i < tasks.length; p++) {
      const sh = Sheet('Combination practice');
      const rows = writingRows(sh, header(sh, 'Combination practice', 'Letters joined in pairs, then in words, group by group. Trace each light line, then copy it on the line below. ' + specLine()) + 1, {});
      if (!rows.length) break;
      runTasks(sh, rows, tasks, st);
      out.push(sh.html());
    }
    return out.join('');
  }
  const all_symbols = cs => cs.every(c => kindOf(c) === 'punct');

  /* ---------------- words and quotes ---------------- */
  const collection = () => QUOTES.find(c => c.id === S.coll) || null;
  function quoteItems() {
    const c = collection();
    if (!c) return [{ t: S.text, by: '' }];
    if (S.quote === 'all') return c.items.map(it => ({ t: it[0], by: it[1] }));
    const i = Math.max(0, Math.min(c.items.length - 1, parseInt(S.quote, 10) || 0));
    return [{ t: c.items[i][0], by: c.items[i][1] }];
  }
  const ATTR_FS = 2.3;
  const attrWidth = by => (by ? by.length * ATTR_FS * 0.5 + 6 : 0);
  function drawAttr(sh, row, by) {
    sh.add(txt(row.right, row.top + ATTR_FS + 0.7, '— ' + by, ATTR_FS, C.faint, { anchor: 'end', italic: true }));
  }
  /* turn quotes into writing-line tasks: pink words to trace, then (optionally) a blank line to copy onto */
  function quoteTasks(items, opts) {
    const u = S.pen, g = rowGeometry(u), room = (g.end - g.x) / u, tasks = [];
    const pair = opts.copy ? 2 : 1;   // a traced line and its copy line stay on the same page
    if (opts.flow) {
      wrapUnits(items.map(it => normalize(it.t).split(' ').filter(Boolean)), room).forEach(ln => {
        tasks.push({ words: ln, by: '', pair: pair });
        if (opts.copy) tasks.push({ words: null, by: '' });
      });
      return tasks;
    }
    items.forEach(it => {
      const words = normalize(it.t).split(' ').filter(Boolean), by = normalize(it.by), start = tasks.length;
      if (!words.length) return;
      wrapWords(words, room, opts.copy ? room : room - attrWidth(by) / u).forEach((ln, k) => {
        tasks.push({ words: ln, by: !opts.copy && k === 0 ? by : '', pair: pair });
        if (opts.copy) tasks.push({ words: null, by: k === 0 ? by : '' });
      });
      tasks[start].keep = tasks.length - start;   // the whole quote stays together when it fits on a page
    });
    return tasks;
  }
  /* how many writing lines a page holds below the standard header */
  const fullPageRows = () => Math.max(1, Math.floor((paper().h - M.b - (M.t + HEAD_H + 1) + ZONE.gap * S.pen) / (PITCH * S.pen)));
  /* write tasks onto ruled rows, each quote once; lines left over stay blank for free practice.
     Page-break aware: a quote that would be split moves whole to the next page, unless it is longer
     than a full page anyway; a traced line is never separated from its copy line. */
  function runTasks(sh, rows, tasks, state) {
    const cap = fullPageRows();
    for (let r = 0; r < rows.length; r++) {
      if (state.i >= tasks.length) return;
      const task = tasks[state.i], left = rows.length - r;
      if (left < cap && ((task.keep && task.keep > left && task.keep <= cap) || (task.pair && task.pair > left))) return;
      state.i++;
      if (task.words) drawWords(sh, rows[r], task.words, C.ghost);
      if (task.by) drawAttr(sh, rows[r], task.by);
    }
  }
  function sheetsWords() {
    const c = collection(), items = quoteItems(), all = !!c && S.quote === 'all', copy = S.layout !== 'trace';
    const flow = !!(c && c.flow && all);
    const tasks = quoteTasks(items, { copy: copy, flow: flow });
    if (!tasks.length) return '';
    const title = c ? c.name : 'Words';
    const howTo = copy ? 'Trace each light line, then copy it on the line below.' : 'Trace each light line.';
    const sub = all ? c.note + ' ' + howTo : '“' + normalize(items[0].t) + '”' + (items[0].by ? ' — ' + normalize(items[0].by) : '');
    const out = [], st = { i: 0 };
    for (let p = 0; p < 120; p++) {
      const sh = Sheet(title);
      const rows = writingRows(sh, header(sh, title, sub) + 1, {});
      if (!rows.length) break;
      runTasks(sh, rows, tasks, st);
      out.push(sh.html());
      if (st.i >= tasks.length) break;
    }
    return out.join('');
  }

  /* ---------------- random quote: letter-by-letter breakdown, then the full quote ---------------- */
  function randomPool() {
    /* "every quote list" means real quotes: word lists and the pangram drills are left out */
    const lists = S.studyColl === 'everything' ? QUOTES.filter(c => !c.flow && c.id !== 'pangrams') : QUOTES.filter(c => c.id === S.studyColl);
    const pool = [];
    lists.forEach(c => c.items.forEach((it, i) => pool.push(c.id + ':' + i)));
    return pool;
  }
  function pickRandom() {
    const pool = randomPool();
    if (!pool.length) return;
    let k, guard = 0;
    do { k = pool[Math.floor(Math.random() * pool.length)]; } while (k === S.studyPick && pool.length > 1 && guard++ < 25);
    S.studyPick = k;
  }
  function studyItem() {
    const parts = (S.studyPick || '').split(':'), c = QUOTES.find(q => q.id === parts[0]);
    const it = c && c.items[parseInt(parts[1], 10)];
    return it ? { t: it[0], by: it[1], list: c.name } : null;
  }
  function sheetsStudy() {
    if (!studyItem()) pickRandom();
    const it = studyItem();
    if (!it) return '';
    const P = paper(), x0 = M.l, x1 = P.w - M.r, text = normalize(it.t);
    const sh = Sheet('Random quote');
    const by = normalize(it.by), from = by.indexOf(it.list) === -1 ? ' · from ' + it.list : '';
    let y = header(sh, 'Random quote', '“' + text + '”' + (by ? ' — ' + by : '') + from);
    const chars = [...new Set([...text].filter(ch => ch !== ' ' && KIT.glyphs[ch]))];
    sh.add(txt(x0, y + 2.4, 'LETTER BY LETTER', 2.1, C.label, { weight: 600, ls: 0.3 }));
    sh.add(txt(x1, y + 2.4, chars.length + ' letters and marks, in the order they first appear. Dot: start. Arrow: direction.', 2.1, C.faint, { anchor: 'end' }));
    y += 4;
    const cols = P.land ? 3 : 2, colGap = 5, entryW = (x1 - x0 - colGap * (cols - 1)) / cols, labelW = 8;
    /* bigger examples; each letter's guidelines run the full column width, so the space after the
       finished letter is ruled for extra practice. No shading. */
    const cellW = (entryW - labelW) / 5, u = Math.min(1.0, (cellW - 3) / 9), rowH = 13 * u + 3.4;
    chars.forEach((ch, k) => {
      const col = k % cols, row = Math.floor(k / cols), ex = x0 + col * (entryW + colGap), ey = y + row * rowH, g = KIT.glyphs[ch];
      sh.add(miniGuides(ex + labelW, ey + 0.9, u, entryW - labelW, kindOf(ch) === 'num'));
      sh.add(txt(ex + 1.2, ey + 9 * u + 1.6, ch, 7, C.ink, { font: F.disp, italic: true, weight: 500 }));
      for (let j = 0; j <= g.s.length; j++) sh.add(stepCell(g, j, ex + labelW + j * cellW, ey + 0.9, u, cellW - 1.2, ch, 2.4, true));
    });
    y += Math.ceil(chars.length / cols) * rowH + 3;
    const tasks = quoteTasks([it], { copy: true, flow: false }), out = [], st = { i: 0 };
    const avail = Math.max(0, Math.floor((P.h - M.b - (y + 5.5) + ZONE.gap * S.pen) / (PITCH * S.pen)));
    const moveQuote = tasks.length > avail && tasks.length <= fullPageRows();
    let rows = [];
    if (avail > 0) {
      sh.add(line(x0, y, x1, y, C.hair, LW));
      sh.add(txt(x0, y + 3.8, moveQuote ? 'EXTRA PRACTICE' : 'THE FULL QUOTE', 2.1, C.label, { weight: 600, ls: 0.3 }));
      sh.add(txt(x1, y + 3.8, moveQuote ? 'The full quote is on the next page, so it stays in one piece.' : 'Trace each light line, then copy it on the line below.', 2.1, C.faint, { anchor: 'end' }));
      rows = writingRows(sh, y + 5.5, {});
      if (!moveQuote) runTasks(sh, rows, tasks, st);
    }
    out.push(sh.html());
    /* the full quote on its own page when it moved, or the rest of a quote longer than a page */
    for (let p = 0; p < 10 && st.i < tasks.length; p++) {
      const title2 = st.i === 0 ? 'Random quote: the full quote' : 'Random quote, continued';
      const sh2 = Sheet(title2);
      rows = writingRows(sh2, header(sh2, title2, '“' + text + '”' + (st.i === 0 ? ' — ' + by + '. Trace each light line, then copy it on the line below.' : '')) + 1, {});
      if (!rows.length) break;
      runTasks(sh2, rows, tasks, st);
      out.push(sh2.html());
    }
    return out.join('');
  }

  /* ---------------- composition: guides only at the edges, text centered (or left/right) between them ---------------- */
  /* composition layout: the edge marks live in the side margins, outside the writing area, so they never
     touch the letters. Each margin is as wide as the marks (or the nib ladder, if wider); a 2 mm gap
     separates the marks from the writing area, and centered text sits on the page centre. */
  function compGeometry(u) {
    const P = paper(), t = tanS(), E = S.compEdge, gut = Math.max(E, LADDER_W(u)), gap = 2;
    const lb = M.l + gut, ra = P.w - M.r - gut;                // inner ends of the two margins
    const wa = lb + gap, wb = ra - gap;                          // the writing area
    return { left: [lb - E, lb], right: [ra, ra + E], wa: wa, wb: wb,
      x: wa + ZONE.desc * u * t, end: wb - 9 * u * t, center: (wa + wb) / 2 };
  }
  /* guideline stubs in the margins at the same heights as full ruling, with a slant line or two to set the angle */
  function edgeRuling(segs, top, u) {
    const yW = top + ZONE.asc * u;
    let s = '';
    segs.forEach(seg => {
      const a = seg[0], b = seg[1];
      s += '<rect x="' + r2(a) + '" y="' + r2(yW) + '" width="' + r2(b - a) + '" height="' + r2(ZONE.x * u) + '" fill="' + C.band + '"/>';
      s += slantLines(a, b, top, u, 1.5, 6 * u) + guideLines(a, b, top, u, false);
    });
    return s;
  }
  /* a small centre tick in the 1-nib gap just above each line, clear of the letters, leaning with the slant */
  function centerTicks(cx, top, u) {
    const xa = cx + 9 * u * tanS();
    return line(xa, top - Math.min(1.8, 0.9 * u), xa, top - 0.35, C.ruleDark, 0.2);
  }
  /* rule up to n rows from yTop: 'full' lines across the writing area, or 'edges' marks in the margins only.
     The nib ladder sits in the left margin of the first row, in place of that row's left marks. */
  function compRows(sh, yTop, n, guides, withLadder, ladders = true) {
    const P = paper(), u = S.pen, g = compGeometry(u);
    const max = Math.max(0, Math.floor((P.h - M.b - yTop + ZONE.gap * u) / (PITCH * u))), count = Math.min(n, max), rows = [];
    for (let i = 0; i < count; i++) {
      const top = yTop + i * PITCH * u, ladderHere = ladders && withLadder && i === 0;
      if (guides === 'edges') sh.add(edgeRuling(ladderHere ? [g.right] : [g.left, g.right], top, u));
      else sh.add(ruling(g.wa, g.wb, top, u, {}).svg + (ladders ? ladder(M.l, top, u) : ''));   // full lines: a ladder on every row
      if (S.compCenter) sh.add(centerTicks(g.center, top, u));
      rows.push({ top: top, base: top + 9 * u, x: g.x, end: g.end, right: g.wb, center: g.center, u: u });
    }
    if (count && ladders && withLadder && guides === 'edges') sh.add(ladder(M.l, yTop, u));
    return rows;
  }
  /* blank space at the foot of a page becomes freehand rows: marks on the outer border only, white in the
     middle, like the final copy area. Drawn whenever at least one whole row fits below y. */
  function freehandFill(sh, y, quiet) {
    const P = paper(), u = S.pen, top = y + 4.2;
    if (Math.floor((P.h - M.b - top + ZONE.gap * u) / (PITCH * u)) < 1) return;
    compRows(sh, quiet ? top : sectionLabel(sh, y, 'FREEHAND', 'Marks on the outer border show where each line goes.'), Infinity, 'edges', false);
  }
  function lineWidth(words) { return words.reduce((a, w) => a + textWidth(w), 0) + WORD_GAP * Math.max(0, words.length - 1); }
  function drawAligned(sh, row, words, color) {
    if (!words.length) return;
    const u = row.u, w = lineWidth(words) * u;
    const x = S.compAlign === 'left' ? row.x : S.compAlign === 'right' ? row.end - w : row.center - w / 2 - 2.2 * u * tanS();
    drawWords(sh, Object.assign({}, row, { x: x }), words, color);
  }
  /* the typed text: each paragraph (Enter) wraps on its own; an empty line stays empty */
  function compLines(room) {
    const lines = [];
    String(S.compText || '').split(/\r?\n/).forEach(p => {
      const words = normalize(p).split(' ').filter(Boolean);
      if (!words.length) lines.push([]); else wrapWords(words, room, room).forEach(l => lines.push(l));
    });
    while (lines.length && !lines[lines.length - 1].length) lines.pop();
    while (lines.length && !lines[0].length) lines.shift();
    return lines;
  }
  function sectionLabel(sh, y, left, right) {
    const P = paper();
    sh.add(txt(M.l, y + 2.6, left, 2.1, C.label, { weight: 600, ls: 0.3 }));
    if (right) sh.add(txt(P.w - M.r, y + 2.6, right, 2.1, C.faint, { anchor: 'end' }));
    return y + 4.2;
  }
  /* "Practice each letter used": the letters of the text in the order they first appear, one to a line, or two
     to a line when both fit with room to spare. Each is built stroke by stroke (earlier strokes grey, the new one
     black, a numbered dot where it starts and an arrow for its direction), then its outline to trace, and the rest
     of its line is ruled and empty, to write it. Lines left at the foot of the last page are ruled for practice. */
  function practiceLetters(chars, start, label) {
    const P = paper(), u = S.pen, t = tanS(), gapC = 3.2 * u, mid = 6;
    const x0 = M.l + (S.compLadder ? LADDER_W(u) : 0), x1 = P.w - M.r, halfW = (x1 - x0 - mid) / 2;
    const slot = (a, b) => ({ a: a, b: b, x: a + 1.2 + ZONE.desc * u * t, end: b - 1 - 9 * u * t });
    const whole = slot(x0, x1), halves = [slot(x0, x0 + halfW), slot(x1 - halfW, x1)];
    /* the steps, the outline and room to write it once more, in mm */
    const need = c => { const g = KIT.glyphs[c]; return (g.s.length + 2) * (bounds(g).span * u + gapC) - gapC; };
    const fitsHalf = c => need(c) <= halves[0].end - halves[0].x;
    const lines = [];
    for (let i = 0; i < chars.length;) {
      if (i + 1 < chars.length && fitsHalf(chars[i]) && fitsHalf(chars[i + 1])) { lines.push([chars[i], chars[i + 1]]); i += 2; }
      else lines.push([chars[i++]]);
    }
    const draw = (sh, sl, base, c) => {
      const g = KIT.glyphs[c], b = bounds(g), n = g.s.length;
      let x = sl.x - b.min * u;
      for (let j = 0; j < n; j++) {
        if (x + b.max * u > sl.end) return;
        sh.add(strokesAt(g, x, base, u, g.s.map((_, i) => (i < j ? C.prev : i === j ? C.ink : '')), [j], g.s.map((_, i) => (i === j ? i + 1 : null))));
        x += b.span * u + gapC;
      }
      if (x + b.max * u <= sl.end) sh.glyph(c, g, x, base, u, C.ghost);
    };
    const out = [], title = 'Letters in your text';
    for (let k = 0, guard = 0; k < lines.length && guard < 60; guard++) {
      const sh = Sheet(title);
      const y = label(sh, start(sh, title), 'LETTERS IN YOUR TEXT', 'Stroke by stroke: the dot is where each stroke starts, the arrow which way it goes. Then trace the outline, then write it.');
      const n = Math.max(1, Math.floor((P.h - M.b - y + ZONE.gap * u) / (PITCH * u)));
      for (let r = 0; r < n; r++) {
        const top = y + r * PITCH * u, L = k < lines.length ? lines[k++] : [], slots = L.length === 2 ? halves : [whole];
        let base = 0;
        slots.forEach(sl => { const rl = ruling(sl.a, sl.b, top, u, { num: L.some(c => kindOf(c) === 'num') }); base = rl.base; sh.add(rl.svg); });
        if (S.compLadder) sh.add(ladder(M.l, top, u));
        L.forEach((c, i) => draw(sh, slots[i], base, c));
      }
      out.push(sh.html());
    }
    return out;
  }
  /* "Your own text" prints as clean paper by default: no title, labels, sizing line, page numbers or version, only
     the trial area with its nib ladders and the final area's border marks. Settings put each kind of words back:
     the title with the page number, the pen sizing line, the labels over each area. The workbook prints them all. */
  function sheetsComposition() {
    const u = S.pen, g = compGeometry(u), room = (g.end - g.x) / u, lines = compLines(room);
    const first = lines.find(l => l.length), title = 'Composition';
    const quoted = first ? '“' + clip(first.join(' '), 60) + (lines.length > 1 ? ' …' : '') + '”' : '';
    const align = { center: 'centered', left: 'aligned left', right: 'aligned right' }[S.compAlign] || 'centered';
    const howTo = S.compGuides === 'edges' ? 'Write the finished piece freehand, ' + align + '. The marks on the outer border show where each line goes.' : 'Write the finished piece freehand, ' + align + '.';
    const out = [], headed = S.compTitle || S.compSizing, pageTop = headed ? M.t + HEAD_H : M.t;
    /* the line at the top of each page: the title (with the text and the page number), the sizing, both, or nothing */
    const start = (s, t, note) => {
      const sub = [S.compTitle ? (note || quoted) : '', S.compSizing ? specLine() : ''].filter(Boolean).join(' · ');
      if (S.compTitle) return header(s, t, sub);
      if (S.compSizing) { s.add(txt(M.l, M.t + 3.0, sub, 2.0, C.faint)); return M.t + HEAD_H; }
      return M.t;
    };
    /* a label over an area, or the same space left blank (none at the top of a page) */
    const labelH = top => (!S.compLabels && top <= pageTop ? 0 : 4.2);
    const label = (s, top, left, right) => (S.compLabels ? sectionLabel(s, top, left, right) : top + labelH(top));
    let sh = Sheet(title), y = start(sh, title), fresh = true;
    const nextPage = () => { out.push(sh.html()); sh = Sheet(title + ', continued'); y = start(sh, title + ', continued'); fresh = true; };

    if (S.compModel !== 'none' && lines.length) {
      y = label(sh, y, 'TRIAL AREA',
        S.compModel === 'ink' ? 'Study the layout and copy it on the lines.' : 'Trace the light letters to feel the spacing and the line breaks.');
      let i = 0;
      while (i < lines.length) {
        const rows = compRows(sh, y, lines.length - i, 'full', fresh, S.compLadder);
        if (!rows.length) { nextPage(); continue; }
        fresh = false;
        rows.forEach(row => drawAligned(sh, row, lines[i++], S.compModel === 'ink' ? C.ink : C.ghost));
        y = rows[rows.length - 1].top + PITCH * u;
        if (i < lines.length) nextPage();
      }
      y += 2;
    }
    /* the composition area: at least one row per line of text, then the rest of the page */
    let need = Math.max(lines.length, 1);
    const rowsFrom = top => Math.floor((paper().h - M.b - (top + labelH(top)) + ZONE.gap * u) / (PITCH * u));
    const availHere = rowsFrom(y), perPage = rowsFrom(pageTop);
    if (availHere < 2 || (availHere < need && need <= perPage)) { freehandFill(sh, y, !S.compLabels); nextPage(); }   // never split the final copy if it fits on a page
    y = label(sh, y, 'FINAL COPY', howTo);
    for (let p = 0; p < 20; p++) {
      const rows = compRows(sh, y, Infinity, S.compGuides, fresh, S.compLadder);
      fresh = false; need -= rows.length;
      if (need <= 0) break;
      nextPage();
    }
    out.push(sh.html());
    for (let k = 0; k < S.compExtra; k++) {
      const shx = Sheet('Final copy');
      const top = start(shx, 'Final copy', S.compLabels ? howTo : '');
      compRows(shx, top > M.t ? top + 1 : top, Infinity, S.compGuides, true, S.compLadder);
      out.push(shx.html());
    }
    if (S.compAppendix) {
      const seen = [...new Set([...normalize(String(S.compText || '').replace(/\r?\n/g, ' '))].filter(c => c !== ' ' && KIT.glyphs[c]))];
      if (seen.length) practiceLetters(seen, start, label).forEach(pg => out.push(pg));
    }
    return out.join('');
  }

  /* ---------------- the alphabet: every character once, the black model and then a light trace ----------------
     Capitals get the first page, small letters, numbers and symbols the next. No practice space: the characters
     are spread over every row of the grid, each group starting on a fresh row, each row's pairs set in even slots. */
  /* the alphabet printout for Everything is the whole alphabet: the core characters, then every extended one */
  const alphabetOf = key => key === 'all' ? SETS.all[1] + SETS.ext[1] : key === 'custom' ? currentChars() : SETS[key][1];
  function sheetsAlphabet(chars) {
    const P = paper(), u = S.pen, x0 = M.l, x1 = P.w - M.r, lw = LADDER_W(u), geo = rowGeometry(u), room = geo.end - geo.x;
    /* one printout: the core alphabet first (capitals; small letters; numbers and symbols), then the extended
       characters grouped by script (extended Latin, Greek, Cyrillic), then the remaining symbols and ligatures */
    const MATHS = new Set(KIT.math + KIT.circuit);
    const scriptOf = c => { const cp = c.codePointAt(0); return MATHS.has(c) ? 'math' : cp >= 0xfb00 && cp <= 0xfb06 ? 'lig' : cp >= 0x370 && cp < 0x400 ? 'greek' : cp >= 0x400 && cp < 0x500 ? 'cyrillic' : 'latin'; };
    const CORE = new Set(SETS.all[1]);
    const all = [...new Set(chars)].filter(c => KIT.glyphs[c]), core = all.filter(c => CORE.has(c)), more = all.filter(c => !CORE.has(c));
    const group = (from, script, kind, name, isCore) => ({ kind: kind, name: name, core: isCore, chars: from.filter(c => scriptOf(c) === script && kindOf(c) === kind) });
    const full = gs => gs.filter(g => g.chars.length);
    const pageSets = [];
    if (core.length) {
      const caps = full([group(core, 'latin', 'uc', 'Capitals', true)]);
      const rest = full([group(core, 'latin', 'lc', 'Small letters', true), group(core, 'latin', 'num', 'numbers', true), group(core, 'latin', 'punct', 'symbols', true)]);
      if (caps.length) pageSets.push({ gs: caps, core: true });
      if (rest.length) pageSets.push({ gs: rest, core: true });
    }
    if (more.length) {
      [['latin', 'Extended Latin'], ['greek', 'Greek'], ['cyrillic', 'Cyrillic']].forEach(([sc, label]) => {
        const both = full([group(more, sc, 'uc', label + ' capitals'), group(more, sc, 'lc', label + ' small letters')]);
        if (both.length) pageSets.push({ gs: both });
      });
      const sym = full([group(more, 'latin', 'num', 'numbers'), group(more, 'latin', 'punct', core.length ? 'more symbols' : 'symbols'), group(more, 'lig', 'lc', 'ligatures')]);
      if (sym.length) pageSets.push({ gs: sym });
      ['math', 'circuit'].forEach(k => {
        const cs = more.filter(c => KIT[k].includes(c));
        if (cs.length) pageSets.push({ gs: [{ kind: 'punct', name: SETS[k][0], core: false, chars: cs }] });
      });
    }
    if (!pageSets.length) return '';
    /* fun extras that close an uneven last row of the core alphabet, so the grid comes out even */
    const FILL = { uc: ['&', 'Æ', 'Œ', 'Ø', 'Ð', 'Þ'], lc: ['ß', 'æ', 'œ', 'ﬁ', 'ﬂ', 'ð'] }, filled = new Set();
    /* a true grid: every page is cut into equal cells, each cell into three equal columns (the model, the trace,
       the blank to write in), and every letter starts on the same slant line in its column, left-aligned */
    const t = tanS(), lo = ZONE.desc * u * t, hi = 9 * u * t, PAD = 1.0 * u, INSET = 0.35 * u;
    const ext = c => {                       // a letter's left edge and width along the slant, in nib widths
      let a = Infinity, b2 = -Infinity;
      KIT.glyphs[c].s.forEach(st => centreline(st[1]).forEach(p => { const x = p[0] * S.wscale; if (x < a) a = x; if (x > b2) b2 = x; }));
      return { left: a - 0.45, w: b2 - a + 0.9 };
    };
    const colsFor = cs => Math.max(1, Math.floor(room / (3 * (Math.max(...cs.map(c => ext(c).w)) * u + PAD))));
    const rowsFor = (cs, cols) => Math.ceil(cs.length / cols);
    const yTop = M.t + HEAD_H + 1, perPage = Math.max(1, Math.floor((P.h - M.b - yTop + ZONE.gap * u) / (PITCH * u)));
    /* one grid for a whole script, sized by its widest letter, so the columns run unbroken down every page.
       In the core alphabet, small letters that will not share a page with the numbers and symbols leave them
       a page (and a grid) of their own */
    const gridOf = gs => colsFor(gs.flatMap(g => g.chars));
    const sets = [];
    pageSets.forEach(ps => {
      const gs = ps.gs, cols = gridOf(gs);
      if (ps.core && gs.length > 1 && gs.reduce((n, g) => n + rowsFor(g.chars, cols), 0) > perPage) { sets.push([gs[0]]); sets.push(gs.slice(1)); }
      else sets.push(gs);
    });
    /* each group starts on a new row; a script's groups run on from page to page, and a group starts low on a
       page only if two of its rows fit there */
    const groupLines = (g, cols) => {
      const cell = room / cols, sub = cell / 3;
      /* a fun extra that closed a row of the core alphabet is not shown a second time later on */
      let cs = g.chars.filter(c => !filled.has(c));
      const short = rowsFor(cs, cols) * cols - cs.length;
      if (short > 0 && g.core && FILL[g.kind]) {
        const extra = FILL[g.kind].filter(c => KIT.glyphs[c] && !CORE.has(c) && !filled.has(c) && ext(c).w * u + PAD <= sub).slice(0, short);
        extra.forEach(c => filled.add(c)); cs = cs.concat(extra);
      }
      const ls = [];
      for (let i = 0; i < cs.length; i += cols) ls.push({ kind: g.kind, chars: cs.slice(i, i + cols), cols: cols, cell: cell, sub: sub });
      return ls;
    };
    const sheets = [];
    sets.forEach(gs => {
      const cols = gridOf(gs);
      let page;
      const open = () => { page = { lines: [], names: [] }; sheets.push(page); };
      open();
      gs.forEach(g => {
        const ls = groupLines(g, cols);
        if (page.lines.length && perPage - page.lines.length < Math.min(2, ls.length)) open();
        let started = false;
        ls.forEach(ln => {
          if (page.lines.length >= perPage) open();
          if (!page.names.some(n => n.g === g)) page.names.push({ g: g, cont: started });
          page.lines.push(ln); started = true;
        });
      });
    });
    const out = [];
    sheets.forEach(pg => {
      const parts = pg.names.map(n => n.g.name + (n.cont ? (pg.names.length > 1 ? ' (continued)' : ', continued') : ''));
      let title = parts.length > 2 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts.join(' and ');
      title = title[0].toUpperCase() + title.slice(1);
      const sh = Sheet(title);
      header(sh, title, 'One of each character: the black model, a trace, then a space to write it yourself. ' + specLine());
      pg.lines.forEach((ln, r) => {
        const top = yTop + r * PITCH * u, rl = ruling(x0 + lw, x1, top, u, { num: ln.kind === 'num', slant: false });
        /* the slant lines run along the column edges, so each one is a start line */
        let guides = '';
        for (let k = 0; k <= 3 * ln.cols; k++) { const bx = geo.x + k * ln.sub; guides += line(bx - lo, top + 13 * u, bx + hi, top, C.slant, LW, SLANT_DASH); }
        sh.add(rl.svg + guides + ladder(x0, top, u));
        ln.chars.forEach((c, k) => {
          const g = KIT.glyphs[c], cx = geo.x + k * ln.cell + INSET - ext(c).left * u;
          sh.glyph(c, g, cx, rl.base, u, C.ink);
          sh.glyph(c, g, cx + ln.sub, rl.base, u, C.ghost);
        });
      });
      if (pg.lines.length < perPage) freehandFill(sh, yTop + pg.lines.length * PITCH * u - ZONE.gap * u);
      out.push(sh.html());
    });
    return out.join('');
  }

  /* ---------------- the character map: every symbol with its name and its shorthand, by kind, then by name ---------------- */
  function sheetsCharmap() {
    const P = paper(), x0 = M.l, W = P.w - M.l - M.r, y0 = M.t + HEAD_H + 3, out = [];
    let sh = null, y = 0;
    const open = (title, sub) => { if (sh) out.push(sh.html()); sh = Sheet(title); header(sh, title, sub); y = y0; };
    const pen = (ch, x, base, u) => sh.add('<path d="' + polyD([].concat(...KIT.glyphs[ch].s.map(st => nibHulls(place(st[1], x, base, u), u)))) + '" fill="' + C.ink + '"/>');
    const key = s => (s.keys.length ? '\\' + s.keys[0] : 'type ' + s.ch);
    const byKind = ['Character map', 'Each symbol, its common name, and the shorthand to type for it.'], cols = P.land ? 5 : 4, cw = W / cols, rh = 16, u = 0.9;
    open(...byKind);
    KIT.symbols.forEach(g => {
      if (y + 7 + rh > P.h - M.b) open(...byKind);
      sh.add(txt(x0, y + 3.4, g.name, 3.6, C.ink, { font: F.disp, italic: true, weight: 500 }) + line(x0, y + 4.9, x0 + W, y + 4.9, C.rule, LW));
      y += 6;
      g.items.forEach((s, i) => {
        const c = i % cols;
        if (i && !c) y += rh;
        if (!c && y + rh > P.h - M.b) open(...byKind);
        const x = x0 + c * cw, lines = wrap(s.name, Math.floor((cw - 12.5) / 1.3));
        pen(s.ch, x + 1, y + 9.5, u);
        lines.forEach((t, k) => sh.add(txt(x + 12.5, y + 4.6 + k * 2.9, t, 2.5, C.ink, { weight: 500 })));
        sh.add(txt(x + 12.5, y + 4.9 + lines.length * 2.9, key(s), 2.3, C.label));
      });
      y += rh + 2;
    });
    /* the index: each common name and each other name, A to Z */
    const names = [];
    KIT.symbols.forEach(g => g.items.forEach(s => [s.name].concat(s.also).forEach(n => names.push([n, s]))));
    names.sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }));
    const nc = P.land ? 4 : 3, nw = W / nc, nh = 8.2, per = Math.floor((P.h - M.b - y0) / nh);
    names.forEach((n, i) => {
      const at = i % (nc * per), x = x0 + Math.floor(at / per) * nw, ty = y0 + (at % per) * nh;
      if (!at) open('Symbols by name', 'Every name from A to Z, with the sign and the shorthand to type for it.');
      pen(n[1].ch, x + 0.5, ty + 5, 0.5);
      sh.add(txt(x + 7, ty + 3.2, n[0], 2.4, C.ink, { weight: 500 }) + txt(x + 7, ty + 6, key(n[1]), 2.1, C.label));
    });
    out.push(sh.html());
    return out.join('');
  }

  /* ---------------- chess tournament: a page of stroke directions, then one landscape tournament sheet ----------------
     A blank sheet to fill in on the night, in calligraphy. The stroke-direction page shows every capital and small
     letter in black, with a numbered dot where each stroke starts and an arrow just outside the stroke for its
     direction, then warm-up plaques at the name size. The tournament sheet is one landscape page in black and white:
     a checkered frame like a diner floor, the rules of play written round the border with a 0.8 mm nib, Persian stars
     at the corners and a crown at the head, a title with the date and a cat clock on the wall, a plaque for each name
     ruled for nine letters at a 1.5 mm nib (guidelines across, slant lines between the letters), and big arrows
     toward the champion's plaque. */
  const TN = { nib: 1.5, cells: 9, cell: 42 / 9, rules: 0.8, title: 1.2, band: 21.4, chk: 3.2, crownGap: 26, r: 4.6 };
  const TN_FORMATS = {
    rr: { name: 'Round robin', tag: 'Everyone plays everyone; every board at once', seats: [4, 5, 6, 7], def: 6,
      about: 'Everyone plays everyone, every board at once each round: 4 to 7 seats. An empty seat is a bye, and a late arrival takes it.' },
    ko: { name: 'Knockout', tag: 'Win and move on; the last one standing is crowned', seats: [8], def: 8,
      about: 'Single elimination, a two-sided bracket: win and move on. With fewer than 8, the top seeds get byes, and a late arrival can take a bye seat.' },
    de: { name: 'Double elimination', tag: 'Lose once and fight on; lose twice and bow out', seats: [8], def: 8,
      about: 'Lose once and drop to the second-chance bracket; lose twice and you are out. Up to 8 players, and the second chance can still win it all.' },
    swiss: { name: 'Swiss', tag: 'Four rounds paired by score; late entry welcome', seats: [10], def: 10,
      about: 'For bigger nights: up to 10 players, four rounds paired by score, every board at once. A late arrival joins with half a point for each round missed.' },
    pools: { name: 'Pools and final', tag: 'Two pools play side by side; their winners meet', seats: [8], def: 8,
      about: 'Two pools of up to four play side by side, each a small round robin, and the pool winners meet in the final. A late arrival joins the smaller pool.' },
    arena: { name: 'Arena', tag: 'As many games as you can; join any time', seats: [7], def: 7,
      about: 'An hour of play: finish a game, take the next free opponent. Win 2, draw 1, and a streak scores double. Join any time; up to 7 players.' }
  };
  /* one lap of the border holds about 225 letters at 0.8 mm; the format's own rules go in its legend */
  const TN_RULES = ['Touch move: touch it, move it', 'White moves first', 'Win 1, draw 1/2, loss 0', 'Castle: move the king first',
    'Pawns promote on the last rank', 'Checkmate wins; stalemate draws', 'Shake hands, win or lose', 'Shah mat: the king is helpless'];
  const tnFormat = () => (TN_FORMATS[S.tnFormat] ? S.tnFormat : 'rr');
  const tnSeats = () => { const f = TN_FORMATS[tnFormat()]; return f.seats.includes(S.tnSeats) ? S.tnSeats : f.def; };

  /* small drawing helpers, page mm */
  const tPoly = (pts, fill) => '<path d="M' + pts.map(p => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z" fill="' + fill + '"/>';
  const tRect = (x, y, w, h, fill, stroke, sw) => '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '" fill="' + (fill || 'none') + '"' +
    (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : '') + '/>';
  const tCircle = (cx, cy, r, fill, stroke, sw, dash) => '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(r) + '" fill="' + (fill || 'none') + '"' +
    (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : '') + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  const scale = k => Math.round(k * 10000) / 10000;
  /* text turned a quarter turn, reading upward */
  const upText = (x, y, s, size, color, o) => '<text transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(-90)" x="0" y="0" font-size="' + size + '" fill="' + color +
    '" font-family="' + F.ui + '" font-weight="' + ((o && o.weight) || 600) + '" text-anchor="middle" letter-spacing="' + ((o && o.ls) || 0.3) + '">' + esc(s) + '</text>';
  const caps = (x, y, s, o) => txt(x, y, s, (o && o.size) || 1.9, (o && o.color) || C.label, { weight: 600, ls: 0.3, anchor: (o && o.anchor) || 'start' });

  /* an eight-pointed star, two squares crossed: the Persian khatam */
  function star8(cx, cy, R, fill) {
    const pts = [];
    for (let k = 0; k < 16; k++) { const a = (k * 22.5 - 90) * Math.PI / 180, rr = k % 2 ? R * 0.765 : R; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    return tPoly(pts, fill);
  }
  const rosette = (cx, cy, R) => star8(cx, cy, R, C.ink) + star8(cx, cy, R * 0.62, '#ffffff') + tCircle(cx, cy, R * 0.27, C.ink);
  /* a black lozenge holding a seat number in white */
  function lozenge(cx, cy, h, label) {
    const t = String(label == null ? '' : label);
    return tPoly([[cx - h, cy], [cx, cy - h], [cx + h, cy], [cx, cy + h]], C.ink) +
      (t ? txt(cx, cy + h * 0.32, t, h * (t.length > 1 ? 0.72 : 0.9), '#ffffff', { anchor: 'middle', weight: 600 }) : '');
  }
  /* a rectangle with its corners cut in quarter circles, like an engraved plate */
  function scallop(x, y, w, h, r, fill, stroke, sw) {
    const A = ' ' + r + ' ' + r + ' 0 0 0 ';
    return '<path d="M' + r2(x + r) + ' ' + r2(y) + 'L' + r2(x + w - r) + ' ' + r2(y) + 'A' + A + r2(x + w) + ' ' + r2(y + r) +
      'L' + r2(x + w) + ' ' + r2(y + h - r) + 'A' + A + r2(x + w - r) + ' ' + r2(y + h) + 'L' + r2(x + r) + ' ' + r2(y + h) +
      'A' + A + r2(x) + ' ' + r2(y + h - r) + 'L' + r2(x) + ' ' + r2(y + r) + 'A' + A + r2(x + r) + ' ' + r2(y) + 'Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
  }

  /* a name plaque: nine letters at a 1.5 mm nib. Inside, the guidelines (ascender dashed, waist, baseline, descender
     dotted) and slant lines that share the width among the nine letters. A seat number sits in a lozenge on one end. */
  function plaqueSize(o) {
    o = o || {};
    const u = TN.nib, cells = o.cells || TN.cells, seat = o.seat != null && o.seat !== '';
    const padL = seat && o.side !== 'right' ? 2.5 : 1.1, padR = seat && o.side === 'right' ? 2.5 : 1.1;
    return { w: padL + padR + 13 * u * tanS() + cells * TN.cell * u, h: 13 * u + 0.6, padL: padL, padR: padR, cells: cells };
  }
  function plaque(x, y, o) {
    o = o || {};
    const u = TN.nib, t = tanS(), z = plaqueSize(o), w = z.w, h = z.h, top = y + 0.3, x0 = x + z.padL, x1 = x + w - z.padR;
    const lo = ZONE.desc * u * t, hi = 9 * u * t;
    let s = o.double ? scallop(x - 0.75, y - 0.75, w + 1.5, h + 1.5, 2.2, 'none', C.ink, 0.12) : '';
    s += scallop(x, y, w, h, 1.5, '#ffffff', C.ink, 0.3);
    s += tRect(x0, top + ZONE.asc * u, x1 - x0, ZONE.x * u, C.band);
    for (let k = 0; k <= z.cells; k++) { const bx = x0 + lo + k * TN.cell * u; s += line(bx - lo, top + 13 * u, bx + hi, top, C.light, LW, '1.6 0.7'); }
    s += guideLines(x0, x1, top, u, false);
    if (o.seat != null && o.seat !== '') s += lozenge(o.side === 'right' ? x + w : x, y + h / 2, 2.4, o.seat);
    return s;
  }
  /* where a plaque's first letter starts on the baseline, and the baseline */
  const plaqueText = (x, y, o) => { const z = plaqueSize(o); return { x: x + z.padL + ZONE.desc * TN.nib * tanS() + 0.35 * TN.nib, base: y + 0.3 + 9 * TN.nib }; };

  /* a circle to write a seat number in; a dashed ring marks a place filled from another bracket */
  function medal(cx, cy, label, dashed, rr) {
    const r = rr || TN.r;
    return tCircle(cx, cy, r, '#ffffff', C.ink, 0.35, dashed ? '0.9 0.6' : '') + tCircle(cx, cy, r - 0.7, 'none', C.ink, 0.1) +
      (label ? txt(cx, cy - r * 0.45, label, 1.5, C.faint, { anchor: 'middle', weight: 600 }) : '');
  }
  /* a big filled arrow from (x1, y1) to its tip at (x2, y2), sw wide */
  function bigArrow(x1, y1, x2, y2, sw, fill) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 0.5) return '';
    const T = [(x2 - x1) / L, (y2 - y1) / L], N = [-T[1], T[0]], hl = Math.min(L * 0.75, 2.5 * sw), hw = 1.5 * sw, h = sw / 2;
    const b = [x2 - T[0] * hl, y2 - T[1] * hl];
    return tPoly([[x1 + N[0] * h, y1 + N[1] * h], [b[0] + N[0] * h, b[1] + N[1] * h], [b[0] + N[0] * hw, b[1] + N[1] * hw], [x2, y2],
      [b[0] - N[0] * hw, b[1] - N[1] * hw], [b[0] - N[0] * h, b[1] - N[1] * h], [x1 - N[0] * h, y1 - N[1] * h]], fill || C.ink);
  }
  /* two places meet: a line from each to the junction, a bar between them, then a big arrow on to the next place */
  function bracketH(xa, ya, yb, xj, xt, sw) {
    const ym = (ya + yb) / 2, k = 0.35;
    return line(xa, ya, xj, ya, C.ink, k) + line(xa, yb, xj, yb, C.ink, k) + line(xj, ya - k / 2, xj, yb + k / 2, C.ink, k) + bigArrow(xj, ym, xt, ym, sw || 1.3);
  }
  /* the winner's arrow: one big arrow with heads stacked behind its tip */
  function multiArrow(x1, y1, x2, y2, sw, n) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return '';
    const T = [(x2 - x1) / L, (y2 - y1) / L], hl = 2.5 * sw;
    let s = bigArrow(x1, y1, x2, y2, sw);
    for (let k = 1; k < n; k++) { const tx = x2 - T[0] * hl * 0.9 * k, ty = y2 - T[1] * hl * 0.9 * k; s += bigArrow(tx - T[0] * hl * 1.05, ty - T[1] * hl * 1.05, tx, ty, sw); }
    return s;
  }
  /* several arrows for the winner: chevrons pointing along ang (degrees), from light gray to black */
  function chevrons(cx, cy, ang, n, s) {
    const tones = [C.light, C.faint, C.ink].slice(3 - Math.min(3, n));
    let out = '';
    for (let i = 0; i < n; i++) {
      const d = (i - (n - 1) / 2) * s * 0.62;
      out += '<g transform="translate(' + r2(cx) + ' ' + r2(cy) + ') rotate(' + ang + ') translate(' + r2(d) + ' 0)">' +
        tPoly([[-0.3 * s, -0.5 * s], [-0.02 * s, -0.5 * s], [0.3 * s, 0], [-0.02 * s, 0.5 * s], [-0.3 * s, 0.5 * s], [0.02 * s, 0]], tones[i] || C.ink) + '</g>';
    }
    return out;
  }
  /* a shah's crown: a jeweled band and three points with pearls, w wide, standing on (cx, by) */
  function crown(cx, by, w) {
    const k = w / 2, P = [[-1, 0], [1, 0], [1, -0.36], [1.04, -1.1], [0.52, -0.62], [0, -1.4], [-0.52, -0.62], [-1.04, -1.1], [-1, -0.36]];
    let s = tPoly(P.map(p => [cx + p[0] * k, by + p[1] * k]), C.ink);
    [[-1.04, -1.1], [0, -1.4], [1.04, -1.1]].forEach(p => { s += tCircle(cx + p[0] * k, by + p[1] * k - 0.17 * k, 0.16 * k, C.ink); });
    s += line(cx - 0.9 * k, by - 0.44 * k, cx + 0.9 * k, by - 0.44 * k, '#ffffff', r2(0.07 * k));
    [-0.55, 0, 0.55].forEach(f => { s += tCircle(cx + f * k, by - 0.21 * k, 0.1 * k, '#ffffff'); });
    return s;
  }
  /* chess pieces drawn in a 10 x 12 box: king, queen, rook, bishop, knight, pawn */
  const PIECE = {
    king: 'M1.3 12L8.7 12L8.7 10.8L7.8 10.1L6.9 6.1L8 5.6L8 4.8L2 4.8L2 5.6L3.1 6.1L2.2 10.1L1.3 10.8Z' +
      'M2.5 4.4C2.5 3 3.7 2.4 5 2.4C6.3 2.4 7.5 3 7.5 4.4Z' +
      'M4.55 0L5.45 0L5.45 0.75L6.25 0.75L6.25 1.55L5.45 1.55L5.45 2.5L4.55 2.5L4.55 1.55L3.75 1.55L3.75 0.75L4.55 0.75Z',
    queen: 'M1.3 12L8.7 12L8.7 10.8L7.8 10.1L6.9 6.1L8 5.6L8 4.8L2 4.8L2 5.6L3.1 6.1L2.2 10.1L1.3 10.8Z' +
      'M2.1 4.4L1.2 1.7L2.4 3.3L3.1 1.2L4.1 3.2L5 0.9L5.9 3.2L6.9 1.2L7.6 3.3L8.8 1.7L7.9 4.4Z',
    rook: 'M1.4 12L8.6 12L8.6 10.8L7.7 10.2L7.2 4.9L8.2 4.4L8.2 1.2L6.7 1.2L6.7 2.4L5.75 2.4L5.75 1.2L4.25 1.2L4.25 2.4L3.3 2.4L3.3 1.2L1.8 1.2L1.8 4.4L2.8 4.9L2.3 10.2L1.4 10.8Z',
    bishop: 'M1.4 12L8.6 12L8.6 10.8L7.6 10.2L6.5 7.4L7.5 7L7.5 6.2L2.5 6.2L2.5 7L3.5 7.4L2.4 10.2L1.4 10.8Z' +
      'M5 1.7C6.9 2.7 7.6 4.5 6.9 5.8L3.1 5.8C2.4 4.5 3.1 2.7 5 1.7Z',
    knight: 'M2.4 12L8.8 12L8.8 10.8L8 10.2C8.5 7.4 8.3 4.9 7.2 3.2C6.4 1.9 5.2 1.3 4.2 1.4L3.8 0.3L3.1 1.8C2.2 2.5 1.5 3.7 1.1 5.1' +
      'C0.9 5.9 1.4 6.6 2.2 6.3C3 6 3.6 5.6 4.5 5.7C4 7 3.2 8.5 3 10.1L2.4 10.8Z',
    pawn: 'M1.6 12L8.4 12L8.4 10.9C7.6 10.3 6.9 9.8 6.6 8.9L6.1 6.6L7.3 6.6L7.3 5.7L6.3 5.7C7.3 5.1 7.7 4.2 7.6 3.4C7.5 2 6.3 1 5 1' +
      'C3.7 1 2.5 2 2.4 3.4C2.3 4.2 2.7 5.1 3.7 5.7L2.7 5.7L2.7 6.6L3.9 6.6L3.4 8.9C3.1 9.8 2.4 10.3 1.6 10.9Z'
  };
  function piece(kind, x, y, h) {   // its base centered on (x, y), h tall
    const k = h / 12;
    let s = '<g transform="translate(' + r2(x - 5 * k) + ' ' + r2(y - 12 * k) + ') scale(' + scale(k) + ')"><path d="' + PIECE[kind] + '" fill="' + C.ink + '"/>';
    if (kind === 'queen') [[1.2, 1.3], [3.1, 0.8], [5, 0.5], [6.9, 0.8], [8.8, 1.3]].forEach(p => { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="0.5" fill="' + C.ink + '"/>'; });
    if (kind === 'bishop') s += '<circle cx="5" cy="1.05" r="0.62" fill="' + C.ink + '"/><path d="M5.7 2.9L4.5 4.6" stroke="#ffffff" stroke-width="0.45"/>';
    if (kind === 'knight') s += '<circle cx="4.1" cy="3.3" r="0.42" fill="#ffffff"/>';
    return s + '</g>';
  }
  /* the pieces by their Persian names, as shatranj had them */
  const PERSIAN = [['king', 'Shah', 'king'], ['queen', 'Farzin', 'queen'], ['bishop', 'Pil', 'bishop'], ['knight', 'Asb', 'knight'], ['rook', 'Rukh', 'rook'], ['pawn', 'Baidaq', 'pawn']];
  function pieceFrieze(sh, x, y, w) {
    const step = w / 6, h = Math.min(7.5, step * 0.62);
    sh.add(caps(x + w / 2, y + 2, 'THE PIECES IN PERSIAN', { anchor: 'middle' }));
    PERSIAN.forEach((p, i) => {
      const cx = x + (i + 0.5) * step;
      sh.add(piece(p[0], cx, y + 4 + h, h));
      sh.add(txt(cx, y + 7.4 + h, p[1], 2.5, C.ink, { font: F.disp, italic: true, anchor: 'middle' }));
      sh.add(txt(cx, y + 9.9 + h, p[2], 1.7, C.faint, { anchor: 'middle' }));
    });
    return y + 10.6 + h;
  }
  /* the cat clock on the diner wall: eyes to one side, a quiff, a bow tie, a clock for a belly, a pendulum tail.
     Drawn in a 20 x 40 box, h tall, with its top left at (x, y) */
  function catClock(x, y, h) {
    const k = h / 40, I = C.ink, W = '#ffffff';
    const L = (a, b, c, d, w, col) => '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + (col || I) + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    let s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + scale(k) + ')">';
    s += '<path d="M10 29 C10 33.5 14.6 34.6 13.9 39" fill="none" stroke="' + I + '" stroke-width="2.3" stroke-linecap="round"/>';
    s += '<rect x="3.4" y="14.4" width="13.2" height="16.2" rx="5.6" fill="' + I + '"/>';
    s += '<path d="M3.5 6.8L3 0.6L8.4 3.3Z" fill="' + I + '"/><path d="M16.5 6.8L17 0.6L11.6 3.3Z" fill="' + I + '"/>';
    s += '<path d="M4.3 5.4L4.1 2.2L6.9 3.6Z" fill="' + W + '"/><path d="M15.7 5.4L15.9 2.2L13.1 3.6Z" fill="' + W + '"/>';
    s += '<ellipse cx="10" cy="8.7" rx="7.1" ry="6.1" fill="' + I + '"/>';
    s += '<path d="M7.2 3.3C6.4 -0.5 12.8 -1.2 15.4 1.3C12.9 0.8 11.3 1.8 12.3 3.3Z" fill="' + I + '"/>';
    s += '<ellipse cx="7.1" cy="8" rx="2.2" ry="2.7" fill="' + W + '"/><ellipse cx="12.9" cy="8" rx="2.2" ry="2.7" fill="' + W + '"/>';
    s += '<ellipse cx="7.9" cy="8.3" rx="1" ry="1.7" fill="' + I + '"/><ellipse cx="13.7" cy="8.3" rx="1" ry="1.7" fill="' + I + '"/>';
    s += '<path d="M9.2 10.9L10.8 10.9L10 11.8Z" fill="' + W + '"/><path d="M6.8 12.3Q10 15.2 13.2 12.3Q10 13.9 6.8 12.3Z" fill="' + W + '"/>';
    s += L(4.6, 11, -0.9, 9.9, 0.32) + L(4.6, 11.8, -1.1, 12, 0.32) + L(4.7, 12.6, -0.7, 14.1, 0.32);
    s += L(15.4, 11, 20.9, 9.9, 0.32) + L(15.4, 11.8, 21.1, 12, 0.32) + L(15.3, 12.6, 20.7, 14.1, 0.32);
    s += '<path d="M10 15.4L6.9 13.9L6.9 16.9Z" fill="' + W + '"/><path d="M10 15.4L13.1 13.9L13.1 16.9Z" fill="' + W + '"/><circle cx="10" cy="15.4" r="0.85" fill="' + W + '" stroke="' + I + '" stroke-width="0.3"/>';
    s += '<circle cx="10" cy="22.6" r="5" fill="' + W + '"/>';
    for (let t = 0; t < 12; t++) {
      const a = t * Math.PI / 6, q = t % 3 === 0, r0 = q ? 3.5 : 4, r1 = 4.6;
      s += L(r2(10 + r0 * Math.sin(a)), r2(22.6 - r0 * Math.cos(a)), r2(10 + r1 * Math.sin(a)), r2(22.6 - r1 * Math.cos(a)), q ? 0.55 : 0.3);
    }
    const hand = (deg, len, w) => { const a = deg * Math.PI / 180; return L(10, 22.6, r2(10 + len * Math.sin(a)), r2(22.6 - len * Math.cos(a)), w); };
    s += hand(305, 2.5, 0.6) + hand(60, 3.7, 0.42) + '<circle cx="10" cy="22.6" r="0.45" fill="' + I + '"/>';
    s += '<ellipse cx="4.3" cy="24.2" rx="1.5" ry="1.1" fill="' + W + '" stroke="' + I + '" stroke-width="0.3"/><ellipse cx="15.7" cy="24.2" rx="1.5" ry="1.1" fill="' + W + '" stroke="' + I + '" stroke-width="0.3"/>';
    return s + '</g>';
  }

  /* words in the kit's own letters, solid black, at nib u: the title and the rules round the border */
  function inkWords(sh, str, x, base, u) {
    return withState({ modelLook: 'solid' }, () => {
      let cx = x;
      for (const ch of str) {
        const g = KIT.glyphs[ch];
        if (ch === ' ' || !g) { cx += SPACE * u; continue; }
        sh.glyph('solid' + ch, g, cx, base, u, C.ink);
        cx += advance(g) * u;
      }
      return cx - x;
    });
  }
  /* a framed legend: a title, then short rules, each after a small diamond; in one or more columns */
  function legendBox(sh, x, y, w, h, title, items, o) {
    o = o || {};
    const fs = o.fs || 2.5, lh = fs * 1.3, cols = o.cols || 1, gap = 6, cw = (w - 6 - gap * (cols - 1)) / cols;
    const chars = Math.max(12, Math.floor((cw - 3) / (fs * 0.47)));
    sh.add(tRect(x, y, w, h, '#ffffff', C.ink, 0.3) + tRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 'none', C.ink, 0.1));
    [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach(p => sh.add(star8(p[0], p[1], 1.6, C.ink) + tCircle(p[0], p[1], 0.5, '#ffffff')));
    const t0 = o.compact ? 3.5 : 4.6, i0 = o.compact ? 6.7 : 8.6;
    sh.add(caps(x + 3, y + t0, title, { size: o.compact ? 2 : 2.2, color: C.ink }));
    const blocks = items.map(it => wrap(it, chars)), total = blocks.reduce((a, b) => a + b.length, 0), per = Math.ceil(total / cols);
    let col = 0, used = 0, ty = y + i0, end = ty;
    blocks.forEach(b => {
      if (cols > 1 && used && used + b.length > per + 1 && col < cols - 1) { col++; used = 0; ty = y + i0; }
      const lx = x + 3 + col * (cw + gap);
      sh.add(tPoly([[lx + 0.2, ty - fs * 0.32], [lx + 0.85, ty - fs * 0.32 - 0.65], [lx + 1.5, ty - fs * 0.32], [lx + 0.85, ty - fs * 0.32 + 0.65]], C.ink));
      b.forEach(l => { sh.add(txt(lx + 2.6, ty, l, fs, C.ink, { font: F.disp })); ty += lh; });
      ty += lh * 0.3; used += b.length; end = Math.max(end, ty);
    });
    return end;
  }

  /* FIDE's Berger tables for n seats (n even): each round's pairs, White first */
  function berger(n) {
    const m = n - 1, wr = x => ((x - 1) % m + m) % m + 1, out = [];
    for (let r = 1; r <= m; r++) {
      const p = ((r - 1) * n / 2) % m + 1, pairs = [r % 2 ? [p, n] : [n, p]];
      for (let k = 1; k < n / 2; k++) pairs.push([wr(p + k), wr(p - k)]);
      out.push(pairs);
    }
    return out;
  }

  /* ---- the frame: margins, a checkered band, the rules round the border, the corners, the title ---- */
  function tnFrame() {
    const P = paper(), tb0 = M.l + TN.chk + 0.6, tb1 = tb0 + 13 * TN.rules, inner = tb1 + 2.6;
    return { P: P, tb0: tb0, tb1: tb1, x0: inner, y0: inner, x1: P.w - inner, y1: P.h - inner };
  }
  function tnFrameArt(sh, fr) {
    const P = fr.P, a = M.l, nx = Math.max(2, Math.round((P.w - 2 * a) / TN.chk)), ny = Math.max(2, Math.round((P.h - 2 * a) / TN.chk));
    const sx = (P.w - 2 * a) / nx, sy = (P.h - 2 * a) / ny;
    let d = '';
    const sq = (i, j) => { if ((i + j) % 2) return; const x = a + i * sx, y = a + j * sy; d += 'M' + r2(x) + ' ' + r2(y) + 'H' + r2(x + sx) + 'V' + r2(y + sy) + 'H' + r2(x) + 'Z'; };
    for (let i = 0; i < nx; i++) { sq(i, 0); sq(i, ny - 1); }
    for (let j = 1; j < ny - 1; j++) { sq(0, j); sq(nx - 1, j); }
    sh.add('<path d="' + d + '" fill="' + C.ink + '"/>');
    sh.add(tRect(a, a, P.w - 2 * a, P.h - 2 * a, 'none', C.ink, 0.25) + tRect(a + sx, a + sy, P.w - 2 * a - 2 * sx, P.h - 2 * a - 2 * sy, 'none', C.ink, 0.15));
    const f1 = fr.tb1 + 0.6, f2 = fr.tb1 + 1.3;
    sh.add(tRect(f1, f1, P.w - 2 * f1, P.h - 2 * f1, 'none', C.ink, 0.3) + tRect(f2, f2, P.w - 2 * f2, P.h - 2 * f2, 'none', C.ink, 0.1));
    const c = (fr.tb0 + fr.tb1) / 2;
    [[c, c], [P.w - c, c], [P.w - c, P.h - c], [c, P.h - c]].forEach(p => sh.add(rosette(p[0], p[1], 4.8)));
  }
  /* the rules of play, written round the border with a 0.8 mm nib, clockwise with the tops of the letters to the
     outside, a star between rules. Each side is spread to fill it; a side left short after the last rule gets stars. */
  function tnBorder(sh, fr, gap) {
    const u = TN.rules, P = fr.P, a = fr.tb1 + 1.4, base = fr.tb0 + 9 * u, cx = P.w / 2, STAR = 2.8 * u, sp = WORD_GAP * u * 0.85;
    const segs = gap ? [['', a, cx - gap / 2 - 1.4], ['', cx + gap / 2 + 1.4, P.w - a]] : [['', a, P.w - a]];
    segs.push(['translate(' + r2(P.w) + ' 0) rotate(90)', a, P.h - a], ['translate(' + r2(P.w) + ' ' + r2(P.h) + ') rotate(180)', a, P.w - a], ['translate(0 ' + r2(P.h) + ') rotate(270)', a, P.h - a]);
    const toks = [];
    tnMark('border', a + 34, (fr.tb0 + fr.tb1) / 2);
    /* the arena scores its own way, so its border says so */
    TN_RULES.map(r => (tnFormat() === 'arena' && /^Win 1/.test(r) ? 'Win 2, draw 1, loss 0' : r)).forEach(rule => { rule.split(' ').forEach(w => toks.push({ w: w, len: textWidth(w) * u })); toks.push({ star: true, len: STAR }); });
    /* fill each side to the same share of its length, the least share that takes every word, so the words spread evenly round the lap */
    const lay = k => {
      let i = 0;
      const rows = segs.map(sg => {
        const cap = (sg[2] - sg[1]) * k, row = []; let used = 0;
        while (i < toks.length && used + (row.length ? sp : 0) + toks[i].len <= cap) { used += (row.length ? sp : 0) + toks[i].len; row.push(toks[i++]); }
        return { row, used };
      });
      return { rows, i };
    };
    let lo = 0.4, hi = 1;
    for (let it = 0; it < 24; it++) { const k = (lo + hi) / 2; if (lay(k).i >= toks.length) hi = k; else lo = k; }
    const L = lay(hi), i = L.i;
    segs.forEach((sg, n) => {
      const len = sg[2] - sg[1], row = L.rows[n].row, used = L.rows[n].used;
      const extra = row.length > 1 ? (len - used) / (row.length - 1) : 0;
      sh.add('<g' + (sg[0] ? ' transform="' + sg[0] + '"' : '') + '>');
      let x = sg[1];
      row.forEach(t => {
        if (t.star) sh.add(star8(x + t.len / 2, base - 2.5 * u, 1.05, C.ink));
        else inkWords(sh, t.w, x, base, u);
        x += t.len + sp + extra;
      });
      sh.add('</g>');
    });
    if (i < toks.length && window.console) console.warn('tournament border: ' + (toks.length - i) + ' words of the rules did not fit');
    return i >= toks.length;
  }
  /* a pointed cartouche in the middle of the top border, holding the crown */
  function tnCrown(sh, fr, caption) {
    const cx = fr.P.w / 2, w = TN.crownGap - 1, y0 = fr.tb0 - 0.3, y1 = fr.tb1 + 0.3;
    const oval = (L, R, t, b) => {
      const cy = (t + b) / 2, ww = R - L, q = v => r2(v);
      return 'M' + q(L) + ' ' + q(cy) + 'C' + q(L + 0.1 * ww) + ' ' + q(t) + ' ' + q(cx - 0.22 * ww) + ' ' + q(t) + ' ' + q(cx) + ' ' + q(t) +
        'C' + q(cx + 0.22 * ww) + ' ' + q(t) + ' ' + q(R - 0.1 * ww) + ' ' + q(t) + ' ' + q(R) + ' ' + q(cy) +
        'C' + q(R - 0.1 * ww) + ' ' + q(b) + ' ' + q(cx + 0.22 * ww) + ' ' + q(b) + ' ' + q(cx) + ' ' + q(b) +
        'C' + q(cx - 0.22 * ww) + ' ' + q(b) + ' ' + q(L + 0.1 * ww) + ' ' + q(b) + ' ' + q(L) + ' ' + q(cy) + 'Z';
    };
    sh.add('<path d="' + oval(cx - w / 2, cx + w / 2, y0, y1) + '" fill="#ffffff" stroke="' + C.ink + '" stroke-width="0.3"/>');
    sh.add('<path d="' + oval(cx - w / 2 + 1.5, cx + w / 2 - 1.5, y0 + 0.8, y1 - 0.8) + '" fill="none" stroke="' + C.ink + '" stroke-width="0.1"/>');
    const cy = (y0 + y1) / 2;
    sh.add(crown(cx, caption ? cy + 1.5 : cy + 2.5, caption ? 7 : 8));
    if (caption) sh.add(txt(cx, y1 - 1.25, caption, 1.55, C.ink, { anchor: 'middle', weight: 600, ls: 0.3 }));
  }
  /* the title band: "Tournament" in the kit's letters with the format under it, the champion's plaque in the middle
     with arrows closing in from both sides, the date, and the cat clock on the wall */
  function tnTitle(sh, fr, fmt, N, champion) {
    const def = TN_FORMATS[fmt], x0 = fr.x0, x1 = fr.x1, y0 = fr.y0, cx = fr.P.w / 2, u = TN.title;
    inkWords(sh, 'Tournament', x0 + 1.4, y0 + 0.6 + 9 * u, u);
    sh.add(txt(x0 + 1.4, y0 + 15.8, def.name.toUpperCase(), 3.8, C.ink, { font: F.disp, weight: 600, ls: 0.5 }));
    sh.add(txt(x0 + 1.4, y0 + 20, def.tag + ' · ' + N + ' seats', 2.05, C.label, { font: F.disp, italic: true }));
    const pz = plaqueSize({}), py = y0 + (TN.band - pz.h) / 2;
    if (champion) {
      const px = cx - pz.w / 2;
      sh.add(plaque(px, py, { double: true }));
      sh.add(chevrons(px - 7.6, py + pz.h / 2, 0, 3, 4.8) + chevrons(px + pz.w + 7.6, py + pz.h / 2, 180, 3, 4.8));
      tnMark('champion', cx, py + pz.h / 2);
    }
    const cat = 10.6, dz = plaqueSize({ cells: 6 }), dx = x1 - cat - 2.6 - dz.w;
    sh.add(plaque(dx, py, { cells: 6 }) + upText(dx - 1.3, py + pz.h / 2, 'DATE', 1.9, C.label));
    tnMark('date', dx + dz.w / 2, py + pz.h / 2);
    sh.add(catClock(x1 - cat, y0 + 0.2, TN.band - 0.4));
    /* chrome trim under the band, like a diner counter */
    const yb = y0 + TN.band;
    sh.add(line(x0, yb + 0.25, x1, yb + 0.25, C.ink, 0.25) + line(x0, yb + 0.7, x1, yb + 0.7, C.light, 0.25) + line(x0, yb + 1.15, x1, yb + 1.15, C.ink, 0.12));
    return { x0: x0, x1: x1, y0: yb + 1.6, y1: fr.y1, champ: champion ? { x: cx - pz.w / 2, y: py, w: pz.w, h: pz.h } : null };
  }

  /* a crosstable: plaques down the left, a column per opponent (the player's own square checkered, each box showing
     the round and the color of that game), then the extra columns. Returns the table's right edge and bottom. */
  function crossTable(sh, x, y, seats, labels, cw, extra, meet, o) {
    o = o || {};
    const pz = plaqueSize({ seat: 1 }), h = pz.h, hdr = 5.6, gx = x + pz.w, n = labels.length, cols = n + extra.length, gy = y + hdr;
    sh.add(caps(x + 1, y + 3.9, o.title || 'PLAYERS'));
    labels.forEach((l, j) => sh.add(lozenge(gx + (j + 0.5) * cw, y + 2.7, 2.1, l)));
    extra.forEach((e, j) => sh.add(caps(gx + (n + j + 0.5) * cw, y + 3.9, e, { anchor: 'middle' })));
    tnMark('names', x + pz.w / 2, gy + h / 2);
    if (n > 1) tnMark('grid', gx + 1.5 * cw, gy + h / 2); else if (extra.length) tnMark('grid', gx + 0.5 * cw, gy + h / 2);
    ['PTS', 'PLACE'].forEach(k => { const j = extra.indexOf(k); if (j >= 0) tnMark(k.toLowerCase(), gx + (n + j + 0.5) * cw, gy + h / 2); });
    for (let i = 0; i < seats.length; i++) {
      const ry = gy + i * h;
      sh.add(plaque(x, ry, { seat: seats[i] }));
      tnPlaqueName(sh, x, ry, { seat: seats[i] }, tnSeatName(seats[i]), S.tnFillBlack);
      for (let j = 0; j < n; j++) {
        const cxl = gx + j * cw;
        if (j === i) {   // the player's own square: a little checkerboard, like the diner floor
          const kx = Math.max(2, Math.round(cw / 2.4)), ky = Math.max(2, Math.round(h / 2.4)), sx = cw / kx, sy = h / ky;
          let d = '';
          for (let a = 0; a < kx; a++) for (let b = 0; b < ky; b++) if ((a + b) % 2 === 0) d += 'M' + r2(cxl + a * sx) + ' ' + r2(ry + b * sy) + 'H' + r2(cxl + (a + 1) * sx) + 'V' + r2(ry + (b + 1) * sy) + 'H' + r2(cxl + a * sx) + 'Z';
          sh.add('<path d="' + d + '" fill="#d6d6d6"/>');
        } else if (meet) {
          const m = meet[(i + 1) + '-' + (j + 1)];
          if (m) sh.add(txt(cxl + 1, ry + 2.5, 'R' + m[0], 1.7, C.faint, { weight: 600 }) +
            tCircle(cxl + 1 + (String(m[0]).length + 1) * 1.15 + 0.9, ry + 1.95, 0.75, m[1] ? '#ffffff' : C.ink, C.ink, 0.15));
        }
      }
      if (o.split) for (let j = 0; j < o.split; j++) sh.add(line(gx + j * cw + 0.8, ry + h / 2, gx + (j + 1) * cw - 0.8, ry + h / 2, C.hair, LW));
    }
    const bottom = gy + seats.length * h, right = gx + cols * cw;
    for (let i = 1; i < seats.length; i++) sh.add(line(gx, gy + i * h, right, gy + i * h, C.ruleDark, 0.15));
    for (let j = 1; j < cols; j++) sh.add(line(gx + j * cw, gy, gx + j * cw, bottom, j === n ? C.ink : C.ruleDark, j === n ? 0.3 : 0.15));
    sh.add(tRect(gx, gy, cols * cw, bottom - gy, 'none', C.ink, 0.35));
    return { right: right, bottom: bottom, gx: gx };
  }
  const ROUND_KEY = 'In each box: the round you meet, and your color (white circle: White; black circle: Black).';

  /* ---- the formats ---- */
  function tnRoundRobin(sh, B, N) {
    const n = N % 2 ? N + 1 : N, R = berger(n), pz = plaqueSize({ seat: 1 }), x = B.x0 + 2.5, lgW = 52;
    const cw = Math.min(15, (B.x1 - lgW - 4 - x - pz.w) / (N + 2)), meet = {};
    R.forEach((pairs, r) => pairs.forEach(p => { if (p[0] <= N && p[1] <= N) { meet[p[0] + '-' + p[1]] = [r + 1, true]; meet[p[1] + '-' + p[0]] = [r + 1, false]; } }));
    crossTable(sh, x, B.y0, upTo(N).map(i => i + 1), upTo(N).map(i => i + 1), cw, ['PTS', 'PLACE'], meet);
    const lx = B.x1 - lgW, rounds = R.map((pairs, r) => {
      const games = pairs.filter(p => p[0] <= N && p[1] <= N).map(p => p[0] + '–' + p[1]).join('  ');
      const rest = pairs.filter(p => p[0] > N || p[1] > N).map(p => (p[0] > N ? p[1] : p[0]));
      return [r + 1, games + (rest.length ? '  · seat ' + rest.join(', ') + ' rests' : '')];
    });
    /* with room under the table, the rounds become a board to write each result on as it comes in */
    const tableBottom = B.y0 + 5.6 + N * pz.h, games = Math.floor(N / 2), board = B.y1 - tableBottom >= 17 + games * 6.2;
    const items = [
      'Everyone plays everyone once. In each round every board plays at once; the rounds are listed ' + (board ? 'under the table' : 'below') + ', White first.',
      ROUND_KEY,
      'Mark each result in both players’ rows: 1 for a win, ½ for a draw, 0 for a loss.',
      'An empty seat is a bye: that player rests. A late arrival takes an empty seat and plays from that round on; games missed are played at the end.',
      'Ties: the game between them, then most wins, then a blitz game. The top score is crowned.'
    ];
    const lh = 2.5 * 1.3, chars = Math.floor((lgW - 9) / (2.5 * 0.47)), itemsH = items.reduce((a, it) => a + wrap(it, chars).length * lh + lh * 0.3, 0);
    const boxH = Math.min(B.y1 - B.y0, 10.5 + itemsH + (board ? 0 : 6 + rounds.length * 3.2) + 2);
    const end = legendBox(sh, lx, B.y0, lgW, boxH, 'HOW IT WORKS', items);
    tnMark('legend', lx + lgW / 2, B.y0 + 4);
    if (!board) {
      /* a 1.5 mm row's worth of room under the table becomes a freehand row: marks on its outer ends only */
      const top = tableBottom + 1, uu = TN.nib;
      if (B.y1 - top >= 13 * uu + 0.5) {
        const xa = B.x0, xb = lx - 4;
        sh.add(edgeRuling([[xa, xa + 12], [xb - 12, xb]], top, uu));
        sh.add(caps(xa + 14, top + 3.2, 'FREEHAND', { size: 1.6, color: C.faint }));
      }
      let ry = end + 2.2;
      sh.add(caps(lx + 3, ry, 'THE ROUNDS', { color: C.ink }));
      ry += 3.6;
      rounds.forEach(rd => { sh.add(txt(lx + 3.2, ry, String(rd[0]), 2.2, C.ink, { weight: 600 }) + txt(lx + 7.5, ry, rd[1], 2.1, C.ink)); ry += 3.2; });
    } else {
      const bx = B.x0, bw = lx - 4 - B.x0, by = tableBottom + 4, bh = Math.min(B.y1 - by, 15 + games * 6.2 + 4), cwR = (bw - 6) / R.length;
      sh.add(tRect(bx, by, bw, bh, '#ffffff', C.ink, 0.3) + tRect(bx + 0.8, by + 0.8, bw - 1.6, bh - 1.6, 'none', C.ink, 0.1));
      tnMark('board', bx + 24, by + 3.4);
      sh.add(caps(bx + 3, by + 4.6, 'ROUND BY ROUND', { color: C.ink, size: 2.2 }) + txt(bx + 33, by + 4.6, 'White first. Write each result in its box as it comes in: 1–0, ½–½ or 0–1.', 2.2, C.label, { font: F.disp, italic: true }));
      R.forEach((pairs, r) => {
        const cx0 = bx + 3 + r * cwR;
        sh.add(caps(cx0, by + 9.6, 'ROUND ' + (r + 1), { size: 1.8, color: C.ink }));
        let gy = by + 15;
        pairs.filter(p => p[0] <= N && p[1] <= N).forEach(p => {
          sh.add(txt(cx0, gy, p[0] + ' – ' + p[1], 2.4, C.ink, { weight: 600 }) + tRect(cx0 + 10.5, gy - 3.6, Math.min(14, cwR - 14), 5, 'none', C.ruleDark, 0.2));
          gy += 6.2;
        });
        const rest = pairs.filter(p => p[0] > N || p[1] > N).map(p => (p[0] > N ? p[1] : p[0]));
        if (rest.length) sh.add(txt(cx0, gy - 1.2, 'Seat ' + rest.join(', ') + ' rests', 2.2, C.label, { font: F.disp, italic: true }));
      });
    }
    if (B.y1 - (B.y0 + boxH) > 26) pieceFrieze(sh, lx, B.y0 + boxH + 3, lgW);
  }

  function tnArena(sh, B, N) {
    const pz = plaqueSize({ seat: 1 }), x = B.x0 + 2.5, lgW = 52, games = 10;
    const cw = Math.min(12, (B.x1 - lgW - 4 - x - pz.w) / (games + 2));
    const t = crossTable(sh, x, B.y0, upTo(N).map(i => i + 1), [], cw, upTo(games).map(i => String(i + 1)).concat(['PTS', 'PLACE']), null, { title: 'PLAYERS · GAME BY GAME' });
    const items = [
      'Set a clock for the arena, an hour or so, and agree on the game: 3 or 5 minutes a side.',
      'Finish a game, write your points in your next box, and take the next free player, not the one you just played.',
      'Win 2, draw 1, loss 0. Two wins in a row light a streak: each win then scores 4 until a game is not won. Circle streak scores.',
      'Every board plays at once, all the time. Late? Write your name in an empty plaque and start.',
      'When time is called, games in progress finish. Most points is crowned; ties go to more games won.'
    ];
    const lx = B.x1 - lgW, end = legendBox(sh, lx, B.y0, lgW, 86, 'HOW IT WORKS', items);
    tnMark('legend', lx + lgW / 2, B.y0 + 4);
    if (B.y1 - (B.y0 + 86) > 26) pieceFrieze(sh, lx, B.y0 + 89, lgW);
    return t.bottom > end ? t.bottom : end;
  }

  function tnSwiss(sh, B, N) {
    const half = N / 2, pz = plaqueSize({ seat: 1 }), rounds = 4, gap = 7, x = B.x0 + 2.5;
    const colW = (B.x1 - x - gap) / 2, cw = Math.min(11, (colW - pz.w - 2.5) / (rounds + 1.2));
    const heads = upTo(rounds).map(i => 'R' + (i + 1)).concat(['PTS']);
    let bottom = B.y0;
    [0, 1].forEach(k => {
      const seats = upTo(half).map(i => k * half + i + 1);
      const t = crossTable(sh, x + k * (colW + gap), B.y0, seats, [], cw, heads, null, { title: k ? 'PLAYERS ' + (half + 1) + '–' + N : 'PLAYERS 1–' + half, split: rounds });
      bottom = Math.max(bottom, t.bottom);
    });
    const items = [
      'Seats 1 to ' + N + ', strongest first if you know. Four rounds; every board plays at once. In each round’s box: the opponent’s seat above the line, your points below it.',
      'Round 1: the top half plays the bottom half in order: 1 v ' + (half + 1) + ', 2 v ' + (half + 2) + ', 3 v ' + (half + 3) + ', and so on.',
      'After that, rank by points and pair neighbors on the same score who have not met; give each player the color they have had less.',
      'An odd number? The lowest-ranked player who has not had a bye sits out and scores 1.',
      'Late? Take the next empty seat before any round, with ½ point for each round missed, at most two.',
      'Win 1, draw ½, loss 0. Ties: the game between them, then the sum of your opponents’ points. The top score is crowned.'
    ];
    const ly = bottom + 3.5, lh = B.y1 - ly, tw = 62;
    legendBox(sh, B.x0, ly, B.x1 - B.x0 - tw - 4, lh, 'HOW IT WORKS', items, { cols: 2, fs: lh > 34 ? 2.6 : 2.4, compact: lh < 30 });
    tnMark('legend', B.x0 + 30, ly + 3.4);
    if (lh > 26) {
      const tx = B.x1 - tw;
      sh.add(tRect(tx, ly, tw, lh, '#ffffff', C.ink, 0.3) + tRect(tx + 0.8, ly + 0.8, tw - 1.6, lh - 1.6, 'none', C.ink, 0.1));
      pieceFrieze(sh, tx + 1.5, ly + (lh - 22) / 2, tw - 3);
    }
  }

  function tnPools(sh, B, champ) {
    const pz = plaqueSize({ seat: 1 }), gap = 9, x = B.x0 + 2.5, colW = (B.x1 - x - gap) / 2, cw = Math.min(10, (colW - pz.w - 2.5) / 5);
    const meet = {};
    berger(4).forEach((pairs, r) => pairs.forEach(p => { meet[p[0] + '-' + p[1]] = [r + 1, true]; meet[p[1] + '-' + p[0]] = [r + 1, false]; }));
    /* the final at the top: each pool's winner, the arrows on up to the champion */
    const fy = B.y0 + 8.5, cx = (B.x0 + B.x1) / 2, fz = plaqueSize({}), fxs = [cx - 6 - fz.w, cx + 6];
    fxs.forEach((fx, k) => {
      sh.add(plaque(fx, fy, {}));
      sh.add(caps(k ? fx + fz.w : fx, fy - 1.6, k ? 'WINNER OF POOL B' : 'WINNER OF POOL A', { anchor: k ? 'end' : 'start' }));
      if (champ) {
        const sx = k ? fx + 14 : fx + fz.w - 14, tx = k ? champ.x + champ.w - 16 : champ.x + 16;
        sh.add(bigArrow(sx, fy - 0.3, tx, champ.y + champ.h + 1.1, 1.8));
      }
    });
    sh.add(txt(cx, fy + fz.h / 2 + 1.4, 'v', 4.2, C.ink, { font: F.disp, italic: true, anchor: 'middle' }));
    tnMark('final', fxs[0] + fz.w / 2, fy + fz.h / 2);
    sh.add(caps(cx, fy - 4.4, 'THE FINAL', { anchor: 'middle', color: C.ink, size: 2.1 }));
    /* third place, to the left of the final */
    const tx0 = B.x0 + 4, ty = fy + 4.6;
    sh.add(caps(tx0, fy - 1.6, 'THIRD PLACE'));
    tnMark('third', tx0 + 24.4, ty + 5.5);
    sh.add(medal(tx0 + 5, ty, 'A 2nd') + medal(tx0 + 5, ty + 11, 'B 2nd') + bracketH(tx0 + 5 + TN.r, ty, ty + 11, tx0 + 14, tx0 + 19.6, 1.1) + medal(tx0 + 24.4, ty + 5.5, '3rd'));
    /* the two pools, side by side; each pool's winner goes up to the final */
    const py = fy + fz.h + 8;
    let bottom = py;
    ['A', 'B'].forEach((p, k) => {
      const tx = x + k * (colW + gap), labels = [1, 2, 3, 4].map(i => p + i);
      const t = crossTable(sh, tx, py, labels, labels, cw, ['PTS'], meet, { title: 'POOL ' + p });
      bottom = Math.max(bottom, t.bottom);
      const ax = fxs[k] + fz.w / 2;
      sh.add(chevrons(ax, py - 4.2, -90, 3, 3.6));
    });
    const items = [
      'Two pools of four play at the same time, each a small round robin. Each box shows the round you meet and your color (white or black circle).',
      'Win 1, draw ½, loss 0. The top score in each pool goes to the final; ties: the game between them, then a blitz game.',
      'The final: two games with colors swapped, then a blitz game if level. The runners-up play for third place.',
      'Fewer than 8? Empty seats are byes. Late? Join the smaller pool before its second round.'
    ];
    legendBox(sh, B.x0, bottom + 3, B.x1 - B.x0, B.y1 - bottom - 3, 'HOW IT WORKS', items, { cols: 2, fs: 2.4, compact: true });
    tnMark('legend', B.x0 + 30, bottom + 6.4);
  }

  /* a two-sided bracket: half the seats down the left edge and half down the right; each pair of plaques is joined
     and sent by a big arrow to a circle for the winner's seat number, round by round toward the middle */
  function twoSided(sh, B, order, labels, matchGap) {
    const r = TN.r, link = 9, top = B.y0 + 5.5, n = order[0].length, pzL = plaqueSize({ seat: 1 }), h = pzL.h, out = [];
    const rowsY = upTo(n).map(i => top + i * h + (i % 2) * 1.2 + Math.floor(i / 2) * (1.2 + (matchGap || 9)));
    [1, -1].forEach((dir, k) => {
      const opt = dir > 0 ? {} : { side: 'right' }, pz = plaqueSize(Object.assign({ seat: 1 }, opt));
      const px = dir > 0 ? B.x0 + 2.5 : B.x1 - 2.5 - pz.w;
      order[k].forEach((s, i) => {
        sh.add(plaque(px, rowsY[i], Object.assign({ seat: s }, opt)));
        tnPlaqueName(sh, px, rowsY[i], Object.assign({ seat: s }, opt), tnSeatName(s), S.tnFillBlack);
      });
      tnMark('names', px + pz.w / 2, rowsY[0] + h / 2);
      let ys = rowsY.map(y => y + h / 2), ex = dir > 0 ? px + pz.w : px, lvl = 0, m = 0;
      const cols = [];
      while (ys.length > 1) {
        const next = [], cxN = ex + dir * (link + r), xj = ex + dir * link * 0.42;
        for (let i = 0; i < ys.length; i += 2, m++) {
          const ym = (ys[i] + ys[i + 1]) / 2, lab = labels && labels[k] && labels[k][lvl] ? labels[k][lvl][i / 2] : '';
          sh.add(bracketH(ex, ys[i], ys[i + 1], xj, cxN - dir * (r + 0.3), 1.3) + medal(cxN, ym));
          tnMark('circle', cxN, ym);
          if (lab) sh.add(caps(xj + dir * 1, ym - 2.4, lab, { anchor: dir > 0 ? 'start' : 'end', color: C.ink, size: 1.8 }));
          next.push(ym);
        }
        cols.push(cxN);
        ys = next; ex = cxN + dir * r; lvl++;
      }
      out.push({ edge: ex, y: ys[0], cols: cols, px: px, pw: pz.w });
    });
    return { sides: out, top: top, bottom: rowsY[n - 1] + h, h: h };
  }

  function tnKnockout(sh, B, N, champ) {
    const order = N === 8 ? [[1, 8, 4, 5], [3, 6, 2, 7]] : [[1, 4], [2, 3]], cx = (B.x0 + B.x1) / 2;
    const br = twoSided(sh, B, order), L = br.sides[0], R = br.sides[1], yF = L.y;
    /* the final: both finalists meet in the middle, and big arrows rise to the champion's plaque */
    sh.add(line(L.edge, yF, R.edge, yF, C.ink, 0.35) + line(cx, yF - 0.17, cx, yF + 0.17, C.ink, 0.35));
    sh.add(caps(cx, yF + 4.2, 'FINAL', { anchor: 'middle', color: C.ink, size: 2.1 }));
    tnMark('final', cx, yF);
    /* three arrows close in on the champion: the final's own, and one from each finalist */
    if (champ) {
      const yb = champ.y + champ.h + 1.2, fl = L.cols[L.cols.length - 1], fr2 = R.cols[R.cols.length - 1];
      sh.add(bigArrow(cx, yF - 0.2, cx, yb, 2.6));
      sh.add(bigArrow(fl, yF - TN.r - 0.6, cx - 15, yb + 0.4, 1.5) + bigArrow(fr2, yF - TN.r - 0.6, cx + 15, yb + 0.4, 1.5));
    }
    const names = N === 8 ? ['QUARTERFINAL', 'SEMIFINAL'] : ['SEMIFINAL'];
    [L, R].forEach((sd, k) => {
      const dir = k ? -1 : 1;
      sh.add(caps(dir > 0 ? sd.px + 2.5 : sd.px + sd.pw - 2.5, B.y0 + 3.4, names[0] + 'S', { anchor: dir > 0 ? 'start' : 'end', color: C.ink }));
      sd.cols.slice(0, -1).forEach((c, i) => sh.add(caps(c, B.y0 + 3.4, names[i + 1], { anchor: 'middle' })));
    });
    /* third place and the legend below */
    const ly = br.bottom + 6, lh = B.y1 - ly, tw = 62;
    const items = [
      'Seats 1 to ' + N + ', strongest first or by draw. Each match is one game, and every board in a round plays at once.',
      'Follow the arrows: the winner writes their seat number in the next circle. The final’s winner is crowned.',
      'A draw? Play a 5-minute game with colors swapped, and again until someone wins.',
      N === 8 ? 'Fewer than 8? Fill the seats from 1 up; an empty seat is a bye and its opponent moves on. A late arrival may take an empty seat before its game.'
              : 'Only 3? Leave seat 4 empty: seat 1 moves on by bye. A late arrival may take it before the game starts.',
      'The two semifinal losers play for third place.'
    ];
    legendBox(sh, B.x0, ly, B.x1 - B.x0 - tw - 4, lh, 'HOW IT WORKS', items, { cols: 2, fs: 2.75 });
    tnMark('legend', B.x0 + 30, ly + 4.6);
    const tx = B.x1 - tw;
    sh.add(tRect(tx, ly, tw, lh, '#ffffff', C.ink, 0.3) + tRect(tx + 0.8, ly + 0.8, tw - 1.6, lh - 1.6, 'none', C.ink, 0.1));
    sh.add(caps(tx + 3, ly + 4.6, 'THIRD PLACE', { color: C.ink, size: 2.2 }));
    const my = ly + 10.5;
    tnMark('third', tx + 39.5, my + 5.2);
    sh.add(medal(tx + 18, my, 'SF') + medal(tx + 18, my + 10.4, 'SF') + bracketH(tx + 18 + TN.r, my, my + 10.4, tx + 28, tx + 34.5, 1.2) + medal(tx + 39.5, my + 5.2, '3rd'));
    sh.add(caps(tx + 8.6, my + 6, 'LOSERS', { anchor: 'middle', size: 1.6 }));
    if (lh > 38) pieceFrieze(sh, tx + 1.5, my + 16, tw - 3);
  }

  function tnDouble(sh, B, fr) {
    const cx = (B.x0 + B.x1) / 2, r = TN.r;
    const br = twoSided(sh, B, [[1, 8, 4, 5], [3, 6, 2, 7]], [[['W1', 'W2'], ['W5']], [['W3', 'W4'], ['W6']]], 8);
    const L = br.sides[0], R = br.sides[1], yF = L.y;
    sh.add(caps(L.px + 2.5, B.y0 + 3.4, 'WINNERS’ BRACKET', { color: C.ink }));
    sh.add(caps(R.px + R.pw - 2.5, B.y0 + 3.4, 'FIRST LOSS DROPS BELOW', { anchor: 'end' }));
    /* the winners' final in the middle; its winner goes down to the grand final */
    const yW = br.bottom + 8.5;
    sh.add(line(L.edge, yF, R.edge, yF, C.ink, 0.35) + caps(cx, yF - 2.2, 'W7', { anchor: 'middle', color: C.ink, size: 1.8 }));
    sh.add(bigArrow(cx, yF, cx, yW - r - 0.3, 1.6) + medal(cx, yW));
    tnMark('winners', cx, yW);
    sh.add(caps(cx + r + 1.4, yW - 1.5, 'WINNERS’ CHAMPION'));
    /* the second-chance bracket, bottom left: circles marked W1... take the loser of that match */
    const rl = 4.2, Y0 = br.bottom + 11.8, p = Math.min(10.6, (B.y1 - rl - 0.4 - Y0) / 3.5), L0 = B.x0 + 7.5, step = 18.5;
    const at = (c, row) => [L0 + c * step, Y0 + row * p];
    sh.add(caps(B.x0 + 2.5, Y0 - 6.2, 'SECOND-CHANCE BRACKET', { color: C.ink }));
    sh.add(txt(B.x0 + 41, Y0 - 6.2, 'A dashed circle takes the loser of the match it names.', 2.1, C.label, { font: F.disp, italic: true }));
    const node = (c, row, lab, dashed) => { const q = at(c, row); sh.add(medal(q[0], q[1], lab, dashed, rl)); return q; };
    const join = (a, b, c, row, lab) => {
      const q = at(c, row), xj = a[0] + rl + (q[0] - rl - a[0] - rl) * 0.42;
      sh.add(bracketH(a[0] + rl, a[1], b[1], xj, q[0] - rl - 0.3, 1.1));
      if (lab) sh.add(caps(xj + 1, (a[1] + b[1]) / 2 - 2.2, lab, { color: C.ink, size: 1.7 }));
      sh.add(medal(q[0], q[1], '', false, rl));
      return q;
    };
    tnMark('second', at(0, 0)[0], at(0, 0)[1]);
    const e1 = node(0, 0, 'W1', true), e2 = node(0, 1, 'W2', true), e3 = node(0, 2, 'W3', true), e4 = node(0, 3, 'W4', true);
    const a1 = join(e1, e2, 1, 0.5, 'L1'), d6 = node(1, 1.5, 'W6', true), a2 = join(e3, e4, 1, 2.5, 'L2'), d5 = node(1, 3.5, 'W5', true);
    const b1 = join(a1, d6, 2, 1, 'L3'), b2 = join(a2, d5, 2, 3, 'L4');
    const c1 = join(b1, b2, 3, 2, 'L5'), d7 = node(3, 3.2, 'W7', true);
    const lb = join(c1, d7, 4, 2.6, 'L6');
    sh.add(caps(lb[0] + rl + 1.4, lb[1] + 3.4, 'SECOND-CHANCE CHAMPION'));
    /* the grand final, then the champion's plaque on the right */
    const pz = plaqueSize({}), px = B.x1 - pz.w - 1, xj = px - 22, yC = (yW + lb[1]) / 2;
    sh.add(line(cx + r, yW, xj, yW, C.ink, 0.35) + line(lb[0] + rl, lb[1], xj, lb[1], C.ink, 0.35) + line(xj, yW - 0.17, xj, lb[1] + 0.17, C.ink, 0.35));
    sh.add(multiArrow(xj, yC, px - 1.4, yC, 2.2, 3));
    tnMark('grand', xj, yC);
    sh.add(caps(xj - 1.2, yC - 1.4, 'GRAND', { anchor: 'end', color: C.ink, size: 2 }) + caps(xj - 1.2, yC + 1.6, 'FINAL', { anchor: 'end', color: C.ink, size: 2 }));
    const pyC = yC - pz.h / 2;
    sh.add(plaque(px, pyC, { double: true }));
    tnMark('champion', px + pz.w / 2, pyC + pz.h / 2);
    sh.add(crown(px + pz.w / 2, pyC - 3.4, 9) + caps(px + pz.w / 2, pyC - 1.4, 'CHAMPION', { anchor: 'middle', color: C.ink, size: 1.9 }));
    sh.add(txt(px + pz.w / 2, pyC + pz.h + 4.2, 'If the second-chance champion wins the grand final, play one more game.', 2.1, C.label, { font: F.disp, italic: true, anchor: 'middle' }));
    return fr;
  }
  /* the double elimination has its champion at the foot, so the title band's middle carries the rules */
  function tnDoubleLegend(sh, fr, ttl) {
    const x0 = fr.x0 + 66, x1 = fr.x1 - 64, items = [
      'Lose once and drop to the second-chance bracket below; lose twice and you are out.',
      'Write the winner’s seat number in the next circle. Matches W1–W7 above, L1–L6 below.',
      'One game a match; replay a draw at 5 minutes a side. Empty seats are byes.',
      'Grand final: the winners’ champion against the second-chance champion.'
    ];
    legendBox(sh, x0, fr.y0 + 0.4, x1 - x0, TN.band - 0.8, 'HOW IT WORKS', items, { cols: 2, fs: 2.15, compact: true });
    tnMark('legend', x0 + 30, fr.y0 + 3.6);
    return ttl;
  }

  function sheetTournament() {
    const sh = Sheet('Tournament: ' + TN_FORMATS[tnFormat()].name + ', ' + tnSeats() + ' seats');
    drawTournament(sh);
    return sh.html();
  }
  function drawTournament(sh) {
    const fmt = tnFormat(), N = tnSeats(), champTop = fmt !== 'de', fr = tnFrame();
    tnFrameArt(sh, fr);
    tnBorder(sh, fr, TN.crownGap);
    tnCrown(sh, fr, champTop ? 'CHAMPION' : '');
    const B = tnTitle(sh, fr, fmt, N, champTop);
    if (fmt === 'rr') tnRoundRobin(sh, B, N);
    else if (fmt === 'ko') tnKnockout(sh, B, N, B.champ);
    else if (fmt === 'de') { tnDoubleLegend(sh, fr); tnDouble(sh, B, fr); }
    else if (fmt === 'swiss') tnSwiss(sh, B, N);
    else if (fmt === 'pools') tnPools(sh, B, B.champ);
    else tnArena(sh, B, N);
  }

  /* the stroke-direction page: every capital, then every small letter, in black at the guide's nib, a numbered dot
     where each stroke starts and an arrow just outside the stroke for its direction; then plaques at the name size */
  function sheetsStrokeGuide() {
    const u = S.tnGuidePen, P = paper(), x0 = M.l, x1 = P.w - M.r, lw = LADDER_W(u), xs = x0 + lw + 1.2;
    const out = 0.5 * u + 1.7, gap = 0.5 * u, room = x1 - xs, rowH = 13 * u + 2.6;
    const cell = c => bounds(KIT.glyphs[c]).span * u + 2 * out + gap;
    const rows = [];
    [['CAPITALS', SETS.uc[1]], ['SMALL LETTERS', SETS.lc[1]]].forEach(gr => {
      const list = [...gr[1]].filter(c => KIT.glyphs[c]), total = list.reduce((a, c) => a + cell(c), 0);
      let parts = [];
      for (let k = Math.max(1, Math.ceil(total / room)); k < 30; k++) {
        const per = Math.ceil(list.length / k); parts = [];
        for (let i = 0; i < list.length; i += per) parts.push(list.slice(i, i + per));
        if (parts.every(pt => pt.reduce((a, c) => a + cell(c), 0) <= room)) break;
      }
      parts.forEach((pt, i) => rows.push({ label: i === 0 ? gr[0] : '', chars: pt }));
    });
    const pages = [], sub = 'Every capital and small letter at a ' + u.toFixed(1) + ' mm nib. Numbered dot: where each stroke starts, in order. Arrow, just outside the stroke: which way to pull.';
    let r = 0;
    for (let guard = 0; guard < 10 && r < rows.length; guard++) {
      const sh = Sheet('Stroke directions');
      let y = header(sh, 'Stroke directions', sub) + 0.5;
      while (r < rows.length) {
        const row = rows[r], need = (row.label ? 4.2 : 0) + rowH + 1.8;
        if (y + need > P.h - M.b && y > M.t + HEAD_H + 2) break;
        if (row.label) y = sectionLabel(sh, y, row.label, row.label === 'CAPITALS' ? 'Capitals stand 9 nibs tall, from the baseline to the ascender line.' : 'Small letters stand 5 nibs tall; ascenders rise 4 more, descenders drop 4.');
        const top = y + 1.8, rl = ruling(x0 + lw, x1, top, u, { slant: false });
        sh.add(rl.svg + ladder(x0, top, u));
        const widths = row.chars.map(cell), spare = (room - widths.reduce((a, b) => a + b, 0)) / row.chars.length;
        let x = xs + Math.min(spare, 3 * u) / 2;
        row.chars.forEach((c, i) => {
          const g = KIT.glyphs[c], b = bounds(g), ox = x + out - b.min * u;
          sh.glyph(c, g, ox, rl.base, u, C.ink);
          const Ps = g.s.map(st => place(st[1], ox, rl.base, u)), ctr = centreOf(Ps);
          /* a curved stroke takes its arrow on the outside of its own curve; a straight one, away from the letter's middle */
          const own = pts => {
            const c = [0, 0]; pts.forEach(p => { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length; });
            let acc = 0; const L = pts.map((p, i) => (acc += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
            const mid = pts[L.findIndex(l => l >= acc / 2)] || pts[0];
            return Math.hypot(c[0] - mid[0], c[1] - mid[1]) > 0.9 * u ? c : ctr;
          };
          Ps.forEach(pts => sh.add(arrow(pts, u, own(pts), Ps)));
          /* two strokes that start at one point: the later number steps along its own stroke, so both show */
          const marks = [], d = 2 * (0.28 * u + 0.6) + 0.15;
          Ps.forEach((pts, k) => {
            let q = pts[0], j = 1;
            const clash = p => marks.some(m => Math.hypot(m[0] - p[0], m[1] - p[1]) < d);
            if (clash(q)) {
              const L = []; let acc = 0, found = false;
              for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push([acc, pts[i]]); }
              for (const [len, pt] of L) { if (len >= d * j && !clash(pt)) { q = pt; found = true; break; } if (len >= d * j) j++; }
              /* too short to step along: push the dot straight away from the one it sits on */
              if (!found) {
                const m = marks.find(mm => Math.hypot(mm[0] - q[0], mm[1] - q[1]) < d), dx = q[0] - m[0], dy = q[1] - m[1], l = Math.hypot(dx, dy);
                const v = l > 0.05 ? [dx / l, dy / l] : [-1, 0];
                q = [m[0] + v[0] * d, m[1] + v[1] * d];
              }
            }
            marks.push(q);
            sh.add(startMark(q, k + 1, u));
          });
          x += widths[i] + Math.min(spare, 3 * u);
        });
        y = top + rowH;
        r++;
      }
      /* the last page closes with plaques at the name size, to warm up on */
      if (r >= rows.length) {
        const pz = plaqueSize({}), per = Math.max(1, Math.floor((x1 - x0 + 6) / (pz.w + 6))), gx = (x1 - x0 - per * pz.w) / Math.max(1, per - 1);
        const free = Math.floor((P.h - M.b - (y + 4.2)) / (pz.h + 3));
        if (free >= 1) {
          y = sectionLabel(sh, y + 0.5, 'NAMES AT THE PLAQUE SIZE', TN.nib.toFixed(1) + ' mm nib, nine letters: the same lines as the name plaques on the tournament sheet.');
          for (let k = 0; k < free; k++) for (let j = 0; j < per; j++) {
            const px = x0 + j * (pz.w + gx), py = y + 0.6 + k * (pz.h + 3);
            sh.add(plaque(px, py, {}));
            if (!k && !j) { const pt = plaqueText(px, py, {}); sh.text('Champion', pt.x, pt.base, TN.nib, C.ghost); }
          }
        }
      }
      pages.push(sh.html());
    }
    return pages.join('');
  }
  /* the stroke directions, the names to practice, then the sheet. The pages before the sheet carry the version but
     no page numbers, since the sheet itself has none. */
  function sheetsTournament() {
    const lead = (S.tnGuide ? sheetsStrokeGuide() : '') + (S.tnPractice ? sheetsNamePractice() : '');
    return lead.replace(/@@PAGE@@/g, esc('Chancery Cursive · v' + VERSION)) + sheetTournament();
  }

  /* ---------------- the players' names: written into the plaques, and a page to practice them ---------------- */
  const tnNameList = () => String(S.tnNames || '').split(/[,\n;]+/).map(s => normalize(s)).filter(Boolean);
  /* the name for a seat: seats 1 to 8 in order; the pools snake, A1 1st, B1 2nd, B2 3rd, A2 4th, A3 5th, B3 6th, B4 7th, A4 8th */
  function tnSeatName(seat) {
    if (!S.tnFill) return '';
    const list = tnNameList(), m = /^([AB])(\d)$/.exec(String(seat));
    const i = m ? (m[1] === 'A' ? [1, 4, 5, 8] : [2, 3, 6, 7])[+m[2] - 1] - 1 : +seat - 1;
    return list[i] || '';
  }
  /* a name on a plaque's lines at the plaque's nib: a gray inline to trace, or solid black. A name too long for the
     nine letters is drawn a little smaller, on the same baseline. */
  function tnPlaqueName(sh, x, y, o, name, black) {
    name = normalize(name); if (!name) return;
    const z = plaqueSize(o), pt = plaqueText(x, y, o), room = x + z.w - z.padR - pt.x - 0.8, w = textWidth(name) * TN.nib;
    const u = w > room ? TN.nib * room / w : TN.nib;
    if (black) inkWords(sh, name, pt.x, pt.base, u); else sh.text(name, pt.x, pt.base, u, C.ghost);
  }
  /* each name three times across the page: in black to copy, as a gray inline to trace, then on your own */
  function sheetsNamePractice() {
    const names = tnNameList(); if (!names.length) return '';
    const P = paper(), x0 = M.l, x1 = P.w - M.r, pz = plaqueSize({}), gx = (x1 - x0 - 3 * pz.w) / 2, pages = [];
    let i = 0;
    for (let guard = 0; guard < 20 && i < names.length; guard++) {
      const sh = Sheet('Names to practice');
      let y = header(sh, 'Names to practice', 'Each name at the plaque size, a ' + TN.nib.toFixed(1) + ' mm nib: in black to copy, as a gray inline to trace, then on your own.') + 2;
      ['IN BLACK', 'TRACE IT', 'ON YOUR OWN'].forEach((t, k) => sh.add(caps(x0 + k * (pz.w + gx) + 1, y + 2.6, t, { color: k ? C.label : C.ink })));
      y += 4.6;
      while (i < names.length && y + pz.h <= P.h - M.b) {
        for (let k = 0; k < 3; k++) {
          const px = x0 + k * (pz.w + gx);
          sh.add(plaque(px, y, {}));
          if (k < 2) tnPlaqueName(sh, px, y, {}, names[i], !k);
        }
        y += pz.h + 2.6; i++;
      }
      /* the last page fills its foot with blank plaques: room for a late arrival, or another try */
      if (i >= names.length) {
        if (y + pz.h <= P.h - M.b) sh.add(caps(x0 + 1, y + 1.2, 'SPARE PLAQUES', { size: 1.7 })), y += 2.4;
        while (y + pz.h <= P.h - M.b) { for (let k = 0; k < 3; k++) sh.add(plaque(x0 + k * (pz.w + gx), y, {})); y += pz.h + 2.6; }
      }
      pages.push(sh.html());
    }
    return pages.join('');
  }

  /* ---------------- all rules explained: the rules of play, then a landscape page for each format ---------------- */
  /* where the parts of a tournament sheet are, for the numbered keys on the rules pages: the sheet's builders call
     tnMark while TN_MARKS is set, and the first position given for a part is kept */
  let TN_MARKS = null;
  function tnMark(key, x, y) { if (TN_MARKS && !TN_MARKS[key]) TN_MARKS[key] = [x, y]; }

  /* typeset text, measured in the browser's own copy of the font when it can, otherwise estimated */
  let MCTX = null;
  function proseW(s, fs, bold) {
    if (MCTX === null) { try { MCTX = document.createElement('canvas').getContext('2d') || false; } catch (e) { MCTX = false; } }
    if (!MCTX) return s.length * fs * (bold ? 0.5 : 0.46);
    MCTX.font = (bold ? 'bold' : 400) + ' 100px ' + F.disp;
    return MCTX.measureText(s).width * fs / 100;
  }
  /* a paragraph with **bold** runs, broken into lines no wider than w */
  function proseLines(str, w, fs) {
    /* each word remembers whether a space came before it, so a comma after a bold run stays put */
    const words = [];
    let lead = true;
    String(str).split(/(\*\*[^*]+\*\*)/).forEach(part => {
      if (!part) return;
      const b = /^\*\*/.test(part), t = b ? part.slice(2, -2) : part;
      t.split(/(\s+)/).forEach(bit => {
        if (!bit) return;
        if (/^\s+$/.test(bit)) { lead = true; return; }
        if (!lead && words.length) { words[words.length - 1].tail = (words[words.length - 1].tail || []).concat({ t: bit, b: b }); }
        else words.push({ t: bit, b: b });
        lead = false;
      });
    });
    /* a word with its attached punctuation is one unit for breaking */
    const unitW = wd => proseW(wd.t, fs, wd.b) + (wd.tail || []).reduce((a, x) => a + proseW(x.t, fs, x.b), 0);
    const sp = proseW(' ', fs), lines = [];
    let cur = [], cw = 0;
    words.forEach(wd => {
      const ww = unitW(wd);
      if (cur.length && cw + sp + ww > w) { lines.push(cur); cur = []; cw = 0; }
      cw += (cur.length ? sp : 0) + ww; cur.push(wd);
    });
    if (cur.length) lines.push(cur);
    return lines;
  }
  /* one line as one <text>, bold runs as <tspan>s, so each renderer spaces the words with its own font */
  function proseLine(x, y, units, fs) {
    const toks = [];
    units.forEach((u, k) => { toks.push({ t: u.t, b: u.b, sp: k > 0 }); (u.tail || []).forEach(t => toks.push({ t: t.t, b: t.b, sp: false })); });
    let s = '<text x="' + r2(x) + '" y="' + r2(y) + '" font-size="' + r2(fs) + '" fill="' + C.ink + '" font-family="' + F.disp + '">', i = 0;
    while (i < toks.length) {
      const b = toks[i].b; let str = '';
      while (i < toks.length && toks[i].b === b) { str += (toks[i].sp ? ' ' : '') + toks[i].t; i++; }
      s += b ? '<tspan font-weight="bold">' + esc(str) + '</tspan>' : esc(str);
    }
    return s + '</text>';
  }
  /* the largest of the nibs at which the words fit the width */
  const fitNib = (str, w, nibs) => nibs.find(u => textWidth(str) * u <= w) || nibs[nibs.length - 1] * w / (textWidth(str) * nibs[nibs.length - 1]);
  const hasDesc = str => /[fgjpqy]/.test(str);
  const keyDot = (x, y, n) => tCircle(x, y, 1.9, C.ink, '#ffffff', 0.25) + txt(x, y + 0.85, String(n), 2.3, '#ffffff', { anchor: 'middle', weight: 600 });

  /* the page's frame: the checker ring of the tournament sheet, then a double rule; returns the box inside */
  function rulesFrame(sh, P) {
    const a = M.l, nx = Math.max(2, Math.round((P.w - 2 * a) / TN.chk)), ny = Math.max(2, Math.round((P.h - 2 * a) / TN.chk));
    const sx = (P.w - 2 * a) / nx, sy = (P.h - 2 * a) / ny;
    let d = '';
    const sq = (i, j) => { if ((i + j) % 2) return; const x = a + i * sx, y = a + j * sy; d += 'M' + r2(x) + ' ' + r2(y) + 'H' + r2(x + sx) + 'V' + r2(y + sy) + 'H' + r2(x) + 'Z'; };
    for (let i = 0; i < nx; i++) { sq(i, 0); sq(i, ny - 1); }
    for (let j = 1; j < ny - 1; j++) { sq(0, j); sq(nx - 1, j); }
    sh.add('<path d="' + d + '" fill="' + C.ink + '"/>' + tRect(a, a, P.w - 2 * a, P.h - 2 * a, 'none', C.ink, 0.25) + tRect(a + sx, a + sy, P.w - 2 * a - 2 * sx, P.h - 2 * a - 2 * sy, 'none', C.ink, 0.15));
    const f1 = a + Math.max(sx, sy) + 1.4, f2 = f1 + 0.7;
    sh.add(tRect(f1, f1, P.w - 2 * f1, P.h - 2 * f1, 'none', C.ink, 0.3) + tRect(f2, f2, P.w - 2 * f2, P.h - 2 * f2, 'none', C.ink, 0.1));
    [[f1, f1], [P.w - f1, f1], [P.w - f1, P.h - f1], [f1, P.h - f1]].forEach(p => sh.add(star8(p[0], p[1], 1.8, C.ink) + tCircle(p[0], p[1], 0.55, '#ffffff')));
    const i0 = f2 + 3.4;
    return { x0: i0, y0: i0, x1: P.w - i0, y1: P.h - i0 };
  }

  /* a small copy of a format's sheet, blank, with the positions of its parts */
  function tnThumb(fmt) {
    const seats = fmt === 'rr' ? 5 : TN_FORMATS[fmt].def;
    return withState({ tnFormat: fmt, tnSeats: seats, tnFill: false }, () => {
      TN_MARKS = {};
      try {
        const sh = Sheet('');
        drawTournament(sh);
        return { svg: sh.inner(), marks: TN_MARKS };
      } finally { TN_MARKS = null; }
    });
  }

  /* lay the blocks into the columns at type size fs; with emit off it only measures. Returns whether all of it fit. */
  function rulesFlow(sh, blocks, cols, fs, keys, thumb, emit) {
    const lh = fs * 1.32, pg = fs * 0.55, P = paper();
    let c = 0, y = cols[0].y0, ok = true;
    const col = () => cols[c], atTop = () => y <= col().y0 + 0.01;
    const next = () => { if (c + 1 >= cols.length) { ok = false; return; } c++; y = cols[c].y0; };
    const room = h => y + h <= col().y1 + 0.01;
    const lines = (str, w) => proseLines(str, w - 1.6, fs);   // a little spare: the PDF export sets the type in Times, a touch wider
    for (let bi = 0; bi < blocks.length; bi++) {
      const b = blocks[bi];
      if (!ok) break;
      const kind = b[0];
      if (kind === 'brk') { next(); continue; }
      if (kind === 'h') {
        const u = fitNib(b[1], col().w, [1.5, 1]), hh = 9 * u + 2.8;
        const after = blocks[bi + 1] && blocks[bi + 1][0] === 'thumb' && thumb ? P.h * col().w / P.w : 2 * lh;
        if (!atTop() && !room(fs * 0.9 + hh + after)) next();
        if (!ok) break;
        if (!atTop()) y += fs * 0.9;
        if (emit) {
          inkWords(sh, b[1], col().x + 0.4, y + 9 * u, u);
          sh.add(line(col().x, y + 9 * u + 1.3, col().x + col().w, y + 9 * u + 1.3, C.ink, 0.15) + star8(col().x + col().w - 1.2, y + 9 * u + 1.3, 0.9, C.ink));
        }
        y += hh;
      } else if (kind === 'p') {
        const L = lines(b[1], col().w);
        for (const ln of L) {
          if (!room(lh)) next();
          if (!ok) break;
          if (emit) sh.add(proseLine(col().x, y + fs * 0.78, ln, fs));
          y += lh;
        }
        y += pg;
      } else if (kind === 'thumb' && thumb) {
        const k = col().w / P.w, h = P.h * k;
        if (!atTop() && !room(h)) next();
        if (!ok) break;
        if (emit) {
          sh.add('<g transform="translate(' + r2(col().x) + ' ' + r2(y) + ') scale(' + scale(k) + ')">' + thumb.svg + '</g>');
          keys.forEach((it, n) => { const m = thumb.marks[it[0]]; sh.add(keyDot(col().x + m[0] * k, y + m[1] * k, n + 1)); });
        }
        y += h + pg * 1.6;
      } else if (kind === 'keys') {
        keys.forEach((it, n) => {
          const L = lines('**' + it[1] + '.** ' + it[2], col().w - 5.6), h = L.length * lh;
          if (!room(h)) next();
          if (!ok) return;
          if (emit) {
            sh.add(keyDot(col().x + 1.9, y + fs * 0.45, n + 1));
            L.forEach((ln, j) => sh.add(proseLine(col().x + 5.6, y + fs * 0.78 + j * lh, ln, fs)));
          }
          y += h + pg * 0.7;
        });
      }
    }
    return { ok: ok, y: y };
  }

  function sheetRules(pg) {
    const P = paper(), sh = Sheet('All rules explained: ' + pg.title), fr = rulesFrame(sh, P);
    const W = fr.x1 - fr.x0, gap = 7, colW = (W - 2 * gap) / 3, colX = i => fr.x0 + i * (colW + gap);
    /* the title band: the kicker, the title in the kit's own letters, and the facts at a glance on the right */
    sh.add(caps(fr.x0, fr.y0 + 2.4, 'CHESS TOURNAMENT · ALL RULES EXPLAINED', { size: 1.9, color: C.label }));
    const tu = fitNib(pg.title, 2 * colW + gap - 4, [3, 2, 1.5]), tH = 9 * tu + (hasDesc(pg.title) ? 4 * tu : 0);
    const fx = colX(2), fw = colW, fs = 2.45, rows = pg.facts.map(f => wrap(f[1], Math.floor((fw - 27) / (fs * 0.46))));
    const fh = 7.4 + rows.reduce((a, r) => a + r.length * fs * 1.25 + 1.2, 0) + 1.2, band = Math.max(4 + tH + 1.5, fh);
    inkWords(sh, pg.title, fr.x0 + 0.6, fr.y0 + 4 + (band - 4 - tH) / 2 + 9 * tu, tu);
    sh.add(tRect(fx, fr.y0, fw, band, '#ffffff', C.ink, 0.3) + tRect(fx + 0.8, fr.y0 + 0.8, fw - 1.6, band - 1.6, 'none', C.ink, 0.1));
    [[fx, fr.y0], [fx + fw, fr.y0], [fx + fw, fr.y0 + band], [fx, fr.y0 + band]].forEach(p => sh.add(star8(p[0], p[1], 1.6, C.ink) + tCircle(p[0], p[1], 0.5, '#ffffff')));
    sh.add(caps(fx + 3, fr.y0 + 4.6, 'AT A GLANCE', { size: 2.1, color: C.ink }));
    let ry = fr.y0 + 8.6;
    pg.facts.forEach((f, i) => {
      sh.add(caps(fx + 3, ry, f[0], { size: 1.7 }));
      rows[i].forEach((l, j) => sh.add(txt(fx + 25, ry + j * fs * 1.25, l, fs, C.ink, { font: F.disp })));
      ry += rows[i].length * fs * 1.25 + 1.2;
    });
    /* the line under the title, at a 1 mm nib */
    const bu = fitNib(pg.line, W, [1, 0.8]), bBase = fr.y0 + band + 2.2 + 9 * bu;
    inkWords(sh, pg.line, fr.x0 + 0.6, bBase, bu);
    const yc = bBase + 4 * bu + 1.2;
    sh.add(line(fr.x0, yc, fr.x1, yc, C.ink, 0.25) + line(fr.x0, yc + 0.45, fr.x1, yc + 0.45, C.light, 0.25) + line(fr.x0, yc + 0.9, fr.x1, yc + 0.9, C.ink, 0.12));
    /* three columns of text, sized to fill the page */
    const top = yc + 4.2, bot = fr.y1 - 3.4, cols = [0, 1, 2].map(i => ({ x: colX(i), w: colW, y0: top, y1: bot }));
    for (let i = 1; i < 3; i++) sh.add(line(colX(i) - gap / 2, top, colX(i) - gap / 2, bot, C.light, 0.15));
    const thumb = pg.fmt ? tnThumb(pg.fmt) : null, keys = thumb ? pg.keys.filter(k => thumb.marks[k[0]]) : [];
    /* the sheet and its key go at the top of the third column; the text fills the rest, under the key as well */
    const cut = pg.blocks.findIndex(b => b[0] === 'h' && b[1] === 'The sheet');
    const textBlocks = cut >= 0 ? pg.blocks.slice(0, cut) : pg.blocks, sheetBlocks = cut >= 0 ? pg.blocks.slice(cut) : [];
    /* the key is set like a caption, at its own size: the largest that fits the column under the picture */
    let kfs = 2.2, tc = cols;
    if (sheetBlocks.length) {
      for (let f = 3.1; f >= 2.0; f -= 0.05) if (rulesFlow(null, sheetBlocks, [cols[2]], f, keys, thumb, false).ok) { kfs = f; break; }
      const r = rulesFlow(sh, sheetBlocks, [cols[2]], kfs, keys, thumb, true), y0 = r.y + kfs * 1.6;
      tc = y0 < cols[2].y1 - 14 ? [cols[0], cols[1], Object.assign({}, cols[2], { y0: y0 })] : cols.slice(0, 2);
      if (tc.length === 3) sh.add(star8(cols[2].x + cols[2].w / 2, y0 - kfs * 0.8, 0.9, C.ink));
    }
    let size = 2.2;
    for (let f = 3.6; f >= 2.2; f -= 0.05) if (rulesFlow(null, textBlocks, tc, f, keys, thumb, false).ok) { size = f; break; }
    if (!rulesFlow(sh, textBlocks, tc, size, keys, thumb, true).ok && window.console) console.warn('rules page ' + pg.title + ': the text did not fit');
    sh.add(caps(fr.x0, fr.y1 - 0.4, 'NIBS: TITLE ' + mm(tu).toUpperCase() + ' · HEADINGS 1.5 MM · THE LINE UNDER THE TITLE ' + mm(bu).toUpperCase() + ' · NAMES 1.5 MM · BORDER 0.8 MM', { size: 1.6, color: C.faint }) + txt(fr.x1, fr.y1 - 0.4, PAGE_TOKEN, 1.9, C.label, { anchor: 'end' }));
    return sh.html();
  }

  const RULES_PAGES = [
    { title: 'The rules', line: 'What every format shares, and how to use the sheets.',
      facts: [['PRINT', '100% (Actual size), landscape'], ['NAMES', 'A 1.5 mm nib, up to nine letters'], ['BORDER', 'The rules of play, at 0.8 mm'],
        ['RESULTS', 'Win 1, draw ½, loss 0'], ['CLOCK', '10 minutes each suits a club night']],
      blocks: [
        ['h', 'Moves'],
        ['p', '**Touch move.** Touch one of your own pieces on purpose and you must move it; touch an opponent’s piece and you must take it, if you can. A move is made when you let go. To straighten a piece, say “I adjust” first.'],
        ['p', '**White moves first.** Set the board with a light square in each player’s right-hand corner and each queen on her own color.'],
        ['p', '**Castling.** Move the king two squares toward the rook first, then lift the rook over to the king’s other side, all with one hand. Touch the rook first and it counts as a rook move. No castling out of check, through check or into check, or after the king or that rook has moved.'],
        ['p', '**Promotion.** A pawn that reaches the last rank becomes a queen, rook, bishop or knight, your choice, in the same move.'],
        ['p', '**Checkmate wins.** Shah mat is Persian for “the king is helpless”; the word checkmate comes from it.'],
        ['p', '**Draws.** A game is drawn by **stalemate**, when the player to move has no legal move and is not in check; by **agreement**; when the **same position** comes up a third time with the same player to move; after **50 moves** each with no capture and no pawn move; or when **neither side can mate**, such as king against king, or king and bishop or knight against king.'],
        ['h', 'The clock'],
        ['p', 'Agree on the time before the first game: 10 minutes each for a club night, 3 or 5 for the arena. Black chooses which side the clock goes, and you press it with the hand that moved. If your time runs out you lose, unless your opponent cannot possibly checkmate: then it is a draw.'],
        ['p', '**Illegal move?** Take it back and make a legal move, with the same piece if it has one. A second illegal move in the same game loses it.'],
        ['h', 'Manners'],
        ['p', 'Shake hands before and after every game, win or lose. Speak only to offer a draw, to say “I adjust,” or to resign. Phones away and voices low near the boards. When a game ends, the winner writes the result on the sheet and the loser checks it; for a draw, either writes ½ for both.'],
        ['h', 'On the sheets'],
        ['p', '**Print** at 100% (Actual size), landscape, on Letter or A4. The first page shows how every letter is made: a numbered dot where each stroke starts and an arrow for its direction. Warm up on the plaques at its foot.'],
        ['p', '**Names** go between a plaque’s lines with a 1.5 mm nib: nine letters fit, a capital and eight small letters. A long name can drop to a first name or initials. The diamond by a plaque is the seat number, your number all night.'],
        ['p', '**Fill in** the date first and the champion’s plaque last; names in ink, results in pencil until the round is checked. To print the names ready to trace, type them on the kit’s tournament card and tick the box.'],
        ['h', 'Which one?'],
        ['p', '**Round robin**, 4 to 7 players: everyone meets everyone, 3 to 7 rounds, a full evening. The fairest result.'],
        ['p', '**Knockout**, up to 8: three rounds, quick and dramatic; half the players are out after one game.'],
        ['p', '**Double elimination**, up to 8: nobody is out until they lose twice; about twice the games of a knockout.'],
        ['p', '**Swiss**, up to 10: four rounds paired by score, easy to join late. Best for a bigger night.'],
        ['p', '**Pools and final**, up to 8: two small round robins side by side, then a final. Good with two tables.'],
        ['p', '**Arena**, up to 7: an hour of fast games and no rounds; come and go as you like.'],
        ['h', 'Terms'],
        ['p', '**Seat.** Your number for the night, in the diamond by your plaque; it sets your pairings.'],
        ['p', '**Round.** One game for each player, every board at once.'],
        ['p', '**Bye.** A round with no game, because the numbers are odd or a seat is empty.'],
        ['p', '**Seed.** A seat given by strength, so the strongest meet last.'],
        ['p', '**Crosstable.** A grid of every player against every other.'],
        ['p', '**Bracket.** The tree of matches a knockout follows.'],
        ['p', '**Tiebreak.** The rule that separates equal scores.']
      ] },
    { fmt: 'rr', title: 'Round robin', line: 'Everyone plays everyone once; most points wins.',
      facts: [['PLAYERS', '4 to 7'], ['ROUNDS', '3 for 4 players, 5 for 5 or 6, 7 for 7'], ['GAMES', 'One fewer than the players'],
        ['LATE', 'Take an empty seat'], ['BOARDS', 'Every board, every round']],
      blocks: [
        ['h', 'The idea'],
        ['p', 'Every player meets every other player once. The pairings are set in advance so the colors come out even: over the evening each player has White about as often as Black.'],
        ['p', '**An odd number?** One player rests each round, the one who would face the empty seat. Everyone rests exactly once, so nobody gains by it.'],
        ['h', 'To start'],
        ['p', 'Pick the table size on the kit, 4 to 7 seats. Draw lots for seats, or seat the strongest at 1. Write the date, then each name in a plaque with a 1.5 mm nib. With 8 or more players, play pools and final or Swiss.'],
        ['h', 'Each round'],
        ['p', 'Play all of a round’s games at once, and start the next round when every game is done. The sheet lists each round’s games: **2–5** means seat 2 has White against seat 5.'],
        ['p', 'The crosstable shows the same, row against column: the box in row 1, column 5 says when seats 1 and 5 meet (**R2**, round 2) and seat 1’s color: a white circle for White, a black circle for Black.'],
        ['p', 'When a game ends, write the result in **both** players’ rows: 1 for the winner, 0 for the loser, ½ each for a draw. With 4 or 5 players, also write 1–0, ½–½ or 0–1 in the round’s box.'],
        ['p', '**Late?** Take an empty seat and play its games from the current round on; the games already missed are played at the end.'],
        ['h', 'The winner'],
        ['p', 'Add each row and write the total in **PTS**. The most points wins.'],
        ['p', '**Ties:** first the game between the tied players; if it was drawn, the most wins; then a blitz game, 5 minutes each, colors by lot.'],
        ['p', '**Example**, five players: Ana 3½, Ben 2½, Cyrus 2½, Dee 1, Eli ½. Ben beat Cyrus, so Ben is second and Cyrus third. Write 1st, 2nd, 3rd in **PLACE**, and Ana’s name in the champion’s plaque.'],
        ['h', 'The sheet'], ['thumb'], ['keys']
      ],
      keys: [['champion', 'Champion', 'The winner’s name, written last.'], ['date', 'Date', 'The day, written first.'],
        ['names', 'Name plaques', 'One player each, nine letters at 1.5 mm; the diamond is the seat.'],
        ['grid', 'Result boxes', 'When you meet and your color; write 1, ½ or 0 in your own row.'],
        ['pts', 'PTS', 'Your total.'], ['place', 'PLACE', '1st, 2nd, 3rd and on.'],
        ['legend', 'How it works', 'The rules in short; with 6 or 7 players, the rounds too.'],
        ['board', 'Round by round', 'With 4 or 5 players: each game, White first, and a box for its result.'],
        ['border', 'Border', 'The rules of play, the same on every sheet.']] },
    { fmt: 'ko', title: 'Knockout', line: 'Win and move on; lose and you are out.',
      facts: [['PLAYERS', 'Up to 8'], ['ROUNDS', '3: quarterfinals, semifinals, final'], ['GAMES', '1 to 3 each, and third place'],
        ['LATE', 'An empty seat, before its game'], ['BOARDS', 'A whole round at once']],
      blocks: [
        ['h', 'The idea'],
        ['p', 'Eight seats on a two-sided bracket, four down each edge. Neighbors meet first; winners move toward the middle, and the two semifinal winners meet in the final at the center. One game a match: win and you go on, lose and you are out.'],
        ['p', '**Seeding:** 1 plays 8, 4 plays 5, 3 plays 6 and 2 plays 7, so the two strongest can meet only in the final. If you don’t know who is strongest, draw lots.'],
        ['h', 'To start'],
        ['p', 'Write the date and the names, filling the seats from 1 up. An empty seat is a **bye**: its opponent goes straight on. With 5 players, seats 6, 7 and 8 are empty, so 1, 2 and 3 go on and only 4 and 5 play a quarterfinal; with 6 players, 1 and 2 go on.'],
        ['h', 'Each round'],
        ['p', 'Play every match of a round at once. Toss for colors, or the lower seat number takes White. When a game ends, the winner writes their seat number in the circle the arrow points to.'],
        ['p', '**A draw?** A match can’t end level: play a 5-minute game with colors swapped, and again until someone wins.'],
        ['p', '**Late?** Take an empty seat whose game hasn’t started. Once the quarterfinals are done the bracket is closed; join the knocked-out players for friendly games.'],
        ['h', 'The winner'],
        ['p', 'The final’s winner is the champion: write the name in the plaque at the top. The two semifinal losers play one game for **third place**, in the box at the foot, a draw replayed as above. Second place is the final’s loser.'],
        ['h', 'The sheet'], ['thumb'], ['keys']
      ],
      keys: [['champion', 'Champion', 'The winner’s name, written last.'], ['date', 'Date', 'The day, written first.'],
        ['names', 'Name plaques', 'Seats 1 to 8, four down each side; the diamond is the seat.'],
        ['circle', 'Circles', 'The winner’s seat number, round by round toward the middle.'],
        ['final', 'Final', 'The two semifinal winners meet in the center.'],
        ['third', 'Third place', 'The semifinal losers’ seats, then the winner’s.'],
        ['legend', 'How it works', 'The rules in short.'], ['border', 'Border', 'The rules of play.']] },
    { fmt: 'de', title: 'Double elimination', line: 'Lose once and fight on; lose twice and you are out.',
      facts: [['PLAYERS', 'Up to 8'], ['MATCHES', '14, or 15 if the grand final is replayed'], ['GAMES', 'At least 2 each'],
        ['LATE', 'An empty seat, before round one'], ['BOARDS', 'Both brackets side by side']],
      blocks: [
        ['h', 'The idea'],
        ['p', 'Everyone starts in the **winners’ bracket** at the top. Lose there and you drop to the **second-chance bracket** at the foot; lose again and you are out. The winners’ champion meets the second-chance champion in the **grand final**.'],
        ['p', 'Matches **W1 to W7** are in the winners’ bracket and **L1 to L6** in the second-chance bracket. A dashed circle takes the loser of the match it names: whoever loses W1 goes to the circle marked W1.'],
        ['h', 'To start'],
        ['p', 'Seat the players as for a knockout: 1 plays 8, 4 plays 5, 3 plays 6, 2 plays 7. Fill from seat 1 up; an empty seat is a bye, and a dashed circle left empty by a bye is a bye in the second-chance bracket too. Write the date and the names.'],
        ['h', 'Each round'],
        ['p', 'When a game ends, write the winner’s seat number in the next circle and the loser’s in the dashed circle that names the match. One game each; a draw is replayed at 5 minutes a side with colors swapped, until someone wins.'],
        ['p', 'Play any match whose two players are ready, in either bracket: the second-chance games keep the first losers playing while the leaders go on.'],
        ['h', 'The winner'],
        ['p', 'If the winners’ champion wins the grand final, they are the champion. If the second-chance champion wins, each has now lost once, so they play **one more game** to decide it.'],
        ['p', 'Write the champion in the plaque at the foot, on the right. Second is the grand final’s loser; third is the loser of L6.'],
        ['h', 'The sheet'], ['thumb'], ['keys']
      ],
      keys: [['legend', 'How it works', 'In the title band: the rules in short.'], ['date', 'Date', 'The day, written first.'],
        ['names', 'Name plaques', 'Seats 1 to 8; the diamond is the seat.'],
        ['circle', 'Winners’ bracket', 'W1 to W7: the winner’s seat number in each circle.'],
        ['winners', 'Winners’ champion', 'The winner of W7, on to the grand final.'],
        ['second', 'Second chance', 'Dashed circles take the losers of W1 to W7; L1 to L6 play down to one.'],
        ['grand', 'Grand final', 'The two champions meet; play again if the second chance wins.'],
        ['champion', 'Champion', 'The winner’s name, written last.'], ['border', 'Border', 'The rules of play.']] },
    { fmt: 'swiss', title: 'Swiss', line: 'Four rounds, paired by score; late entry welcome.',
      facts: [['PLAYERS', 'Up to 10'], ['ROUNDS', '4'], ['GAMES', '4 each, or 3 and a bye'],
        ['LATE', 'Before any round, with ½ point a missed round'], ['BOARDS', 'Every board, every round']],
      blocks: [
        ['h', 'The idea'],
        ['p', 'Nobody is knocked out and nobody has to play everyone. Each round you meet a player on your score, or close to it, whom you haven’t played yet. Winners meet winners, so after four rounds the leaders have met each other.'],
        ['h', 'To start'],
        ['p', 'Write the names in seats 1 to 10, the strongest first if you know, otherwise by lot. In round 1 the top half plays the bottom half in order: with 8 players, 1 v 5, 2 v 6, 3 v 7, 4 v 8. Seat 1 takes White, then colors alternate down the boards.'],
        ['h', 'Next rounds'],
        ['p', '**1.** List the players by points, most first; on equal points, keep seat order.'],
        ['p', '**2.** Pair from the top: each player meets the next one on the list they haven’t played. Anyone who can’t be paired on their score drops to the next score down.'],
        ['p', '**3.** Colors: each player gets the color they have had less; if even, the opposite of their last game.'],
        ['p', '**4.** An odd number? The lowest-ranked player who hasn’t had a bye sits out and scores 1.'],
        ['h', 'Each round'],
        ['p', 'In the round’s box, write your opponent’s seat number above the line and your points below it: 1, ½ or 0. After round four, add them into **PTS**.'],
        ['p', '**Late?** Take the next empty seat before any round. You start with ½ point for each round missed, at most two, and are paired by score from then on.'],
        ['h', 'The winner'],
        ['p', 'Most points after four rounds wins. **Ties:** first the game between the tied players, if they met; then the **sum of opponents’ points**, the Buchholz score: add up the final scores of everyone each player met, since the bigger sum faced the stronger field; then a blitz game.'],
        ['p', '**Example:** Ana and Ben both finish on 3 and didn’t meet. Ana’s opponents scored 2 + 1½ + 2½ + 2 = 8; Ben’s 1 + 2 + 1½ + 2 = 6½. Ana wins.'],
        ['h', 'The sheet'], ['thumb'], ['keys']
      ],
      keys: [['champion', 'Champion', 'The winner’s name, written last.'], ['date', 'Date', 'The day, written first.'],
        ['names', 'Name plaques', 'Seats 1 to 10 in two tables; the diamond is the seat.'],
        ['grid', 'Round boxes', 'R1 to R4: the opponent’s seat above the line, your points below.'],
        ['pts', 'PTS', 'Your total after four rounds.'],
        ['legend', 'How it works', 'The pairing rules in short.'], ['border', 'Border', 'The rules of play.']] },
    { fmt: 'pools', title: 'Pools and final', line: 'Two pools play side by side; their winners meet.',
      facts: [['PLAYERS', 'Up to 8, in two pools of 4'], ['ROUNDS', '3 in each pool, then the final'], ['GAMES', '3 each, more for the medals'],
        ['LATE', 'The smaller pool, before its round 2'], ['BOARDS', 'Both pools at once']],
      blocks: [
        ['h', 'The idea'],
        ['p', 'Two pools of up to four play at the same time, each a small round robin: everyone in a pool plays everyone else in it once, three rounds. The winner of each pool goes up to the final; the two runners-up play for third.'],
        ['h', 'To start'],
        ['p', 'Split the players fairly: the two strongest in different pools, then snake down the list: 1 to A, 2 and 3 to B, 4 and 5 to A, 6 and 7 to B, 8 to A. Write the names in A1 to A4 and B1 to B4, in that order.'],
        ['p', 'With 5 to 7 players, a pool has an empty seat: whoever is due to meet it rests that round.'],
        ['h', 'Each round'],
        ['p', 'Each pool’s table works like a round robin: a box shows the round you meet that player and your color, a white circle for White, a black circle for Black. Play the round on every board in both pools; write 1, ½ or 0 in your row and the total in **PTS**.'],
        ['p', '**Late?** Join the smaller pool before its second round; the game you missed is played at the end of the pool.'],
        ['h', 'The winner'],
        ['p', 'The top score in each pool goes to the final; a tie in a pool goes to the game between them, then a blitz game. The final is **two games**, one with each color; at 1–1, play 5-minute games until someone wins. The winner is crowned.'],
        ['p', '**Third place:** the two runners-up play one game; a draw is replayed at 5 minutes a side.'],
        ['h', 'The sheet'], ['thumb'], ['keys']
      ],
      keys: [['champion', 'Champion', 'The winner of the final, written last.'], ['date', 'Date', 'The day, written first.'],
        ['final', 'The final', 'Each pool’s winner, written in when the pools are done.'],
        ['third', 'Third place', 'The runners-up’s seats, then the winner’s.'],
        ['names', 'Pool plaques', 'A1 to A4 and B1 to B4; the diamond is the seat.'],
        ['grid', 'Result boxes', 'When you meet and your color; write 1, ½ or 0.'],
        ['pts', 'PTS', 'Your total in the pool.'], ['legend', 'How it works', 'The rules in short.'], ['border', 'Border', 'The rules of play.']] },
    { fmt: 'arena', title: 'Arena', line: 'Play as many games as you can before time is called.',
      facts: [['PLAYERS', 'Up to 7'], ['LENGTH', 'An hour or so'], ['GAMES', 'As many as you can'],
        ['LATE', 'Join any time'], ['BOARDS', 'All of them, all the time']],
      blocks: [
        ['h', 'The idea'],
        ['p', 'No rounds. Set a timer for the whole arena, about an hour, and agree on a fast game, 3 or 5 minutes each. When your game ends, write your score and find any free player, just not the one you have just played. Quick players play more games, so play fast, but play well.'],
        ['h', 'Scores'],
        ['p', 'Win **2**, draw **1**, loss **0**. Two wins in a row start a **streak**: each win after that scores **4** until you draw or lose. Circle a streak score so it’s easy to check.'],
        ['p', '**Example:** win, win, win, draw, win scores 2 + 2 + 4 + 1 + 2 = 11.'],
        ['h', 'To start'],
        ['p', 'Write the date, and each name in a plaque as players arrive. Start the timer and pair up at random; anyone without an opponent waits for the next free player.'],
        ['h', 'Each match'],
        ['p', 'Each player fills their own row from box 1 on, one box a game: 0, 1, 2 or 4. Ten boxes is plenty for an hour of 3-minute games.'],
        ['p', '**Late?** Write your name in an empty plaque and take the next free player.'],
        ['h', 'The winner'],
        ['p', 'When time is called, games already started are played out and no new games begin. Add each row into **PTS**. Most points wins; **ties** go to more games won, then to a blitz game. Write the places in **PLACE**.'],
        ['h', 'The sheet'], ['thumb'], ['keys']
      ],
      keys: [['champion', 'Champion', 'The winner’s name, written last.'], ['date', 'Date', 'The day, written first.'],
        ['names', 'Name plaques', 'One player each, as they arrive; the diamond is the seat.'],
        ['grid', 'Game boxes', '1 to 10: your score in each game, in order; circle a streak.'],
        ['pts', 'PTS', 'Your total.'], ['place', 'PLACE', '1st, 2nd, 3rd and on.'],
        ['legend', 'How it works', 'The rules in short.'], ['border', 'Border', 'The rules of play.']] }
  ];
  function sheetsRules() { return RULES_PAGES.map(sheetRules).join(''); }

  /* ---------------- full workbook: every lesson in order, a contents page, page numbers ---------------- */
  /* run a sheet builder with some settings swapped in, then put them back */
  function withState(over, fn) {
    const saved = {};
    Object.keys(over).forEach(k => { saved[k] = S[k]; S[k] = over[k]; });
    try { return fn(); } finally { Object.keys(saved).forEach(k => { S[k] = saved[k]; }); }
  }
  const splitSheets = html => (html ? html.split(/(?=<div class="sheet")/).filter(Boolean) : []);
  /* the workbook's random quotes stay put until "New random quotes", so changing a setting doesn't reshuffle them */
  function workbookPicks() {
    const n = S.wbN, have = S.wbPicks ? S.wbPicks.split(',').filter(Boolean) : [];
    if (have.length === n) return have;
    const pool = withState({ studyColl: 'everything' }, randomPool), out = [];
    while (out.length < Math.min(n, pool.length)) {
      const k = pool[Math.floor(Math.random() * pool.length)];
      if (!out.includes(k)) out.push(k);
    }
    S.wbPicks = out.join(',');
    return out;
  }
  function workbookSections() {
    const set = SETS[S.wbSet] && S.wbSet !== 'custom' ? S.wbSet : 'all', chars = SETS[set][1], label = SETS[set][0], sec = [];
    /* each lesson is a kata: one form, repeated session after session until it is exact */
    if (S.wbStrokes) sec.push({ title: 'Basic strokes', kata: 'pull each of the 14 strokes ten times, slowly, until every one matches its card.', about: 'The 14 strokes on one chart, then a sheet for each stroke: on its own, then inside the letters that use it.',
      html: sheetStrokeChart() + upTo(14).map(i => sheetStroke(i + 1)).join('') });
    if (S.wbLetters) sec.push({ title: 'Letters ' + label, kata: 'one letter family a session; build each letter from its strokes until you can write it without the trace.', about: 'Each letter built up stroke by stroke on the line and traced in order; then a line of light, thin inline letters, the same line as a single center line, and a blank line to write on; then its start points alone, and sample words in the same three steps. Review sheets close the lesson.',
      html: [...chars].map(sheetLetter).join('') + reviewSheets(chars) });
    if (S.wbOrder) sec.push({ title: 'Stroke order and joins', kata: 'one group a session: a line of pairs, then a line of words, until the spacing stays even.', about: 'Letters grouped by the stroke they start with, every step named, then letter pairs and words for each group.',
      html: withState({ arrange: 'group', combos: 'both' }, () => sheetsOrder(chars)) });
    if (S.wbQuotes && S.wbN > 0) sec.push({ title: 'Random quotes', kata: 'one quote a session: trace it once, then write it twice on your own.', about: S.wbN + (S.wbN === 1 ? ' quote' : ' quotes') + ' from the lists: every letter broken down stroke by stroke, then the whole quote to trace and copy.',
      html: workbookPicks().map(k => withState({ studyPick: k }, sheetsStudy)).join('') });
    if (S.wbPaper) sec.push({ title: 'Practice paper', kata: 'open every session with one free line of your weakest letter.', about: 'A sheet of ruled paper and a sheet of composition paper. Photocopy them as often as you like.',
      html: withState({ paperGuides: 'full' }, sheetRuled) + withState({ paperGuides: 'edges' }, sheetRuled) });
    /* the finale: a centered piece to letter for display, by default the congratulations page */
    if (S.wbCompose) sec.push({ title: 'Composition for publication', kata: 'write the piece once a session until a copy is good enough to keep.',
      about: S.compText === COMP_DEFAULT ? 'The finale: letter your own congratulations. Trace the centered example, then write it out clean for display.'
                                         : 'The finale: your own text from the dashboard. Trace the centered example, then write it out clean for display.',
      html: withState({ compAppendix: false, compExtra: 0, compTitle: true, compSizing: true, compLabels: true, compLadder: true }, sheetsComposition) });
    /* after the finale: every sign, quote and template of the page designer, a page each, to trace */
    if (S.wbSigns && signCount()) sec.push({ title: 'Signs, quotes and templates', kata: 'one sign a session: follow the line with the middle of your nib, then letter the sign again on clean paper.',
      about: 'All ' + signCount() + ' pages of the page designer, each in a gray border: signs, quotes, formulas, proofs, the great works and Lean. Each is a single faint line where the middle of the nib travels, with its pens named at the foot.',
      html: sheetsSigns() });
    return sec;
  }
  /* a template of the page designer as a sheet to trace: a single faint line inside a gray border, its name and pens at the foot */
  const signCount = () => POSTER.templates().length;
  function sheetsSigns() {
    const P = paper();
    return POSTER.templates().map(o => {
      const sh = Sheet(o.name + ', to trace'), pg = POSTER.trace(o.design, S.orient), e = pg.edge;
      sh.add(pg.svg + '<rect x="' + e + '" y="' + e + '" width="' + r2(P.w - 2 * e) + '" height="' + r2(P.h - 2 * e) + '" fill="none" stroke="' + pg.color + '" stroke-width="0.2"/>');
      sh.add(txt(e + 2, P.h - e - 1.2, o.group + ' · ' + o.name + (pg.pens.length ? ' · ' + pg.pens.map(n => n.toFixed(1)).join(', ') + ' mm pen' + (pg.pens.length > 1 ? 's' : '') : ''), 1.8, C.faint));
      sh.add(txt(P.w - e - 2, P.h - e - 1.2, PAGE_TOKEN, 1.8, C.faint, { anchor: 'end' }));
      return sh.html();
    }).join('');
  }
  function withFooter(sheetHtml, text) { return sheetHtml.replace(PAGE_TOKEN, esc(text + ' · v' + VERSION)); }
  function sheetsWorkbook() {
    const sections = workbookSections().map(s => Object.assign(s, { pages: splitSheets(s.html) })).filter(s => s.pages.length);
    const wbChars = alphabetOf(SETS[S.wbSet] && S.wbSet !== 'custom' ? S.wbSet : 'all');
    const alpha = S.wbAlphabet ? splitSheets(sheetsAlphabet(wbChars)) : [], contentsPage = alpha.length + 1;
    let page = contentsPage + 1;
    sections.forEach((s, i) => { s.n = i + 1; s.start = page; page += s.pages.length; s.end = page - 1; });
    const total = page - 1, P = paper(), x0 = M.l, x1 = P.w - M.r, chars = Math.floor((x1 - x0) / 1.32);
    const tight = sections.length > 6 && P.h < 230 ? 1 : 0;   // seven lessons on a landscape page: the rows sit closer
    const sh = Sheet('Workbook contents');
    let y = header(sh, 'Chancery Cursive Workbook', 'Every lesson in order, from single strokes to a finished composition. ' + specLine());
    sh.add(txt(x0, y + 3, 'HOW TO USE THIS WORKBOOK', 2.2, C.label, { weight: 600, ls: 0.3 }));
    y += 7.5;
    const intro = 'Each lesson is a kata: one form, repeated until it is exact. Work through them in order, tracing the light letters first, then writing your own. ' +
      'Tick a box for each session you practice a kata, and move on when a whole session goes cleanly; come back whenever a stroke feels shaky. ' +
      'Print at 100% (Actual size) so the nib widths stay true.';
    wrap(intro, chars).forEach(l => { sh.add(txt(x0, y, l, 2.9, C.ink)); y += 4.3; });
    y += 4.5 - 2 * tight;
    sh.add(txt(x0, y + 3, 'CONTENTS AND KATAS', 2.2, C.label, { weight: 600, ls: 0.3 }));
    sh.add(txt(x1, y + 3, total + ' pages', 2.2, C.label, { anchor: 'end' }));
    y += 6;
    if (alpha.length) {
      /* the reference pages at the front: listed, but not a lesson */
      sh.add(line(x0, y, x1, y, C.hair, LW));
      sh.add(txt(x0 + 9, y + 5.6, 'The alphabet', 4.0, C.ink, { font: F.disp, italic: true, weight: 500 }));
      sh.add(txt(x0 + 42, y + 5.4, 'Every character once, in black and as a light trace. Keep it beside you as the model.', 2.4, C.label));
      sh.add(txt(x1, y + 5.4, alpha.length === 1 ? 'page 1' : 'pages 1–' + alpha.length, 2.6, C.ink, { anchor: 'end', weight: 600 }));
      y += 9;
    }
    sections.forEach(s => {
      sh.add(line(x0, y, x1, y, C.hair, LW));
      sh.add('<rect x="' + r2(x0) + '" y="' + r2(y + 3) + '" width="5" height="5" fill="none" stroke="' + C.ink + '" stroke-width="0.2"/>');
      sh.add(txt(x0 + 9, y + 5, 'LESSON ' + s.n, 2.1, C.label, { weight: 600, ls: 0.3 }));
      sh.add(txt(x0 + 9, y + 10.4, s.title, 4.6, C.ink, { font: F.disp, italic: true, weight: 500 }));
      let ay = y + 15 - tight;
      wrap(s.about, Math.floor((x1 - x0 - 60) / 1.12)).forEach(l => { sh.add(txt(x0 + 9, ay, l, 2.4, C.label)); ay += 3.3; });
      if (s.kata) wrap('Kata: ' + s.kata, Math.floor((x1 - x0 - 60) / 1.3)).forEach(l => { sh.add(txt(x0 + 9, ay + 0.5, l, 3.0, C.ink, { font: F.disp, italic: true })); ay += 3.9; });
      sh.add(txt(x1, y + 5, s.start === s.end ? 'page ' + s.start : 'pages ' + s.start + '–' + s.end, 2.6, C.ink, { anchor: 'end', weight: 600 }));
      sh.add(txt(x1, y + 11, 'Done ____________', 2.4, C.faint, { anchor: 'end' }));
      /* seven boxes: tick one for each session of this kata */
      const bx0 = x1 - 7 * 4.2 + 1.2;
      for (let k = 0; k < 7; k++) sh.add('<rect x="' + r2(bx0 + k * 4.2) + '" y="' + r2(y + 13.6) + '" width="3" height="3" fill="none" stroke="' + C.label + '" stroke-width="' + LW + '"/>');
      sh.add(txt(bx0 - 1.5, y + 16.1, 'sessions', 2.0, C.faint, { anchor: 'end' }));
      y = Math.max(ay, y + 17) + 2.5 - 2 * tight;
    });
    sh.add(line(x0, y, x1, y, C.hair, LW));
    sh.add(txt(x0, y + 5, 'Chancery Cursive Practice Kit · free and open source under the MIT License · vonglurt.github.io/chancerycursive', 2.1, C.faint));
    freehandFill(sh, y + 9);
    const out = alpha.map((pg, k) => withFooter(pg, 'The alphabet · page ' + (k + 1) + ' of ' + total));
    out.push(withFooter(sh.html(), 'Contents · page ' + contentsPage + ' of ' + total));
    sections.forEach(s => s.pages.forEach((pg, k) => out.push(withFooter(pg, 'Lesson ' + s.n + ': ' + s.title + ' · page ' + (s.start + k) + ' of ' + total))));
    return out.join('');
  }

  /* ---------------- progress: which lessons were opened and printed, kept in this browser ---------------- */
  const PROGRESS_KEY = 'ccpk-progress';
  function loadProgress() { try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function markProgress(kind, view) {
    try {
      const p = loadProgress(), today = new Date().toISOString().slice(0, 10);
      p[kind] = p[kind] || {};
      if (p[kind][view] === today) return;
      p[kind][view] = today;
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
    } catch (e) { /* storage unavailable: progress just isn't kept */ }
    renderGuide();
  }
  const fmtDay = iso => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  /* the dashboard shows what has been printed: on each card, and a check on the More sheets links */
  function renderGuide() {
    const printed = loadProgress().printed || {};
    document.querySelectorAll('[data-status]').forEach(el => {
      const v = el.dataset.status;
      el.classList.toggle('is-printed', !!printed[v]);
      el.textContent = printed[v] ? '\u2713 Printed ' + fmtDay(printed[v]) : '';
    });
    document.querySelectorAll('.more [data-view]').forEach(b => b.classList.toggle('is-printed', !!printed[b.dataset.view]));
  }

  /* ---------------- page set for the current view ---------------- */
  function currentChars() {
    if (S.set === 'custom') return [...new Set([...normalize(S.custom)])].filter(c => KIT.glyphs[c]).join('');
    return SETS[S.set][1];
  }
  function setLabel(chars) {
    const k = Object.keys(SETS).find(k => k !== 'custom' && SETS[k][1] === chars);
    return k ? SETS[k][0] : chars.split('').join(' ');
  }
  function buildSheets() {
    const chars = currentChars();
    if (S.view === 'paper') return sheetRuled();
    if (S.view === 'strokes') {
      if (S.strokesShow === 'drills') return sheetStrokeChart() + sheetsDrill();
      if (/^\d+$/.test(S.strokesShow) && KIT.strokes[S.strokesShow]) return sheetStroke(+S.strokesShow);
      return sheetStrokeChart() + upTo(14).map(i => sheetStroke(i + 1)).join('');
    }
    if (S.view === 'alphabet') return sheetsAlphabet(alphabetOf(S.set));
    if (S.view === 'abc') return sheetsAlphabet(SETS.uc[1] + SETS.lc[1]);   // two pages at 2.0 mm; a wider pen needs more
    if (S.view === 'charmap') return sheetsCharmap();
    if (S.view === 'order') return sheetsOrder(chars);
    if (S.view === 'words') return sheetsWords();
    if (S.view === 'study') return sheetsStudy();
    if (S.view === 'compose') return sheetsComposition();
    if (S.view === 'workbook') return sheetsWorkbook();
    if (S.view === 'tournament') return sheetsTournament();
    if (S.view === 'tnrules') return sheetsRules();
    if (S.view === 'poster') return POSTER.sheet();
    return [...chars].map(sheetLetter).join('') + reviewSheets(chars);
  }

  /* ---------------- PDF export and printing ---------------- */
  const PDF_LIBS = [
    'js/vendor/jspdf.umd.min.js',      // jsPDF 2.5.1, MIT, served from this site
    'js/vendor/svg2pdf.umd.min.js'     // svg2pdf.js 2.2.3, MIT
  ];
  const loading = {};
  function loadScript(src) {
    if (!loading[src]) {
      loading[src] = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src; s.async = true; s.onload = () => resolve();
        s.onerror = () => { delete loading[src]; reject(new Error('offline')); };
        document.head.appendChild(s);
      });
    }
    return loading[src];
  }
  function pdfName() {
    const P = paper(), bits = ['chancery', S.view];
    if (S.view === 'tnrules') return ['chancery-tournament-rules-explained', P.fmt, 'landscape', 'v' + VERSION].join('-') + '.pdf';
    if (S.view === 'tournament') return ['chancery-tournament', tnFormat(), tnSeats() + '-seats', P.fmt, 'landscape', 'v' + VERSION].join('-') + '.pdf';
    if (S.view === 'poster') return ['chancery-page-design'].concat(POSTER.pens().map(n => n.toFixed(1) + 'mm'), P.fmt, S.poster.orient, 'v' + VERSION).join('-') + '.pdf';
    if (S.view === 'letters' || S.view === 'order') bits.push(S.set === 'custom' ? 'custom' : S.set === 'all' ? 'everything' : S.set === 'ext' ? 'extras' : S.set === 'math' ? 'math' : S.set === 'circuit' ? 'electrical' : SETS[S.set][0].replace(/–/g, '-'));
    if (S.view === 'abc') bits.splice(1, 1, 'capitals-and-small-letters');
    if (S.view === 'order') bits.push(S.arrange === 'group' ? 'grouped' : 'a-z-order');
    if (S.view === 'compose') bits.splice(1, 1, 'composition');
    if (S.view === 'workbook') bits.splice(1, 1, 'workbook', (SETS[S.wbSet] ? SETS[S.wbSet][0] : 'a-z').replace(/–/g, '-').replace(/[, ]+/g, '-'));
    if (S.view === 'paper' && S.paperGuides === 'edges') bits.splice(1, 1, 'composition-paper');
    if (S.view === 'words') bits.push(collection() ? S.coll + (S.quote === 'all' ? '-all' : '-' + (parseInt(S.quote, 10) + 1)) : 'custom');
    if (S.view === 'study') bits.splice(1, 1, 'random-quote', (S.studyPick || '').replace(':', '-'));
    if (S.view === 'charmap') return ['chancery-character-map', P.fmt, S.orient, 'v' + VERSION].join('-') + '.pdf';
    if (S.view === 'alphabet') bits.push(S.set === 'custom' ? 'custom' : S.set === 'all' ? 'everything' : S.set === 'ext' ? 'extras' : S.set === 'math' ? 'math' : S.set === 'circuit' ? 'electrical' : SETS[S.set][0].replace(/–/g, '-'));
    bits.push(S.pen.toFixed(1) + 'mm', P.fmt, S.orient, 'v' + VERSION);
    return bits.join('-').replace(/[^A-Za-z0-9.-]+/g, '') + '.pdf';
  }
  /* svg2pdf clips <use> copies to a wrong box, so the PDF gets each glyph written out in full */
  function expandUses(svg) {
    const clone = svg.cloneNode(true);
    clone.querySelectorAll('use').forEach(u => {
      const id = (u.getAttribute('xlink:href') || u.getAttribute('href') || '').slice(1);
      const src = id && clone.querySelector('[id="' + id + '"]');
      if (!src) { u.remove(); return; }
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', 'translate(' + (u.getAttribute('x') || 0) + ' ' + (u.getAttribute('y') || 0) + ')');
      src.childNodes.forEach(n => g.appendChild(n.cloneNode(true)));
      u.replaceWith(g);
    });
    clone.querySelectorAll('defs').forEach(d => d.remove());
    return clone;
  }
  async function buildPdf(progress) {
    await loadScript(PDF_LIBS[0]);
    await loadScript(PDF_LIBS[1]);
    const P = paper(), orient = P.land ? 'landscape' : 'portrait';
    const doc = new window.jspdf.jsPDF({ orientation: orient, unit: 'mm', format: P.fmt, compress: true });
    const svgs = [...document.querySelectorAll('#sheets .sheet svg')];
    const stage = document.createElement('div');
    stage.setAttribute('aria-hidden', 'true');
    stage.style.cssText = 'position:absolute;left:-10000px;top:0;width:' + P.w + 'mm;';
    document.body.appendChild(stage);
    try {
      for (let i = 0; i < svgs.length; i++) {
        if (i) doc.addPage(P.fmt, orient);
        if (progress) progress(i + 1, svgs.length);
        const el = expandUses(svgs[i]);
        if (S.view === 'poster') await POSTER.flattenPictures(el);
        stage.replaceChildren(el);
        await doc.svg(el, { x: 0, y: 0, width: P.w, height: P.h });
      }
    } finally { stage.remove(); }
    doc.setProperties({ title: VIEW_NAMES[S.view] + ' · Chancery Cursive Practice Kit v' + VERSION, creator: 'Chancery Cursive Practice Kit v' + VERSION });
    return doc.output('blob');
  }

  /* ---------------- on-screen spec figure ---------------- */
  function specFigure() {
    const u = 2, w = 150, top = 3, lw = LADDER_W(u);
    let s = ruling(lw, w, top, u, {}).svg + ladder(0, top, u);
    const base = top + 9 * u; let x = lw + 4;
    'abcdef'.split('').forEach(c => { const g = KIT.glyphs[c], b = bounds(g); s += glyphAt(g, x - b.min * u, base, u, C.ink); x += (b.span + 1.6) * u; });
    x += 4;
    'gjy'.split('').forEach(c => { const g = KIT.glyphs[c], b = bounds(g); s += glyphAt(g, x - b.min * u, base, u, C.ghost); x += (b.span + 1.6) * u; });
    return '<svg viewBox="-1 0 ' + (w + 2) + ' ' + (top + 14 * u + 1) + '" role="img" aria-label="One ruled line at 2 mm: 4 nibs ascender, 5 x-height, 4 descender, 1 gap">' +
      '<rect x="-1" width="' + (w + 2) + '" height="' + (top + 14 * u + 1) + '" fill="#ffffff"/>' + s + '</svg>';
  }

  /* ---------------- UI ---------------- */
  const $ = sel => document.querySelector(sel);
  const framed = window.self !== window.top;
  let downloads = null;

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem('ccpk') || '{}');
      Object.keys(S).forEach(k => { if (k in v && typeof v[k] === typeof S[k]) S[k] = v[k]; });
      /* letters used to start on a–f; move saved settings to the new default (everything) once */
      const dv = v.defaultsV || 0;
      if (dv < 1) { S.set = 'all'; S.wbSet = 'all'; }
      if (dv < 2) S.compCenter = false;      /* v1.6.1: center marks are off unless asked for */
      S.defaultsV = 2;
    } catch (e) { /* storage unavailable */ }
    const q = new URLSearchParams(location.search);
    if (q.get('pen')) S.pen = parseFloat(q.get('pen')) || S.pen;
    if (q.get('slant')) S.slant = parseFloat(q.get('slant'));
    ['paper', 'orient', 'trace', 'modelLook', 'set', 'custom', 'text', 'view', 'coll', 'quote', 'layout', 'ink', 'studyColl', 'strokesShow', 'arrange', 'combos', 'paperGuides', 'compText', 'compAlign', 'compModel', 'compGuides'].forEach(k => { if (q.get(k)) S[k] = q.get(k); });
    ['compEdge', 'compExtra'].forEach(k => { if (q.get(k) && !isNaN(parseFloat(q.get(k)))) S[k] = parseFloat(q.get(k)); });
    ['compCenter', 'compAppendix', 'compTitle', 'compSizing', 'compLabels', 'compLadder', 'wbStrokes', 'wbLetters', 'wbOrder', 'wbQuotes', 'wbCompose', 'wbPaper', 'wbAlphabet', 'wbSigns'].forEach(k => { if (q.get(k)) S[k] = q.get(k) === '1'; });
    if (q.get('wbSet')) S.wbSet = q.get('wbSet');
    if (q.get('wbN')) S.wbN = Math.min(10, Math.max(1, parseInt(q.get('wbN'), 10) || 3));
    if (q.get('wbPicks')) S.wbPicks = q.get('wbPicks');
    S.compEdge = Math.min(40, Math.max(6, S.compEdge)); S.compExtra = Math.min(3, Math.max(0, Math.round(S.compExtra)));
    ['wscale', 'track', 'wordsp'].forEach(k => { if (q.get(k) && !isNaN(parseFloat(q.get(k)))) S[k] = parseFloat(q.get(k)); });
    S.wscale = Math.min(1.15, Math.max(0.75, S.wscale)); S.track = Math.min(2, Math.max(-1.5, S.track)); S.wordsp = Math.min(7, Math.max(1.5, S.wordsp));
    if (q.get('pick')) S.studyPick = q.get('pick');
    if (q.get('tnFormat')) S.tnFormat = q.get('tnFormat');
    if (q.get('tnSeats')) S.tnSeats = parseInt(q.get('tnSeats'), 10) || S.tnSeats;
    if (q.get('tnGuide')) S.tnGuide = q.get('tnGuide') === '1';
    if (q.get('tnGuidePen')) S.tnGuidePen = parseFloat(q.get('tnGuidePen')) || S.tnGuidePen;
    if (q.get('tnNames') != null) S.tnNames = q.get('tnNames');
    ['tnFill', 'tnFillBlack', 'tnPractice'].forEach(k => { if (q.get(k)) S[k] = q.get(k) === '1'; });
    if (!TN_FORMATS[S.tnFormat]) S.tnFormat = 'rr';
    S.tnSeats = tnSeats(); S.tnGuidePen = [1.5, 2, 3].reduce((a, b) => (Math.abs(b - S.tnGuidePen) < Math.abs(a - S.tnGuidePen) ? b : a));
    if (!PALETTES[S.ink]) S.ink = 'bw';
    S.poster = POSTER.clean(S.poster); S.presets = POSTER.cleanPresets(S.presets);
    const h = location.hash.slice(1) === 'extended' ? 'alphabet' : location.hash.slice(1);
    if (S.view === 'extended') S.view = 'alphabet';
    if (VIEWS.includes(h)) S.view = h;
    else if (S.view === 'poster' && q.get('view') !== 'poster') S.view = 'workbook';      // a visit starts on the front page, not inside the designer
    if (!VIEWS.includes(S.view)) S.view = 'workbook';
    /* a link can open the page designer on a layout or a preset: ?view=poster&posterLayout=frame&posterOrient=landscape
       or ?view=poster&posterPreset=quote, which takes posterOrient too. posterFont=solid, inline or single sets the font type */
    if (q.get('posterOrient')) S.poster.orient = q.get('posterOrient') === 'landscape' ? 'landscape' : 'portrait';
    if (q.get('posterLayout') && S.view === 'poster') POSTER.layout(q.get('posterLayout'));
    if (q.get('posterPreset') && S.view === 'poster') POSTER.preset(q.get('posterPreset'), q.get('posterOrient'));
    if (q.get('posterDesign') && S.view === 'poster') POSTER.design(q.get('posterDesign'));   // a whole design, as Copy a link writes it
    if (q.get('posterFont') && S.view === 'poster') POSTER.font(q.get('posterFont'));
    if (q.get('posterBorder') && S.view === 'poster') POSTER.border(q.get('posterBorder'), q.get('posterBorderFrom'));   // posterBorder=flowers, leaves, loops, roman, aztec or beads
    if (S.coll !== 'custom' && !collection()) S.coll = QUOTES.length ? QUOTES[0].id : 'custom';
    if (S.compText === COMP_OLD_DEFAULT) S.compText = COMP_DEFAULT;
    /* the outline became an inline in v1.6.0: saved settings and old links that ask for 'outline' get the inline */
    if (!['inline', 'split', 'single', 'shaded'].includes(S.trace)) S.trace = 'inline';
    if (!['inline', 'split', 'single', 'solid'].includes(S.modelLook)) S.modelLook = 'inline';
  }
  function save() { try { localStorage.setItem('ccpk', JSON.stringify(S)); } catch (e) { /* ignore */ } }

  /* quote lists filed by general purpose, one <optgroup> per group in the order the groups first appear */
  function groupedOptions(keep) {
    const groups = [];
    QUOTES.filter(keep || (() => true)).forEach(c => {
      const name = c.group || 'More';
      let g = groups.find(x => x.name === name);
      if (!g) groups.push(g = { name: name, lists: [] });
      g.lists.push(c);
    });
    return groups.map(g => '<optgroup label="' + esc(g.name) + '">' +
      g.lists.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join('') + '</optgroup>').join('');
  }
  function fillQuoteControls() {
    const cs = $('#coll');
    if (!cs.options.length) {
      cs.innerHTML = groupedOptions() + '<option value="custom">Your own text</option>';
    }
    cs.value = S.coll;
    const c = collection(), qs = $('#quote');
    qs.innerHTML = c ? '<option value="all">All ' + c.items.length + ' in this list</option>' +
      c.items.map((it, i) => '<option value="' + i + '">' + esc(clip(normalize(it[0]), 72)) + '</option>').join('') : '';
    qs.value = S.quote;
    if (c && qs.value !== S.quote) { S.quote = '0'; qs.value = '0'; }
    $('#quote-field').hidden = !c;
    $('#words-design').hidden = !!c && S.quote === 'all';   // the designer takes one quote at a time
    $('#shuffle').hidden = !c;
    $('#text-field').hidden = !!c;
    $('#layout').value = S.layout;
  }
  function fillStudyControls() {
    const ss = $('#study-coll');
    if (!ss.options.length) {
      ss.innerHTML = '<option value="everything">Every quote list</option>' + groupedOptions();
    }
    ss.value = S.studyColl;
    if (ss.value !== S.studyColl) { S.studyColl = 'everything'; ss.value = 'everything'; }
  }
  function updateActions() {
    document.querySelectorAll('[data-print], #print').forEach(b => { b.hidden = framed; });
    /* the one-click workbook buttons print here, and save the PDF where there is no print dialog */
    document.querySelectorAll('[data-print-pen]').forEach(b => {
      b.hidden = framed && !downloads;
      b.querySelector('.lbl').textContent = (framed ? 'Save the PDF for a ' : 'Print for a ') + parseFloat(b.dataset.printPen).toFixed(1) + ' mm pen';
    });
    document.querySelectorAll('[data-pdf], #save-pdf').forEach(b => { b.hidden = framed && !downloads; });
    /* in the Claude viewer there is no print dialog, so the workbook's PDF button becomes the main one */
    const wbPdf = $('[data-pdf="workbook"]'); if (wbPdf) wbPdf.classList.toggle('act-primary', framed);
    $('#print-random').hidden = framed && !downloads;
    $('#print-random').textContent = framed ? 'Save a random quote (PDF)' : 'Print a random quote';
    $('#print-note').hidden = !framed;
  }

  function fillStrokeControls() {
    const ss = $('#strokes-show');
    if (!ss.options.length) {
      ss.innerHTML = '<option value="each">Chart, then a sheet for each stroke</option><option value="drills">Chart, then quick drills</option>' +
        upTo(14).map(i => '<option value="' + (i + 1) + '">Stroke ' + (i + 1) + ': ' + esc(KIT.strokes[i + 1].name) + '</option>').join('');
    }
    ss.value = S.strokesShow;
    if (ss.value !== S.strokesShow) { S.strokesShow = 'each'; ss.value = 'each'; }
  }
  function syncSpacing() {
    SPACE = S.wordsp; WORD_GAP = S.wordsp; ITEM_GAP = S.wordsp * 2.2;
    $('#wscale').value = String(Math.round(S.wscale * 100)); $('#wscale-out').textContent = Math.round(S.wscale * 100) + '%';
    $('#track').value = String(Math.round(S.track * 10)); $('#track-out').textContent = (S.track >= 0 ? '+' : '') + S.track.toFixed(1) + ' nib';
    $('#wordsp').value = String(Math.round(S.wordsp * 10)); $('#wordsp-out').textContent = S.wordsp.toFixed(1) + ' nibs';
  }

  function wbMeta(count) {
    const set = SETS[S.wbSet] ? S.wbSet : 'all', what = set === 'all' ? 'Everything: a–z, A–Z, 0–9 and symbols' : 'Letters ' + SETS[set][0];
    return [what, S.pen.toFixed(1) + ' mm pen', paper().name, S.ink === 'bw' ? 'black & white' : 'color']
      .concat(count ? [count + ' pages'] : []).join(' · ');
  }
  function fillTournamentControls() {
    const f = tnFormat(), def = TN_FORMATS[f], seats = tnSeats();
    document.querySelectorAll('[data-tn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tn === f)));
    const fs = $('#tn-format');
    if (!fs.options.length) fs.innerHTML = Object.keys(TN_FORMATS).map(k => '<option value="' + k + '">' + esc(TN_FORMATS[k].name) + '</option>').join('');
    fs.value = f;
    const ss = $('#tn-seats');
    ss.innerHTML = def.seats.map(n => '<option value="' + n + '">' + n + ' seats</option>').join('');
    ss.value = String(seats);
    $('#tn-seats-field').hidden = def.seats.length < 2;
    $('#tn-meta').textContent = def.about;
    $('#tn-guide').checked = S.tnGuide;
    if (document.activeElement !== $('#tn-names')) $('#tn-names').value = S.tnNames;
    $('#tn-fill').checked = S.tnFill; $('#tn-fill-black').checked = S.tnFillBlack; $('#tn-practice').checked = S.tnPractice;
    $('#tn-fill-black').disabled = !S.tnFill;
    $('#tn-guide-pen').value = String(S.tnGuidePen);
  }
  /* the page designer (js/poster.js) draws with this file's nib and shares its settings */
  const POSTER = window.KitPoster({ S: S, KIT: KIT, QUOTES: QUOTES, NIB_THICK: NIB_THICK, r2: r2, esc: esc, clip: clip, kindOf: kindOf, normalize: normalize, paper: paper,
    centreline: centreline, nibSteps: nibSteps, nibHulls: nibHulls, polyD: polyD, inline: inline, solid: solid, centerLine: centerLine, groupedOptions: groupedOptions,
    save: () => save(), render: () => render(), busy: () => settingsOpen() });
  const settingsOpen = () => { const d = $('#settings'); return !!(d && d.open); };
  let sheetsDirty = false;

  function render() {
    C = PALETTES[S.ink] || PALETTES.bw;
    syncSpacing();
    const P = paper();
    document.body.classList.toggle('is-poster', S.view === 'poster');
    $('#poster-panel').hidden = $('#poster-bar').hidden = $('#poster-tools').hidden = $('#leave').hidden = S.view !== 'poster';
    $('#page-size').textContent = '@page { size: ' + P.w + 'mm ' + P.h + 'mm; margin: 0; }';

    /* dashboard */
    document.querySelectorAll('[data-card]').forEach(c => c.classList.toggle('is-active', c.dataset.card === S.view));
    document.querySelectorAll('.more [data-view]').forEach(b => b.setAttribute('aria-current', String(b.dataset.view === S.view)));
    document.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === S.set)));
    $('#custom-field').hidden = S.set !== 'custom';
    if (document.activeElement !== $('#custom')) $('#custom').value = S.custom;
    if (document.activeElement !== $('#comp-text')) $('#comp-text').value = S.compText;
    $('#wb-meta').textContent = wbMeta();

    /* settings screen */
    document.querySelectorAll('[data-pen]').forEach(b => b.setAttribute('aria-pressed', String(parseFloat(b.dataset.pen) === S.pen)));
    $('#pen-custom').value = S.pen.toFixed(1);
    $('#trace').value = S.trace;
    $('#model-look').value = S.modelLook;
    $('#paper').value = S.paper; $('#orient').value = S.orient; $('#ink').value = S.ink; $('#slant').value = String(S.slant);
    $('#wb-set').value = SETS[S.wbSet] ? S.wbSet : 'all'; $('#wb-n').value = String(S.wbN);
    ['strokes', 'letters', 'order', 'quotes', 'compose', 'paper', 'alphabet', 'signs'].forEach(k => { $('#wb-' + k).checked = S['wb' + k[0].toUpperCase() + k.slice(1)]; });
    $('#comp-edge').value = String(S.compEdge); $('#comp-edge-out').textContent = S.compEdge + ' mm';
    $('#comp-center').checked = S.compCenter;
    ['title', 'sizing', 'labels', 'ladder'].forEach(k => { $('#comp-' + k).checked = S['comp' + k[0].toUpperCase() + k.slice(1)]; });
    $('#comp-align').value = S.compAlign; $('#comp-model').value = S.compModel; $('#comp-guides').value = S.compGuides;
    $('#comp-extra').value = String(S.compExtra); $('#comp-appendix').checked = S.compAppendix;
    $('#arrange').value = S.arrange; $('#combos').value = S.combos;
    fillTournamentControls();
    const u = S.pen, lines = Math.floor((P.h - M.b - (M.t + HEAD_H + 1) + u) / (14 * u));
    const rows = [
      ['Ascender', '4 nibs', mm(4 * u)], ['x-height', '5 nibs', mm(5 * u)], ['Descender', '4 nibs', mm(4 * u)],
      ['Gap between lines', '1 nib', mm(u)], ['Tall letters', '9 nibs', mm(9 * u)], ['Line to line', '14 nibs', mm(14 * u)]
    ];
    $('#spec-list').innerHTML = rows.map(r => '<div><dt>' + r[0] + '</dt><dd><span>' + r[1] + '</span><b>' + r[2] + '</b></dd></div>').join('');
    $('#spec-note').textContent = u.toFixed(1) + ' mm nib on ' + P.name + ': ' + lines + ' writing lines per sheet. Pen at 45°, letters slanted ' + S.slant + '°.';
    $('#spec-figure').innerHTML = specFigure();

    /* preview: its title, print buttons and the few controls that belong to this kind of sheet */
    $('#pv-title').textContent = S.view === 'poster' ? 'Page designer' : 'Preview: ' + VIEW_NAMES[S.view];
    $('#print').textContent = S.view === 'workbook' ? 'Print the workbook\u2026' : 'Print\u2026';
    $('#strokes-field').hidden = S.view !== 'strokes';
    if (S.view === 'strokes') fillStrokeControls();
    $('#paper-guides-field').hidden = S.view !== 'paper'; $('#paper-guides').value = S.paperGuides;
    $('#words-controls').hidden = S.view !== 'words';
    if (S.view === 'words') { fillQuoteControls(); if (document.activeElement !== $('#text')) $('#text').value = S.text; }
    $('#study-controls').hidden = S.view !== 'study';
    if (S.view === 'study') fillStudyControls();
    save();

    /* while the settings screen is open the sheets wait; they are drawn once when it closes */
    if (settingsOpen()) { sheetsDirty = true; return; }
    sheetsDirty = false;
    SID = 0;
    const html = numberPages(buildSheets());
    $('#sheets').innerHTML = html;
    if (S.view === 'poster') POSTER.attach();
    const count = (html.match(/class="sheet[ "]/g) || []).length;
    $('#status').textContent = count + (count === 1 ? ' sheet' : ' sheets') + ' · ' + P.name + ' · ' + (S.view === 'poster' ? POSTER.pens() : [u]).map(n => n.toFixed(1) + ' mm nib · ').join('') + 'print at 100%';
    if (S.view === 'workbook') $('#wb-meta').textContent = wbMeta(count);
    $('#pdf-status').textContent = '';
    markProgress('visited', S.view);
  }

  /* each press: a new random quote, its letter breakdown, then straight to the printer (or a PDF in the Claude viewer) */
  async function printRandom() {
    pickRandom();
    S.view = 'study';
    if (location.hash !== '#study') location.hash = 'study';
    render();
    if (framed) { if (downloads) await savePdf(); }
    else setTimeout(() => window.print(), 60);
  }

  async function savePdf(btn, st) {
    btn = btn || $('#save-pdf'); st = st || $('#pdf-status');
    btn.disabled = true;
    try {
      const blob = await buildPdf((i, n) => { st.textContent = 'Building the PDF: page ' + i + ' of ' + n + '…'; });
      const name = pdfName();
      if (downloads) {
        st.textContent = 'Confirm the download to save ' + name + '.';
        await downloads.save({ filename: name, data: blob });
      } else {
        const url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }
      markProgress('printed', S.view);
      st.textContent = 'Saved ' + name + '. Print it at 100% (Actual size).';
    } catch (e) {
      const code = e && e.code;
      if (code === 'declined') st.textContent = 'Download cancelled.';
      else if (e && e.message === 'offline') st.textContent = 'The PDF tools could not load. Reload the page and try again.';
      else if (code === 'rate_limited') st.textContent = 'A download is already waiting for your answer. Try again in a moment.';
      else if (code === 'unavailable' || code === 'not_granted' || code === 'host_unavailable' || code === 'capability_disabled' || code === 'capability_removed') {
        st.textContent = 'Saving files isn’t available in this view. Open the kit in a browser to save the PDF.';
        downloads = null; updateActions();
      } else st.textContent = 'The PDF could not be made' + (code ? ' (' + code + ')' : '') + '. Try again, or use Print and choose Save as PDF.';
    } finally { btn.disabled = false; }
  }

  function bind() {
    let st, tm;
    const soon = fn => { clearTimeout(st); st = setTimeout(fn, 160); };
    const later = fn => { clearTimeout(tm); tm = setTimeout(fn, 350); };
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    /* the designer takes over the window; leaving it, by its button or the browser's Back, returns to the front page */
    let before = 'workbook';
    const leave = () => { if (S.view !== 'poster') return; S.view = before; render(); const at = $('#make-a-sign'); if (location.hash !== '#make-a-sign') history.replaceState(null, '', '#make-a-sign'); at.scrollIntoView({ block: 'start' }); };
    $('#leave').addEventListener('click', leave);
    const show = v => { if (S.view !== v) { if (v === 'poster') before = S.view; S.view = v; if (location.hash !== '#' + v) location.hash = v; } };
    const toPreview = () => $('#preview').scrollIntoView({ behavior: calm, block: 'start' });
    const go = v => { show(v); render(); if (v === 'poster') window.scrollTo(0, 0); else toPreview(); };

    /* dashboard: each card previews, prints or saves its own sheets */
    document.querySelectorAll('[data-preview]').forEach(b => b.addEventListener('click', () => go(b.dataset.preview)));
    document.querySelectorAll('.more [data-view]').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));
    /* one click: set the pen, draw the workbook (or the card's own sheets), print it (or save it as a PDF in the Claude viewer) */
    document.querySelectorAll('[data-print-pen]').forEach(b => b.addEventListener('click', () => {
      S.pen = parseFloat(b.dataset.printPen); show(b.dataset.target || 'workbook'); render();
      /* print inside the click itself: Safari ignores a print() that comes after the click has finished */
      if (framed) savePdf(b, $('[data-status="' + (b.dataset.target || 'workbook') + '"]'));
      else window.print();
    }));
    document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
      if (S.view !== b.dataset.print) { show(b.dataset.print); render(); }
      window.print();
    }));
    document.querySelectorAll('[data-pdf]').forEach(b => b.addEventListener('click', () => {
      if (S.view !== b.dataset.pdf) { show(b.dataset.pdf); render(); }
      savePdf(b, $('[data-status="' + b.dataset.pdf + '"]') || $('#pdf-status'));
    }));
    /* picking letters shows them (stroke order keeps using the same letters) */
    const lettersView = () => { if (S.view !== 'order' && S.view !== 'alphabet') show('letters'); };
    document.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => {
      S.set = b.dataset.set; lettersView(); render();
      if (S.set === 'custom') $('#custom').focus();
    }));
    $('#custom').addEventListener('input', e => later(() => { S.custom = e.target.value; lettersView(); render(); }));
    $('#comp-text').addEventListener('input', e => { S.compText = e.target.value; later(() => { show('compose'); render(); }); });
    $('#comp-random').addEventListener('click', () => {
      const lists = QUOTES.filter(c => !c.flow && c.id !== 'pangrams'), c = lists[Math.floor(Math.random() * lists.length)], it = c.items[Math.floor(Math.random() * c.items.length)];
      S.compText = it[0] + (it[1] ? '\n\u2014 ' + it[1] : ''); $('#comp-text').value = S.compText; show('compose'); render();
    });

    $('#comp-design').addEventListener('click', () => { clearTimeout(tm); show('poster'); POSTER.useText(S.compText); go('poster'); });

    /* the designer's tile: the list says what it can make, the row shows those pages, and a page opens in the designer */
    const kind = $('#ex-kind');
    const listKinds = () => { const was = kind.value || 'Signs'; kind.innerHTML = POSTER.kindOptions(); kind.value = was; if (!kind.value) kind.value = 'Signs'; };
    const showKind = () => { const c = $('#ex-cards'); c.innerHTML = POSTER.cards(kind.value); c.scrollLeft = 0; POSTER.paint(c); };
    listKinds(); showKind();
    /* the line of time: each stop shows its signs in the tile above */
    const G = window.KIT_GIANTS;
    if (G && $('#times')) {
      $('#times').innerHTML = G.works.map(w => {
        const g = KIT.glyphs[w.sign], P = g.s.map(st => centreline(st[1])), xs = [].concat(...P).map(p => p[0]), ys = [].concat(...P).map(p => -p[1]);
        const x = Math.min(...xs) - 0.6, y = Math.min(...ys) - 0.6;
        const mark = '<svg viewBox="' + [x, y, Math.max(...xs) + 0.6 - x, Math.max(...ys) + 0.6 - y].map(r2).join(' ') + '" aria-hidden="true"><path d="' + polyD([].concat(...P.map(p => nibHulls(p.map(a => [a[0], -a[1]]), 1)))) + '"/></svg>';
        return '<li><button type="button" data-kind="' + esc(w.group) + '"><span class="disc">' + mark + '</span><span class="when">' + esc(w.year) + '</span><strong>' + esc(w.by) + '</strong><span class="about">' + esc(w.line) + '</span><span class="many">' + w.count + ' signs</span></button></li>';
      }).join('');
      const mark = () => document.querySelectorAll('#times button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind.value)));
      $('#times').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (!b) return; listKinds(); kind.value = b.dataset.kind; showKind(); mark(); $('#make-a-sign').scrollIntoView({ behavior: calm, block: 'start' }); });
      kind.addEventListener('change', mark); mark();
    }
    kind.addEventListener('pointerdown', listKinds); kind.addEventListener('focus', listKinds);      // your own templates may have been added since
    kind.addEventListener('change', showKind);
    $('#ex-cards').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { clearTimeout(tm); show('poster'); POSTER.open(kind.value, b.dataset.open); go('poster'); } });

    /* settings screen */
    const dlg = $('#settings');
    $('#open-settings').addEventListener('click', () => { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
    $('#close-settings').addEventListener('click', () => { if (dlg.close) dlg.close(); else { dlg.removeAttribute('open'); if (sheetsDirty) render(); } });
    dlg.addEventListener('click', e => { if (e.target === dlg && dlg.close) dlg.close(); });
    dlg.addEventListener('close', () => { if (sheetsDirty) render(); });
    document.querySelectorAll('[data-pen]').forEach(b => b.addEventListener('click', () => { S.pen = parseFloat(b.dataset.pen); render(); }));
    $('#pen-custom').addEventListener('change', e => { const v = parseFloat(e.target.value); if (v >= 0.5 && v <= 10) { S.pen = Math.round(v * 10) / 10; render(); } });
    $('#paper').addEventListener('change', e => { S.paper = e.target.value; render(); });
    $('#orient').addEventListener('change', e => { S.orient = e.target.value; render(); });
    $('#ink').addEventListener('change', e => { S.ink = e.target.value; render(); });
    $('#trace').addEventListener('change', e => { S.trace = e.target.value; render(); });
    $('#model-look').addEventListener('change', e => { S.modelLook = e.target.value; render(); });
    $('#slant').addEventListener('change', e => { S.slant = parseFloat(e.target.value); render(); });
    $('#wscale').addEventListener('input', e => { S.wscale = parseInt(e.target.value, 10) / 100; $('#wscale-out').textContent = e.target.value + '%'; soon(render); });
    $('#track').addEventListener('input', e => { S.track = parseInt(e.target.value, 10) / 10; $('#track-out').textContent = (S.track >= 0 ? '+' : '') + S.track.toFixed(1) + ' nib'; soon(render); });
    $('#wordsp').addEventListener('input', e => { S.wordsp = parseInt(e.target.value, 10) / 10; $('#wordsp-out').textContent = S.wordsp.toFixed(1) + ' nibs'; soon(render); });
    $('#spacing-reset').addEventListener('click', () => { S.wscale = 1; S.track = 0; S.wordsp = 3.8; render(); });
    $('#wb-set').addEventListener('change', e => { S.wbSet = e.target.value; render(); });
    $('#wb-n').addEventListener('change', e => { S.wbN = parseInt(e.target.value, 10) || 3; S.wbPicks = ''; render(); });
    $('#wb-reroll').addEventListener('click', () => { S.wbPicks = ''; render(); });
    ['strokes', 'letters', 'order', 'quotes', 'compose', 'paper', 'alphabet', 'signs'].forEach(k => {
      $('#wb-' + k).addEventListener('change', e => { S['wb' + k[0].toUpperCase() + k.slice(1)] = e.target.checked; render(); });
    });
    $('#comp-align').addEventListener('change', e => { S.compAlign = e.target.value; render(); });
    $('#comp-model').addEventListener('change', e => { S.compModel = e.target.value; render(); });
    $('#comp-guides').addEventListener('change', e => { S.compGuides = e.target.value; render(); });
    $('#comp-extra').addEventListener('change', e => { S.compExtra = parseInt(e.target.value, 10) || 0; render(); });
    $('#comp-appendix').addEventListener('change', e => { S.compAppendix = e.target.checked; render(); });
    $('#comp-center').addEventListener('change', e => { S.compCenter = e.target.checked; render(); });
    ['title', 'sizing', 'labels', 'ladder'].forEach(k => $('#comp-' + k).addEventListener('change', e => { S['comp' + k[0].toUpperCase() + k.slice(1)] = e.target.checked; render(); }));
    $('#comp-edge').addEventListener('input', e => { S.compEdge = parseInt(e.target.value, 10); $('#comp-edge-out').textContent = S.compEdge + ' mm'; soon(render); });
    $('#arrange').addEventListener('change', e => { S.arrange = e.target.value; render(); });
    /* the chess tournament: a format chip shows it; seats, the format and the stroke-direction page in Settings */
    const tnPick = f => { if (!TN_FORMATS[f]) return; S.tnFormat = f; S.tnSeats = TN_FORMATS[f].def; show('tournament'); render(); };
    document.querySelectorAll('[data-tn]').forEach(b => b.addEventListener('click', () => tnPick(b.dataset.tn)));
    $('#tn-format').addEventListener('change', e => { S.tnFormat = e.target.value; S.tnSeats = TN_FORMATS[tnFormat()].def; render(); });
    $('#tn-seats').addEventListener('change', e => { S.tnSeats = parseInt(e.target.value, 10); show('tournament'); render(); });
    $('#tn-guide').addEventListener('change', e => { S.tnGuide = e.target.checked; render(); });
    /* the players' names: typed on the card, then written in the plaques and on a practice page if ticked */
    $('#tn-names').addEventListener('input', e => { S.tnNames = e.target.value; later(() => { if (S.tnFill || S.tnPractice) show('tournament'); render(); }); });
    [['#tn-fill', 'tnFill'], ['#tn-fill-black', 'tnFillBlack'], ['#tn-practice', 'tnPractice']].forEach(c =>
      $(c[0]).addEventListener('change', e => { S[c[1]] = e.target.checked; show('tournament'); render(); }));
    $('#tn-guide-pen').addEventListener('change', e => { S.tnGuidePen = parseFloat(e.target.value); render(); });
    $('#combos').addEventListener('change', e => { S.combos = e.target.value; render(); });
    $('#reset-all').addEventListener('click', () => {
      const v = S.view;
      Object.keys(DEFAULTS).forEach(k => { if (k !== 'poster' && k !== 'presets') S[k] = JSON.parse(JSON.stringify(DEFAULTS[k])); });   // a page design is work, not a setting
      S.view = v; render();
    });
    $('#reset-progress').addEventListener('click', () => { try { localStorage.removeItem(PROGRESS_KEY); } catch (e) { /* ignore */ } renderGuide(); });

    /* preview: controls that belong to one kind of sheet */
    $('#strokes-show').addEventListener('change', e => { S.strokesShow = e.target.value; render(); });
    $('#paper-guides').addEventListener('change', e => { S.paperGuides = e.target.value; render(); });
    $('#coll').addEventListener('change', e => { S.coll = e.target.value; S.quote = '0'; render(); });
    $('#quote').addEventListener('change', e => { S.quote = e.target.value; render(); });
    $('#layout').addEventListener('change', e => { S.layout = e.target.value; render(); });
    $('#shuffle').addEventListener('click', () => {
      const c = collection(); if (!c || c.items.length < 2) return;
      let i; do { i = Math.floor(Math.random() * c.items.length); } while (String(i) === S.quote);
      S.quote = String(i); render();
    });
    $('#words-design').addEventListener('click', () => { const it = quoteItems()[0], by = S.coll === 'pangrams' ? '' : it.by; show('poster'); POSTER.useQuote(it.t, by); go('poster'); });
    $('#text').addEventListener('input', e => later(() => { S.text = e.target.value || ' '; render(); }));
    $('#study-coll').addEventListener('change', e => { S.studyColl = e.target.value; pickRandom(); render(); });
    $('#reroll').addEventListener('click', () => { pickRandom(); render(); });
    $('#print-random').addEventListener('click', printRandom);
    $('#print').addEventListener('click', () => window.print());
    $('#save-pdf').addEventListener('click', () => savePdf());

    window.addEventListener('beforeprint', () => markProgress('printed', S.view));
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS.includes(h)) { if (h !== S.view) { if (h === 'poster') before = S.view; S.view = h; render(); if (h === 'poster') window.scrollTo(0, 0); } } else leave(); });
    $('#kit-version').textContent = VERSION;
    updateActions();
    /* inside the Claude viewer, files are handed over through the downloads capability */
    if (framed && window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(d => { downloads = d; updateActions(); }).catch(() => {});
    }
  }

  window.ChanceryKit = { buildPdf: buildPdf, state: S, render: render };
  window.addEventListener('DOMContentLoaded', () => { load(); bind(); POSTER.start(); render(); });
})();
