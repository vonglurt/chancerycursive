/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Chancery Cursive Practice Kit: the decoration layer of the page designer.

   Pen paths only: every line here is the path of the middle of a broad nib, in page millimeters with y running
   down. The designer (js/poster.js) inks them with the same nib, held at 45 degrees, as the letters.

   KitFlourish.build(o) grows a decoration from the edges of the page into its white space:
     o.w, o.h      the page
     o.root        {x, y, w, h}: where it grows from, the margin of the page or the inside of its border
     o.rects       [{x, y, w, h}]: what is already on the page. This is the mask: nothing comes nearer than o.gap
     o.style       flowers | leaves | loops    a vine along the edge: one line that joins all it carries
                   roman | aztec | beads       a band built of one cell, repeated, with a piece for each corner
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

  function build(o) {
    const out = [], R = o.root, rand = rng(o.seed || 1), pen = o.pen || 1, band = /^(roman|aztec|beads)$/.test(o.style);
    if (!o.style || o.style === 'none' || R.w < 40 || R.h < 40) return out;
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
      const wave = H / Math.max(1, Math.round(H / 46)), heads = [], obs = [], main = [], twin = o.style === 'loops';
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
            if (o.style === 'flowers' && f.r >= 9 && rand() < 0.62) flower(f, heads); else if (f.r >= 2.5) { leaf(f, side); side = -side; }
          }
          s += step * (0.7 + 0.6 * rand());
        }
      });
      heads.forEach(h => obs.push([h[0], h[1], h[2] + 0.8]));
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
        const leafy = !twin && o.style !== 'flowers' || !twin && Math.min(best[2], best[3]) < 5.5, x = best[0], y = best[1], r = Math.min(best[2], best[3]) * (0.84 + 0.16 * rand()) * (leafy ? 0.7 : 1), c = [x, y], w = placed.length % 2 ? 1 : -1;
        /* the stem: from the nearest of the vine, or from the rim of a spiral nearer still */
        let A = null, dA = 1e9, src = null;
        main.forEach(p => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < dA) { dA = d; A = p; } });
        placed.forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y) - q[2]; if (d < dA - 1) { dA = d; src = q; A = add(q, unit([x - q[0], y - q[1]]), q[2]); } });
        const toA = unit([A[0] - x, A[1] - y]), a0 = Math.atan2(toA[1], toA[0]) + w * 0.9, u = [Math.cos(a0), Math.sin(a0)], Tn = [-u[1] * w, u[0] * w], En = add(c, u, r);
        const stem = bezier(A, add(En, Tn, -Math.min(Math.hypot(A[0] - En[0], A[1] - En[1]) * 0.6, r * 1.5 + 3)), En, 14);
        const P = stem.slice(), bloom = o.style === 'flowers' && !leafy, turns = bloom ? 1.2 : clamp(1.2 + r / 6, 1.5, 2.7), N = Math.ceil(turns * 26);
        for (let i = 1; i <= N; i++) { const q = i / N, a = a0 + w * 2 * Math.PI * turns * q, rad = r * (1 - (bloom ? 0.55 : 0.86) * Math.pow(q, 0.9)); P.push([x + rad * Math.cos(a), y + rad * Math.sin(a)]); }
        best[2] = 0;
        if (dA > 1.5 * r + 7 || !clearPath(stem.slice(1, -1), src)) continue;                 // no way to it: leave the space
        put(P);
        if (bloom) for (let i = 0; i < 5; i++) { const a = a0 + i * 2 * Math.PI / 5, d = [Math.cos(a), Math.sin(a)]; put(drop(add(c, d, r * 0.05), d, r * 0.36, r * 0.11)); }
        else if (leafy && r >= 2.4) { const a = a0 + w * 1.7, d = [Math.cos(a), Math.sin(a)]; put(drop(add(c, d, r), unit([d[0] + Tn[0] * 0.3, d[1] + Tn[1] * 0.3 - 0.2]), clamp(r * 0.4, 1.4, 3.6), clamp(r * 0.12, 0.4, 1))); }
        placed.push([x, y, r]);
        live.forEach(q => { if (q[2] > 0) q[2] = Math.min(q[2], Math.hypot(q[0] - x, q[1] - y) - r * (leafy ? 1.45 : 1) - 1.3); });
      }
    }
    /* a leaf leans onward and inward, and a little upward, as leaves do */
    function leaf(f, side) {
      const L = clamp(0.32 * f.r, 1.8, 6.5), dir = unit([f.t[0] * side + f.n[0] * 0.9, f.t[1] * side + f.n[1] * 0.9 - 0.25]);
      put(drop(f.v, dir, L, L * 0.28));
    }
    /* a flower stands away from the edge, almost square to it, on a stem from the vine; on the sides it tips upward */
    function flower(f, heads) {
      const lean = 0.32 * (1 - Math.abs(f.n[1])), D = unit([f.n[0], f.n[1] - lean]);
      let len = f.r * (0.62 + 0.36 * rand()) - (pen * 0.8 + Math.min(0.16 * f.r, 5)), hr, tip;
      for (let i = 0; i < 5; i++) {
        hr = clamp(len * 0.3, 1.8, 5.2); tip = add(f.v, D, len);
        if (far(tip[0], tip[1]) >= o.gap + hr * 1.5 - 1 && !heads.some(h => Math.hypot(h[0] - tip[0], h[1] - tip[1]) < h[2] + hr + 1)) break;
        len *= 0.78; tip = null;
      }
      if (!tip || len < 5) { leaf(f, rand() < 0.5 ? 1 : -1); return; }
      heads.push([tip[0], tip[1], hr]);
      if (o.mirror) heads.push([2 * E.cx - tip[0], tip[1], hr]);
      const bend = (rand() - 0.5) * len * 0.5, mid = add(add(f.v, f.n, len * 0.5), f.t, bend);
      put(bezier(f.v, mid, add(tip, D, -hr * 0.25), 12));
      if (len > 13) { const m = bezier(f.v, mid, tip, 12)[6]; put(drop(m, unit([f.t[0] + D[0] * 0.8, f.t[1] + D[1] * 0.8 - 0.2]), len * 0.2, len * 0.055)); }
      const a0 = Math.atan2(D[1], D[0]);
      if (hr >= 3) for (let i = 0; i < 5; i++) { const a = a0 + i * 2 * Math.PI / 5, d = [Math.cos(a), Math.sin(a)]; put(drop(add(tip, d, hr * 0.14), d, hr, hr * 0.3)); }
      else [-0.62, 0, 0.62].forEach(da => { const d = [Math.cos(a0 + da), Math.sin(a0 + da)]; put(drop(tip, d, hr * (da ? 1.15 : 1.45), hr * 0.3)); });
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
        if (h < 3.5) { put([spot(s0, 0), spot(s1 - 0.01, 0)]); return; }
        const from = s0 + c0, len = s1 - c1 - from; if (len < h) return;
        const n = Math.max(1, Math.round(len / (h * S[2]) / (o.mirror && /T|B/.test(e[0]) ? 1 : 2)) * (o.mirror && /T|B/.test(e[0]) ? 1 : 2)), cw = len / n;
        const cell = (i, pts) => pts.map(p => spot(from + (i + p[0]) * cw, p[1] * h));
        if (o.style !== 'beads') { put([spot(from, 0), spot(from + len, 0)]); put([spot(from, h), spot(from + len, h)]); }
        if (o.style === 'aztec') for (let i = 0; i < n; i++) {
          put(cell(i, [[0, 0.85], [0.25, 0.85], [0.25, 0.62], [0.5, 0.62], [0.5, 0.39], [0.75, 0.39], [0.75, 0.16], [1, 0.16], [1, 0.85]]));
          put(cell(i, [[0.42, 0.16], [0.1, 0.16], [0.1, 0.45], [0.3, 0.45]]));
        } else if (o.style === 'roman') {
          if (e[0] === 'T') for (let i = 0; i < n; i++) put(cell(i, [[0, 0.82], [0, 0.18], [0.75, 0.18], [0.75, 0.6], [0.5, 0.6], [0.5, 0.4], [0.25, 0.4], [0.25, 0.82], [1, 0.82]]));
          else [0.2, 0.4, 0.6, 0.8].slice(e[0] === 'B' ? 2 : 0, e[0] === 'B' ? 3 : 4).forEach(v => put([spot(from, v * h), spot(from + len, v * h)]));   // the flutes of a shaft; the bottom is a plain step
        } else {
          /* beads on a string: round ones, larger where the page is fuller, a long one between, and strands that hang inward */
          put([spot(from, h / 2), spot(from + len, h / 2)]);
          for (let i = 0; i < n; i++) {
            const s = from + (i + 0.5) * cw, f = where(s), c = spot(s, h / 2), r = Math.min(cw, h) * 0.5 * (0.5 + 0.42 * f.g);
            if (i % 3 === 1) put([add(c, f.t, -r), add(c, f.n, -r * 0.6), add(c, f.t, r), add(c, f.n, r * 0.6), add(c, f.t, -r)]); else put(ring(c, r * 0.85));
            const hang = Math.min((free(s) - h - o0 - 1) * (0.3 + 0.7 * f.g) * (0.55 + 0.45 * rand()), Math.min(s - e[1], e[2] - s) * 0.8 - h);
            if (i % 2 === 0 && hang > 6 && rand() < 0.5 + 0.5 * o.density * f.g) {
              const end = add(c, f.n, h / 2 + hang - 3), small = clamp(h * 0.16, 0.9, 1.4);
              put([add(c, f.n, r * 0.85), end]);
              for (let d = h / 2 + 3; d < h / 2 + hang - 5; d += 4.5) put(ring(add(c, f.n, d), small, 10));
              put(drop(end, f.n, 3.2, 0.9));
            }
          }
        }
      });
      /* the corners: u runs along the top or bottom edge away from the corner, v inward from it */
      [['TL', 1, 1], ['BL', 1, -1], ['TR', -1, 1], ['BR', -1, -1]].forEach(([c, sx, sy]) => {
        const k = block[c]; if (!k || o.mirror && sx < 0) return;
        const x0 = sx > 0 ? R.x + o0 : R.x + R.w - o0, y0 = sy > 0 ? R.y + o0 : R.y + R.h - o0, P = pts => pts.map(p => [x0 + sx * p[0] * k, y0 + sy * p[1] * k]);
        if (k < 3.5) return;
        if (o.style === 'beads') { put(ring(P([[0.5, 0.5]])[0], k * 0.42)); put(ring(P([[0.5, 0.5]])[0], k * 0.16, 10)); return; }
        put(P([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]));
        if (o.style === 'aztec') { put(P([[0.22, 0.22], [0.78, 0.22], [0.78, 0.78], [0.22, 0.78], [0.22, 0.22]])); put(P([[0.5, 0.36], [0.64, 0.5], [0.5, 0.64], [0.36, 0.5], [0.5, 0.36]])); }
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

  const KitFlourish = { build: build, title: title, frame: frame, VINES: /^(flowers|leaves|loops)$/, GRADIENTS: GRADIENTS, STYLES: { none: 'None', flowers: 'Vine and flowers', leaves: 'Vine and leaves', loops: 'Twisting vines and spirals', roman: 'Roman columns', aztec: 'Aztec steps', beads: 'Strings of beads' },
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
    sign('garden', 'Garden party', 'Garden Party', 'Saturday at four', { style: 'flowers', title: true });
    sign('welcome', 'Welcome, in bloom', 'Welcome', 'to our home', { style: 'flowers', from: 'topsides', full: 'top', seed: 11 }, true);
    sign('ivy', 'Reading room', 'Reading Room', 'Quiet, please', { style: 'leaves', from: 'top', full: 'even', reach: 44, density: 1.4 });
    sign('thanks', 'Thank you, with a flourish', 'Thank You', 'for coming', { style: 'loops', loops: 0.9, full: 'corners', reach: 46, title: true, seed: 5 });
    sign('forum', 'The forum', 'The Forum', 'Debate at noon', { style: 'roman', from: 'topsides', reach: 30 });
    sign('fiesta', 'Fiesta', 'Fiesta', 'Music and dancing', { style: 'aztec', reach: 30 });
    sign('market', 'Bead market', 'Bead Market', 'Open every Sunday', { style: 'beads', full: 'top', reach: 50, density: 1.5, from: 'topsides', seed: 8 });
  }
  if (typeof module !== 'undefined') module.exports = KitFlourish;
})();
