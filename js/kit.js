/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: renderer and sheet builder.
   Letter and stroke data live in letters.js (window.KIT); the quote
   library for the Words sheets lives in quotes.js (window.KIT_QUOTES). */
(function () {
  'use strict';

  const VERSION = '1.6.2';   // printed on every sheet, so a page shows which release it came from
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
    ext: ['Extras: accents, Greek, Cyrillic, symbols and ligatures', window.KIT.extras || ''],
    custom: ['Custom', '']
  };
  const VIEWS = ['paper', 'strokes', 'letters', 'alphabet', 'order', 'words', 'study', 'compose', 'workbook'];
  const VIEW_NAMES = { paper: 'Ruled paper', strokes: 'Basic strokes', letters: 'Review letters', alphabet: 'The alphabet', order: 'Stroke order and joins', words: 'Quotes', study: 'Random quote', compose: 'Your own text', workbook: 'Full workbook' };
  const COMP_DEFAULT = 'Congratulations!\nYou have completed\nChancery Cursive.';
  const COMP_OLD_DEFAULT = 'Anyone can learn calligraphy.\n\u2014 Ken Brown';
  const S = {
    view: 'workbook', trace: 'inline', modelLook: 'inline', pen: 2, paper: 'letter', orient: 'portrait', slant: 7, set: 'all', custom: 'gjy',
    coll: 'pangrams', quote: '0', layout: 'copy', text: 'Anyone can learn calligraphy.', angle: 45,
    ink: 'bw', studyColl: 'everything', studyPick: '', strokesShow: 'each',
    wscale: 1, track: 0, wordsp: 3.8, arrange: 'group', combos: 'both',
    paperGuides: 'full', compText: COMP_DEFAULT, compAlign: 'center', compModel: 'ghost',
    compGuides: 'edges', compEdge: 16, compCenter: false, compExtra: 0, compAppendix: false, compTitle: false, compSizing: false, compLabels: false, compLadder: false,
    wbSet: 'all', defaultsV: 2, wbN: 3, wbPicks: '', wbStrokes: true, wbLetters: true, wbOrder: true, wbQuotes: true, wbCompose: true, wbPaper: true, wbAlphabet: true
  };
  const DEFAULTS = JSON.parse(JSON.stringify(S));

  /* ---------------- small helpers ---------------- */
  const r2 = n => Math.round(n * 100) / 100;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const mm = n => (Math.round(n * 10) / 10).toString() + ' mm';
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
  const tanS = () => Math.tan(S.slant * Math.PI / 180);
  function paper() {
    const p = PAPER[S.paper] || PAPER.letter, land = S.orient === 'landscape';
    return { w: land ? p.h : p.w, h: land ? p.w : p.h, name: p.name + (land ? ' landscape' : ' portrait'), fmt: p.fmt, land: land };
  }
  const kindOf = ch => (/\p{Ll}/u.test(ch) ? 'lc' : /\p{Lu}/u.test(ch) ? 'uc' : /[0-9]/.test(ch) ? 'num' : 'punct');
  const KIND = { lc: 'Lowercase', uc: 'Capital', num: 'Numeral', punct: 'Mark' };
  /* plain the text so every character has a glyph: curly quotes, accents, ellipses, ampersands */
  /* text to letter: a character the kit can write stays as it is (é, ñ, Ω, &); anything else falls back to the
     nearest letters it has (ß to ss, an accent it lacks dropped) */
  const FALLBACK = { 'æ': 'ae', 'Æ': 'Ae', 'œ': 'oe', 'Œ': 'Oe', 'ß': 'ss', '&': 'and', '‘': "'", '’': "'", 'ʼ': "'", '′': "'", '“': '"', '”': '"', '″': '"', '…': '...' };
  function normalize(s) {
    const t = String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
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
  function inline(polys, color, w) {
    const U = union(polys), band = clipOp(CL.ClipType.ctDifference, U, inset(U, w));
    return '<path d="' + clD(U) + '" fill="#ffffff"/><path d="' + clD(band) + '" fill="' + color + '" fill-rule="evenodd"/>';
  }
  /* split nib: each stroke in the trace tone with a channel two thirds of the nib wide cut down it in white,
     so broad strokes trace as two fine lines and hairlines stay single, like a split pen */
  const SPLIT = 2 / 3;
  function splitStroke(P, u, color) {
    return '<path d="' + polyD(nibHulls(P, u)) + '" fill="' + (color || C.wire) + '"/><path d="' + polyD(nibSteps(P, u, SPLIT, 0)) + '" fill="#ffffff"/>';
  }
  function ink(P, u, color) {
    if (wired(color)) return S.trace === 'split' ? splitStroke(P, u) : inline(nibHulls(P, u), C.wire, WIRE);
    return '<path d="' + polyD(nibHulls(P, u)) + '" fill="' + color + '"/>';
  }
  /* whole letters: traces and black models can each be inline, split nib or solid (Settings); stroke diagrams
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
      else s = '<path d="' + clD(union([].concat(...Ps.map(P => nibHulls(P, u))))) + '" fill="' + color + '"/>';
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
        const k = key + '|' + u + '|' + color;
        let ref = defs.get(k);
        if (!ref) { ref = { id: id + 'g' + defs.size, svg: '' }; ref.svg = '<g id="' + ref.id + '">' + glyphAt(g, 0, 0, u, color) + '</g>'; defs.set(k, ref); }
        body += '<use xlink:href="#' + ref.id + '" x="' + r2(ox) + '" y="' + r2(oy) + '"/>';
      },
      char(ch, ox, oy, u, color) { const g = KIT.glyphs[ch]; if (g) api.glyph(ch, g, ox, oy, u, color); return g ? advance(g) : SPACE; },
      text(str, ox, oy, u, color) { let x = ox; for (const ch of str) x += (ch === ' ' ? SPACE : api.char(ch, x, oy, u, color)) * u; return x - ox; },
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
  function arrow(P, u, centre) {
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
    const sd = dA >= dB ? 1 : -1;
    const O = pts.map((p, k) => [p[0] - sd * off * tang[k][1], p[1] + sd * off * tang[k][0]]);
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
    const plan = rows.length >= 7 ? ['build', 'steps', 'run', 'hints', 'alt', 'words', 'model', 'blank']
                                   : ['build', 'steps', 'run', 'hints', 'words', 'blank'];
    rows.forEach((row, i) => {
      const m = plan[i] || 'blank';
      if (m === 'build') buildRow(sh, row, ch, g, false);
      else if (m === 'steps') buildRow(sh, row, ch, g, true);
      else if (m === 'words') { if (wq.length) wq = wordsRow(sh, row, wq, C.ghost); }
      else if (m === 'hints') hintRow(sh, row, g);
      else if (m !== 'blank') fillRow(sh, row, ch, g, m);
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
    const scriptOf = c => { const cp = c.codePointAt(0); return cp >= 0xfb00 && cp <= 0xfb06 ? 'lig' : cp >= 0x370 && cp < 0x400 ? 'greek' : cp >= 0x400 && cp < 0x500 ? 'cyrillic' : 'latin'; };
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
    if (S.wbLetters) sec.push({ title: 'Letters ' + label, kata: 'one letter family a session; build each letter from its strokes until you can write it without the trace.', about: 'Each letter built up stroke by stroke on the line, traced in order, written from start points alone, then a full line of sample words. Review sheets close the lesson.',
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
    return sec;
  }
  function withFooter(sheetHtml, text) { return sheetHtml.replace(PAGE_TOKEN, esc(text + ' · v' + VERSION)); }
  function sheetsWorkbook() {
    const sections = workbookSections().map(s => Object.assign(s, { pages: splitSheets(s.html) })).filter(s => s.pages.length);
    const wbChars = alphabetOf(SETS[S.wbSet] && S.wbSet !== 'custom' ? S.wbSet : 'all');
    const alpha = S.wbAlphabet ? splitSheets(sheetsAlphabet(wbChars)) : [], contentsPage = alpha.length + 1;
    let page = contentsPage + 1;
    sections.forEach((s, i) => { s.n = i + 1; s.start = page; page += s.pages.length; s.end = page - 1; });
    const total = page - 1, P = paper(), x0 = M.l, x1 = P.w - M.r, chars = Math.floor((x1 - x0) / 1.32);
    const sh = Sheet('Workbook contents');
    let y = header(sh, 'Chancery Cursive Workbook', 'Every lesson in order, from single strokes to a finished composition. ' + specLine());
    sh.add(txt(x0, y + 3, 'HOW TO USE THIS WORKBOOK', 2.2, C.label, { weight: 600, ls: 0.3 }));
    y += 7.5;
    const intro = 'Each lesson is a kata: one form, repeated until it is exact. Work through them in order, tracing the light letters first, then writing your own. ' +
      'Tick a box for each session you practice a kata, and move on when a whole session goes cleanly; come back whenever a stroke feels shaky. ' +
      'Print at 100% (Actual size) so the nib widths stay true.';
    wrap(intro, chars).forEach(l => { sh.add(txt(x0, y, l, 2.9, C.ink)); y += 4.3; });
    y += 1.5;
    y += 3;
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
      let ay = y + 15;
      wrap(s.about, Math.floor((x1 - x0 - 60) / 1.12)).forEach(l => { sh.add(txt(x0 + 9, ay, l, 2.4, C.label)); ay += 3.3; });
      if (s.kata) wrap('Kata: ' + s.kata, Math.floor((x1 - x0 - 60) / 1.3)).forEach(l => { sh.add(txt(x0 + 9, ay + 0.5, l, 3.0, C.ink, { font: F.disp, italic: true })); ay += 3.9; });
      sh.add(txt(x1, y + 5, s.start === s.end ? 'page ' + s.start : 'pages ' + s.start + '–' + s.end, 2.6, C.ink, { anchor: 'end', weight: 600 }));
      sh.add(txt(x1, y + 11, 'Done ____________', 2.4, C.faint, { anchor: 'end' }));
      /* seven boxes: tick one for each session of this kata */
      const bx0 = x1 - 7 * 4.2 + 1.2;
      for (let k = 0; k < 7; k++) sh.add('<rect x="' + r2(bx0 + k * 4.2) + '" y="' + r2(y + 13.6) + '" width="3" height="3" fill="none" stroke="' + C.label + '" stroke-width="' + LW + '"/>');
      sh.add(txt(bx0 - 1.5, y + 16.1, 'sessions', 2.0, C.faint, { anchor: 'end' }));
      y = Math.max(ay, y + 17) + 2.5;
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
    if (S.set === 'custom') return [...new Set([...S.custom])].filter(c => KIT.glyphs[c]).join('');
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
    if (S.view === 'order') return sheetsOrder(chars);
    if (S.view === 'words') return sheetsWords();
    if (S.view === 'study') return sheetsStudy();
    if (S.view === 'compose') return sheetsComposition();
    if (S.view === 'workbook') return sheetsWorkbook();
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
    if (S.view === 'letters' || S.view === 'order') bits.push(S.set === 'custom' ? 'custom' : S.set === 'all' ? 'everything' : S.set === 'ext' ? 'extras' : SETS[S.set][0].replace(/–/g, '-'));
    if (S.view === 'order') bits.push(S.arrange === 'group' ? 'grouped' : 'a-z-order');
    if (S.view === 'compose') bits.splice(1, 1, 'composition');
    if (S.view === 'workbook') bits.splice(1, 1, 'workbook', (SETS[S.wbSet] ? SETS[S.wbSet][0] : 'a-z').replace(/–/g, '-').replace(/[, ]+/g, '-'));
    if (S.view === 'paper' && S.paperGuides === 'edges') bits.splice(1, 1, 'composition-paper');
    if (S.view === 'words') bits.push(collection() ? S.coll + (S.quote === 'all' ? '-all' : '-' + (parseInt(S.quote, 10) + 1)) : 'custom');
    if (S.view === 'study') bits.splice(1, 1, 'random-quote', (S.studyPick || '').replace(':', '-'));
    if (S.view === 'alphabet') bits.push(S.set === 'custom' ? 'custom' : S.set === 'all' ? 'everything' : S.set === 'ext' ? 'extras' : SETS[S.set][0].replace(/–/g, '-'));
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
    const defs = clone.querySelector('defs');
    if (defs) defs.remove();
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
    ['compCenter', 'compAppendix', 'compTitle', 'compSizing', 'compLabels', 'compLadder', 'wbStrokes', 'wbLetters', 'wbOrder', 'wbQuotes', 'wbCompose', 'wbPaper', 'wbAlphabet'].forEach(k => { if (q.get(k)) S[k] = q.get(k) === '1'; });
    if (q.get('wbSet')) S.wbSet = q.get('wbSet');
    if (q.get('wbN')) S.wbN = Math.min(10, Math.max(1, parseInt(q.get('wbN'), 10) || 3));
    if (q.get('wbPicks')) S.wbPicks = q.get('wbPicks');
    S.compEdge = Math.min(40, Math.max(6, S.compEdge)); S.compExtra = Math.min(3, Math.max(0, Math.round(S.compExtra)));
    ['wscale', 'track', 'wordsp'].forEach(k => { if (q.get(k) && !isNaN(parseFloat(q.get(k)))) S[k] = parseFloat(q.get(k)); });
    S.wscale = Math.min(1.15, Math.max(0.75, S.wscale)); S.track = Math.min(2, Math.max(-1.5, S.track)); S.wordsp = Math.min(7, Math.max(1.5, S.wordsp));
    if (q.get('pick')) S.studyPick = q.get('pick');
    if (!PALETTES[S.ink]) S.ink = 'bw';
    const h = location.hash.slice(1) === 'extended' ? 'alphabet' : location.hash.slice(1);
    if (S.view === 'extended') S.view = 'alphabet';
    if (VIEWS.includes(h)) S.view = h;
    if (!VIEWS.includes(S.view)) S.view = 'workbook';
    if (S.coll !== 'custom' && !collection()) S.coll = QUOTES.length ? QUOTES[0].id : 'custom';
    if (S.compText === COMP_OLD_DEFAULT) S.compText = COMP_DEFAULT;
    /* the outline became an inline in v1.6.0: saved settings and old links that ask for 'outline' get the inline */
    if (!['inline', 'split', 'shaded'].includes(S.trace)) S.trace = 'inline';
    if (!['inline', 'split', 'solid'].includes(S.modelLook)) S.modelLook = 'inline';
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
  const settingsOpen = () => { const d = $('#settings'); return !!(d && d.open); };
  let sheetsDirty = false;

  function render() {
    C = PALETTES[S.ink] || PALETTES.bw;
    syncSpacing();
    const P = paper();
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
    ['strokes', 'letters', 'order', 'quotes', 'compose', 'paper', 'alphabet'].forEach(k => { $('#wb-' + k).checked = S['wb' + k[0].toUpperCase() + k.slice(1)]; });
    $('#comp-edge').value = String(S.compEdge); $('#comp-edge-out').textContent = S.compEdge + ' mm';
    $('#comp-center').checked = S.compCenter;
    ['title', 'sizing', 'labels', 'ladder'].forEach(k => { $('#comp-' + k).checked = S['comp' + k[0].toUpperCase() + k.slice(1)]; });
    $('#comp-align').value = S.compAlign; $('#comp-model').value = S.compModel; $('#comp-guides').value = S.compGuides;
    $('#comp-extra').value = String(S.compExtra); $('#comp-appendix').checked = S.compAppendix;
    $('#arrange').value = S.arrange; $('#combos').value = S.combos;
    const u = S.pen, lines = Math.floor((P.h - M.b - (M.t + HEAD_H + 1) + u) / (14 * u));
    const rows = [
      ['Ascender', '4 nibs', mm(4 * u)], ['x-height', '5 nibs', mm(5 * u)], ['Descender', '4 nibs', mm(4 * u)],
      ['Gap between lines', '1 nib', mm(u)], ['Tall letters', '9 nibs', mm(9 * u)], ['Line to line', '14 nibs', mm(14 * u)]
    ];
    $('#spec-list').innerHTML = rows.map(r => '<div><dt>' + r[0] + '</dt><dd><span>' + r[1] + '</span><b>' + r[2] + '</b></dd></div>').join('');
    $('#spec-note').textContent = u.toFixed(1) + ' mm nib on ' + P.name + ': ' + lines + ' writing lines per sheet. Pen at 45°, letters slanted ' + S.slant + '°.';
    $('#spec-figure').innerHTML = specFigure();

    /* preview: its title, print buttons and the few controls that belong to this kind of sheet */
    $('#pv-title').textContent = 'Preview: ' + VIEW_NAMES[S.view];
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
    const count = (html.match(/class="sheet"/g) || []).length;
    $('#status').textContent = count + (count === 1 ? ' sheet' : ' sheets') + ' · ' + P.name + ' · ' + u.toFixed(1) + ' mm nib · print at 100%';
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
    const show = v => { if (S.view !== v) { S.view = v; if (location.hash !== '#' + v) location.hash = v; } };
    const toPreview = () => $('#preview').scrollIntoView({ behavior: calm, block: 'start' });
    const go = v => { show(v); render(); toPreview(); };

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
    ['strokes', 'letters', 'order', 'quotes', 'compose', 'paper', 'alphabet'].forEach(k => {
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
    $('#combos').addEventListener('change', e => { S.combos = e.target.value; render(); });
    $('#reset-all').addEventListener('click', () => {
      const v = S.view;
      Object.keys(DEFAULTS).forEach(k => { S[k] = JSON.parse(JSON.stringify(DEFAULTS[k])); });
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
    $('#text').addEventListener('input', e => later(() => { S.text = e.target.value || ' '; render(); }));
    $('#study-coll').addEventListener('change', e => { S.studyColl = e.target.value; pickRandom(); render(); });
    $('#reroll').addEventListener('click', () => { pickRandom(); render(); });
    $('#print-random').addEventListener('click', printRandom);
    $('#print').addEventListener('click', () => window.print());
    $('#save-pdf').addEventListener('click', () => savePdf());

    window.addEventListener('beforeprint', () => markProgress('printed', S.view));
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS.includes(h) && h !== S.view) { S.view = h; render(); } });
    updateActions();
    /* inside the Claude viewer, files are handed over through the downloads capability */
    if (framed && window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(d => { downloads = d; updateActions(); }).catch(() => {});
    }
  }

  window.ChanceryKit = { buildPdf: buildPdf, state: S, render: render };
  window.addEventListener('DOMContentLoaded', () => { load(); bind(); render(); });
})();
