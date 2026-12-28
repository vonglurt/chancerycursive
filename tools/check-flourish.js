/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Check the decoration layer (js/flourish.js): for every style, edge choice and gradient, on pages with words in
   different places, nothing is drawn off the page or nearer the words than it should be, the mirrored kind is the
   same on both sides, and the same seed gives the same pattern.   Usage: node tools/check-flourish.js */
const F = require('../js/flourish.js');
const pages = [
  { name: 'words in the middle', w: 279.4, h: 215.9, rects: [{ x: 70, y: 60, w: 140, h: 90 }] },
  { name: 'tall, words low', w: 215.9, h: 279.4, rects: [{ x: 30, y: 150, w: 156, h: 100 }] },
  { name: 'three parts', w: 279.4, h: 215.9, rects: [{ x: 40, y: 40, w: 60, h: 130 }, { x: 110, y: 40, w: 60, h: 130 }, { x: 180, y: 40, w: 60, h: 130 }] },
  { name: 'a full page', w: 279.4, h: 215.9, rects: [{ x: 10, y: 10, w: 259.4, h: 195.9 }] },
  { name: 'an empty page', w: 279.4, h: 215.9, rects: [] }
];
let bad = 0, runs = 0, least = 1e9;
const fail = (...a) => { bad++; if (bad < 20) console.log('FAIL', ...a); };
const far = (p, r) => Math.hypot(Math.max(r.x - p[0], 0, p[0] - r.x - r.w), Math.max(r.y - p[1], 0, p[1] - r.y - r.h));
for (const pg of pages) for (const style of Object.keys(F.STYLES)) for (const from of Object.keys(F.FROM)) for (const full of Object.keys(F.FULL)) for (const mirror of [true, false]) {
  const o = Object.assign({ root: { x: 7, y: 7, w: pg.w - 14, h: pg.h - 14 }, style, from, full, mirror, reach: 34, gap: 8, density: 1.2, loops: 0.6, pen: 1, seed: 7 }, pg);
  const t0 = Date.now(), A = F.build(o), ms = Date.now() - t0; runs++;
  const tag = [pg.name, style, from, full, mirror ? 'mirrored' : 'free'].join(' / ');
  if (style === 'none') { if (A.length) fail(tag, 'drew something'); continue; }
  if (ms > 1500) fail(tag, 'slow', ms);
  if (JSON.stringify(A) !== JSON.stringify(F.build(o))) fail(tag, 'not the same twice');
  if (pg.name === 'an empty page' && !A.length) fail(tag, 'drew nothing');
  let near = 1e9;
  for (const P of A) for (const p of P) {
    if (!(p[0] >= 6 && p[0] <= pg.w - 6 && p[1] >= 6 && p[1] <= pg.h - 6)) { fail(tag, 'off the page', p); break; }
    for (const r of pg.rects) near = Math.min(near, far(p, r));
  }
  /* on a full page there is no room: only a line at the margin is allowed. Elsewhere all keeps well away */
  if (pg.name !== 'a full page' && near < o.gap - 2.5) fail(tag, 'too near the words', near.toFixed(1));
  if (pg.name === 'a full page' && A.some(P => P.some(p => far(p, pg.rects[0]) === 0 && Math.min(p[0] - 10, p[1] - 10, pg.w - 10 - p[0], pg.h - 10 - p[1]) > 2.5))) fail(tag, 'grew over a full page');
  if (pg.rects.length && pg.name !== 'a full page') least = Math.min(least, near);
  if (mirror) {
    const same = (P, Q) => P.length === Q.length && P.every((p, i) => Math.abs(pg.w - p[0] - Q[i][0]) < 0.03 && Math.abs(p[1] - Q[i][1]) < 0.03);
    if (!A.every(P => A.some(Q => same(P, Q)))) fail(tag, 'the two sides differ');
  }
}
// A full-page heading can interrupt several nested tracks at once.
const plaque = { w: 279.4, h: 215.9, root: { x: 7, y: 7, w: 265.4, h: 201.9 },
  rects: [{ x: 105, y: 12, w: 65, h: 43 }], reach: 60, gap: 8, pen: 0.6,
  from: 'all', full: 'even', density: 1, loops: 0.6, mirror: true, seed: 3 };
