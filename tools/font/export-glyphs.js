/* SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
   Print the kit's stroke and letter data (js/letters.js) as JSON, for build_fonts.py.
   Usage: node tools/font/export-glyphs.js > glyphs.json */
const path = require('path');
global.window = {};
require(path.join(__dirname, '..', '..', 'js', 'letters.js'));
const K = window.KIT;
const glyphs = {};
Object.keys(K.glyphs).forEach(ch => { glyphs[ch] = { w: K.glyphs[ch].w, s: K.glyphs[ch].s }; });
process.stdout.write(JSON.stringify({ strokes: K.strokes, glyphs: glyphs }, null, 1));
