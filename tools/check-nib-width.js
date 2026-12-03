/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Check that the kit draws every letter exactly as wide as the nib, its inline included.
   It runs the nib geometry from js/kit.js on two straight test strokes per pen:
     broad: the pen pulled square to the nib's edge, the widest a stroke can be (should measure 1 nib)
     hair:  the pen pulled along the nib's edge, the thinnest (should measure the nib's thickness)
   and measures the outer edge, and the white left inside the inline, from the polygons themselves.
   Usage: node tools/check-nib-width.js        (exits 1 if a broad stroke is not the nib's width) */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const ClipperLib = require(path.join(root, 'js', 'vendor', 'clipper.js'));
const src = fs.readFileSync(path.join(root, 'js', 'kit.js'), 'utf8');
const a0 = src.indexOf('  /* ---------------- the nib'), a1 = src.indexOf('  function bounds(g) {', a0);
if (a0 < 0 || a1 < 0) { console.error('check-nib-width: the nib section of js/kit.js has moved'); process.exit(2); }
const S = { angle: 45, trace: 'inline', modelLook: 'inline', slant: 7, wscale: 1 };
const C = { ghost: '#c4c4c4', wire: '#a8a8a8', ink: '#000000' };
const r2 = n => Math.round(n * 100) / 100;
const K = new Function('S', 'C', 'r2', 'window', src.slice(a0, a1) +
  '; return { nibHulls, union, inset, CS, WIRE, MODEL_WIRE, NIB_THICK };')(S, C, r2, { ClipperLib });

const a = S.angle * Math.PI / 180, edge = [Math.cos(a), -Math.sin(a)], square = [Math.sin(a), Math.cos(a)];
/* where the line s -> s * dir crosses the outlines, sorted; the outer width is the span from first to last */
function span(paths, dir) {
  const ts = [];
  paths.forEach(H => H.forEach((p, i) => {
    const q = H[(i + 1) % H.length], ax = p.X / K.CS, ay = p.Y / K.CS, ex = q.X / K.CS - ax, ey = q.Y / K.CS - ay;
    const den = dir[0] * ey - dir[1] * ex;
    if (Math.abs(den) < 1e-12) return;
    const s = (ax * ey - ay * ex) / den, t = (ax * dir[1] - ay * dir[0]) / den;
    if (t >= 0 && t < 1) ts.push(s);
  }));
  ts.sort((x, y) => x - y);
  return ts.length > 1 ? ts[ts.length - 1] - ts[0] : 0;
}
let bad = 0;
const rows = [['pen', 'stroke', 'outer edge', 'nib', 'white inside trace', 'white inside model']];
[1.5, 2, 2.5, 3, 4].forEach(u => [['broad', square, edge, u], ['hair', edge, square, K.NIB_THICK * u]].forEach(([kind, dir, across, want]) => {
  const P = []; for (let i = 0; i <= 20; i++) { const s = -6 + 12 * i / 20; P.push([s * dir[0], s * dir[1]]); }
  const U = K.union(K.nibHulls(P, u)), outer = span(U, across);
  const inT = span(K.inset(U, K.WIRE), across), inM = span(K.inset(U, K.MODEL_WIRE), across);
  if (Math.abs(outer - want) > 0.005) bad++;
  rows.push([u.toFixed(1) + ' mm', kind, outer.toFixed(3) + ' mm', want.toFixed(3) + ' mm', inT.toFixed(3) + ' mm', inM.toFixed(3) + ' mm']);
}));
rows.forEach(r => console.log(r.map((c, i) => String(c).padEnd(i ? 20 : 8)).join('')));
console.log(bad ? 'FAIL: ' + bad + ' stroke(s) not as wide as the nib' : 'OK: every broad stroke is the nib\'s width, edge to edge; the inline sits inside it');
process.exit(bad ? 1 : 0);
