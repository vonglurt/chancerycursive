/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: the decoration layer of the page designer.

   Pen paths only: every line here is the path of the middle of a broad nib, in page millimeters with y running
   down. The designer (js/poster.js) inks them with the same nib, held at 45 degrees, as the letters.

   KitFlourish.build(o) grows a decoration from the edges of the page into its white space:
     o.w, o.h      the page
     o.root        {x, y, w, h}: where it grows from, the margin of the page or the inside of its border
     o.rects       [{x, y, w, h}]: what is already on the page. This is the mask: nothing comes nearer than o.gap
     o.style       flowers | celtic | retro | guilloche: nested ornamental bands
                   leaves | loops              a vine along the edge
                   roman | aztec | beads       a band built of one cell, repeated, with a piece for each corner
     o.layers      1 to 4 nested bands for the ornamental styles
     o.from        all | top | bottom | sides | topsides | topbottom: the edges it grows from
     o.reach       how far into the page it may grow, mm        o.gap     the space kept around the words, mm
     o.density     how much of it, 1 is usual                   o.loops   0 to 1: how often the vine curls
     o.full        where it is fullest: a name in GRADIENTS     o.mirror  the left half, mirrored to the right
     o.pen         the nib, mm                                  o.seed    another number, another pattern
   It returns a list of paths, each a list of [x, y].

   GRADIENTS are the functions of density: each takes a place on the edge and gives 0 (bare) to 1 (full).
   Add one here and it can be chosen by its name. A place is { x, y } from 0 to 1 across and down the page,
   and corner: 0 at a corner of the page to 1 at the middle of a side. */