for (const style of Object.keys(F.STYLES).filter(s => F.ORNAMENTS.test(s))) {
  const one = F.build({ ...plaque, style, layers: 1 });
  const four = F.build({ ...plaque, style, layers: 4 });
  if (!one.length || !four.length || JSON.stringify(one) === JSON.stringify(four)) fail(style, 'nested bands missing');
  for (const P of four) for (const p of P) {
    const { x, y, w, h } = plaque.root;
    const depth = Math.min(p[0] - x, x + w - p[0], p[1] - y, y + h - p[1]);
    if (depth > plaque.reach || far(p, plaque.rects[0]) < plaque.gap + plaque.pen / 2) {
      fail(style, 'nested band exceeded reach or ink clearance', p);
      break;
    }
  }
  if (!F.build({ ...plaque, style, layers: 4, reach: 8, pen: 3 }).length) fail(style, 'no fallback for shallow reach');
}
const triptych = { ...plaque, gap: 4, reach: 30, mirror: false, rects: [
  { x: 18, y: 11, w: 72, h: 183 }, { x: 104, y: 31, w: 70, h: 137 },
  { x: 189, y: 11, w: 72, h: 183 }
] };
const depthIn = ([x, y], r) => Math.min(x - r.x, r.x + r.w - x, y - r.y, r.y + r.h - y);
for (const style of Object.keys(F.STYLES).filter(s => s !== 'none')) {
  for (const [profile, maximum] of [['fine', 3], ['thin', 7], ['expanding', 30]]) {
    const pen = F.profilePen(profile, triptych.pen);
    const paths = F.build({ ...triptych, style, profile });
    if (!paths.length) fail(style, profile, 'no fitted border');
    let deepest = 0;
    for (const path of paths) for (const [i, p] of path.entries()) {
      const depth = depthIn(p, triptych.root);
      deepest = Math.max(depth, deepest);
      const q = i ? [(p[0] + path[i - 1][0]) / 2, (p[1] + path[i - 1][1]) / 2] : p;
      if (depth < 0 || depth + pen / 2 > maximum + 0.02 ||
        triptych.rects.some(r => Math.min(far(p, r), far(q, r)) < triptych.gap + pen / 2 - 0.02)) {
        fail(style, profile, 'fitted ornament exceeded its depth or clearance', p);
        break;
      }
    }
    if (profile === 'expanding' && deepest <= 7) fail(style, profile, 'did not expand into the free margin');
  }
}
// Two columns above a full-width panel need both directions at once.
const panels = [{ x: 0, y: 0, w: 60, h: 55 }, { x: 65, y: 0, w: 60, h: 55 },
  { x: 0, y: 60, w: 125, h: 60 }];
for (const style of Object.keys(F.STYLES).filter(s => s !== 'none')) {
  const deco = { style, pen: 0.6, profile: 'full' };
  const lines = F.dividers(panels, deco);
  if (!lines.some(P => P.every(([x]) => x > 60 && x < 65)) ||
      !lines.some(P => P.every(([, y]) => y > 55 && y < 60))) fail(style, 'missing gutter ornament');
  if (lines.some(P => P.some(p => panels.some(r => far(p, r) < 0.3)))) fail(style, 'separator touched a panel');
  if (F.dividers(panels, deco, [{ x: 0, y: 0, w: 125, h: 120 }]).length) fail(style, 'blocked gutter');
}
const t = F.title({ ink: { x: 100, y: 20, w: 80, h: 20 }, box: { x: 20, y: 14, w: 240, h: 32 } }), u = F.title({ ink: { x: 22, y: 20, w: 236, h: 20 }, box: { x: 20, y: 14, w: 240, h: 40 } });
if (t.paths.length < 4 || u.paths.length < 3) fail('title flourish missing');
for (const P of t.paths.concat(u.paths)) for (const p of P) if (p[0] > 100 && p[0] < 180 && p[1] > 20 && p[1] < 40 && P.length) { fail('title flourish over its words', p); break; }
console.log(bad ? bad + ' problems in ' + runs + ' patterns' : 'OK: ' + runs + ' patterns; nothing nearer the words than ' + least.toFixed(1) + ' mm with 8 mm asked for');
process.exit(bad ? 1 : 0);
