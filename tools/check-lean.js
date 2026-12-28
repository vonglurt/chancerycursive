/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Compile every Lean program printed on the kit's templates (js/compare.js), exactly as printed.
   Usage: node tools/check-lean.js [path to lean]     needs Lean 4 (https://lean-lang.org); no Mathlib */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
global.window = {};
['letters', 'symbols', 'quotes', 'math', 'presets', 'giants', 'compare'].forEach(f => require(path.join(__dirname, '..', 'js', f + '.js')));
const P = window.KIT_LEAN, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-lean-')), file = path.join(dir, 'Kit.lean');
/* what the pages leave out: F is a field. Each program stands in a namespace of its own */
let src = 'open Lean.Grind\nset_option linter.all false\n';
const at = P.map((p, i) => { const line = src.split('\n').length; src += 'namespace P' + i + '\nvariable {F : Type} [Field F]\n' + p.code + '\nend P' + i + '\n'; return line; });
fs.writeFileSync(file, src);
const r = spawnSync(process.argv[2] || 'lean', [file], { encoding: 'utf8' });
fs.rmSync(dir, { recursive: true });
if (r.error) { console.error('check-lean: ' + r.error.message); process.exit(2); }
const out = (r.stdout + r.stderr).split('\n').filter(Boolean), bad = new Set();
out.forEach(l => { const m = l.match(/Kit\.lean:(\d+):\d+: (error|warning)/); if (m) { let i = at.length - 1; while (i > 0 && at[i] > +m[1]) i--; bad.add(P[i].id); } });
if (r.status || bad.size) { console.log(out.join('\n')); console.log('do not compile cleanly: ' + [...bad].join(', ')); process.exit(1); }
console.log(P.length + ' Lean programs compile, with no errors and no "sorry"');