(function () {
  'use strict';
  const GRADIENTS = {
    even: () => 1,
    corners: q => 0.12 + 0.88 * Math.exp(-Math.pow(q.corner / 0.55, 2)),
    middle: q => 0.12 + 0.88 * (1 - Math.exp(-Math.pow(q.corner / 0.45, 2))),
    top: q => 1 - 0.9 * q.y,
    bottom: q => 0.1 + 0.9 * q.y,
    sides: q => 0.1 + 0.9 * Math.abs(2 * q.x - 1)
  };
  const EDGES = { all: 'TLBR', top: 'T', bottom: 'B', sides: 'LR', topsides: 'TLR', topbottom: 'TB' };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const r2 = n => Math.round(n * 100) / 100;
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  function rng(seed) {                         // the same seed gives the same pattern
    let a = (seed * 2654435761) >>> 0 || 1;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* ---------- the mask: how far each spot of the page is from anything already on it ---------- */
  function field(w, h, rects) {
    const C = 1.5, nx = Math.ceil(w / C) + 1, ny = Math.ceil(h / C) + 1, d = new Float32Array(nx * ny).fill(1e6);
    rects.forEach(r => {
      for (let j = Math.max(0, Math.floor(r.y / C)); j <= Math.min(ny - 1, Math.ceil((r.y + r.h) / C)); j++)
        for (let i = Math.max(0, Math.floor(r.x / C)); i <= Math.min(nx - 1, Math.ceil((r.x + r.w) / C)); i++) d[j * nx + i] = 0;
    });
    const pass = (i, j, di, dj, cost) => { const a = i + di, b = j + dj; if (a >= 0 && a < nx && b >= 0 && b < ny) { const v = d[b * nx + a] + cost; if (v < d[j * nx + i]) d[j * nx + i] = v; } };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { pass(i, j, -1, 0, C); pass(i, j, 0, -1, C); pass(i, j, -1, -1, C * 1.414); pass(i, j, 1, -1, C * 1.414); }
    for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { pass(i, j, 1, 0, C); pass(i, j, 0, 1, C); pass(i, j, 1, 1, C * 1.414); pass(i, j, -1, 1, C * 1.414); }
    return (x, y) => d[clamp(Math.round(y / C), 0, ny - 1) * nx + clamp(Math.round(x / C), 0, nx - 1)];
  }

  /* ---------- the edge: a place for every distance s along it ----------
     s is 0 at the middle of the top and grows leftward, down the left side, to the middle of the bottom at s = half.
     Negative s is the right side, the mirror of the left. rc rounds the corners. Each place has its point p, the
     way inward n, and the way onward t. */
  function edge(R, rc) {
    const a = R.w / 2 - rc, q = Math.PI * rc / 2, b = R.h - 2 * rc, half = 2 * a + 2 * q + b, cx = R.x + R.w / 2;
    function left(s) {
      if (s <= a) return { p: [cx - s, R.y], n: [0, 1], t: [-1, 0] };
      s -= a;
      if (s <= q) { const f = -Math.PI / 2 - s / rc, c = Math.cos(f), k = Math.sin(f); return { p: [R.x + rc + rc * c, R.y + rc + rc * k], n: [-c, -k], t: [k, -c] }; }
      s -= q;
      if (s <= b) return { p: [R.x, R.y + rc + s], n: [1, 0], t: [0, 1] };
      s -= b;
      if (s <= q) { const f = Math.PI - s / rc, c = Math.cos(f), k = Math.sin(f); return { p: [R.x + rc + rc * c, R.y + R.h - rc + rc * k], n: [-c, -k], t: [k, -c] }; }
      s -= q;
      return { p: [R.x + rc + s, R.y + R.h], n: [0, -1], t: [1, 0] };
    }
    const at = s => {
      s = ((s + half) % (2 * half) + 2 * half) % (2 * half) - half;
      if (s >= 0) return left(s);
      const m = left(-s);
      return { p: [2 * cx - m.p[0], m.p[1]], n: [-m.n[0], m.n[1]], t: [m.t[0], -m.t[1]] };
    };
    return { at: at, half: half, top: a + q / 2, bottom: a + q + b + q / 2, a: a, b: b, cx: cx };
  }

  /* ---------- small shapes ---------- */
  /* a leaf or a petal: out from c along dir and back, L long and w to each side */
  function drop(c, dir, L, w) {
    const side = [-dir[1], dir[0]], P = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; P.push(add(add(c, dir, L * Math.sin(Math.PI * u)), side, w * Math.sin(2 * Math.PI * u))); }
    return P;
  }
  function ring(c, r, n) { const P = []; n = n || 18; for (let i = 0; i <= n; i++) { const f = 2 * Math.PI * i / n - Math.PI / 2; P.push([c[0] + r * Math.cos(f), c[1] + r * Math.sin(f)]); } return P; }
  /* a curl: from p it turns inward (toward n) while going on (along t), winding tighter */
  function curl(p, n, t, r0, turns) {
    const c = add(p, n, r0), P = [], N = Math.ceil(turns * 22);
    for (let i = 0; i <= N; i++) { const f = 2 * Math.PI * turns * i / N, r = r0 * (1 - 0.72 * i / N); P.push(add(add(c, n, -r * Math.cos(f)), t, r * Math.sin(f))); }
    return P;
  }
  function bezier(a, c, b, n) { const P = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; P.push([v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]]); } return P; }

  const GARDENS = { eden: 'Eden', wildrose: 'Wild Rose', gothic: 'Gothic Garden',
    acanthus: 'Acanthus', filigree: 'Filigree', manuscript: 'Living Manuscript' };

  // A rosette with staggered tiers, or the folded petals of a wild rose.
  function blossom(c, r, angle, rose, pen) {
    const paths = [];
    const polar = (a, k) => add(c, [Math.cos(a), Math.sin(a)], r * k);
    const tiers = rose && r > 6 * pen ? [1, 0.68, 0.4] : [1];
    tiers.forEach((scale, j) => {
      const n = rose ? 7 - j : 5;
      const path = [];
      for (let i = 0; i <= n * 12; i++) {
        const a = angle + j * 0.61 + 2 * Math.PI * i / (n * 12);
        const lobe = Math.abs(Math.sin(Math.PI * i / 12));
        path.push(polar(a, scale * (rose ? 0.73 + 0.27 * lobe : 0.42 + 0.58 * Math.sqrt(lobe))));
      }
      paths.push(path);
      if (rose && j === 0 && r > 9 * pen) {
        for (let i = 0; i < n; i++) {
          const a = angle + 2 * Math.PI * i / n;
          paths.push(bezier(polar(a + 0.11, 0.72), polar(a + 0.44, 1.1), polar(a + 0.69, 0.8), 9));
        }
      }
    });
    paths.push(ring(c, r * (rose ? 0.16 : 0.2)));
    return paths;
  }

  // Branches share a stem, but every terminal reserves its own disk. Test
  // neighboring disks and stem samples before committing a complete spray.
  function garden(o, pen) {
    const { root: R, style } = o, rand = rng(o.seed), out = [];
    const reach = Math.min(o.profile === 'fine' ? 3 : o.profile === 'thin' ? 7 : o.reach, R.w / 2, R.h / 2);
    const want = EDGES[o.from] || EDGES.all, grade = GRADIENTS[o.full] || GRADIENTS.even;
    const cx = R.x + R.w / 2, pad = pen / 2 + 0.08;
    const mirror = ([x, y]) => [2 * cx - x, y];
    const obstacles = o.rects.slice();
    if (o.mirror) o.rects.forEach(r => obstacles.push({ ...r, x: 2 * cx - r.x - r.w }));
    const clear = ([x, y], r = 0) => {
      const l = x - R.x, t = y - R.y, b = R.h - t, right = R.w - l;
      if (Math.min(l, t, b, right) < pad + r || o.mirror && x > cx - r + 0.001) return false;
      const depth = Math.min(want.includes('T') ? t : Infinity, want.includes('B') ? b : Infinity,
        want.includes('L') ? l : Infinity, want.includes('R') ? right : Infinity);
      if (depth + r + pad > reach) return false;
      return obstacles.every(q => Math.hypot(Math.max(q.x - x, 0, x - q.x - q.w),
        Math.max(q.y - y, 0, y - q.y - q.h)) >= o.gap + pad + r);
    };
    const put = P => {
      if (P.length < 2) return;
      out.push(P.map(p => p.map(r2)));
      if (o.mirror) out.push(P.map(p => mirror(p).map(r2)));
    };
    const cells = new Map(), stride = 12;
    function reserve(p, radius) {
      const x = Math.floor(p[0] / stride), y = Math.floor(p[1] / stride), key = y * 1000 + x;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push({ p, radius });
    }
    function vacant(p, radius) {
      if (!clear(p, radius)) return false;
      const x = Math.floor(p[0] / stride), y = Math.floor(p[1] / stride);
      const n = Math.ceil((radius + 14 + pen) / stride);
      for (let i = x - n; i <= x + n; i++) for (let j = y - n; j <= y + n; j++) {
        const list = cells.get(j * 1000 + i);
        if (list && list.some(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < radius + q.radius + pen + 0.25)) return false;
      }
      return true;
    }
    const anchors = [];
    for (const side of want) {
      if (o.mirror && side === 'R') continue;
      const horizontal = side === 'T' || side === 'B';
      const length = horizontal ? R.w : R.h, end = horizontal && o.mirror ? length / 2 : length;
      const normal = { T: [0, 1], B: [0, -1], L: [1, 0], R: [-1, 0] }[side];
      const tangent = horizontal ? [1, 0] : [0, 1];
      const origin = [R.x + (side === 'R' ? R.w : 0), R.y + (side === 'B' ? R.h : 0)];
      const cycles = Math.max(1, Math.round(length / (reach < 8 ? 18 : 41)));
      const spine = s => {
        const root = add(origin, tangent, s);
        const g = grade({ x: (root[0] - R.x) / R.w, y: (root[1] - R.y) / R.h,
          corner: 2 * Math.min(s, length - s) / length });
        const wave = Math.sin(Math.PI * cycles * s / length) ** 2;
        let d = pad + Math.min(5, (reach - 2 * pad) * 0.22) * (0.3 + 0.7 * g) * wave;
        while (d > pad && !clear(add(root, normal, d))) d = Math.max(pad, d - 0.4);
        return { p: add(root, normal, d), g, normal, tangent };
      };
      const trim = Math.min(7, reach * 0.29), stop = end < length ? end : end - trim;
      let P = [];
      const n = Math.ceil((stop - trim) / 0.65);
      for (let j = 0; j <= n; j++) {
        const { p } = spine(trim + j * (stop - trim) / n);
        if (clear(p)) { P.push(p); reserve(p, 0); }
        else { put(P); P = []; }
      }
      put(P);
      for (let s = trim + 1; s < stop; s += (4 + 3 * rand()) / Math.sqrt(o.density)) {
        const a = spine(s);
        if (clear(a.p)) anchors.push({ ...a, priority: rand() + a.g * 0.5 });
      }
    }
    anchors.sort((a, b) => b.priority - a.priority);
    for (const { p, normal, tangent, g, branchSize } of anchors) {
      const rose = style === 'wildrose', filigree = style === 'filigree';
      const target = branchSize || reach * (0.38 + 0.62 * g) * (0.35 + 0.65 * rand());
      const sign = rand() < 0.5 ? -1 : 1;
      for (const scale of [1, 0.73, 0.48, 0.31, 0.19]) {
        const size = target * scale;
        const r = Math.min(rose ? 13 : 9, size * (rose ? 0.31 : 0.235));
        if (r < Math.max(reach > 15 ? 1.4 : 0.58, pen * 0.94)) break;
        const dir = unit(add(normal, tangent, sign * (0.25 + rand() * 0.91)));
        const c = add(p, dir, size - r);
        if (!vacant(c, r)) continue;
        const bend = add(add(p, tangent, sign * size * 0.35), normal, size * 0.15);
        const axis = unit([c[0] - bend[0], c[1] - bend[1]]);
        const start = add(c, axis, -r);
        const stem = bezier(p, bend, start, Math.max(12, Math.ceil(size * 2)));
        if (!stem.every(q => clear(q) && (Math.hypot(q[0] - p[0], q[1] - p[1]) < pen + 1.3 || vacant(q, 0)))) continue;
        const angle = Math.atan2(-axis[1], -axis[0]);
        const flower = rose && r > 3.4 && rand() < 0.7 || ['eden', 'manuscript'].includes(style) && r > 2 && rand() < 0.42;
        put(stem);
        stem.forEach(q => reserve(q, 0));
        reserve(c, r);
        if (flower) {
          blossom(c, r, angle - Math.PI / (rose ? 7 : 5), rose, pen).forEach(put);
        } else if (filigree || style === 'acanthus' || style === 'manuscript' && rand() < 0.5) {
          const side = [-axis[1] * sign, axis[0] * sign];
          const turns = filigree ? 1.35 + Math.min(1.4, r / 5) : 1.22;
          put(curl(start, axis, side, r, turns));
          if (style === 'acanthus' && r > pen * 3) {
            for (const k of [0.56, 0.82]) put(bezier(start, add(c, side, -r * k), add(c, axis, r * k), 16));
          }
        } else {
          const tip = add(c, axis, r), side = [-axis[1], axis[0]];
          const width = style === 'gothic' ? 0.52 : 0.86;
          for (const k of [-1, 1]) put(bezier(start, add(c, side, r * width * k), tip, 14));
          if (r > pen * 2.3) put([start, add(c, axis, 0.78 * r)]);
          if (r > pen * 5) for (const t of [-0.46, -0.14, 0.18]) {
            for (const k of [-1, 1]) put([add(c, axis, t * r),
              add(add(c, axis, (t + 0.25) * r), side, k * width * r * 0.35)]);
          }
        }
        // Grow a second order of branches from the side of long stems.
        // Queue these after the primary growth so small buds fill the gaps.
        if (!branchSize && size > 15) {
          for (const side of [-1, 1]) {
            const q = stem[Math.floor(stem.length * (side > 0 ? 0.66 : 0.42))];
            anchors.push({ p: q, normal: unit(add(normal, tangent, side * 1.8)),
              tangent: normal, g, branchSize: size * 0.55 });
          }
        }
        // Fork from the curved stem into any pockets still available.
        if (size > 7 && !filigree) for (const t of [0.33, 0.59]) {
          const index = Math.floor(stem.length * t), q = stem[index];
          const stemDir = unit([stem[index + 1][0] - q[0], stem[index + 1][1] - q[1]]);
          const side = t < 0.5 ? -1 : 1;
          const leafDir = unit(add([-side * stemDir[1], side * stemDir[0]], stemDir, 0.46));
          const len = Math.min(7, size * 0.28);
          const leaf = drop(q, leafDir, len, len * 0.19);
          if (leaf.every(v => clear(v) && (Math.hypot(v[0] - q[0], v[1] - q[1]) < pen + 1.65 || vacant(v, 0)))) {
            put(leaf);
            leaf.forEach(v => reserve(v, 0));
          }
        }
        break;
      }
    }
    return out;
  }

  const PLATES = {
    minaret: 'Pomegranate Court', quill: 'Penman’s Garden', treasury: 'Treasury Swag',
    margin: 'Illuminated Margin', eagle: 'Laurel & Plume', cameo: 'Regency Cameo',
    signature: 'Signature Flourish', compass: 'Mariner’s Star'
  };

  // Design in edge coordinates. Reserve a square for the corner and fit each
  // spray to its own strip of free paper. No stretching of individual nibs.
  function plate(o, pen) {
    const R = o.root, style = o.style, edges = EDGES[o.from] || EDGES.all;
    const paths = [], rand = rng(o.seed), cx = R.x + R.w / 2;
    const cap = o.profile === 'fine' ? 3 : o.profile === 'thin' ? 7 : 46;
    const reach = Math.min(cap, o.reach, R.w / 4, R.h / 4);
    const pad = pen / 2 + 0.12, gap = o.gap + pad;
    const obstacles = o.rects.slice();
    if (o.mirror) o.rects.forEach(r => obstacles.push({ ...r, x: 2 * cx - r.x - r.w }));
    const line = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
    const tau = 2 * Math.PI;
    for (const side of edges) {
      const across = side === 'T' || side === 'B';
      if (o.mirror && side === 'R') continue;
      const length = across ? R.w : R.h, half = length / 2;
      const local = obstacles.map(r => {
        const x = r.x - R.x, y = r.y - R.y;
        return across ? [x, x + r.w, side === 'T' ? y : R.h - y - r.h]
          : [y, y + r.h, side === 'L' ? x : R.w - x - r.w];
      });
      const room = (a, b) => {
        let d = reach;
        for (const [left, right, top] of local) {
          if (left < b + gap && right > a - gap) d = Math.min(d, top - gap);
        }
        return d - pad;
      };
      const project = ([x, y]) => across
        ? [R.x + x, R.y + (side === 'T' ? y : R.h - y)]
        : [R.x + (side === 'L' ? y : R.w - y), R.y + x];
      function draw(P) {
        const points = P.map(project);
        paths.push(points.map(p => p.map(r2)));
        if (o.mirror) paths.push(points.map(([x, y]) => [r2(2 * cx - x), r2(y)]));
      }
      const corner = Math.min(32, length / 5, reach * 0.85);
      // A motif may be reflected along its own axis, independently of page symmetry.
      function motif(origin, sign, span, height, kind) {
        const base = pad;
        const h = height - base;
        if (h < pen * 1.6 || span < 2) return;
        const put = P => draw(P.map(([x, y]) => [origin + sign * x * span, base + y * h]));
        const curve = (a, b, c, d) => put(line(26, t => {
          const v = 1 - t;
          return [0, 1].map(k => v ** 3 * a[k] + 3 * v * v * t * b[k] + 3 * v * t * t * c[k] + t ** 3 * d[k]);
        }));
        const oval = (x, y, w, r, lobes = 0) => put(line(lobes ? 96 : 36, t => {
          const k = lobes ? 0.91 + 0.09 * Math.cos(tau * lobes * t) : 1;
          return [x + w * k * Math.cos(tau * t), y + r * k * Math.sin(tau * t)];
        }));
        const detail = h > 5 * pen;
        if (!detail) {
          // A long flattened curl reads as a rule. Break it into short,
          // open sprays with a bowed stem and a second stroke at the tip.
          const count = Math.ceil(span / 21);
          for (let i = 0; i < count; i++) {
            const x = t => (i + t) / count;
            curve([x(0.07), 0.52], [x(0.28), 0], [x(0.58), 1], [x(0.93), 0.4]);
            if (h > 2.5 * pen) curve([x(0.38), 0.43], [x(0.51), 0.05], [x(0.72), 0.03], [x(0.93), 0.4]);
          }
          return;
        }
        if (kind === 'seal') {
          // Half a cartouche with a fluted outer rim and a central compass rose.
          const r = Math.min(0.46 * h / span, 0.98);
          for (const scale of [1, 0.89, 0.72]) put(line(64, t => {
            const a = Math.PI * (t - 0.5), k = scale === 1 ? 0.96 + 0.04 * Math.cos(16 * a) : scale;
            return [r * k * Math.cos(a), 0.5 + 0.46 * k * Math.sin(a)];
          }));
          put(line(16, t => {
            const a = Math.PI * (t - 0.5), k = (t * 16) % 2 ? 0.18 : 0.59;
            return [r * k * Math.cos(a), 0.5 + 0.46 * k * Math.sin(a)];
          }));
          return;
        }
        if (kind === 'plume') {
          const shaft = t => 0.5 - 0.27 * Math.sin(Math.PI * t) + 0.38 * t;
          put(line(40, t => [t, shaft(t)]));
          for (const s of [-1, 1]) {
            const edge = t => shaft(t) + s * 0.24 * Math.sin(Math.PI * t) ** 0.65;
            put(line(40, t => [t, edge(t)]));
            const n = clamp(Math.round(span / (pen * 3.4)), 5, 24);
            for (let i = 1; i < n; i++) {
              const t = i / n, u = t + 0.14 * (1 - t);
              curve([t, shaft(t)], [t, shaft(t)], [u, edge(u)], [u + 0.025 * (1 - u), edge(u)]);
            }
          }
        } else if (kind === 'swag') {
          for (const offset of [0, 0.06, 0.13, 0.31]) {
            curve([0, 0.12 + offset], [0.35, 0.99 + offset * 0.3], [0.66, 0.89 + offset * 0.4], [1, 0.12 + offset]);
          }
          if (h > 8) for (let i = 0; i < 9; i++) {
            const x = 0.025 + i * 0.023;
            for (const side of [1, -1]) {
              const u = side > 0 ? x : 1 - x;
              curve([u, 0.18 + x * 1.6], [u, 0.31 + x * 1.6],
                [u + side * 0.05, 0.41 + x * 1.6], [u + side * 0.08, 0.49 + x * 1.42]);
            }
          }
          curve([0.15, 0.4], [0.03, 0.02], [0.42, 0.03], [0.29, 0.52]);
          curve([0.85, 0.4], [0.97, 0.02], [0.58, 0.03], [0.71, 0.52]);
        } else if (kind === 'scroll') {
          for (const k of [0, 0.09, 0.16]) put(line(68, t => {
            const a = tau * 1.44 * t, r = (0.47 - k) * (1 - 0.83 * t);
            return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)];
          }));
          for (const k of [0.06, 0.18, 0.3]) curve([0.03, 0.49], [0.08, 0.05], [0.37, k], [0.55, 0.025]);
        } else if (kind === 'court') {
          for (const k of [0, 0.12, 0.24]) {
            curve([0, 0.92 - k], [0.18, 0.36], [0.4, 0.65 - k], [0.5, 0.04 + k]);
            curve([1, 0.92 - k], [0.82, 0.36], [0.6, 0.65 - k], [0.5, 0.04 + k]);
          }
          oval(0.5, 0.71, 0.125, 0.22, 6);
          oval(0.5, 0.71, 0.04, 0.07);
        } else if (kind === 'swash') {
          curve([0, 0.62], [0.62, 0.03], [0.91, 0.12], [0.79, 0.55]);
          curve([0.79, 0.55], [0.62, 1.16], [0.27, 0.15], [0.55, 0.12]);
          curve([0.55, 0.12], [0.87, 0.08], [0.89, 0.97], [1, 0.76]);
          curve([0.03, 0.71], [0.33, 0.46], [0.53, 1.03], [0.69, 0.82]);
        } else if (kind === 'star') {
          put(line(16, t => {
            const k = (16 * t) % 2 ? 0.13 : (16 * t) % 4 ? 0.29 : 0.47;
            return [0.5 + k * Math.cos(tau * t), 0.5 + k * Math.sin(tau * t)];
          }));
          oval(0.5, 0.5, 0.07, 0.07);
          if (h > 9) oval(0.5, 0.5, 0.34, 0.34);
        } else {
          curve([0, 0.49], [0.28, 0.01], [0.74, 0.99], [1, 0.49]);
          for (const [x, y, s] of [[0.18, 0.36, 1], [0.42, 0.44, -1], [0.69, 0.61, 1]]) {
            const tip = [x + 0.23, y + s * 0.31];
            curve([x, y], [x + 0.02, y + s * 0.29], [x + 0.12, tip[1]], tip);
            curve([x, y], [x + 0.15, y + s * 0.06], [x + 0.2, y + s * 0.1], tip);
          }
          if (h > 8) {
            for (const [x, y, s] of [[0.18, 0.36, 1], [0.42, 0.44, -1], [0.69, 0.61, 1]]) {
              curve([x, y], [x + 0.08, y + s * 0.14], [x + 0.13, y + s * 0.19], [x + 0.21, y + s * 0.29]);
            }
            oval(0.77, 0.25, Math.min(0.05, 0.06 * h / span), 0.06);
            curve([0.32, 0.39], [0.25, 0.77], [0.62, 0.98], [0.57, 0.72]);
            oval(0.55, 0.72, 0.027, 0.042);
          }
          oval(0.77, 0.25, Math.min(0.16, 0.21 * h / span), 0.21, 5);
          curve([0.59, 0.57], [0.72, 0.58], [0.64, 0.23], [0.77, 0.25]);
        }
      }
      const seal = across && ['treasury', 'cameo', 'eagle', 'compass'].includes(style);
      const center = seal ? Math.min(half / 4, reach / 2) : 0;
      const copies = across && o.mirror ? [1] : [1, -1];
      for (const sign of copies) {
        const start = sign === 1 ? 0 : length;
        if (seal) motif(half, -sign, center, room(half - center, half + center), 'seal');
        const space = half - center - corner;
        const main = { minaret: 'court', quill: 'vine', treasury: 'swag', margin: 'vine',
          eagle: 'plume', cameo: 'scroll', signature: 'swash', compass: 'star' }[style];
        const large = ['plume', 'swag', 'swash'].includes(main) || style === 'quill' && across;
        const n = large ? 1 : clamp(Math.round(space * Math.sqrt(o.density) / (main === 'star' ? 24 : 36)), 1, 12);
        for (let i = 0; i < n; i++) {
          const x = start + sign * (corner + i * space / n), w = space / n;
          const depth = room(Math.min(x, x + sign * w), Math.max(x, x + sign * w));
          const grade = GRADIENTS[o.full] || GRADIENTS.even;
          const t = (x + sign * w / 2) / length;
          const g = grade({ x: across ? t : Number(side === 'R'), y: across ? Number(side === 'B') : t, corner: 2 * Math.min(t, 1 - t) });
          const h = Math.min(depth, reach * (0.55 + 0.45 * g), w * (large ? 0.65 : 1.1));
          if (o.profile === 'expanding' && large && h < reach * 0.65) {
            // Break long swashes at narrow passages so one tight panel
            // cannot flatten the ornament along the entire side.
            const tiles = Math.ceil(w / 34);
            for (let j = 0; j < tiles; j++) {
              const left = x + sign * w * j / tiles, right = left + sign * w / tiles;
              const depthHere = room(Math.min(left, right), Math.max(left, right));
              motif(left, sign, w / tiles, Math.min(depthHere, w / tiles * 0.7), main);
            }
            continue;
          }
          const kind = style === 'minaret' && i % 2 === 0 ? 'vine'
            : style === 'quill' && across ? 'swash' : main;
          motif(x, sign, w, h * (large ? 1 : 0.91 + 0.09 * rand()), kind);
        }
        if (style !== 'signature' && (across || !edges.includes(sign === 1 ? 'T' : 'B'))) {
          const h = room(Math.min(start, start + sign * corner), Math.max(start, start + sign * corner));
          const size = Math.min(corner, h);
          motif(start + sign * pad, sign, size - pad, size, style === 'compass' ? 'star' : 'scroll');
        }
      }
    }
    return paths;
  }

  const PROFILES = { full: 'Original ornament', fine: 'Fine edge', thin: 'Thin band', expanding: 'Expanding band' };
  const profilePen = (profile, pen) => profile === 'fine' ? Math.min(pen, 0.35)
    : profile === 'thin' || profile === 'expanding' ? Math.min(pen, 0.65) : pen;

  // Fit each side independently. It can stay narrow beside a panel and
  // recover its depth where the panel ends, even midway through a side.
  function fittedBorder(o, pen) {
    const { root: R, rects, gap } = o, out = [];
    const edges = EDGES[o.from] || EDGES.all, grade = GRADIENTS[o.full] || GRADIENTS.even;
    const fine = o.profile === 'fine', expanding = o.profile === 'expanding';
    const limit = Math.min(o.reach, fine ? 3 : expanding ? 35 : 7, Math.min(R.w, R.h) / 3);
    const base = pen / 2 + 0.3, spacing = pen + 0.55;
    const safe = ([x, y]) => rects.every(r => Math.hypot(
      Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)
    ) >= gap + pen / 2 + 0.025);
    const reflect = ([x, y]) => [2 * R.x + R.w - x, y];
    const clear = p => safe(p) && (!o.mirror || safe(reflect(p)));

    for (const side of edges) {
      if (o.mirror && side === 'R') continue;
      const horizontal = side === 'T' || side === 'B';
      const length = horizontal ? R.w : R.h, steps = Math.ceil(length * 2);
      const spot = (t, d) => horizontal
        ? [R.x + d + t * (R.w - 2 * d), side === 'T' ? R.y + d : R.y + R.h - d]
        : [side === 'L' ? R.x + d : R.x + R.w - d, R.y + d + t * (R.h - 2 * d)];
      const room = Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        let d = base;
        while (d <= limit - pen / 2 && clear(spot(t, d))) d += 0.5;
        return d - 0.5;
      });
      const count = Math.max(2, 2 * Math.round(length * Math.sqrt(o.density) / (fine ? 22 : 32)));
      const wave = t => {
        const u = t * count, phase = u - Math.floor(u), z = 1 - Math.abs(2 * phase - 1);
        switch (o.style) {
          case 'aztec': return Math.round(z * 3) / 3;
          case 'retro': return clamp((z - 0.24) / 0.52, 0, 1);
          case 'roman': return Math.sin(Math.PI * phase) ** 0.55;
          case 'beads': return Math.sin(Math.PI * phase) ** 3;
          case 'celtic': return (1 - Math.cos(2 * Math.PI * phase)) / 2;
          case 'guilloche': return (1 - Math.cos(4 * Math.PI * phase)) / 2;
          default: return (1 - Math.cos(2 * Math.PI * phase)) / 2;
        }
      };
      const widths = room.map((available, i) => {
        // The nearest shallow point limits the slope into and out of a pocket.
        for (let j = Math.max(0, i - 28); j <= Math.min(steps, i + 28); j++) {
          available = Math.min(available, room[j] + Math.abs(i - j) * length / steps * 0.38);
        }
        const t = i / steps;
        const x = horizontal ? t : side === 'L' ? 0 : 1;
        const y = horizontal ? (side === 'T' ? 0 : 1) : t;
        const full = grade({ x, y, corner: 2 * Math.min(t, 1 - t) });
        return Math.max(0, Math.min(available - base, Math.min(t, 1 - t) * length * 0.45)) * (0.45 + 0.55 * full);
      });

      const tracks = fine ? 1 : expanding ? 1 + clamp(Math.round(o.layers || 1), 1, 4) : 2;
      for (let line = 0; line < tracks; line++) {
        let P = [];
        const flush = () => {
          if (P.length > 1) {
            out.push(P.map(p => p.map(r2)));
            if (o.mirror && !horizontal) out.push(P.map(p => reflect(p).map(r2)));
          }
          P = [];
        };
        widths.forEach((width, i) => {
          const t = i / steps;
          const amp = wave(t), room = width * (0.58 + 0.42 * amp);
          const rise = Math.min(width * 0.42, 1.25) * amp;
          const d = base + rise + Math.max(line * spacing, (room - rise) * line / tracks);
          const p = spot(t, d);
          if (width > 0.15 && room - rise >= line * spacing && clear(p)) P.push(p);
          else flush();
        });
        flush();
      }
    }
    return out;
  }

  const ORNAMENTS = /^(flowers|celtic|retro|guilloche)$/;

  // Each nested band gets its own rounded perimeter. Offsetting a single perimeter
  // past its corner radius would fold the inner tracks back over themselves.
  function ornament(o) {
    const { root: R, pen, gap, rects } = o, out = [], rand = rng(o.seed || 1);
    const selected = EDGES[o.from] || EDGES.all, grade = GRADIENTS[o.full] || GRADIENTS.even;
    const reach = Math.min(o.reach, Math.min(R.w, R.h) / 2 - 2 * pen);
    const spacing = pen + 0.65;
    const capacity = Math.max(1, Math.floor((reach + spacing) / (3 * spacing)));
    const count = clamp(Math.round(o.layers || 1), 1, Math.min(4, capacity));
    const width = (reach - spacing * (count - 1)) / count;
    const cx = R.x + R.w / 2;
    const reflect = p => [2 * cx - p[0], p[1]];
    const depth = ([x, y]) => Math.min(x - R.x, R.x + R.w - x, y - R.y, R.y + R.h - y);
    const clear = ([x, y]) => rects.every(r => Math.hypot(
      Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)
    ) >= gap + pen / 2 + 0.02);

    function emit(points, valid, mirror = o.mirror) {
      let path = [];
      const flush = () => {
        if (path.length > 1) {
          out.push(path.map(p => p.map(r2)));
          if (mirror) out.push(path.map(p => reflect(p).map(r2)));
        }
        path = [];
      };
      // Check both vertices and intermediate points. Keep the extra points
      // only at a clipped endpoint so long strokes stay compact in the SVG.
      let previous = null;
      const visit = (p, vertex) => {
        if (valid(p)) {
          if (!previous || vertex) path.push(p);
          previous = p;
        } else if (previous) {
          if (path[path.length - 1] !== previous) path.push(previous);
          flush();
          previous = null;
        }
      };
      points.forEach((p, i) => {
        if (i) {
          const a = points[i - 1], d = [p[0] - a[0], p[1] - a[1]];
          const steps = Math.ceil(Math.hypot(...d) / 0.65);
          for (let j = 1; j < steps; j++) visit(add(a, d, j / steps), false);
        }
        visit(p, true);
      });
      flush();
    }

    const sample = (a, b, step, fn) => {
      const n = Math.max(1, Math.ceil((b - a) / step));
      return Array.from({ length: n + 1 }, (_, i) => fn(a + (b - a) * i / n));
    };
    const direction = a => [Math.cos(a), Math.sin(a)];
    for (let layer = 0; layer < count && width > pen + 0.5; layer++) {
      const inset = layer * (width + spacing);
      const box = { x: R.x + inset, y: R.y + inset, w: R.w - 2 * inset, h: R.h - 2 * inset };
      const radius = Math.min(width * 0.86 + 5, box.w / 4, box.h / 4, 29);
      const E = edge(box, radius), { half: H, top: T, bottom: B } = E;
      const runs = [];
      if (selected === 'TLBR') runs.push(o.mirror ? [0, H] : [-H, H]);
      else {
        const top = selected.includes('T'), sides = selected.includes('L');
        if (top) runs.push([o.mirror ? 0 : sides ? -B : -T, sides ? B : T]);
        if (sides && !top) {
          runs.push([T, B]);
          if (!o.mirror) runs.push([-B, -T]);
        }
        if (selected.includes('B')) runs.push([B, o.mirror ? H : 2 * H - B]);
      }
      const bandClear = p => depth(p) >= inset + pen / 2 && depth(p) <= inset + width - pen / 2
        && clear(p) && (!o.mirror || clear(reflect(p)));
      const keep = (p, pad = 0) => bandClear(p) && depth(p) >= inset + pen / 2 + pad
        && depth(p) <= inset + width - pen / 2 - pad
        && (!o.mirror || p[0] <= cx + 0.0001);
      const track = (s, d) => { const f = E.at(s); return add(f.p, f.n, d); };
      const fullness = f => {
        const x = (f.p[0] - box.x) / box.w, y = (f.p[1] - box.y) / box.h;
        return grade({ x, y, corner: clamp(Math.hypot(Math.min(x, 1 - x) * box.w,
          Math.min(y, 1 - y) * box.h) / (Math.min(box.w, box.h) / 2), 0, 1) });
      };
      const occupied = [];
      const keepPoint = p => keep(p);
      const neat = P => emit(P, keepPoint);
      const fits = (c, r) => {
        const margin = r + 0.5;
        return keep(c, margin) && rects.every(rect => {
          const distance = ([x, y]) => Math.hypot(Math.max(rect.x - x, 0, x - rect.x - rect.w),
            Math.max(rect.y - y, 0, y - rect.y - rect.h));
          return distance(c) >= gap + pen / 2 + margin &&
            (!o.mirror || distance(reflect(c)) >= gap + pen / 2 + margin);
        }) && occupied.every(([p, size]) => Math.hypot(c[0] - p[0], c[1] - p[1]) > r + size + spacing);
      };

      function rose(c, r, rotation, focal) {
        occupied.push([c, r]);
        const draw = neat;
        // Each tier is a set of overlapping-looking cup shapes with open
        // shoulders. The stroke tips stop before the next petal's shoulder.
        const tiers = focal ? [[7, 0.97], [5, 0.72], [4, 0.49], [3, 0.29]] : [[5, 0.97], [4, 0.63]];
        tiers.forEach(([petals, scale], j) => {
          for (let i = 0; i < petals; i++) {
            const a = rotation + (i + j * 0.45) * 2 * Math.PI / petals;
            draw(sample(0, 1, 0.042, t => {
              const theta = a + (t - 0.5) * (2 * Math.PI / petals) * 1.26;
              return add(c, direction(theta), r * scale * (0.55 + 0.45 * Math.sin(Math.PI * t) ** 0.7));
            }));
            if (focal && j === 0) draw(sample(0.27, 0.75, 0.045, t => {
              const theta = a + (t - 0.5) * (2 * Math.PI / petals) * 1.26;
              return add(c, direction(theta), r * (0.43 + 0.45 * Math.sin(Math.PI * t) ** 0.7));
            }));
          }
        });
        if (focal) draw(curl(add(c, direction(rotation), r * 0.16), direction(rotation + Math.PI),
          direction(rotation + Math.PI / 2), r * 0.16, 1.25));
        else draw(ring(c, r * 0.19, 16));
      }

      function sprigLeaf(p, dir, length) {
        neat(drop(p, dir, length, length * 0.24));
        neat(bezier(p, add(add(p, dir, length * 0.45), [-dir[1], dir[0]], length * 0.065),
          add(p, dir, length * 0.88), 10));
      }

      if (o.style === 'flowers' && layer === 0 && width >= 12) {
        // Anchor one rose to a horizontal centerline so mirroring the vines
        // cannot produce a duplicate focal flower.
        const s = selected.includes('T') ? 0 : selected.includes('B') ? H : T + (B - T) * 0.28;
        for (const scale of [1, 0.77, 0.59]) {
          const r = Math.min(15, width * 0.36) * scale, c = track(s, width * 0.57);
          if (r < 3 || !fits(c, r)) continue;
          rose(c, r, -Math.PI / 2 + rand() * 0.5, true);
          const f = E.at(s);
          const start = track(s, spacing * 1.5);
          emit(bezier(start, add(start, f.t, r * 0.4), add(c, f.n, -r * 0.63), 16),
            keepPoint);
          break;
        }
      }

      // Give the repeating tracks a place to end at each insert. The insert is
      // drawn in a local tangent plane so its shape survives a rounded corner.
      const emblems = [];
      function emblem(s, horizontal, size) {
        const f = E.at(s), center = track(s, width * 0.48);
        const ry = Math.min(13, width * 0.33) * size;
        const rx = ry * (horizontal ? o.style === 'retro' ? 2.25 : 1.5 : 1);
        const point = (u, v) => add(add(center, f.t, u * rx), f.n, v * ry);
        const reserve = ([x, y]) => {
          const dx = x - center[0], dy = y - center[1];
          const u = (dx * f.t[0] + dy * f.t[1]) / rx;
          const v = (dx * f.n[0] + dy * f.n[1]) / ry;
          return Math.hypot(u, v) < 1.1;
        };
        const draw = P => neat(P.map(([u, v]) => point(u, v)));
        const curve = (start, end, fn) => draw(sample(start, end, 0.065, fn));
        const oval = (r, lobes = 0, ripple = 0, phase = 0) => curve(0, 2 * Math.PI, t => {
          const h = r + ripple * Math.cos(t * lobes + phase);
          return [h * Math.cos(t), h * Math.sin(t)];
        });
        if (ry < 3.4 || !sample(0, 2 * Math.PI, 0.25,
          t => point(Math.cos(t), Math.sin(t))).every(bandClear)) return;
        emblems.push(reserve);

        if (o.style === 'celtic') {
          oval(0.94, 4, 0.05); oval(0.82, 4, 0.04);
          // Three open ribbon loops form a trefoil within the medallion.
          for (const offset of [0, 0.09]) for (let i = 0; i < 3; i++) {
            const a = i * 2 * Math.PI / 3 - Math.PI / 2;
            curve(0.05, 3.93, t => {
              const u = (0.42 - offset * 0.45) * Math.sin(t);
              const v = (0.38 - offset) * (1 - Math.cos(t)) - 0.07;
              return [v * Math.cos(a) - u * Math.sin(a), v * Math.sin(a) + u * Math.cos(a)];
            });
          }
          oval(0.115);
        } else if (o.style === 'guilloche') {
          oval(0.96, 8, 0.035);
          for (let i = 0; i < 7; i++) oval(0.65 - i * 0.046, 8, 0.16 - i * 0.012, i * 0.33);
          oval(0.16); oval(0.09, 4, 0.017);
        } else {
          // A sunset badge with terraced horizon strokes and cut-off rays.
          oval(0.96);
          curve(Math.PI, 2 * Math.PI, t => [0.38 * Math.cos(t), 0.52 * Math.sin(t) + 0.22]);
          for (let i = 0; i < 5; i++) {
            const a = Math.PI + (i + 1) * Math.PI / 6;
            draw([[0.45 * Math.cos(a), 0.60 * Math.sin(a) + 0.22],
              [0.60 * Math.cos(a), 0.83 * Math.sin(a) + 0.22]]);
          }
          draw([[-0.89, 0.22], [-0.69, 0.15], [-0.53, -0.08], [-0.34, 0.22],
            [0.34, 0.22], [0.53, -0.08], [0.69, 0.15], [0.89, 0.22]]);
          for (const y of [0.36, 0.50, 0.64, 0.76]) {
            const span = 0.9 * Math.sqrt(1 - y * y);
            draw([[-span, y], [span, y]]);
          }
        }
      }

      if (o.style !== 'flowers' && layer === 0) {
        if (selected.includes('T')) emblem(0, true, 1);
        if (selected.includes('B')) emblem(H, true, selected.includes('T') ? 0.88 : 1);
        if (selected.includes('L')) {
          const points = [T + Math.min(15, width * 0.7), B - Math.min(15, width * 0.7)];
          points.forEach(s => { emblem(s, false, 0.77); if (!o.mirror) emblem(-s, false, 0.77); });
        }
      }
      const patterned = P => emit(P, p => keep(p) && !emblems.some(reserve => reserve(p)));

      runs.forEach(([a, b]) => {
        const len = b - a;
        const rail = d => {
          const cycles = Math.max(1, Math.round(len / 19));
          patterned(sample(a, b, 0.8, s => track(s, d + Math.min(0.85, width * 0.06) *
            Math.sin(Math.PI * cycles * (s - a) / len) ** 2)));
        };
        if (o.style === 'flowers') {
          const cycle = len / Math.max(1, Math.round(len / 48));
          const vineDepth = s => spacing * 1.55 + Math.min(width * 0.14, 3.7) * (1 - Math.cos(2 * Math.PI * (s - a) / cycle));
          rail(pen / 2 + 0.25);
          neat(sample(a, b, 0.85, s => track(s, vineDepth(s))));
          for (let s = a + 5 + rand() * 4; s < b - 5;) {
            const f = E.at(s), g = fullness(f), way = rand() < 0.5 ? -1 : 1;
            const room = width - vineDepth(s);
            const corner = Math.abs(f.n[0] * f.n[1]) * 2;
            const length = room * (0.52 + 0.39 * rand()) * (0.55 + 0.45 * g) * (1 - 0.36 * corner);
            const lean = way * (5 + 0.63 * length) * (0.7 + 0.6 * rand());
            const p = track(s, vineDepth(s)), tip = add(add(p, f.n, length), f.t, lean);
            const r = Math.min(5.7, length * (0.17 + 0.13 * rand()));
            const blooms = length >= 7 && r >= 1.65 && rand() < 0.52 && fits(tip, r)
              && (!o.mirror || tip[0] + r + spacing <= cx);
            const end = blooms ? add(tip, unit([p[0] - tip[0], p[1] - tip[1]]), r * 0.55) : tip;
            const stem = bezier(p, add(add(p, f.t, lean * 0.86), f.n, length * 0.12), end, 24);
            if (length > spacing && stem.every(keepPoint) && occupied.every(([c, size]) =>
              stem.every(q => Math.hypot(c[0] - q[0], c[1] - q[1]) >= size * 0.82))) {
              neat(stem);
              const leafSize = clamp(length * 0.43, 2.2, 8.5);
              sprigLeaf(stem[8], unit(add(f.n, f.t, -way * 0.85)), leafSize);
              if (length > 8) sprigLeaf(stem[16], unit(add(f.n, f.t, way * 1.65)), leafSize * 0.82);
              if (blooms) rose(tip, r, rand() * 2 * Math.PI, false);
              else if (o.loops > rand() && length > 6) {
                const rho = Math.min(3.9, length * 0.21), tangent = unit([end[0] - stem[23][0], end[1] - stem[23][1]]);
                const coil = curl(end, [-tangent[1] * way, tangent[0] * way], tangent, rho, 1.45);
                if (coil.every(keepPoint)) neat(coil);
              } else sprigLeaf(stem[21], unit(add(f.n, f.t, way * 0.4)), leafSize * 0.78);
            }
            s += (9 + rand() * 10) / Math.max(0.25, Math.sqrt(o.density) * (0.52 + 0.48 * g));
          }
        } else if (o.style === 'celtic') {
          const margin = spacing * 0.65, mid = width * 0.45;
          const amp = Math.min(width * 0.26, radius - mid - margin);
          if (amp < spacing * 0.85) { rail(pen / 2 + 0.25); return; }
          const cells = Math.max(1, Math.round(len / (5.6 * amp) * Math.sqrt(o.density)));
          const pitch = len / cells, step = pitch / 2;
          const slope = 2 * Math.PI * amp / pitch, twin = spacing * 0.54;
          const opening = Math.min(step * 0.35, (twin + pen * 0.75 + 0.5) * Math.hypot(1, slope) / slope);
          rail(pen / 2 + 0.25);
          rail(mid + amp + margin);
          for (const strand of [-1, 1]) for (const side of [-1, 1]) {
            const path = (from, to) => {
              if (to <= from) return;
              patterned(sample(from, to, 0.65, s => {
                const phase = 2 * Math.PI * (s - a) / pitch;
                // Perpendicular offsets in the unrolled band keep the two
                // outlines of a ribbon parallel through the crossing.
                const derivative = -strand * slope * Math.sin(phase), norm = Math.hypot(1, derivative);
                return track(s - side * twin * derivative / norm, mid + strand * amp * Math.cos(phase) + side * twin / norm);
              }));
            };
            let start = a;
            for (let k = strand === 1 ? 0 : 1; k < cells * 2; k += 2) {
              const crossing = a + (k + 0.5) * step;
              path(start, crossing - opening);
              start = crossing + opening;
            }
            path(start, b);
          }
        } else if (o.style === 'guilloche') {
          const base = pen / 2 + 0.25, mid = width * 0.42;
          const amp = Math.min(width * 0.25, radius - mid - spacing);
          rail(base);
          if (amp < spacing) return;
          rail(mid + amp + spacing * 0.8);
          const cells = Math.max(1, Math.round(len / (4.9 * amp) * Math.sqrt(o.density)));
          const strands = clamp(Math.floor(amp / spacing) + 2, 3, 7);
          for (const direction of [-1, 1]) {
            for (let i = 0; i < strands; i++) patterned(sample(a, b, 1.05, s => {
              const phase = 2 * Math.PI * cells * (s - a) / len;
              const fan = (i / (strands - 1) - 0.5) * 1.65;
              return track(s, mid + amp * Math.cos(phase + direction * fan *
                (0.65 + 0.35 * Math.cos(phase))) * direction);
            }));
          }
        } else {
          const base = pen / 2 + 0.3;
          const lines = clamp(Math.floor((width * 0.38 - base) / spacing) + 1, 1, 6);
          const height = Math.max(0, Math.min(width * 0.51, radius - base - spacing * lines));
          const cycles = Math.max(1, Math.round(len / 190 * Math.sqrt(o.density)));
          const phase = rand() * 0.12;
          for (let i = 0; i < lines; i++) patterned(sample(a, b, 0.85, s => {
            const t = ((s - a) / len * cycles + phase) % 1;
            const ramp = clamp(Math.min((t - 0.14) / 0.23, (0.88 - t) / 0.23), 0, 1);
            const lift = height * (0.52 + 0.48 * fullness(E.at(s))) * ramp * ramp * (3 - 2 * ramp);
            return track(s, base + i * spacing * 1.12 + lift);
          }));
        }
      });
    }
    return out;
  }

  function build(o) {
    const out = [], R = o.root, rand = rng(o.seed || 1), pen = o.pen || 1, band = /^(roman|aztec|beads)$/.test(o.style);
    if (!o.style || o.style === 'none' || R.w < 40 || R.h < 40) return out;
    if (Object.hasOwn(GARDENS, o.style)) return garden(o, profilePen(o.profile, pen));
    if (Object.hasOwn(PLATES, o.style)) return plate(o, profilePen(o.profile, pen));
    if (o.profile === 'fine' || o.profile === 'thin' || o.profile === 'expanding') {
      return fittedBorder(o, profilePen(o.profile, pen));
    }
    if (ORNAMENTS.test(o.style)) return ornament(Object.assign({}, o, { pen }));
    const far = field(o.w, o.h, o.rects);
    const want = EDGES[o.from] || EDGES.all, grade = GRADIENTS[o.full] || GRADIENTS.even;
    /* the corners of a vine are as round as the page has room for */
    let rc = band ? 0 : Math.min(24, R.w / 5, R.h / 5);
    const cut = r => { const k = r * 0.293 + 2; return [[R.x + k, R.y + k], [R.x + R.w - k, R.y + k], [R.x + k, R.y + R.h - k], [R.x + R.w - k, R.y + R.h - k]].every(p => far(p[0], p[1]) >= o.gap * 0.6); };
    while (rc > 3 && !cut(rc)) rc -= 3;
    const E = edge(R, rc), H = E.half, most = Math.min(o.reach, Math.min(R.w, R.h) / 2 - 3);
    /* how far inward it is clear at each millimeter of the edge, then evened out so the growth does not jump */
    const N = Math.ceil(2 * H), raw = new Float32Array(N), room = new Float32Array(N);
    const clear = s => { const f = E.at(s); let d = 0; while (d < most && far(f.p[0] + f.n[0] * (d + 1), f.p[1] + f.n[1] * (d + 1)) >= o.gap) d++; return d; };
    for (let i = 0; i < N; i++) raw[i] = clear(i - H);
    if (o.mirror) for (let i = 0; i < N; i++) { const j = clamp(Math.round(2 * H - i), 0, N - 1); raw[i] = raw[j] = Math.min(raw[i], raw[j]); }
    for (let i = 0; i < N; i++) { let m = 1e6; for (let k = -4; k <= 4; k++) m = Math.min(m, raw[(i + k + N) % N]); room[i] = m; }
    const free = s => room[((Math.round(s + H) % N) + N) % N];
    const where = s => {
      const f = E.at(s), x = (f.p[0] - R.x) / R.w, y = (f.p[1] - R.y) / R.h, short = Math.min(R.w, R.h) / 2;
      f.g = clamp(grade({ x: x, y: y, corner: clamp(Math.min(Math.hypot(x * R.w, y * R.h), Math.hypot((1 - x) * R.w, y * R.h), Math.hypot(x * R.w, (1 - y) * R.h), Math.hypot((1 - x) * R.w, (1 - y) * R.h)) / short, 0, 1) }), 0, 1);
      f.r = free(s) * (0.3 + 0.7 * f.g);
      return f;
    };
    const mirrored = P => P.map(p => [2 * E.cx - p[0], p[1]]);
    const put = P => { if (P.length > 1) { out.push(P); if (o.mirror) out.push(mirrored(P)); } };
    const has = e => want.includes(e);

    if (!band) vine(); else bands();
    return out.map(P => P.map(p => [r2(p[0]), r2(p[1])]));

    /* ---------- a vine: one line along the edge, waving, curling, and carrying leaves and flowers ---------- */
    function vine() {
      const T = E.top, B = E.bottom, runs = [];
      /* the stretches of edge to grow along; mirrored, only the left half is grown */
      if (o.mirror) {
        if (want === 'TLBR') runs.push([0, H, 0, 0]);
        else {
          if (has('T') && has('L')) runs.push([0, has('B') ? H : B, 0, has('B') ? 0 : 1]);
          else { if (has('T')) runs.push([0, T, 0, 1]); if (has('L')) runs.push([T, B, 1, 1]); }
          if (has('B') && !(has('T') && has('L'))) runs.push([B, H, 1, 0]);
        }
      } else if (want === 'TLBR') runs.push([-H, H, 0, 0]);
      else {
        if (has('T') && has('L')) runs.push([-B, B, 1, 1]);
        else { if (has('T')) runs.push([-T, T, 1, 1]); if (has('L')) { runs.push([T, B, 1, 1]); runs.push([-B, -T, 1, 1]); } }
        if (has('B')) runs.push([B, 2 * H - B, 1, 1]);
      }
      const wave = H / Math.max(1, Math.round(H / 46)), obs = [], main = [], twin = o.style === 'loops';
      /* the vine is never a ruled line: even where the page is full it waves a little */
      const swing = f => (twin ? clamp(0.1 * f.r, 0.9, 3.2) : clamp(0.13 * f.r, 0.7, 4.5));
      const mid = (s, f) => pen * 0.8 + Math.min(0.1 * f.r, 3) + swing(f) * (twin ? 1 : 1 - Math.cos(2 * Math.PI * s / wave));
      const off = s => mid(s, where(s));
      const on = s => { const f = where(s); f.v = add(f.p, f.n, mid(s, f)); return f; };
      runs.forEach(([s0, s1, curl0, curl1]) => {
        for (let s = s0; s <= s1; s += 2) main.push(on(s).v);
        if (twin) {
          /* two strands that twist round each other. Where they cross, one passes under and is broken, turn about */
          const turn = wave / 2, gapw = pen * 1.1 + 0.7;
          [1, -1].forEach(k => {
            let P = [];
            for (let s = s0; s <= s1 + 0.01; s += 0.7) {
              const j = Math.round(s / (turn / 2)), sj = j * turn / 2, under = (((j % 2) + 2) % 2 ? 1 : -1) === k, end = o.mirror && (Math.abs(sj - s0) < 1 || Math.abs(sj - s1) < 1);
              if (under && !end && Math.abs(s - sj) < gapw) { put(P); P = []; continue; }
              const f = where(s); P.push(add(f.p, f.n, mid(s, f) + k * swing(f) * Math.sin(2 * Math.PI * s / turn)));
            }
            put(P);
          });
          return;
        }
        /* where the vine curls into a loop */
        const loops = [];
        if (o.loops > 0) for (let s = s0 + 8 + 10 * rand(); s < s1 - 8;) {
          const f = where(s), rho = clamp(0.2 * f.r, 1.4, 4.5);
          if (f.r >= 7) loops.push([s, rho]);
          s += Math.max(2.6 * rho + 3, 34 / Math.max(0.08, o.loops * o.density * (0.25 + 0.75 * f.g))) * (0.8 + 0.4 * rand());
        }
        const P = [];
        let k = 0;
        for (let s = s0; s <= s1 + 0.01;) {
          if (k < loops.length && s >= loops[k][0]) {
            const rho = loops[k][1], adv = rho * 1.25, m = on(s + adv / 2); k++;
            obs.push([m.v[0] + m.n[0] * rho, m.v[1] + m.n[1] * rho, rho + 0.5]);
            for (let i = 1; i <= 26; i++) { const u = i / 26, f = on(s + u * adv); P.push(add(add(f.v, f.n, rho * (1 - Math.cos(2 * Math.PI * u))), f.t, rho * Math.sin(2 * Math.PI * u))); }
            s += adv;
          } else { P.push(on(s).v); s += 0.9; }
        }
        put(P);
        /* an end that stops short of the next edge winds up in a curl */
        [[s0, curl0, -1], [s1, curl1, 1]].forEach(([s, yes, way]) => { const f = on(s), r0 = clamp(0.22 * f.r, 0, 5); if (yes && r0 >= 1.4) { put(curl(f.v, f.n, [f.t[0] * way, f.t[1] * way], r0, 1.4)); obs.push([f.v[0] + f.n[0] * r0, f.v[1] + f.n[1] * r0, r0 + 0.5]); } });
        /* leaves and flowers, the fuller the closer together */
        let side = 1;
        for (let s = s0 + 4 + 6 * rand(); s < s1 - 3;) {
          const f = on(s), step = 11 / Math.max(0.1, o.density * (0.3 + 0.7 * f.g));
          if (!loops.some(l => Math.abs(l[0] + l[1] * 0.6 - s) < l[1] * 1.6 + 2)) {
            if (f.r >= 2.5) { leaf(f, side); side = -side; }
          }
          s += step * (0.7 + 0.6 * rand());
        }
      });
      spirals(main, obs, twin);
    }
    /* fill the white space: spirals, the largest that fit first, each on a stem from the vine or from a spiral
       before it, turning one way then the other. None comes nearer the words than the gap. */
    function spirals(main, obs, twin) {
      const count = Math.round((twin ? 90 : 50) * o.loops * o.density), big = clamp(most * 0.42, 4, 18), cand = [], placed = [];
      if (!count || !main.length) return;
      const nearVine = field(o.w, o.h, main.map(p => ({ x: p[0], y: p[1], w: 0, h: 0 })));
      const x1 = o.mirror ? E.cx - 1 : R.x + R.w - 3, short = Math.min(R.w, R.h) / 2;
      for (let y = R.y + 3; y <= R.y + R.h - 3; y += 3) for (let x = R.x + 3; x <= x1; x += 3) {
        const dT = y - R.y, dB = R.y + R.h - y, dL = x - R.x, dR = R.x + R.w - x, qx = dL / R.w, qy = dT / R.h;
        const depth = Math.min(has('T') ? dT : 1e9, has('B') ? dB : 1e9, has('L') ? dL : 1e9, has('R') ? dR : 1e9);
        const g = clamp(grade({ x: qx, y: qy, corner: clamp(Math.min(Math.hypot(dL, dT), Math.hypot(dR, dT), Math.hypot(dL, dB), Math.hypot(dR, dB)) / short, 0, 1) }), 0, 1);
        if (depth > most * (0.3 + 0.7 * g) + 2) continue;
        let c = Math.min(far(x, y) - o.gap, dT - 1, dB - 1, dL - 1, dR - 1, o.mirror ? E.cx - x - 0.8 : 1e9, depth - 1);
        c = Math.min(c, nearVine(x, y) - (twin ? 4.2 : 2.6));
        for (let i = 0; i < obs.length && c > 2; i++) c = Math.min(c, Math.hypot(obs[i][0] - x, obs[i][1] - y) - obs[i][2] - 0.8);
        if (c >= 2) cand.push([x, y, c, Math.min(big * (0.4 + 0.6 * g), 1e9), 0.86 + 0.14 * rand()]);
      }
      const clearPath = (P, skip) => P.every(p => far(p[0], p[1]) >= o.gap - 1 && !placed.some(q => q !== skip && Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2] - 0.4));
      let live = cand;
      for (let tries = 0; placed.length < count && tries < count * 2; tries++) {
        let best = null, score = 2;
        live = live.filter(c => c[2] >= 2);
        live.forEach(c => { const v = Math.min(c[2], c[3]) * c[4]; if (v > score) { score = v; best = c; } });
        if (!best) break;
        const leafy = !twin, x = best[0], y = best[1], r = Math.min(best[2], best[3]) * (0.84 + 0.16 * rand()) * (leafy ? 0.7 : 1), c = [x, y], w = placed.length % 2 ? 1 : -1;
        /* the stem: from the nearest of the vine, or from the rim of a spiral nearer still */
        let A = null, dA = 1e9, src = null;
        main.forEach(p => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < dA) { dA = d; A = p; } });
        placed.forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y) - q[2]; if (d < dA - 1) { dA = d; src = q; A = add(q, unit([x - q[0], y - q[1]]), q[2]); } });
        const toA = unit([A[0] - x, A[1] - y]), a0 = Math.atan2(toA[1], toA[0]) + w * 0.9, u = [Math.cos(a0), Math.sin(a0)], Tn = [-u[1] * w, u[0] * w], En = add(c, u, r);
        const stem = bezier(A, add(En, Tn, -Math.min(Math.hypot(A[0] - En[0], A[1] - En[1]) * 0.6, r * 1.5 + 3)), En, 14);
        const P = stem.slice(), turns = clamp(1.2 + r / 6, 1.5, 2.7), N = Math.ceil(turns * 26);
        for (let i = 1; i <= N; i++) { const q = i / N, a = a0 + w * 2 * Math.PI * turns * q, rad = r * (1 - 0.86 * Math.pow(q, 0.9)); P.push([x + rad * Math.cos(a), y + rad * Math.sin(a)]); }
        best[2] = 0;
        if (dA > 1.5 * r + 7 || !clearPath(stem.slice(1, -1), src)) continue;                 // no way to it: leave the space
        put(P);
        if (twin && r >= 4 && clearPath(stem, src)) {
          const accent = stem.slice(4, 12).map((p, i) => {
            const t = unit([stem[i + 5][0] - p[0], stem[i + 5][1] - p[1]]);
            return add(p, [-t[1], t[0]], w * pen * 1.15 * Math.sin(Math.PI * i / 7));
          });
          if (clearPath(accent, src)) put(accent);
        }
        if (leafy && r >= 2.4) { const a = a0 + w * 1.7, d = [Math.cos(a), Math.sin(a)]; put(drop(add(c, d, r), unit([d[0] + Tn[0] * 0.3, d[1] + Tn[1] * 0.3 - 0.2]), clamp(r * 0.4, 1.4, 3.6), clamp(r * 0.12, 0.4, 1))); }
        placed.push([x, y, r]);
        live.forEach(q => { if (q[2] > 0) q[2] = Math.min(q[2], Math.hypot(q[0] - x, q[1] - y) - r * (leafy ? 1.45 : 1) - 1.3); });
      }
    }
    /* a leaf leans onward and inward, and a little upward, as leaves do */
    function leaf(f, side) {
      const L = clamp(0.32 * f.r, 1.8, 6.5), dir = unit([f.t[0] * side + f.n[0] * 0.9, f.t[1] * side + f.n[1] * 0.9 - 0.25]);
      put(drop(f.v, dir, L, L * 0.28));
      if (L >= 3.6) {
        put(bezier(f.v, add(add(f.v, dir, L * 0.45), [-dir[1], dir[0]], L * 0.08), add(f.v, dir, L * 0.9), 10));
        if (L >= 5.5) {
          const side = [-dir[1], dir[0]];
          for (const t of [0.26, 0.47, 0.65]) {
            const start = add(f.v, dir, L * t);
            for (const sign of [-1, 1]) put([start, add(add(start, dir, L * 0.13), side, sign * L * 0.13)]);
          }
        }
        if (f.r > 13) put(drop(add(f.v, dir, L * 0.28), unit(add(dir, f.n, -0.85)), L * 0.48, L * 0.12));
      }
    }
    /* ---------- a band: one cell repeated along each edge, between two lines, with a piece in each corner ---------- */
    function bands() {
      const S = { roman: [0.45, 16, 1.6], aztec: [0.4, 14, 1.5], beads: [0.22, 7.5, 1] }[o.style], o0 = pen * 0.8, a = E.a, b = E.b;
      /* each edge: from s0 to s1, and the corners at its two ends */
      const all = [['T', -a, a, 'TR', 'TL'], ['L', a, a + b, 'TL', 'BL'], ['B', a + b, 2 * H - a - b, 'BL', 'BR'], ['R', -a - b, -a, 'BR', 'TR']];
      const tall = {}, block = {};
      all.forEach(e => {
        if (!has(e[0])) return;
        let m = 1e6; for (let s = e[1] + 10; s <= e[2] - 10; s += 2) m = Math.min(m, free(s));
        tall[e[0]] = Math.min(S[0] * o.reach, S[1], m - o0);
        [e[3], e[4]].forEach(c => { block[c] = Math.max(block[c] || 0, clamp(tall[e[0]], 0, S[1])); });
      });
      const spot = (s, d) => { const f = E.at(s); return add(f.p, f.n, o0 + d); };
      all.forEach(e => {
        const h = tall[e[0]]; if (h == null) return;
        if (o.mirror && e[0] === 'R') return;
        let s0 = e[1], s1 = e[2];
        if (o.mirror && e[0] === 'T') s0 = 0;
        if (o.mirror && e[0] === 'B') s1 = H;
        const c0 = s0 === e[1] ? block[e[3]] : 0, c1 = s1 === e[2] ? block[e[4]] : 0;
        if (h < 3.5) {
          if (h > 0.5) {
            const n = Math.ceil((s1 - s0) / 14);
            put(Array.from({ length: n * 16 + 1 }, (_, j) =>
              spot(s0 + (s1 - s0 - 0.01) * j / (16 * n), h * 0.7 * Math.sin(Math.PI * j / 16) ** 2)));
          }
          return;
        }
        const from = s0 + c0, len = s1 - c1 - from; if (len < h) return;
        const n = Math.max(1, Math.round(len / (h * S[2]) / (o.mirror && /T|B/.test(e[0]) ? 1 : 2)) * (o.mirror && /T|B/.test(e[0]) ? 1 : 2)), cw = len / n;
        const cell = (i, pts) => pts.map(p => spot(from + (i + p[0]) * cw, p[1] * h));

        if (o.style === 'aztec') for (let i = 0; i < n; i++) {
          if (h >= 7 && (i + 1) % 4 === 2) {
            const center = [[0.12, 0.5], [0.5, 0.12], [0.88, 0.5], [0.5, 0.88], [0.12, 0.5]];
            for (const scale of [1, 0.68, 0.34]) put(cell(i, center.map(([x, y]) =>
              [0.5 + (x - 0.5) * scale, 0.5 + (y - 0.5) * scale])));
            put(cell(i, [[0.05, 0.77], [0.19, 0.77], [0.19, 0.89], [0.36, 0.89]]));
            put(cell(i, [[0.64, 0.11], [0.81, 0.11], [0.81, 0.23], [0.95, 0.23]]));
            continue;
          }
          put(cell(i, [[0, 0.85], [0.25, 0.85], [0.25, 0.62], [0.5, 0.62], [0.5, 0.39], [0.75, 0.39], [0.75, 0.16], [1, 0.16], [1, 0.85]]));
          put(cell(i, [[0.40, 0.12], [0.10, 0.12], [0.10, 0.47], [0.31, 0.47]]));
          if (h >= 7) {
            put(cell(i, [[0.34, 0.73], [0.59, 0.73], [0.59, 0.5], [0.84, 0.5], [0.84, 0.27], [0.93, 0.27]]));
            put(cell(i, [[0.69, 0.7], [0.79, 0.59], [0.89, 0.7], [0.79, 0.81], [0.69, 0.7]]));
          }
        } else if (o.style === 'roman') {
          if (e[0] === 'T' || e[0] === 'B') {
            const arch = (i, rx, rise) => {
              const arc = [[0.5 - rx, 0.85]];
              for (let j = 0; j <= 24; j++) {
                const a = Math.PI * j / 24;
                arc.push([0.5 - rx * Math.cos(a), 0.57 - rise * Math.sin(a)]);
              }
              arc.push([0.5 + rx, 0.85]);
              put(cell(i, arc));
            };
            for (let i = 0; i < n; i++) {
              arch(i, 0.39, 0.45);
              arch(i, 0.28, 0.31);
              put(cell(i, [[0.14, 0.86], [0.86, 0.86]]));
              if (h >= 7) put(cell(i, [[0.45, 0.22], [0.43, 0.09], [0.57, 0.09], [0.55, 0.22]]));
            }
          } else {
            [0.2, 0.35, 0.5, 0.65, 0.8].forEach(v => put([spot(from, v * h), spot(from + len, v * h)]));
            for (const i of [0, n - 1]) put(cell(i, [[0.07, 0.1], [0.18, 0.2], [0.18, 0.8], [0.07, 0.9]]));
          }
        } else {
          /* beads on a string: round ones, larger where the page is fuller, a long one between, and strands that hang inward */
          put([spot(from, h / 2), spot(from + len, h / 2)]);
          for (let i = 0; i < n; i++) {
            const s = from + (i + 0.5) * cw, f = where(s), c = spot(s, h / 2), r = Math.min(cw, h) * 0.5 * (0.5 + 0.42 * f.g);
            if (i % 3 === 1) put([add(c, f.t, -r), add(c, f.n, -r * 0.6), add(c, f.t, r), add(c, f.n, r * 0.6), add(c, f.t, -r)]);
            else {
              put(ring(c, r * 0.85));
              if (r >= 2.4) put(bezier(add(c, f.n, -r * 0.53), add(c, f.t, r * 0.68), add(c, f.n, r * 0.53), 12));
            }
            const hang = Math.min((free(s) - h - o0 - 1) * (0.3 + 0.7 * f.g) * (0.55 + 0.45 * rand()), Math.min(s - e[1], e[2] - s) * 0.8 - h);
            if (i % 2 === 0 && hang > 6 && rand() < 0.5 + 0.5 * o.density * f.g) {
              const end = add(c, f.n, h / 2 + hang - 3), small = clamp(h * 0.16, 0.9, 1.4);
              put([add(c, f.n, r * 0.85), end]);
              for (let d = h / 2 + 3; d < h / 2 + hang - 5; d += 4.5) put(ring(add(c, f.n, d), small, 10));
              put(drop(end, f.n, 3.2, 0.9));
              if (hang > 11) {
                for (const side of [-1, 1]) {
                  const tip = add(add(end, f.t, side * 2.3), f.n, 0.35);
                  put(bezier(add(end, f.n, -3.4), add(tip, f.n, -3.3), tip, 12));
                  put(drop(tip, f.n, 2.4, 0.62));
                }
              }
            }
          }
        }
      });
      // The central ornament hangs below the frieze when the lettering
      // leaves enough room. Check the full footprint before committing it.
      if (has('T') && /^(roman|aztec)$/.test(o.style) && tall.T >= 7) {
        const rise = Math.min(21, most - tall.T - o0 - 2), span = Math.min(R.w * 0.22, rise * 1.7);
        const y = R.y + o0 + tall.T;
        const point = ([u, v]) => [E.cx - u * span, y + v * rise];
        const draw = P => {
          const left = P.map(point);
          put(left);
          if (!o.mirror) out.push(mirrored(left));
        };
        if (rise >= 9 && [-1, 1].every(side => {
          for (let u = 0; u <= span; u += 2) {
            for (let v = 0; v <= rise; v += 2) if (far(E.cx + side * u, y + v) < o.gap + pen) return false;
          }
          return true;
        })) {
          if (o.style === 'roman') {
            draw([[0, 0.08], [0.99, 0.42], [0.99, 0.48], [0, 0.48]]);
            draw([[0, 0.19], [0.70, 0.4], [0, 0.4]]);
            for (const x of [0.24, 0.53, 0.82]) {
              draw([[x - 0.07, 0.52], [x + 0.07, 0.52], [x + 0.045, 0.59],
                [x + 0.035, 0.84], [x + 0.065, 0.88], [x - 0.065, 0.88],
                [x - 0.035, 0.84], [x - 0.045, 0.59], [x - 0.07, 0.52]]);
              draw([[x, 0.62], [x, 0.82]]);
            }
            draw([[0, 0.9], [0.96, 0.9], [0.96, 0.97], [0, 0.97]]);
          } else {
            for (const scale of [1, 0.72, 0.4]) draw([[0, 0.07], [0.28, 0.07], [0.28, 0.22],
              [0.54, 0.22], [0.54, 0.4], [0.75, 0.4], [0.75, 0.57], [0.54, 0.57],
              [0.54, 0.75], [0.28, 0.75], [0.28, 0.93], [0, 0.93]].map(([x, y]) =>
                [x * scale, 0.5 + (y - 0.5) * scale]));
            for (const [x, y] of [[0.47, 0.07], [0.72, 0.25], [0.91, 0.48], [0.72, 0.72], [0.47, 0.91]]) {
              draw([[x - 0.065, y], [x, y - 0.08], [x + 0.065, y], [x, y + 0.08], [x - 0.065, y]]);
            }
          }
        }
      }
      /* the corners: u runs along the top or bottom edge away from the corner, v inward from it */
      [['TL', 1, 1], ['BL', 1, -1], ['TR', -1, 1], ['BR', -1, -1]].forEach(([c, sx, sy]) => {
        const k = block[c]; if (!k || o.mirror && sx < 0) return;
        const x0 = sx > 0 ? R.x + o0 : R.x + R.w - o0, y0 = sy > 0 ? R.y + o0 : R.y + R.h - o0, P = pts => pts.map(p => [x0 + sx * p[0] * k, y0 + sy * p[1] * k]);
        if (k < 3.5) return;
        if (o.style === 'beads') { put(ring(P([[0.5, 0.5]])[0], k * 0.42)); put(ring(P([[0.5, 0.5]])[0], k * 0.16, 10)); return; }
        put(ring(P([[0.5, 0.5]])[0], k * 0.47, 32));
        if (o.style === 'aztec') { put(P([[0.5, 0.11], [0.89, 0.5], [0.5, 0.89], [0.11, 0.5], [0.5, 0.11]])); put(P([[0.5, 0.36], [0.64, 0.5], [0.5, 0.64], [0.36, 0.5], [0.5, 0.36]])); }
        else if (sy > 0) { const m = P([[0.5, 0.5]])[0]; put(curl([m[0], m[1] - k * 0.38], [0, 1], [-sx, 0], k * 0.38, 1.6)); }   // a capital: the scroll of a column
        else put(P([[0, 0.5], [1, 0.5]]));                                                                                        // a base
      });
    }
  }

  /* a line round a box, drawn by hand: it waves a little and its corners are round, so no box is a ruled rectangle */
  function frame(r) {
    const E = edge(r, Math.min(5, r.w / 4, r.h / 4)), n = Math.max(4, Math.round(E.half / 9)) , P = [];
    for (let s = -E.half; s <= E.half + 0.01; s += 0.8) { const f = E.at(s); P.push(add(f.p, f.n, 0.55 - 0.55 * Math.cos(2 * Math.PI * n * s / E.half))); }
    P.push(P[0]);
    return P.map(p => [r2(p[0]), r2(p[1])]);
  }

  /* a flourish for a title, the same on both sides: a swash at each end of the words where there is room beside
     them, or else a rule under them. ink is where the words are, box the box they are in. */
  function title(o) {
    const out = [], ink = o.ink, box = o.box, cx = ink.x + ink.w / 2, both = P => { out.push(P); out.push(P.map(p => [r2(2 * cx - p[0]), p[1]])); };
    const beside = ink.x - box.x - 4, under = box.y + box.h - (ink.y + ink.h), rects = [];
    const fix = P => P.map(p => [r2(p[0]), r2(p[1])]);
    if (beside >= 14) {
      const L = Math.min(beside, 48), y = ink.y + ink.h * 0.55, x1 = ink.x - 4, x0 = x1 - L, amp = clamp(ink.h * 0.16, 1.5, 5), P = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40; P.push([x1 - u * (L - amp * 1.4), y + amp * Math.sin(2 * Math.PI * u) * (1 - 0.3 * u)]); }
      both(fix(P));
      both(fix(curl(P[P.length - 1], [0, -1], [-1, 0], amp * 0.9, 1.3)));
      both(fix(drop([x1 - L * 0.45, y], unit([-0.6, -1]), amp * 1.5, amp * 0.4)));
      rects.push({ x: x0, y: y - amp * 2.6, w: L, h: amp * 4.2 }, { x: 2 * cx - x1, y: y - amp * 2.6, w: L, h: amp * 4.2 });
    } else if (under >= 6) {
      const y = ink.y + ink.h + Math.min(under / 2, 5), L = clamp(ink.w * 0.36, 12, 60), k = Math.min(under * 0.22, 1.8), P = [];
      out.push(fix([[cx, y - k], [cx + k * 1.5, y], [cx, y + k], [cx - k * 1.5, y], [cx, y - k]]));
      for (let i = 0; i <= 24; i++) { const u = i / 24; P.push([cx - k * 2.6 - u * L, y + k * 0.8 * Math.sin(Math.PI * u * 2) * (1 - u)]); }
      both(fix(P));
      both(fix(curl(P[P.length - 1], [0, -1], [-1, 0], k * 1.3, 1.25)));
      rects.push({ x: cx - L - k * 6, y: y - k * 3, w: 2 * L + k * 12, h: k * 5 });
    }
    return { paths: out, rects: rects };
  }

  // Work in the gutter's own axes. Both directions use identical pen paths.
  function separator(vertical, axis, start, end, gap, deco) {
    const pen = profilePen(deco.profile, deco.pen);
    const radius = Math.min(3.6, (gap - pen - 0.3) / 2), half = (end - start) * 0.41;
    if (radius < 0.3 || half < 7) return [];
    const center = (start + end) / 2, paths = [], style = deco.style;
    const point = (u, v) => {
      const p = [r2(axis + u * radius), r2(center + v)];
      return vertical ? p : p.reverse();
    };
    const curve = (n, fn) => paths.push(Array.from({ length: n + 1 }, (_, i) => fn(i / n)));
    const jewel = Math.min(half * 0.24, radius * 1.65);
    const petals = { eden: 5, wildrose: 7, gothic: 4, manuscript: 6, flowers: 5, minaret: 6, compass: 8, guilloche: 9, treasury: 7, cameo: 4 };
    const lobes = petals[style];
    if (lobes) {
      curve(96, t => {
        const a = t * Math.PI * 2, r = 0.69 + 0.28 * Math.cos(lobes * a);
        return point(r * Math.cos(a), jewel * r * Math.sin(a));
      });
      if (radius > pen * 2) paths.push(ring(point(0, 0), radius * 0.24));
    } else if (style === 'aztec') {
      paths.push([point(0, -jewel), point(0.94, 0), point(0, jewel), point(-0.94, 0), point(0, -jewel)]);
    } else {
      for (const s of [-1, 1]) paths.push(bezier(point(0, -jewel), point(s * 1.65, 0), point(0, jewel), 16));
    }
    for (const sign of [-1, 1]) {
      const at = (u, t) => point(sign * u, sign * (jewel + 0.6 + t * (half - jewel - 0.6)));
      const sway = t => 0.37 * Math.sin(2 * Math.PI * t);
      if (style === 'retro' || style === 'treasury') {
        for (const k of [-1, 0, 1]) curve(40, t => at(sway(t) + k * 0.42, t));
      } else if (style === 'celtic' || style === 'loops' || style === 'filigree' || style === 'guilloche') {
        for (const k of [-1, 1]) for (let j = 0; j < 3; j++) {
          const lo = j / 3 + (j && k === 1 ? 0.035 : 0);
          const hi = (j + 1) / 3 - (j < 2 && k === -1 ? 0.035 : 0);
          curve(16, v => {
            const t = lo + (hi - lo) * v;
            return at(k * 0.7 * Math.sin(3 * Math.PI * t), t);
          });
        }
      } else if (style === 'roman' || style === 'aztec') {
        for (let i = 0; i < 4; i++) {
          curve(20, t => at((i % 2 ? -1 : 1) * 0.73 * (style === 'roman'
            ? Math.sin(Math.PI * t) : 1 - Math.abs(2 * t - 1)), (i + t) / 4));
        }
      } else {
        curve(42, t => at(sway(t), t));
        if (style === 'beads') {
          for (let j = 1; j <= 5; j++) paths.push(ring(at(sway(j / 6), j / 6), Math.min(radius * 0.48, half / 21)));
        } else if (style === 'eagle' || style === 'quill') {
          for (let j = 1; j < 9; j++) {
            const t = j / 10;
            for (const s of [-1, 1]) paths.push(bezier(at(sway(t), t), at(s * 0.8, t + 0.03), at(s * 0.9, t + 0.09), 8));
          }
        } else {
          for (const t of [0.25, 0.67]) {
            const s = t < 0.5 ? -1 : 1;
            const tip = at(s * 0.87, t + 0.17);
            paths.push(bezier(at(sway(t), t), at(s, t), tip, 14));
            paths.push(bezier(at(sway(t), t), at(0, t + 0.17), tip, 14));
          }
        }
      }
      const tip = point(0, sign * (half + 0.9));
      paths.push(ring(tip, Math.min(radius * 0.3, 0.6), 12));
    }
    return paths;
  }

  function dividers(panels, deco, obstacles = []) {
    const paths = [];
    for (const vertical of [true, false]) {
      const [x, y, w, h] = vertical ? ['x', 'y', 'w', 'h'] : ['y', 'x', 'h', 'w'];
      for (const a of panels) for (const b of panels) {
        const left = a[x] + a[w], gap = b[x] - left;
        if (gap <= 0 || gap > 20) continue;
        const start = Math.max(a[y], b[y]), end = Math.min(a[y] + a[h], b[y] + b[h]);
        if (end - start < 18) continue;
        if ([...panels, ...obstacles].some(t => t !== a && t !== b && t[x] < b[x] - 0.1 &&
          t[x] + t[w] > left + 0.1 && t[y] < end && t[y] + t[h] > start)) continue;
        paths.push(...separator(vertical, left + gap / 2, start, end, gap, deco));
      }
    }
    return paths;
  }

  const KitFlourish = { GARDENS, dividers, build: build, title: title, frame: frame, VINES: /^(flowers|leaves|loops)$/, ORNAMENTS, PROFILES, profilePen, GRADIENTS: GRADIENTS, PLATES, STYLES: { none: 'None', ...GARDENS, ...PLATES, flowers: 'Rose and scrolling vines', celtic: 'Celtic ribbon knot', retro: '1970s coach stripes', guilloche: 'Engraved guilloche', leaves: 'Vine and leaves', loops: 'Twisting vines and spirals', roman: 'Roman arches and columns', aztec: 'Aztec steps', beads: 'Strings of beads' },
    FROM: { all: 'All four edges', top: 'The top, hanging', bottom: 'The bottom, growing up', sides: 'The two sides', topsides: 'The top and the sides', topbottom: 'The top and the bottom' },
    FULL: { corners: 'In the corners', middle: 'In the middle of each side', top: 'At the top', bottom: 'At the bottom', sides: 'At the sides', even: 'The same all round' } };
  if (typeof window !== 'undefined') window.KitFlourish = KitFlourish;
  /* signs to start from, each with a decoration; the words sit in the middle and leave the edges to it */
  if (typeof window !== 'undefined' && window.KIT_PRESETS) {
    const sign = (id, name, big, small, deco, tall) => {
      const W = tall ? 215.9 : 279.4, H = tall ? 279.4 : 215.9, w = W - (tall ? 76 : 120), x = (W - w) / 2, y = H * (tall ? 0.34 : 0.3);
      window.KIT_PRESETS.push({ id: 'deco-' + id, name: name, group: 'Decorated signs', design: { orient: tall ? 'portrait' : 'landscape', pw: W, ph: H, tone: 'black', font: 'solid', line: 0.35,
        deco: Object.assign({ reach: 34, gap: 9, density: 1.1, loops: 0.45, pen: /^(roman|aztec|beads)$/.test(deco.style) ? 0.8 : 0.6, mirror: true, full: 'corners', from: 'all', seed: 3 }, deco),
        tiles: [{ type: 'text', x: x, y: y, w: w, h: H * 0.24, text: big, nib: 3, role: 'quote' }, { type: 'text', x: x + w * 0.1, y: y + H * 0.25, w: w * 0.8, h: H * 0.1, text: small, nib: 1.5, role: 'by' }] } });
    };
    const styles = Object.keys(PLATES);
    const titles = ['The Garden', 'Master Penman', 'Certificate', 'Illumination', 'In Recognition', 'With Honour', 'Our Mission', 'True North'];
    styles.forEach((style, i) => sign(style, PLATES[style], titles[i], 'The art of fine writing',
      { style, reach: 40, pen: 0.48, full: 'even', gap: 4, from: style === 'signature' ? 'topbottom' : 'all' }));
    Object.entries(GARDENS).forEach(([style, name], i) => {
      sign(style, name, name, 'The botanical collection', { style, reach: 43, pen: 0.46, full: 'even', seed: 17 + i });
    });
    // Keep the original sign links and update their artwork.
    sign('thanks', 'Thank you, with a flourish', 'Thank You', 'for coming', { style: 'filigree' });
    sign('fiesta', 'Fiesta', 'Fiesta', 'Music and dancing', { style: 'eden' });
    sign('market', 'Bead market', 'Bead Market', 'Open every Sunday', { style: 'manuscript' });
    sign('garden', 'Garden party', 'Garden Party', 'Saturday at four', { style: 'flowers', title: true, reach: 42, full: 'even' });
    sign('welcome', 'Welcome, in bloom', 'Welcome', 'to our home', { style: 'flowers', from: 'topsides', full: 'top', seed: 11, reach: 38 }, true);
    sign('knot', 'Celtic ribbon plaque', 'Fáilte', 'A warm welcome', { style: 'celtic', reach: 34, full: 'even' });
    sign('coach', 'Scenic route', 'Scenic Route', 'Take the long way', { style: 'retro', reach: 36, full: 'even', mirror: false });
    sign('engraving', 'Engraved certificate', 'Certificate', 'With distinction', { style: 'guilloche', reach: 34, full: 'even', pen: 0.45 });
    sign('ivy', 'Reading room', 'Reading Room', 'Quiet, please', { style: 'leaves', from: 'top', full: 'even', reach: 44, density: 1.4 });
    sign('joy', 'Joy, with swashes', 'Joy', 'to the world', { style: 'leaves', from: 'topbottom', full: 'sides', title: true, reach: 40, loops: 0.6, seed: 21 });
    sign('forum', 'The forum', 'The Forum', 'Debate at noon', { style: 'roman', from: 'topsides', reach: 42 });
  }
  if (typeof module !== 'undefined') module.exports = KitFlourish;
})();
