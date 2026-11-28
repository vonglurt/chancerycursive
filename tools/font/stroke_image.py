#!/usr/bin/env python3
# SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
"""
Draw the 14 numbered pen strokes as one SVG for the README: each stroke inked by the same nib sweep as the
font, on the 4 / 5 / 4 guides, with a ring where the nib starts and an arrowhead for the direction of pull.
Usage: node tools/font/export-glyphs.js > /tmp/glyphs.json
       python3 tools/font/stroke_image.py /tmp/glyphs.json docs/images/strokes.svg
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from build_fonts import NIB, SLANT, flatten, glyph_contours, parse

S = 11.0                       # svg units per nib
CELL_W, COLS = 132, 7
TOP_PAD, BADGE = 14, 22        # space above the badge, badge height
ZONE_TOP = 9.6                 # nibs above the baseline shown in a cell
ZONE_BOT = 4.6                 # nibs below
NAME_H = 30


def main():
    data = json.load(open(sys.argv[1]))
    strokes = data['strokes']
    t = math.tan(math.radians(SLANT))
    zone_h = (ZONE_TOP + ZONE_BOT) * S
    cell_h = TOP_PAD + BADGE + 8 + zone_h + NAME_H
    rows = math.ceil(len(strokes) / COLS)
    W, H = CELL_W * COLS + 24, cell_h * rows + 16
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" font-family="Helvetica, Arial, sans-serif">' % (W, H, W, H),
           '<rect width="%d" height="%d" fill="#ffffff"/>' % (W, H)]
    for i, (n, st) in enumerate(sorted(strokes.items(), key=lambda kv: int(kv[0]))):
        col, row = i % COLS, i // COLS
        x0, y0 = 12 + col * CELL_W, 8 + row * cell_h
        base = y0 + TOP_PAD + BADGE + 8 + ZONE_TOP * S
        # guides: ascender dashed, waist and baseline solid, descender dotted
        gx0, gx1 = x0 + 8, x0 + CELL_W - 8
        for y, style in ((9, 'stroke="#bdbdbd" stroke-dasharray="4 3"'), (5, 'stroke="#a0a0a0"'), (0, 'stroke="#6b6b6b"'), (-4, 'stroke="#bdbdbd" stroke-dasharray="1 3"')):
            out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke-width="0.8" %s/>' % (gx0, base - y * S, gx1, base - y * S, style))
        # the stroke, centered in its cell
        contours = glyph_contours({'s': [[int(n), st['d']]]})
        xs = [p[0] for c in contours for p in c]
        cx = x0 + CELL_W / 2 - (min(xs) + max(xs)) / 2 / NIB * S
        X = lambda ux: cx + ux * S
        Y = lambda uy: base - uy * S
        d = ''.join('M' + 'L'.join('%.1f %.1f' % (X(p[0] / NIB), Y(p[1] / NIB)) for p in c) + 'Z' for c in contours)
        out.append('<path d="%s" fill="#000000" fill-rule="nonzero"/>' % d)
        # start ring and an arrowhead past the end, along the last direction of pull
        P = [(x + y * t, y) for x, y in flatten(parse(st['d']))]
        sx, sy = P[0]
        out.append('<circle cx="%.1f" cy="%.1f" r="3.4" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>' % (X(sx), Y(sy)))
        ex, ey = P[-1]
        k = max(1, len(P) // 6)
        tx, ty = ex - P[-1 - k][0], ey - P[-1 - k][1]
        L = math.hypot(tx, ty) or 1
        tx, ty = tx / L, ty / L
        tipx, tipy = ex + tx * 1.25, ey + ty * 1.25
        bx, by = tipx - tx * 0.9, tipy - ty * 0.9
        nx, ny = -ty * 0.45, tx * 0.45
        out.append('<path d="M%.1f %.1fL%.1f %.1fL%.1f %.1fZ" fill="#555555"/>' % (X(tipx), Y(tipy), X(bx + nx), Y(by + ny), X(bx - nx), Y(by - ny)))
        # number badge and name
        bw = 30
        out.append('<rect x="%.1f" y="%.1f" width="%d" height="%d" rx="5" fill="#111111"/>' % (x0 + CELL_W / 2 - bw / 2, y0 + TOP_PAD, bw, BADGE))
        out.append('<text x="%.1f" y="%.1f" font-size="15" font-weight="700" fill="#ffffff" text-anchor="middle">%s</text>' % (x0 + CELL_W / 2, y0 + TOP_PAD + 16, n))
        out.append('<text x="%.1f" y="%.1f" font-size="12.5" fill="#222222" text-anchor="middle">%s</text>' % (x0 + CELL_W / 2, base + ZONE_BOT * S + 20, st['name']))
    out.append('</svg>')
    open(sys.argv[2], 'w').write('\n'.join(out) + '\n')


if __name__ == '__main__':
    main()
