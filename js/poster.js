/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: the page designer.
   One printed page made of boxes to drag and resize, each holding words, a picture or nothing (room for a painting).
   Words print as inline letters only: no ruling, no labels, no marks. The drawing is kit.js's own nib; here the pen
   paths are stretched (letter size, tall letters, tails, width) and the nib is not, so a letter of any size is
   still exactly one nib wide, edge to edge.
   kit.js calls window.KitPoster(K) once, with the helpers this file needs. */
(function () {
  'use strict';

  /* ---------------- the design's data ---------------- */
  const MARGIN = 8, MIN = 8, PAD = 3;          // mm: edge of the layouts, smallest box, room inside a box of words
  const XH_MIN = 3, XH_MAX = 24;               // letter size: the x-height, in nib widths (5 is the kit's own)
  const TYPES = { none: 'Blank', text: 'Words', pic: 'Picture' };
  const TONES = { black: '#000000', gray: '#6b6b6b', light: '#a8a8a8' };
  const WORDS = { text: '', nib: 2, fit: true, xh: 5, tall: 1, tail: 1, ws: 1, track: 0, wsp: 3.8, gap: 1, slant: 7, align: 'center', valign: 'middle', dir: 'across' };
  const STYLE = Object.keys(WORDS).filter(k => k !== 'text' && k !== 'dir');
  const PICTURE = { img: '', pfit: 'cover', zoom: 1, px: 0.5, py: 0.5, light: 0 };
  const RANGE = { nib: [0.5, 10], xh: [XH_MIN, XH_MAX], tall: [0.5, 4], tail: [0.5, 3], ws: [0.6, 1.6], track: [-1.5, 6], wsp: [1.5, 10], gap: [-6, 12], slant: [0, 20],
    zoom: [1, 4], px: [0, 1], py: [0, 1], light: [0, 0.9] };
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
    t.x = num(o.x, 0, 2000, 0); t.y = num(o.y, 0, 2000, 0); t.w = num(o.w, MIN, 2000, 60); t.h = num(o.h, MIN, 2000, 30);
    [WORDS, PICTURE].forEach(D => Object.keys(D).forEach(k => {
      t[k] = RANGE[k] ? num(o[k], RANGE[k][0], RANGE[k][1], D[k]) : ONEOF[k] ? (ONEOF[k].includes(o[k]) ? o[k] : D[k]) : typeof o[k] === typeof D[k] ? o[k] : D[k];
    }));
    t.text = t.text.slice(0, 4000);
    if (o.kern && typeof o.kern === 'object') Object.keys(o.kern).slice(0, 400).forEach(k => { const v = num(o.kern[k], -3, 3, 0); if ([...k].length === 2 && v) t.kern[k] = v; });
    return t;
  }
  function cleanDesign(o) {
    o = o && typeof o === 'object' ? o : {};
    return { made: !!o.made, orient: o.orient === 'landscape' ? 'landscape' : 'portrait', pw: num(o.pw, 50, 2000, 0), ph: num(o.ph, 50, 2000, 0),
      tone: TONES[o.tone] ? o.tone : 'black', line: num(o.line, 0.1, 0.6, 0.22), link: o.link !== false, snap: o.snap !== false,
      tiles: Array.isArray(o.tiles) ? o.tiles.slice(0, 60).map(cleanTile) : [] };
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
      const g = KIT.glyphs[ch], k = xh / 5, A = 4 * k * t.tall, B = 4 * k * t.tail, cap = capLike(ch, g), free = looseStrokes(g), tan = Math.tan(t.slant * Math.PI / 180);
      const map = y => (y < INSET ? INSET + (y - INSET) * B / 4 : cap ? INSET + (y - INSET) * (xh + A - 2 * INSET) / (9 - 2 * INSET) :
        y <= 5 - INSET ? INSET + (y - INSET) * (xh - 2 * INSET) / (5 - 2 * INSET) : xh - INSET + (y - 5 + INSET) * A / 4);
      let l = Infinity, r = -Infinity, up = -Infinity, dn = Infinity;
      const roof = cap ? 9 - INSET : 5 - INSET;
      const mid = c => (c > roof ? map(roof) + (c - roof) * k : c < INSET ? INSET + (c - INSET) * k : map(c));
      const Ps = g.s.map((s, i) => K.centreline(s[1]).map(p => {
        const y = free[i] == null ? map(p[1]) : mid(free[i]) + (p[1] - free[i]) * k, x = p[0] * t.ws * k + y * tan;
        if (x < l) l = x; if (x > r) r = x; if (y > up) up = y; if (y < dn) dn = y;
        return [x, y];
      }));
      return { Ps: Ps, l: l - EDGE, r: r + EDGE, up: up + EDGE, dn: EDGE - dn, adv: g.w * t.ws * k };
    }

    /* ---------------- words -> lines that fit a box ---------------- */
    const plain = text => String(text || '').split(/\r?\n/).map(p => K.normalize(p));
    /* the box the letters are laid in: its inside, turned when the words run up or down the side */
    const room = t => { const w = Math.max(1, t.w - 2 * PAD), h = Math.max(1, t.h - 2 * PAD); return t.dir === 'across' ? { w: w, h: h } : { w: h, h: w }; };
    function layoutAt(t, xh) {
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
        plain(t.text).forEach(p => {
          let cur = '';
          p.split(' ').filter(Boolean).forEach(w => {
            const next = cur ? cur + ' ' + w : w;
            if (cur) { const m = measure(next); if (m.r - m.l > limit) { lines.push(cur); cur = w; return; } }
            cur = next;
          });
          lines.push(cur);
        });
        while (lines.length && !lines[lines.length - 1]) lines.pop();
        while (lines.length && !lines[0]) lines.shift();
        return lines.map(measure);
      };
      let lines, L, Rt, limit = W;
      /* lines that each fit can still stand wider together, one leaning out left and one right: wrap again, tighter */
      for (let i = 0; i < 4; i++) {
        lines = wrap(limit); L = 0; Rt = 0;
        if (!lines.length) return { lines: [], ok: true, xh: xh };
        L = Infinity; Rt = -Infinity;
        lines.forEach(m => {
          m.x = t.align === 'left' ? 0 : t.align === 'right' ? -m.w : -m.w / 2 - tan * xh / 2;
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
    function glyphSvg(ch, t, xh, sh, draft) {
      const p = D(), color = TONES[p.tone], key = [ch, t.nib, xh, t.tall, t.tail, t.ws, t.slant, p.tone, p.line, draft, S.angle].join('|');
      let s = glyphs.get(key);
      if (s == null) {
        const Ps = sh.Ps.map(P => P.map(q => [q[0] * t.nib, -q[1] * t.nib]));
        if (draft) {
          /* while a box is being dragged: the nib's track in ink, then a nib one line smaller all round in white */
          const c = 2 * p.line / t.nib, part = (k, th) => K.polyD([].concat(...Ps.map(P => K.nibSteps(P, t.nib, k, th))));
          s = '<path d="' + part(1, K.NIB_THICK) + '" fill="' + color + '"/>' + (c < 1 ? '<path d="' + part(1 - c, Math.max(0, K.NIB_THICK - c)) + '" fill="#ffffff"/>' : '');
        } else s = K.inline([].concat(...Ps.map(P => K.nibHulls(P, t.nib))), color, p.line);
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
      const turn = t.dir === 'up' ? 'translate(' + r2(t.x + PAD) + ' ' + r2(t.y + t.h - PAD) + ') rotate(-90)' :
        t.dir === 'down' ? 'translate(' + r2(t.x + t.w - PAD) + ' ' + r2(t.y + PAD) + ') rotate(90)' : 'translate(' + r2(t.x + PAD) + ' ' + r2(t.y + PAD) + ')';
      return '<g transform="' + turn + '">' + s + '</g>';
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
    function tileSvg(t, draft) {
      return (t.type === 'text' ? wordsSvg(t, draft) : t.type === 'pic' ? pictureSvg(t) : '') +
        (t.border ? '<rect x="' + r2(t.x) + '" y="' + r2(t.y) + '" width="' + r2(t.w) + '" height="' + r2(t.h) + '" fill="none" stroke="' + TONES[D().tone] + '" stroke-width="' + D().line + '"/>' : '');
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
      const used = new Set(D().tiles.map(t => t.img).filter(Boolean));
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
        return cleanTile(pics.length ? Object.assign({}, pics.shift(), at, { type: 'pic' }) : at);
      });
      p.made = true; p.pw = P.w; p.ph = P.h;
      sel = (p.tiles.find(t => t.type === 'text') || p.tiles[0]).id;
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
        D().tiles.map(t => '<g data-tile="' + t.id + '">' + tileSvg(t, false) + '</g>').join('') + '</svg></div>';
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
    const boxLabel = t => (t.type === 'none' ? 'Blank, ' + mm(t.w) + ' × ' + mm(t.h) : t.type === 'pic' && !images.has(t.img) ? 'Choose or drop a picture' : t.type === 'text' && !t.text.trim() ? 'Type your words' : '');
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
    const seg = (id, label, opts) => '<div class="field"><span class="label" id="' + id + '-l">' + label + '</span><div class="seg" role="group" aria-labelledby="' + id + '-l" id="' + id + '">' +
      opts.map(o => '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div>';
    const slider = s => '<label class="field slider"><span class="label">' + s[1] + ' <output id="ps-' + s[0] + '-out"></output></span><input type="range" id="ps-' + s[0] + '" min="' + RANGE[s[0]][0] + '" max="' + RANGE[s[0]][1] + '" step="' + s[2] + '"></label>';
    const actBtn = (a, label) => '<button type="button" class="ghost-btn" data-ps="' + a + '">' + label + '</button>';

    function build() {
      const bar = $('#poster-bar'), panel = $('#poster-panel');
      bar.innerHTML =
        '<div class="pthumbs" role="group" aria-label="Start from a layout">' +
          Object.keys(LAYOUTS).map(k => '<button type="button" data-layout="' + k + '">' + thumb(LAYOUTS[k]) + '<span>' + LAYOUTS[k].name + '</span></button>').join('') + '</div>' +
        '<div class="pbar"><div class="controls">' + seg('ps-orient', 'Orientation', [['portrait', 'Portrait'], ['landscape', 'Landscape']]) +
          '<label class="field"><span class="label">Letter line</span><select id="ps-tone"><option value="black">Black</option><option value="gray">Gray</option><option value="light">Light gray</option></select></label>' +
          '<label class="field slider"><span class="label">Line thickness <output id="ps-line-out"></output></span><input type="range" id="ps-line" min="0.1" max="0.6" step="0.02"></label></div>' +
        '<div class="checks"><label class="check"><input type="checkbox" id="ps-link"> Boxes that touch resize together</label><label class="check"><input type="checkbox" id="ps-snap"> Snap to edges and centers</label></div>' +
        '<div class="pbtns">' + actBtn('addText', 'Add words') + actBtn('addNone', 'Add a blank') + actBtn('addPic', 'Add a picture') + actBtn('undo', 'Undo') + actBtn('redo', 'Redo') + '</div></div>';
      panel.innerHTML =
        '<p class="note" id="ps-say" aria-live="polite"></p>' +
        '<p class="note" id="ps-empty">Click a box on the page to change it. Drag it to move it; drag its edges to resize it.</p>' +
        '<section id="ps-box"><h3>This box</h3>' + seg('ps-type', 'Content', [['none', 'None'], ['text', 'Words'], ['pic', 'Picture']]) +
          '<div id="ps-words">' +
            '<label class="field"><span class="label">Your words</span><textarea id="ps-text" rows="3" spellcheck="true"></textarea></label>' +
            '<div class="pquote"><select id="ps-coll" aria-label="Quote list"></select><select id="ps-quote" aria-label="Quote"></select>' + actBtn('random', 'Random') + '</div>' +
                        '<div class="controls"><div class="field"><span class="label" id="ps-nib-l">Pen for this box</span><div class="seg" role="group" aria-labelledby="ps-nib-l" id="ps-nibs">' +
              [1.5, 2, 3].map(n => '<button type="button" data-v="' + n + '">' + n.toFixed(1) + '</button>').join('') + '<input id="ps-nib" type="number" min="0.5" max="10" step="0.1" aria-label="Pen width in millimeters"> mm</div></div></div>' +
            '<p class="note" id="ps-advice" hidden></p>' +
            '<label class="check"><input type="checkbox" id="ps-fit"> Size the letters to fill the box</label>' +
            '<div class="psliders">' + SLIDERS.map(slider).join('') + '</div>' +
            '<div class="field"><span class="label">Space between two letters</span><div class="seg pkern"><span id="ps-pair">Put the cursor between two letters above.</span>' +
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
          '<label class="check"><input type="checkbox" id="ps-border"> Print a line around this box</label>' +
          '<div class="pbtns">' + actBtn('splitH', 'Split side by side') + actBtn('splitV', 'Split top and bottom') + actBtn('twin', 'Duplicate') + actBtn('front', 'To front') + actBtn('back', 'To back') + actBtn('remove', 'Delete') + '</div></section>';

      const on = (id, ev, fn) => $(id).addEventListener(ev, fn);
      const cur = fn => e => { const t = tile(sel); if (t) fn(t, e); };
      const redraw = t => { draw([t]); commit(); sync(); };
      bar.querySelectorAll('[data-layout]').forEach(b => b.addEventListener('click', () => { applyLayout(b.dataset.layout); commit(); mount(); }));
      document.querySelectorAll('[data-ps]').forEach(b => b.addEventListener('click', () => act[b.dataset.ps]()));
      const pick = (id, fn) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) fn(b.dataset.v); });
      pick('#ps-orient', v => { D().orient = v; ensure(); commit(); K.render(); });
      pick('#ps-type', v => { const t = tile(sel); if (!t) return; t.type = v; commit(); mount(); if (v === 'text' && !t.text) $('#ps-text').focus(); });
      pick('#ps-nibs', v => { const t = tile(sel); if (t) { t.nib = +v; redraw(t); } });
      on('#ps-nib', 'change', cur((t, e) => { const v = parseFloat(e.target.value); if (v >= 0.5 && v <= 10) t.nib = r1(v); redraw(t); }));
      on('#ps-tone', 'change', e => { D().tone = e.target.value; draw(); commit(); });
      on('#ps-line', 'input', e => { D().line = +e.target.value; draw(null, true); syncPage(); });
      on('#ps-line', 'change', () => { draw(); commit(); });
      on('#ps-link', 'change', e => { D().link = e.target.checked; commit(); });
      on('#ps-snap', 'change', e => { D().snap = e.target.checked; commit(); });
      let tm;
      on('#ps-text', 'input', cur((t, e) => { t.text = e.target.value; draw([t]); syncWords(t); clearTimeout(tm); tm = setTimeout(commit, 500); }));
      ['keyup', 'click', 'focus'].forEach(ev => on('#ps-text', ev, syncKern));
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
    const list = () => K.QUOTES.find(c => c.id === $('#ps-coll').value) || K.QUOTES[0];
    function useQuote(q) {
      const t = tile(sel); if (!t || !q) return;
      t.text = q[0] + (q[1] && list().id !== 'pangrams' ? '\n— ' + q[1] : ''); draw([t]); commit(); sync();
    }
    function pairAt(t) {
      const a = $('#ps-text'), i = a.selectionStart, one = s => K.normalize(s);
      if (i == null || i !== a.selectionEnd || !i) return '';
      const p = one([...a.value.slice(0, i)].pop() || '').slice(-1) + one([...a.value.slice(i)][0] || '').slice(0, 1);
      return [...p].length === 2 && [...p].every(c => KIT.glyphs[c]) ? p : '';
    }

    const act = {
      addText() { sel = newTile('text').id; commit(); mount(); },
      addNone() { sel = newTile('none').id; commit(); mount(); },
      addPic() { sel = newTile('pic').id; commit(); mount(); $('#ps-file').click(); },
      undo() { travel(undo, redo); }, redo() { travel(redo, undo); },
      choose() { $('#ps-file').click(); },
      clearPic() { const t = tile(sel); t.img = ''; commit(); mount(); },
      random() { const c = list(); $('#ps-quote').value = ''; useQuote(c.items[Math.floor(Math.random() * c.items.length)]); },
      same() { const t = tile(sel); D().tiles.forEach(o => { if (o.type === 'text' && o !== t) { STYLE.forEach(k => { o[k] = t[k]; }); o.kern = copy(t.kern); } }); draw(); commit(); },
      plainStyle() { const t = tile(sel); STYLE.forEach(k => { if (k !== 'nib') t[k] = WORDS[k]; }); t.kern = {}; draw([t]); commit(); sync(); },
      split(a, s) {
        const t = tile(sel); if (t[s] < 2 * MIN) { say('This box is too small to split.'); return; }
        const half = r1(t[s] / 2), o = cleanTile(Object.assign(copy(t), { type: t.type === 'none' ? 'text' : 'none', img: '', text: t.type === 'none' ? 'Your words' : '', [a]: r1(t[a] + half), [s]: r1(t[s] - half) }));
        t[s] = half; D().tiles.splice(D().tiles.indexOf(t) + 1, 0, o); sel = o.id; commit(); mount();
      },
      splitH() { act.split('x', 'w'); }, splitV() { act.split('y', 'h'); },
      twin() { const t = tile(sel), P = size(), o = cleanTile(copy(t)); o.x = r1(clamp(t.x + 5, 0, P.w - t.w)); o.y = r1(clamp(t.y + 5, 0, P.h - t.h)); D().tiles.push(o); sel = o.id; commit(); mount(); },
      front() { const a = D().tiles, t = tile(sel); a.push(a.splice(a.indexOf(t), 1)[0]); commit(); mount(); },
      back() { const a = D().tiles, t = tile(sel); a.unshift(a.splice(a.indexOf(t), 1)[0]); commit(); mount(); },
      remove() { const a = D().tiles; a.splice(a.indexOf(tile(sel)), 1); sel = ''; commit(); mount(); }
    };

    /* the panel follows the chosen box */
    const press = (id, v) => document.querySelectorAll(id + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
    function syncPage() {
      const p = D();
      press('#ps-orient', p.orient); $('#ps-tone').value = p.tone; $('#ps-line').value = p.line; $('#ps-line-out').textContent = p.line.toFixed(2) + ' mm';
      $('#ps-link').checked = p.link; $('#ps-snap').checked = p.snap;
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
      $('#ps-fit').checked = t.fit;
      /* the hand is drawn with an x-height of 5 nibs: say which pen gives that at this size, or that the words don't fit */
      const L = laid.get(t.id) || { ok: true }, xh = 5 * k5(t), best = clamp(r1(xh * t.nib / 5), 0.5, 10), a = $('#ps-advice');
      a.classList.toggle('pwarn', !L.ok);
      a.textContent = !L.ok ? 'These words don’t fit. Make the box bigger, the letters smaller, or the pen finer.' :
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
      clean: cleanDesign, sheet: sheet, attach: attach, start: () => { build(); loadPictures(); }, flattenPictures: flattenPictures,
      layout: key => { if (LAYOUTS[key]) applyLayout(key); }, layoutAt: layoutAt,
      /* words from another card go in the first box of words */
      useText(text) {
        ensure();
        const t = D().tiles.find(o => o.type === 'text') || newTile('text');
        t.text = text; sel = t.id; commit();
      },
      pens: () => [...new Set(D().tiles.filter(t => t.type === 'text').map(t => t.nib))].sort((a, b) => a - b)
    };
  };
})();
