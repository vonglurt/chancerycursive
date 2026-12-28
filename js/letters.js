/*
  SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
  Chancery Cursive Practice Kit: stroke and letter data
  ======================================================

  This is the file to edit as the course grows. The letters are not a font:
  each one is drawn here as pen strokes, and the kit inks them with a nib.

  Units: everything is measured in NIB WIDTHS, so the same data prints
  correctly for a 2.0 mm or a 3.0 mm pen.

      y =  9   ascender line   (tall letters: b d f h k l, and capitals)
      y =  7   numeral height  (dotted guide, numeral sheets only)
      y =  5   waistline       (x-height: a c e m n o ...)
      y =  0   baseline
      y = -4   descender line  (f g j p q y)
      then a 1-nib gap before the next line's ascender line.

  Coordinates are drawn UPRIGHT; the kit applies the italic slant and
  sweeps a broad nib held at 45 degrees along each path, so thick/thin
  happens by itself, the way it does with a real pen.

  Path syntax (absolute only):  M x y   L x y   C x1 y1 x2 y2 x y
  A path is the CENTRE of the nib. Keep tops near 4.65 / 8.65 and bottoms
  near 0.35 / -3.65 so the nib's edge, not its centre, touches the line.

  Each glyph:
    src : where the recipe came from (kept for reference, not printed)
    w   : advance width in nib widths (letter plus its spacing)
    s   : strokes IN DRAWING ORDER: [stroke number from the card, path]
    note: optional remark shown on the sheet
*/

window.KIT = {
  strokes: {
    1:  { name: 'Bowl curve',      src: 'video',    w: 3.6, d: 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5',
          desc: 'Start under the waistline, curve left and down, round the base and lift right toward the stem.' },
    2:  { name: 'Flat top',        src: 'video',    w: 2.6, d: 'M 0.3 4.62 C 0.9 4.68 1.6 4.68 2.2 4.62',
          desc: 'A short horizontal pull. Closes the top of a bowl and makes crossbars.' },
    3:  { name: 'Short stem, exit', src: 'video',   w: 2.4, d: 'M 0.5 4.65 L 0.5 1.15 C 0.5 0.55 0.75 0.32 1.15 0.35 C 1.45 0.38 1.7 0.6 1.95 0.95',
          desc: 'Waistline to baseline, then turn right into a hairline exit.' },
    4:  { name: 'Tall stem, exit', src: 'video',    w: 2.4, d: 'M 0.5 8.65 L 0.5 1.15 C 0.5 0.55 0.75 0.32 1.15 0.35 C 1.45 0.38 1.7 0.6 1.95 0.95',
          desc: 'Ascender line to baseline (9 nibs), then the same exit turn as stroke 3.' },
    5:  { name: 'Right curve',     src: 'video',    w: 2.4, d: 'M 0.4 4.62 C 1.3 4.62 1.85 3.7 1.8 2.5 C 1.75 1.2 1.15 0.35 0.25 0.35',
          desc: 'The ")" stroke. Closes a bowl on the right: b, o, p, and the eye of e.' },
    6:  { name: 'Arch cap',        src: 'video',    w: 2.6, d: 'M 0.3 4.45 C 0.9 4.75 1.6 4.75 2.0 4.4 C 2.1 4.3 2.15 4.15 2.15 4.0',
          desc: 'A small arch laid over the top: the hook of c and f, the top of d.' },
    7:  { name: 'Long stem',       src: 'video',    w: 1.6, d: 'M 0.5 8.2 L 0.5 -3.1',
          desc: 'Ascender to descender in one pull (13 nibs). The spine of f.' },
    8:  { name: 'Cup tail',        src: 'video',    w: 2.6, d: 'M 0.1 -3.2 C 0.25 -3.4 0.5 -3.55 0.8 -3.6 C 1.35 -3.68 1.8 -3.45 2.0 -3.0',
          desc: 'A small cup pulled left to right into the stroke above: the foot of f, the tails of g, j, y and the bottoms of s, 3, 5.' },
    9:  { name: 'Straight stem',   src: 'inferred', w: 1.6, d: 'M 0.5 8.65 L 0.5 0.35',
          desc: '9 nibs, no exit. Stems of h and k; descenders of p and q.' },
    10: { name: 'Descender stem',  src: 'inferred', w: 1.6, d: 'M 0.5 4.65 L 0.5 -2.9',
          desc: 'Waistline straight down into the descender. The tail under it is stroke 8, pulled left to right: g, j, y.' },
    11: { name: 'Branching arch',  src: 'inferred', w: 4.8, d: 'M 0.15 2.9 C 0.6 4.1 1.4 4.65 2.1 4.6 C 2.7 4.55 2.95 4.1 2.95 3.3 L 2.95 1.15 C 2.95 0.55 3.2 0.32 3.6 0.35 C 3.9 0.38 4.15 0.6 4.4 0.95',
          desc: 'Springs out of the stem low down, over the shoulder, down to an exit: h, m, n.' },
    12: { name: 'Diagonal',        src: 'inferred', w: 3.9, d: 'M 0.0 4.4 C 0.3 4.7 0.7 4.6 1.0 4.0 L 2.4 1.0 C 2.7 0.4 3.1 0.3 3.5 0.6',
          desc: 'The thick \\ diagonal: k, v, w, x and many capitals.' },
    13: { name: 'Entry stem',      src: 'inferred', w: 1.8, d: 'M 0.0 4.15 L 0.6 4.65 L 0.6 0.35',
          desc: 'A hairline entry, then straight down with no exit: m, n, p, r.' },
    14: { name: 'Tick',            src: 'inferred', w: 1.8, d: 'M 0.2 4.6 L 1.1 3.7',
          desc: 'A short \\ mark: the dots of i and j, the flag of 1.' }
  },

  glyphs: {
    /* ---------- lowercase: a to f, the first recipes ---------- */
    a: { src: 'kb', w: 5.3, s: [
      [1, 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5'],
      [2, 'M 1.5 4.62 C 2.1 4.68 2.7 4.68 3.3 4.62'],
      [3, 'M 3.3 4.65 L 3.3 1.15 C 3.3 0.55 3.55 0.32 3.95 0.35 C 4.25 0.38 4.5 0.6 4.75 0.95'] ] },
    b: { src: 'kb', w: 4.5, s: [
      [4, 'M 0.5 8.65 L 0.5 1.2 C 0.5 0.6 0.9 0.35 1.5 0.35 C 2.0 0.35 2.4 0.4 2.7 0.5'],
      [5, 'M 0.55 3.0 C 1.0 4.2 1.8 4.65 2.5 4.6 C 3.2 4.55 3.5 3.8 3.5 2.7 C 3.5 1.4 3.0 0.45 2.2 0.35'] ] },
    c: { src: 'kb', w: 4.1, s: [
      [1, 'M 2.2 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.8 0.35 C 2.4 0.35 2.85 0.6 3.2 1.0'],
      [6, 'M 1.8 4.6 C 2.4 4.75 3.0 4.7 3.3 4.35 C 3.4 4.25 3.45 4.1 3.45 4.0'] ] },
    d: { src: 'kb', w: 5.3, s: [
      [1, 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5'],
      [4, 'M 3.3 8.65 L 3.3 1.15 C 3.3 0.55 3.55 0.32 3.95 0.35 C 4.25 0.38 4.5 0.6 4.75 0.95'],
      [6, 'M 1.5 4.6 C 2.1 4.75 2.8 4.7 3.3 4.4'] ] },
    e: { src: 'kb', w: 4.1, s: [
      [1, 'M 2.0 4.6 C 1.2 4.6 0.45 3.8 0.4 2.5 C 0.35 1.1 0.95 0.35 1.8 0.35 C 2.4 0.35 2.85 0.6 3.2 1.0'],
      [5, 'M 1.8 4.62 C 2.7 4.75 3.25 4.35 3.2 3.7 C 3.15 3.0 2.3 2.55 0.75 2.45'] ] },
    f: { src: 'kb', w: 3.8, s: [
      [7, 'M 1.6 8.2 L 1.6 -3.0'],
      [6, 'M 1.6 7.9 C 1.75 8.55 2.5 8.75 3.3 8.45 C 3.5 8.38 3.6 8.3 3.65 8.15'],
      [8, 'M -0.3 -3.2 C -0.15 -3.4 0.1 -3.55 0.4 -3.6 C 0.95 -3.68 1.4 -3.45 1.6 -3.0'],
      [2, 'M 0.5 4.62 L 2.9 4.66'] ] },

    /* ---------- lowercase: g to z, proposed ---------- */
    g: { src: 'proposed', w: 4.6, s: [
      [1, 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5'],
      [2, 'M 1.5 4.62 C 2.1 4.68 2.7 4.68 3.3 4.62'],
      [10, 'M 3.3 4.65 L 3.3 -2.9'],
      [8, 'M 0.3 -3.0 C 0.7 -3.45 1.3 -3.65 2.0 -3.65 C 2.7 -3.65 3.15 -3.35 3.3 -2.9'] ] },
    h: { src: 'proposed', w: 5.3, s: [
      [9, 'M 0.5 8.65 L 0.5 0.35'],
      [11, 'M 0.55 2.9 C 1.0 4.1 1.8 4.65 2.5 4.6 C 3.1 4.55 3.35 4.1 3.35 3.3 L 3.35 1.15 C 3.35 0.55 3.6 0.32 4.0 0.35 C 4.3 0.38 4.55 0.6 4.8 0.95'] ] },
    i: { src: 'proposed', w: 2.5, s: [
      [3, 'M 0.55 4.65 L 0.55 1.15 C 0.55 0.55 0.8 0.32 1.2 0.35 C 1.5 0.38 1.75 0.6 2.0 0.95'],
      [14, 'M 0.75 6.45 L 1.1 6.1'] ] },
    j: { src: 'proposed', w: 2.4, s: [
      [10, 'M 1.0 4.65 L 1.0 -2.9'],
      [8, 'M -1.5 -3.1 C -1.2 -3.45 -0.8 -3.65 -0.3 -3.65 C 0.4 -3.65 0.85 -3.35 1.0 -2.9'],
      [14, 'M 1.2 6.45 L 1.55 6.1'] ] },
    k: { src: 'proposed', w: 5.0, s: [
      [9, 'M 0.5 8.65 L 0.5 0.35'],
      [5, 'M 0.55 2.6 C 1.0 3.9 1.9 4.65 2.6 4.6 C 3.2 4.55 3.35 4.1 3.2 3.6 C 3.0 2.9 2.0 2.5 0.9 2.4'],
      [12, 'M 1.6 2.45 C 2.2 2.0 2.6 1.2 2.9 0.7 C 3.1 0.4 3.4 0.3 3.8 0.4 C 4.1 0.5 4.3 0.65 4.5 0.9'] ] },
    l: { src: 'proposed', w: 2.5, s: [
      [4, 'M 0.5 8.65 L 0.5 1.15 C 0.5 0.55 0.75 0.32 1.15 0.35 C 1.45 0.38 1.7 0.6 1.95 0.95'] ] },
    m: { src: 'proposed', w: 7.4, s: [
      [13, 'M -0.1 4.15 L 0.5 4.65 L 0.5 0.35'],
      [11, 'M 0.55 2.9 C 0.95 4.0 1.6 4.65 2.2 4.6 C 2.75 4.55 2.95 4.1 2.95 3.3 L 2.95 0.35'],
      [11, 'M 3.0 2.9 C 3.4 4.0 4.05 4.65 4.65 4.6 C 5.2 4.55 5.4 4.1 5.4 3.3 L 5.4 1.15 C 5.4 0.55 5.65 0.32 6.05 0.35 C 6.35 0.38 6.6 0.6 6.85 0.95'] ] },
    n: { src: 'proposed', w: 5.3, s: [
      [13, 'M -0.1 4.15 L 0.5 4.65 L 0.5 0.35'],
      [11, 'M 0.55 2.9 C 1.0 4.1 1.8 4.65 2.5 4.6 C 3.1 4.55 3.35 4.1 3.35 3.3 L 3.35 1.15 C 3.35 0.55 3.6 0.32 4.0 0.35 C 4.3 0.38 4.55 0.6 4.8 0.95'] ] },
    o: { src: 'proposed', w: 4.3, s: [
      [1, 'M 2.0 4.62 C 1.1 4.62 0.4 3.8 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35'],
      [5, 'M 2.0 4.62 C 2.9 4.62 3.4 3.7 3.35 2.5 C 3.3 1.2 2.7 0.35 1.8 0.35'] ] },
    p: { src: 'proposed', w: 4.5, s: [
      [9, 'M -0.1 4.15 L 0.5 4.65 L 0.5 -3.65'],
      [5, 'M 0.55 3.0 C 1.0 4.2 1.8 4.65 2.5 4.6 C 3.2 4.55 3.5 3.8 3.5 2.7 C 3.5 1.4 3.0 0.4 2.1 0.35 C 1.5 0.33 1.0 0.5 0.6 0.8'] ] },
    q: { src: 'proposed', w: 4.4, s: [
      [1, 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5'],
      [2, 'M 1.5 4.62 C 2.1 4.68 2.7 4.68 3.3 4.62'],
      [9, 'M 3.3 4.65 L 3.3 -3.65'] ] },
    r: { src: 'proposed', w: 3.8, s: [
      [13, 'M -0.1 4.15 L 0.5 4.65 L 0.5 0.35'],
      [6, 'M 0.55 2.9 C 1.0 4.1 1.7 4.65 2.4 4.6 C 2.8 4.57 3.1 4.4 3.3 4.1'] ] },
    s: { src: 'proposed', w: 3.8, s: [
      [1, 'M 2.7 4.45 C 2.1 4.72 1.1 4.72 0.75 4.05 C 0.4 3.35 1.2 2.85 1.9 2.5'],
      [5, 'M 1.9 2.5 C 2.7 2.15 3.1 1.6 2.9 1 C 2.86 0.9 2.8 0.82 2.72 0.74'],
      [8, 'M 0.3 0.6 C 1.25 0.3 2.27 0.29 2.72 0.74'] ] },
    t: { src: 'proposed', w: 2.8, s: [
      [4, 'M 0.7 6.8 L 0.7 1.15 C 0.7 0.55 0.95 0.32 1.35 0.35 C 1.65 0.38 1.9 0.6 2.15 0.95'],
      [2, 'M -0.2 4.62 L 2.2 4.65'] ] },
    u: { src: 'proposed', w: 5.3, s: [
      [3, 'M -0.1 4.15 L 0.5 4.65 L 0.5 1.4 C 0.5 0.6 1.0 0.35 1.6 0.35 C 2.3 0.35 2.9 1.2 3.3 2.2'],
      [3, 'M 3.35 4.65 L 3.35 1.15 C 3.35 0.55 3.6 0.32 4.0 0.35 C 4.3 0.38 4.55 0.6 4.8 0.95'] ] },
    v: { src: 'proposed', w: 4.2, s: [
      [12, 'M -0.1 4.15 L 0.4 4.65 C 0.6 3.2 1.1 1.4 1.8 0.35'],
      [1, 'M 3.2 4.65 C 3.4 4.2 3.3 3.2 2.9 2.2 C 2.6 1.4 2.2 0.7 1.8 0.35'] ] },
    w: { src: 'proposed', w: 6.4, s: [
      [12, 'M -0.1 4.15 L 0.4 4.65 C 0.55 3.2 0.9 1.4 1.5 0.35'],
      [1, 'M 2.9 4.65 C 2.8 3.4 2.3 1.6 1.5 0.35'],
      [12, 'M 2.9 4.65 C 3.0 3.2 3.4 1.4 4.0 0.35'],
      [1, 'M 5.5 4.65 C 5.6 4.1 5.4 3.0 5.0 2.1 C 4.7 1.4 4.4 0.8 4.0 0.35'] ] },
    x: { src: 'proposed', w: 4.3, s: [
      [12, 'M 0.0 4.4 C 0.3 4.7 0.7 4.6 1.0 4.0 L 2.4 1.0 C 2.7 0.4 3.1 0.3 3.5 0.6'],
      [1, 'M 3.1 4.65 L 0.3 0.35'] ] },
    y: { src: 'proposed', w: 4.6, s: [
      [3, 'M -0.1 4.15 L 0.5 4.65 L 0.5 1.4 C 0.5 0.6 1.0 0.35 1.6 0.35 C 2.3 0.35 2.9 1.2 3.3 2.2'],
      [10, 'M 3.35 4.65 L 3.35 -2.9'],
      [8, 'M 0.35 -3.0 C 0.75 -3.45 1.35 -3.65 2.05 -3.65 C 2.75 -3.65 3.2 -3.35 3.35 -2.9'] ] },
    z: { src: 'proposed', w: 4.3, note: 'The diagonal is a pulled "/" and comes out as a hairline at 45°. Many scribes flatten the pen a little for it.', s: [
      [2, 'M 0.3 4.62 L 3.1 4.65'],
      [1, 'M 3.0 4.65 L 0.5 0.35'],
      [2, 'M 0.3 0.38 L 3.4 0.4'] ] },

    /* ---------- capitals: proposed, 9 nibs tall ---------- */
    A: { src: 'proposed', w: 7.3, s: [
      [1, 'M 3.6 8.65 C 2.6 6.8 1.5 3.5 0.4 0.35'],
      [12, 'M 3.6 8.65 C 4.0 6.0 4.6 2.5 5.2 1.0 C 5.4 0.5 5.7 0.3 6.2 0.4 C 6.5 0.5 6.7 0.65 6.9 0.9'],
      [2, 'M 1.6 3.6 L 4.7 3.6'] ] },
    B: { src: 'proposed', w: 5.8, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [5, 'M 0.3 8.6 C 2.0 8.75 3.6 8.6 3.9 7.3 C 4.2 5.9 3.0 4.9 0.9 4.8'],
      [5, 'M 0.9 4.8 C 3.5 4.8 4.8 3.8 4.7 2.4 C 4.6 0.9 3.4 0.3 0.3 0.4'] ] },
    C: { src: 'proposed', w: 5.9, s: [
      [1, 'M 3.2 8.62 C 1.6 8.6 0.3 6.6 0.3 4.2 C 0.3 1.8 1.4 0.35 3.0 0.35 C 3.9 0.35 4.6 0.8 5.0 1.4'],
      [6, 'M 2.6 8.6 C 3.5 8.8 4.5 8.7 4.9 8.0 C 5.0 7.8 5.0 7.6 5.0 7.4'] ] },
    D: { src: 'proposed', w: 6.5, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [5, 'M 0.2 8.6 C 1.5 8.7 3.0 8.7 4.2 7.6 C 5.3 6.5 5.6 5.0 5.6 4.0 C 5.6 2.0 4.3 0.35 2.5 0.35 C 1.5 0.35 0.8 0.35 0.2 0.4'] ] },
    E: { src: 'proposed', w: 5.4, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [2, 'M 0.3 8.62 L 4.2 8.65 C 4.4 8.65 4.5 8.5 4.5 8.25'],
      [2, 'M 0.8 4.6 L 3.5 4.6'],
      [2, 'M 0.3 0.38 L 4.5 0.4 C 4.7 0.4 4.8 0.6 4.85 0.9'] ] },
    F: { src: 'proposed', w: 5.0, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [2, 'M 0.3 8.62 L 4.2 8.65 C 4.4 8.65 4.5 8.5 4.5 8.25'],
      [2, 'M 0.8 4.6 L 3.5 4.6'] ] },
    G: { src: 'proposed', w: 7.0, s: [
      [1, 'M 3.4 8.62 C 1.7 8.6 0.3 6.6 0.3 4.2 C 0.3 1.8 1.5 0.35 3.2 0.35 C 4.0 0.35 4.6 0.6 4.9 1.0'],
      [2, 'M 3.4 4.4 L 5.6 4.4'],
      [3, 'M 4.9 4.4 L 4.9 1.15 C 4.9 0.55 5.15 0.32 5.55 0.35 C 5.85 0.38 6.1 0.6 6.35 0.95'] ] },
    H: { src: 'proposed', w: 6.0, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [9, 'M 4.8 8.65 L 4.8 0.35'],
      [2, 'M 0.8 4.6 L 4.8 4.6'] ] },
    I: { src: 'proposed', w: 2.9, s: [
      [2, 'M -0.1 8.62 L 2.1 8.62'],
      [9, 'M 1.0 8.65 L 1.0 0.35'],
      [2, 'M -0.1 0.38 L 2.1 0.38'] ] },
    J: { src: 'proposed', w: 3.8, s: [
      [2, 'M 1.4 8.62 L 3.4 8.62'],
      [10, 'M 2.4 8.65 L 2.4 -2.0'],
      [8, 'M -0.5 -2.9 C -0.2 -3.2 0.3 -3.45 0.9 -3.4 C 1.7 -3.3 2.25 -2.8 2.4 -2.0'] ] },
    K: { src: 'proposed', w: 6.4, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [1, 'M 4.6 8.65 C 3.6 7.3 2.2 5.4 0.9 4.0'],
      [12, 'M 2.0 5.2 C 2.8 3.6 3.6 1.8 4.2 0.9 C 4.5 0.45 4.9 0.3 5.4 0.4 C 5.7 0.5 5.9 0.65 6.1 0.9'] ] },
    L: { src: 'proposed', w: 5.3, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [2, 'M 0.8 0.38 L 4.4 0.4 C 4.6 0.4 4.7 0.6 4.75 0.85'] ] },
    M: { src: 'proposed', w: 7.0, s: [
      [9, 'M 0.9 8.65 L 0.6 0.35'],
      [12, 'M 0.9 8.65 L 3.3 0.35'],
      [1, 'M 5.6 8.65 L 3.3 0.35'],
      [9, 'M 5.6 8.65 L 5.9 0.35'] ] },
    N: { src: 'proposed', w: 6.0, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [12, 'M 0.8 8.65 L 4.8 0.35'],
      [9, 'M 4.8 8.65 L 4.8 0.35'] ] },
    O: { src: 'proposed', w: 6.3, s: [
      [1, 'M 2.9 8.65 C 1.3 8.65 0.3 6.6 0.3 4.4 C 0.3 2.0 1.4 0.35 2.9 0.35'],
      [5, 'M 2.9 8.65 C 4.5 8.65 5.5 6.6 5.5 4.4 C 5.5 2.0 4.4 0.35 2.9 0.35'] ] },
    P: { src: 'proposed', w: 5.5, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [5, 'M 0.3 8.6 C 2.0 8.75 4.4 8.6 4.6 6.6 C 4.8 4.8 3.0 4.2 0.9 4.3'] ] },
    Q: { src: 'proposed', w: 6.8, s: [
      [1, 'M 2.9 8.65 C 1.3 8.65 0.3 6.6 0.3 4.4 C 0.3 2.0 1.4 0.35 2.9 0.35'],
      [5, 'M 2.9 8.65 C 4.5 8.65 5.5 6.6 5.5 4.4 C 5.5 2.0 4.4 0.35 2.9 0.35'],
      [12, 'M 3.0 1.0 C 3.8 0.2 4.8 -0.3 6.4 -0.2'] ] },
    R: { src: 'proposed', w: 6.4, s: [
      [9, 'M 0.8 8.65 L 0.8 0.35'],
      [5, 'M 0.3 8.6 C 2.0 8.75 4.4 8.6 4.6 6.6 C 4.8 4.8 3.0 4.3 0.9 4.4'],
      [12, 'M 2.2 4.4 C 3.0 3.2 3.6 1.6 4.2 0.9 C 4.5 0.45 4.9 0.3 5.4 0.4 C 5.7 0.5 5.9 0.65 6.1 0.9'] ] },
    S: { src: 'proposed', w: 5.3, s: [
      [1, 'M 4.2 8.3 C 3.5 8.75 2.2 8.8 1.3 8.2 C 0.5 7.6 0.4 6.5 1.0 5.7 C 1.6 5.0 2.6 4.7 3.2 4.3'],
      [5, 'M 3.2 4.3 C 4.3 3.7 4.9 2.8 4.6 1.6 C 4.52 1.33 4.39 1.1 4.21 0.93'],
      [8, 'M 0.2 1.1 C 0.6 0.7 1.2 0.4 2 0.35 C 2.75 0.28 3.67 0.4 4.21 0.93'] ] },
    T: { src: 'proposed', w: 5.6, s: [
      [2, 'M 0.0 8.62 L 5.2 8.65'],
      [4, 'M 2.6 8.65 L 2.6 1.15 C 2.6 0.55 2.85 0.32 3.25 0.35 C 3.55 0.38 3.8 0.6 4.05 0.95'] ] },
    U: { src: 'proposed', w: 6.7, s: [
      [3, 'M 0.3 8.2 L 0.8 8.65 L 0.8 2.0 C 0.8 0.8 1.5 0.35 2.4 0.35 C 3.4 0.35 4.3 1.3 4.8 2.8'],
      [4, 'M 4.9 8.65 L 4.9 1.15 C 4.9 0.55 5.15 0.32 5.55 0.35 C 5.85 0.38 6.1 0.6 6.35 0.95'] ] },
    V: { src: 'proposed', w: 6.1, s: [
      [12, 'M 0.0 8.2 L 0.5 8.65 C 1.0 6.0 2.0 2.5 3.0 0.35'],
      [1, 'M 5.6 8.65 C 5.7 7.5 5.0 4.5 4.2 2.6 C 3.8 1.6 3.4 0.8 3.0 0.35'] ] },
    W: { src: 'proposed', w: 8.3, s: [
      [12, 'M 0.0 8.2 L 0.5 8.65 C 0.9 6.0 1.6 2.5 2.3 0.35'],
      [1, 'M 3.9 8.65 L 2.3 0.35'],
      [12, 'M 3.9 8.65 L 5.5 0.35'],
      [1, 'M 7.6 8.65 C 7.6 7.4 7.0 4.5 6.3 2.6 C 6.0 1.6 5.8 0.9 5.5 0.35'] ] },
    X: { src: 'proposed', w: 6.0, s: [
      [12, 'M 0.0 8.2 C 0.3 8.6 0.8 8.6 1.1 8.0 L 4.4 1.0 C 4.7 0.4 5.1 0.3 5.6 0.6'],
      [1, 'M 5.0 8.65 L 0.4 0.35'] ] },
    Y: { src: 'proposed', w: 6.0, s: [
      [12, 'M 0.0 8.2 L 0.5 8.65 C 0.9 7.0 1.8 5.4 2.8 4.4'],
      [1, 'M 5.4 8.65 C 5.0 7.0 4.0 5.2 2.8 4.4'],
      [9, 'M 2.8 4.4 L 2.8 0.35'] ] },
    Z: { src: 'proposed', w: 6.2, s: [
      [2, 'M 0.4 8.62 L 5.0 8.65'],
      [1, 'M 5.0 8.65 L 0.4 0.35'],
      [2, 'M 0.4 0.38 L 5.2 0.4 C 5.4 0.4 5.5 0.6 5.55 0.85'] ] },

    /* ---------- numerals: proposed, 7 nibs tall ---------- */
    0: { src: 'proposed', w: 4.8, s: [
      [1, 'M 2.2 6.65 C 1.0 6.65 0.35 5.2 0.35 3.5 C 0.35 1.7 1.1 0.35 2.2 0.35'],
      [5, 'M 2.2 6.65 C 3.4 6.65 4.05 5.2 4.05 3.5 C 4.05 1.7 3.3 0.35 2.2 0.35'] ] },
    1: { src: 'proposed', w: 3.0, s: [
      [14, 'M 0.5 5.7 C 0.9 6.0 1.3 6.3 1.6 6.65'],
      [9, 'M 1.6 6.65 L 1.6 0.35'] ] },
    2: { src: 'proposed', w: 4.7, s: [
      [5, 'M 0.5 5.6 C 0.8 6.4 1.6 6.75 2.4 6.65 C 3.3 6.55 3.8 5.9 3.7 5.0 C 3.6 3.8 2.0 2.2 0.4 0.4'],
      [2, 'M 0.4 0.38 L 3.8 0.4 C 4.0 0.4 4.1 0.6 4.15 0.85'] ] },
    3: { src: 'proposed', w: 4.6, s: [
      [5, 'M 0.6 5.9 C 1.0 6.5 1.8 6.75 2.5 6.65 C 3.4 6.5 3.7 5.7 3.4 4.9 C 3.1 4.2 2.3 3.8 1.5 3.8'],
      [5, 'M 1.5 3.8 C 2.8 3.8 3.9 3.1 3.9 2 C 3.9 1.52 3.73 1.14 3.45 0.87'],
      [8, 'M 0.3 1.1 C 0.7 0.6 1.3 0.35 2 0.35 C 2.56 0.35 3.09 0.52 3.45 0.87'] ] },
    4: { src: 'proposed', w: 4.7, s: [
      [1, 'M 2.9 6.65 L 0.3 2.0'],
      [2, 'M 0.3 2.0 L 4.0 2.0'],
      [9, 'M 3.0 4.6 L 3.0 0.35'] ] },
    5: { src: 'proposed', w: 4.7, s: [
      [13, 'M 1.0 6.65 L 0.8 3.6'],
      [5, 'M 0.8 3.6 C 1.6 4.3 2.6 4.4 3.3 3.9 C 4 3.4 4.1 2.2 3.8 1.3 C 3.72 1.12 3.62 0.97 3.49 0.85'],
      [8, 'M 0.3 0.9 C 0.6 0.6 1 0.4 1.6 0.35 C 2.24 0.31 3.01 0.37 3.49 0.85'],
      [2, 'M 1.0 6.62 L 3.8 6.65'] ] },
    6: { src: 'proposed', w: 4.6, s: [
      [1, 'M 3.5 6.3 C 3.0 6.7 2.2 6.75 1.6 6.3 C 0.7 5.6 0.35 4.0 0.35 2.6 C 0.35 1.2 1.0 0.35 2.0 0.35'],
      [5, 'M 0.45 2.2 C 0.8 3.4 1.6 4.0 2.4 3.95 C 3.4 3.9 3.9 3.1 3.9 2.1 C 3.9 1.0 3.1 0.35 2.0 0.35'] ] },
    7: { src: 'proposed', w: 4.5, s: [
      [2, 'M 0.3 6.62 L 3.9 6.65'],
      [1, 'M 3.9 6.65 C 2.8 5.0 1.8 2.6 1.3 0.35'] ] },
    8: { src: 'proposed', w: 4.5, s: [
      [1, 'M 2.1 6.65 C 1.2 6.65 0.7 6.0 0.7 5.2 C 0.7 4.4 1.3 3.9 2.1 3.9'],
      [5, 'M 2.1 6.65 C 3.0 6.65 3.5 6.0 3.5 5.2 C 3.5 4.4 2.9 3.9 2.1 3.9'],
      [1, 'M 2.1 3.9 C 1.0 3.9 0.35 3.0 0.35 2.1 C 0.35 1.0 1.1 0.35 2.1 0.35'],
      [5, 'M 2.1 3.9 C 3.2 3.9 3.85 3.0 3.85 2.1 C 3.85 1.0 3.1 0.35 2.1 0.35'] ] },
    9: { src: 'proposed', w: 4.6, s: [
      [1, 'M 2.2 6.65 C 1.2 6.65 0.5 5.9 0.5 4.8 C 0.5 3.7 1.2 3.1 2.0 3.1 C 2.8 3.1 3.4 3.6 3.7 4.3'],
      [5, 'M 2.2 6.65 C 3.3 6.65 3.9 5.7 3.9 4.4 C 3.9 2.7 3.6 1.6 3.1 0.95'],
      [8, 'M 0.3 0.7 C 0.8 0.3 1.4 0.2 2.0 0.35 C 2.5 0.45 2.85 0.65 3.1 0.95'] ] },

    /* ---------- punctuation: proposed, so quotes can be written in full ---------- */
    '.': { src: 'proposed', w: 1.6, s: [ [14, 'M 0.35 0.75 L 0.7 0.4'] ] },
    ',': { src: 'proposed', w: 1.6, s: [ [14, 'M 0.45 0.8 L 0.8 0.45 C 0.75 -0.1 0.45 -0.7 -0.05 -1.2'] ] },
    "'": { src: 'proposed', w: 1.6, s: [ [14, 'M 0.65 8.6 L 1.0 8.25 C 0.95 7.75 0.7 7.25 0.3 6.9'] ] },
    '"': { src: 'proposed', w: 2.7, s: [
      [14, 'M 0.65 8.6 L 1.0 8.25 C 0.95 7.75 0.7 7.25 0.3 6.9'],
      [14, 'M 1.75 8.6 L 2.1 8.25 C 2.05 7.75 1.8 7.25 1.4 6.9'] ] },
    '!': { src: 'proposed', w: 2.0, s: [ [9, 'M 1.0 8.65 L 0.75 2.7'], [14, 'M 0.4 0.75 L 0.75 0.4'] ] },
    '?': { src: 'proposed', w: 3.9, s: [
      [5, 'M 0.4 7.3 C 0.6 8.35 1.5 8.75 2.3 8.6 C 3.15 8.45 3.4 7.6 3.0 6.75 C 2.6 5.95 1.6 5.5 1.5 4.2 L 1.5 2.7'],
      [14, 'M 1.2 0.75 L 1.55 0.4'] ] },
    ':': { src: 'proposed', w: 1.6, s: [ [14, 'M 0.35 4.4 L 0.7 4.05'], [14, 'M 0.35 0.75 L 0.7 0.4'] ] },
    ';': { src: 'proposed', w: 1.6, s: [ [14, 'M 0.45 4.4 L 0.8 4.05'], [14, 'M 0.45 0.8 L 0.8 0.45 C 0.75 -0.1 0.45 -0.7 -0.05 -1.2'] ] },
    '-': { src: 'proposed', w: 2.7, s: [ [2, 'M 0.3 2.5 L 2.0 2.55'] ] },
    '\u2013': { src: 'proposed', w: 4.0, s: [ [2, 'M 0.3 2.5 L 3.4 2.55'] ] },
    '\u2014': { src: 'proposed', w: 5.8, s: [ [2, 'M 0.3 2.5 L 5.2 2.55'] ] },
    '(': { src: 'proposed', w: 2.8, s: [ [1, 'M 2.3 8.65 C 0.9 6.8 0.3 4.3 0.4 2.0 C 0.5 0.0 1.0 -1.8 1.9 -3.0'] ] },
    ')': { src: 'proposed', w: 2.8, s: [ [5, 'M 0.5 8.65 C 1.6 6.8 2.1 4.3 2.0 2.0 C 1.9 0.0 1.4 -1.8 0.4 -3.0'] ] },
    '/': { src: 'proposed', w: 3.6, s: [ [1, 'M 3.2 8.65 L 0.3 -1.0'] ] },
    '+': { src: 'proposed', w: 3.8, s: [ [2, 'M 0.3 2.6 L 3.2 2.6'], [9, 'M 1.75 4.1 L 1.75 1.1'] ] },
    '=': { src: 'proposed', w: 3.8, s: [ [2, 'M 0.3 3.4 L 3.2 3.4'], [2, 'M 0.3 1.8 L 3.2 1.8'] ] },
    '#': { src: 'proposed', w: 4.4, s: [
      [9, 'M 1.5 6.65 L 1.1 0.35'], [9, 'M 3.1 6.65 L 2.7 0.35'],
      [2, 'M 0.3 4.5 L 3.8 4.5'], [2, 'M 0.1 2.3 L 3.6 2.3'] ] },
    '%': { src: 'proposed', w: 4.8, s: [
      [1, 'M 1.0 6.65 C 0.4 6.65 0.25 6.0 0.3 5.5 C 0.35 5.0 0.7 4.75 1.1 4.8 C 1.6 4.85 1.75 5.5 1.65 5.95 C 1.55 6.4 1.3 6.65 1.0 6.65'],
      [1, 'M 3.7 6.65 L 0.6 0.35'],
      [1, 'M 3.3 2.2 C 2.7 2.2 2.55 1.55 2.6 1.05 C 2.65 0.55 3.0 0.3 3.4 0.35 C 3.9 0.4 4.05 1.05 3.95 1.5 C 3.85 1.95 3.6 2.2 3.3 2.2'] ] },
    '$': { src: 'proposed', w: 4.4, s: [
      [1, 'M 3.3 6.0 C 2.8 6.6 1.8 6.7 1.2 6.3 C 0.6 5.9 0.6 5.0 1.1 4.5 C 1.6 4.0 2.4 3.8 2.9 3.4'],
      [5, 'M 2.9 3.4 C 3.7 2.9 3.9 2 3.6 1.3 C 3.52 1.15 3.43 1.02 3.31 0.91'],
      [8, 'M 0.2 1.1 C 0.5 0.8 0.9 0.55 1.4 0.45 C 2.05 0.33 2.83 0.44 3.31 0.91'],
      [9, 'M 2.1 7.6 L 2.1 -0.8'] ] }
  },

  /* Sample words for each letter sheet: enough to fill a whole writing line. a to f use only the letters a to f. */
  words: {
    a: ['bad', 'cab', 'dab', 'facade', 'decade', 'babe', 'bead', 'add', 'added', 'ace', 'aced', 'cafe', 'dad', 'deaf', 'decaf',
        'face', 'faced', 'fad', 'fade', 'faded', 'abed', 'bade', 'beaded', 'dabbed', 'baa'],
    b: ['babe', 'bead', 'ebb', 'dabbed', 'ebbed', 'bedded', 'beaded', 'bad', 'bed', 'bee', 'beef', 'cab', 'dab', 'abed', 'bade',
        'fab', 'baa', 'beefed'],
    c: ['cab', 'face', 'aced', 'accede', 'decade', 'facade', 'efface', 'deface', 'ace', 'cad', 'cafe', 'cede', 'ceded', 'decaf',
        'faced', 'defaced', 'effaced', 'acceded'],
    d: ['dad', 'add', 'deed', 'added', 'faded', 'bedded', 'dabbed', 'beaded', 'bad', 'bed', 'dab', 'deaf', 'fad', 'fade',
        'fed', 'feed', 'aced', 'abed', 'bade', 'bead', 'ceded', 'decade', 'decaf'],
    e: ['bee', 'cede', 'fee', 'deed', 'efface', 'ebbed', 'beefed', 'ceded', 'decade', 'ace', 'bed', 'bead', 'beef', 'ebb', 'face',
        'fade', 'fed', 'feed', 'babe', 'deaf', 'deface', 'effaced'],
    f: ['fade', 'deaf', 'beef', 'efface', 'effaced', 'fee', 'fed', 'feed', 'fad', 'face', 'faced', 'cafe', 'decaf', 'faded',
        'facade', 'deface', 'defaced', 'fab', 'beefed'],
    g: ['egg', 'gag', 'big', 'giggle', 'gig', 'gang', 'going', 'baggage', 'haggle', 'gift', 'give', 'glad', 'gold', 'good', 'grow',
        'edge', 'age', 'bag', 'dog', 'flag', 'sing', 'gong', 'eggnog', 'goggle'],
    h: ['the', 'hah', 'high', 'hush', 'hash', 'hitch', 'thatch', 'hither', 'harsh', 'health', 'hand', 'home', 'hope', 'hill', 'head',
        'hedge', 'which', 'shush', 'chin', 'shell', 'hat', 'hothouse'],
    i: ['bid', 'iris', 'idea', 'icing', 'timid', 'civil', 'finish', 'hiking', 'idiom', 'livid', 'mimic', 'visit', 'initial', 'ill',
        'inn', 'ink', 'igloo', 'if', 'it', 'is', 'in'],
    j: ['jab', 'jig', 'jade', 'jujube', 'jam', 'jar', 'jaw', 'jet', 'jog', 'jot', 'jug', 'joy', 'join', 'joke', 'jolly', 'judge',
        'juice', 'jump', 'jest', 'ajar', 'banjo', 'enjoy', 'major', 'jewel'],
    k: ['ink', 'kick', 'bake', 'kink', 'knock', 'knack', 'kayak', 'kiosk', 'knuckle', 'kite', 'kind', 'king', 'keep', 'kettle',
        'oak', 'milk', 'look', 'kneel', 'kin', 'kiwi', 'kept'],
    l: ['all', 'ill', 'lull', 'lily', 'loll', 'lilt', 'little', 'label', 'local', 'level', 'lollipop', 'legal', 'loyal', 'ball',
        'bell', 'hill', 'doll', 'lion', 'lolly', 'fall', 'lab'],
    m: ['mum', 'mime', 'ham', 'mom', 'memo', 'mimic', 'mammal', 'member', 'summer', 'hammer', 'comma', 'minimum', 'mumble',
        'mammoth', 'moment', 'maim', 'madam', 'mama', 'gum', 'me', 'am'],
    n: ['nun', 'nine', 'ban', 'noon', 'none', 'inn', 'linen', 'banana', 'cannon', 'running', 'sunny', 'onion', 'ninety', 'tennis',
        'canyon', 'inner', 'nanny', 'noun', 'nod', 'on', 'an', 'in'],
    o: ['odd', 'onto', 'moon', 'oboe', 'solo', 'room', 'book', 'door', 'good', 'look', 'pool', 'motto', 'cocoa', 'photo', 'potato',
        'tomato', 'hollow', 'goodbye', 'zoo', 'too', 'go'],
    p: ['pop', 'pip', 'apple', 'pup', 'pep', 'pipe', 'puppy', 'paper', 'pepper', 'happy', 'hippo', 'pupil', 'poppy', 'pulp', 'prop',
        'puppet', 'ripple', 'apply', 'papa', 'peppy', 'up'],
    q: ['quad', 'aqua', 'quiz', 'quit', 'quip', 'quill', 'queen', 'quest', 'quick', 'quiet', 'quite', 'quote', 'equal', 'squid',
        'squad', 'squash', 'unique', 'query', 'quack', 'liquid', 'banquet', 'tranquil', 'plaque'],
    r: ['err', 'rare', 'roar', 'rear', 'error', 'mirror', 'river', 'rover', 'rider', 'rural', 'prior', 'ruler', 'berry', 'cherry',
        'narrow', 'arrow', 'brother', 'rubber', 'rarely', 'rustic', 'red', 'run'],
    s: ['sass', 'sees', 'is', 'sis', 'sash', 'sense', 'mess', 'miss', 'less', 'seas', 'says', 'sister', 'stress', 'assess',
        'glass', 'grass', 'possess', 'success', 'sauce', 'sails', 'suits'],
    t: ['tot', 'tilt', 'at', 'tent', 'test', 'text', 'tart', 'tight', 'tattoo', 'attest', 'title', 'total', 'treat', 'trust',
        'start', 'state', 'street', 'tutor', 'tiptoe', 'totter', 'it', 'to'],
    u: ['up', 'unit', 'nut', 'usual', 'unusual', 'until', 'uncut', 'tutu', 'ukulele', 'umbrella', 'unicorn', 'cup', 'bug', 'hum',
        'run', 'sun', 'tuba', 'music', 'pursuit', 'sunup', 'us'],
    v: ['vivid', 'eve', 'oval', 'valve', 'verve', 'revive', 'velvet', 'evolve', 'savvy', 'vase', 'vest', 'vine', 'vote', 'very',
        'view', 'visit', 'oven', 'over', 'give', 'love', 'wave', 'vow'],
    w: ['wow', 'we', 'two', 'window', 'willow', 'widow', 'swallow', 'walrus', 'wonder', 'awkward', 'meadow', 'wax', 'way', 'web',
        'wet', 'why', 'win', 'wit', 'wove', 'wind', 'wish', 'owl'],
    x: ['ox', 'axe', 'flex', 'box', 'fox', 'fix', 'mix', 'six', 'wax', 'tax', 'sax', 'next', 'text', 'exit', 'exact', 'relax',
        'oxen', 'taxi', 'index', 'pixel', 'excel', 'expo', 'xylophone'],
    y: ['yay', 'any', 'yolk', 'yes', 'yet', 'you', 'yard', 'yarn', 'year', 'yell', 'yoga', 'young', 'yummy', 'yearly', 'yellow',
        'yonder', 'holly', 'day', 'eye', 'sky', 'joy', 'toy', 'jolly'],
    z: ['zoo', 'fizz', 'zigzag', 'zip', 'zap', 'zest', 'zinc', 'zone', 'zero', 'zany', 'zebra', 'buzz', 'fuzz', 'jazz', 'maze',
        'size', 'pizza', 'dazzle', 'puzzle', 'sizzle', 'fuzzy', 'gazebo', 'breeze'],
    A: ['Anyone', 'Alpha', 'Amber', 'Apple', 'Arch', 'Atlas', 'Autumn', 'Avenue', 'Anchor', 'Arrow', 'Ash', 'Aria'],
    B: ['Brush', 'Bold', 'Bloom', 'Blue', 'Bread', 'Bridge', 'Book', 'Baker', 'Bell', 'Breeze', 'Branch', 'Birch'],
    C: ['Chancery', 'Cursive', 'Copper', 'Candle', 'Cedar', 'Circle', 'Coast', 'Cloud', 'Comet', 'Crown', 'Cove', 'Clay'],
    D: ['Draw', 'Dawn', 'Desk', 'Delta', 'Dream', 'Drum', 'Dune', 'Day', 'Door', 'Dove', 'Daisy', 'Dusk'],
    E: ['Every', 'Ember', 'East', 'Echo', 'Eagle', 'Earth', 'Edge', 'Elm', 'Even', 'Easel', 'Eden', 'Elder'],
    F: ['Form', 'Fern', 'Field', 'Flame', 'Flower', 'Forest', 'Fox', 'Frost', 'Friend', 'Feather', 'Fig', 'Fable'],
    G: ['Grace', 'Garden', 'Gate', 'Glass', 'Gold', 'Green', 'Grove', 'Guide', 'Glow', 'Grain', 'Gift', 'Gull'],
    H: ['Hand', 'Harbor', 'Haven', 'Heart', 'Hill', 'Home', 'Honey', 'Hope', 'Horizon', 'Hymn', 'Hazel', 'Heron'],
    I: ['Italic', 'Ink', 'Iris', 'Island', 'Ivory', 'Idea', 'Indigo', 'Iron', 'Ivy', 'Inlet', 'Isle', 'Icicle'],
    J: ['Join', 'Jade', 'Jasmine', 'Journey', 'Joy', 'June', 'Jewel', 'Jazz', 'Juniper', 'July', 'Jam', 'Jet'],
    K: ['Keep', 'Kettle', 'Kind', 'King', 'Kite', 'Knot', 'Key', 'Kernel', 'Kiln', 'Kingdom', 'Kelp', 'Kin'],
    L: ['Letter', 'Lake', 'Lantern', 'Leaf', 'Light', 'Lily', 'Linen', 'Lark', 'Lemon', 'Lyric', 'Lace', 'Lute'],
    M: ['Make', 'Maple', 'Meadow', 'Moon', 'Morning', 'Music', 'Marble', 'Mist', 'Mountain', 'Myth', 'Moss', 'Mint'],
    N: ['Nib', 'North', 'Nature', 'Night', 'Noble', 'Nest', 'Nectar', 'Novel', 'Noon', 'Note', 'Nova', 'Nutmeg'],
    O: ['Order', 'Ocean', 'Olive', 'Orange', 'Orchard', 'Opal', 'Oak', 'Owl', 'Onward', 'Oasis', 'Otter', 'Oat'],
    P: ['Pen', 'Paper', 'Page', 'Pine', 'Poem', 'Pearl', 'Parchment', 'Path', 'Peace', 'Prism', 'Plum', 'Pond'],
    Q: ['Quill', 'Quiet', 'Queen', 'Quest', 'Quick', 'Quote', 'Quartz', 'Quilt', 'Quince', 'Quarry', 'Quay', 'Quail'],
    R: ['Rhythm', 'River', 'Rose', 'Rain', 'Read', 'Ribbon', 'Ridge', 'Robin', 'Royal', 'Ruby', 'Reed', 'Rye'],
    S: ['Slant', 'Script', 'Stroke', 'Sun', 'Silver', 'Stone', 'Spring', 'Star', 'Story', 'Swan', 'Sage', 'Sea'],
    T: ['Trace', 'Tea', 'Tide', 'Tree', 'Thread', 'Tower', 'Tulip', 'Thank', 'True', 'Timber', 'Thyme', 'Tin'],
    U: ['Unity', 'Umber', 'Unicorn', 'Union', 'Upland', 'Urban', 'Utopia', 'Umbrella', 'Universe', 'Ukulele', 'Usher', 'Up'],
    V: ['Vellum', 'Valley', 'Velvet', 'Verse', 'Violet', 'Vine', 'Vista', 'Voice', 'Voyage', 'Vivid', 'Vase', 'Vow'],
    W: ['Write', 'Water', 'Willow', 'Winter', 'Wind', 'Wonder', 'Word', 'Wave', 'Wheat', 'Wisdom', 'Wren', 'Wool'],
    X: ['Xerxes', 'Xylem', 'Xenon', 'Xanadu', 'Xylophone', 'Xenia', 'Xebec', 'Xi'],
    Y: ['Yes', 'Yellow', 'Yarrow', 'Year', 'Yonder', 'Young', 'Yarn', 'Yew', 'Yield', 'Yacht', 'Yak', 'Yoga'],
    Z: ['Zeal', 'Zebra', 'Zenith', 'Zephyr', 'Zero', 'Zest', 'Zigzag', 'Zinnia', 'Zone', 'Zoo', 'Zinc', 'Zen'],
    0: ['10', '20', '30', '100', '101', '200', '305', '400', '1000', '2000', '2010', '9000', '80', '707', '50', '60'],
    1: ['11', '12', '1522', '111', '121', '1066', '1111', '1492', '1914', '2001', '31', '41', '100', '1', '51', '61'],
    2: ['22', '12', '2026', '222', '202', '1212', '2222', '32', '42', '52', '1922', '2002', '2020', '2', '62', '72'],
    3: ['33', '13', '345', '333', '303', '1313', '1933', '2033', '23', '43', '73', '3030', '300', '3', '83', '93'],
    4: ['44', '14', '45', '444', '404', '1414', '1944', '2024', '24', '34', '84', '4040', '400', '4', '54', '64'],
    5: ['55', '15', '505', '555', '1515', '1955', '2025', '25', '35', '65', '5050', '500', '150', '5', '75', '85'],
    6: ['66', '16', '1650', '606', '1616', '1966', '2026', '26', '36', '46', '6060', '600', '160', '6', '56', '76'],
    7: ['77', '17', '1776', '777', '707', '1717', '1977', '2027', '27', '37', '47', '7070', '700', '7', '57', '67'],
    8: ['88', '18', '1858', '888', '808', '1818', '1988', '2028', '28', '38', '48', '8080', '800', '8', '58', '68'],
    9: ['99', '19', '1939', '999', '909', '1919', '1999', '2029', '29', '39', '49', '9090', '900', '9', '59', '69'],
    '.': ['end.', 'yes.', 'Done.', 'a.m.', 'p.m.', 'etc.', '3.14', 'e.g.', 'i.e.', 'Go.', 'so.', 'no.', '0.5', '9.99'],
    ',': ['yes,', 'no,', 'then,', 'so,', '1,000', 'one,', 'two,', 'here,', 'well,', 'now,', '10,000', 'red,', 'blue,'],
    '\'': ['it\'s', 'don\'t', 'can\'t', 'I\'m', 'we\'re', 'o\'clock', 'ma\'am', 'you\'ll', 'isn\'t', 'that\'s', 'let\'s', 'won\'t'],
    '"': ['"yes"', '"no"', '"hello"', '"why"', '"ink"', '"pen"', '"nib"', '"so"', '"go"', '"thanks"', '"now"', '"wow"'],
    '!': ['Yes!', 'Go!', 'Wow!', 'Oh!', 'Bravo!', 'Hooray!', 'Done!', 'Look!', 'Now!', 'Ink!', 'Hello!', 'Stop!', 'Run!'],
    '?': ['Why?', 'Who?', 'How?', 'What?', 'When?', 'Where?', 'Really?', 'Yes?', 'No?', 'Which?', 'Ready?', 'Tea?'],
    ':': ['Note:', 'Dear:', '3:30', '12:00', 'Ratio:', 'PS:', '1:2', 'List:', 'Time:', '9:15', 'Re:', 'Step:'],
    ';': ['yes;', 'then;', 'so;', 'and;', 'first;', 'next;', 'last;', 'now;', 'here;', 'there;', 'once;', 'again;'],
    '-': ['well-made', 'two-tone', 'pen-and-ink', 'x-height', 'all-in', 'up-to-date', 'one-way', 're-ink', 'hand-made', 'co-op'],
    '–': ['1–9', 'a–f', 'A–Z', '9–5', '2020–2026', '1–2', '10–20', 'g–z', 'May–June', '0–9', '4–5'],
    '—': ['yes—no', 'wait—', 'so—', 'this—that', 'ink—pen', 'well—', 'now—', 'here—there', 'and—', 'one—two'],
    '(': ['(yes)', '(no)', '(ink)', '(a)', '(1)', '(see)', '(nib)', '(pen)', '(or)', '(2)', '(b)', '(etc.)'],
    ')': ['(pen)', '(b)', '(2)', 'a)', 'b)', '1)', '(nib)', '(ink)', 'c)', '2)', '3)', '(yes)'],
    '/': ['and/or', 'yes/no', '1/2', '3/4', 'on/off', 'in/out', 'w/o', 'up/down', '1/4', 'a/b', '24/7', 'km/h'],
    '+': ['1+1', '2+2', 'a+b', 'A+', '+1', 'pen+ink', 'C+', '3+4', '10+', 'x+y', '1+2+3', 'B+'],
    '=': ['1=1', 'a=b', '2+2=4', 'x=5', '5=5', '1+1=2', 'y=x', 'n=9', '3=3', 'e=mc2', 'A=1', '4=4'],
    '#': ['#1', '#2', '#3', '#10', '#ink', '#pen', '#nib', '#100', '#4', '#5', '#art', '#7'],
    '%': ['100%', '50%', '10%', '25%', '99%', '1%', '75%', '20%', '5%', '60%', '33%', '90%'],
    '$': ['$1', '$5', '$10', '$20', '$100', '$9.99', '$0.50', '$2', '$50', '$3', '$25', '$7']
  },

  /* Review sheets pick words from this list that use only the letters in the set. */
  wordList: ('a ace aced add bad bade bead bed bee beef cab cad cafe cede dab dad deaf decaf deed ebb face faced fad fade faded fed fee feed ' +
    'and any area back bake been big bird cage call came can cold come cut day did dig dog each egg even fall far fig fish five ' +
    'gift give glad gold good hand have head hide high hill home ink jam jig join just keep kind king lake land learn like line ' +
    'make man may mind more name near nib nine none note old once only open page pen pick plan quick quiet quill rain read ' +
    'ride rule sand seed side sign slant some song stem stroke take than then time tone true unit upon very vine wave well ' +
    'wind wing word work write year yes young zero zone').split(' ')
};

/* ---------- extras: the rest of ASCII, Greek, and accented Latin letters, from the same 14 strokes ----------
   Practised as the Extras set. Pulled down or left to right like everything else. */
(function () {
  const G = window.KIT.glyphs;
  const add = (ch, w, s) => { G[ch] = { src: 'extra', w: w, s: s }; };

  /* the rest of printable ASCII */
  add('&', 5.4, [[1, 'M 1.9 6.75 C 1.2 6.75 0.85 6.2 1.0 5.6 C 1.15 5.0 1.6 4.6 2.0 4.2'],
                 [5, 'M 1.9 6.75 C 2.6 6.75 2.95 6.2 2.8 5.6 C 2.65 5.0 2.3 4.6 2.0 4.2'],
                 [1, 'M 2.0 4.2 C 1.0 3.6 0.3 2.8 0.35 1.8 C 0.4 0.8 1.1 0.35 1.9 0.35 C 2.6 0.35 3.2 0.8 3.6 1.4'],
                 [12, 'M 2.0 4.2 C 2.8 3.2 3.5 1.8 4.0 1.0 C 4.3 0.5 4.6 0.35 5.0 0.45'],
                 [2, 'M 3.3 2.7 L 4.4 2.75']]);
  add('@', 6.4, [[1, 'M 3.6 4.4 C 3.0 4.5 2.2 4.0 2.2 3.0 C 2.2 2.1 2.7 1.7 3.2 1.75 C 3.6 1.8 3.9 2.2 4.1 2.6'],
                 [3, 'M 4.2 4.45 L 4.2 2.2 C 4.2 1.75 4.4 1.6 4.7 1.62 C 5.3 1.7 5.9 2.4 5.9 3.6'],
                 [1, 'M 4.6 6.3 C 3.2 6.9 1.4 6.4 0.8 5.0 C 0.2 3.6 0.4 1.6 1.6 0.5 C 2.6 -0.3 4.3 -0.2 5.4 0.7']]);
  add('*', 4.0, [[9, 'M 2.0 7.4 L 2.0 4.8'], [12, 'M 0.9 6.9 L 3.1 5.3'], [1, 'M 3.1 6.9 L 0.9 5.3']]);
  add('^', 4.0, [[1, 'M 2.0 8.0 L 0.7 6.2'], [12, 'M 2.0 8.0 L 3.3 6.2']]);
  add('~', 3.8, [[6, 'M 0.3 3.0 C 0.7 3.8 1.3 3.9 1.9 3.4 C 2.5 2.9 3.1 3.0 3.5 3.8']]);
  add('`', 2.0, [[14, 'M 0.3 8.6 L 1.35 7.35']]);
  add('_', 4.0, [[2, 'M 0.0 -1.0 L 4.0 -1.0']]);
  add('|', 2.0, [[7, 'M 1.0 8.2 L 1.0 -3.1']]);
  add('\\', 3.6, [[12, 'M 0.3 8.65 L 3.2 -1.0']]);
  add('[', 2.8, [[9, 'M 1.0 8.65 L 1.0 -3.0'], [2, 'M 1.0 8.62 L 2.3 8.62'], [2, 'M 1.0 -2.98 L 2.3 -2.98']]);
  add(']', 2.8, [[2, 'M 0.4 8.62 L 1.7 8.62'], [9, 'M 1.7 8.65 L 1.7 -3.0'], [2, 'M 0.4 -2.98 L 1.7 -2.98']]);
  add('{', 2.8, [[1, 'M 2.4 8.6 C 1.6 8.6 1.3 8.0 1.3 7.0 L 1.3 4.2 C 1.3 3.2 0.9 2.85 0.3 2.8'],
                 [3, 'M 0.3 2.8 C 0.9 2.75 1.3 2.4 1.3 1.4 L 1.3 -1.6 C 1.3 -2.6 1.6 -3.0 2.4 -3.0']]);
  add('}', 2.8, [[5, 'M 0.4 8.6 C 1.2 8.6 1.5 8.0 1.5 7.0 L 1.5 4.2 C 1.5 3.2 1.9 2.85 2.5 2.8'],
                 [10, 'M 2.5 2.8 C 1.8 2.7 1.5 2.3 1.5 1.4 L 1.5 -1.9'],
                 [8, 'M 0.4 -3.0 C 0.9 -2.95 1.35 -2.6 1.5 -1.9']]);
  add('<', 3.8, [[1, 'M 3.2 4.6 L 0.5 2.5'], [12, 'M 0.5 2.5 L 3.2 0.4']]);
  add('>', 3.8, [[12, 'M 0.6 4.6 L 3.3 2.5'], [1, 'M 3.3 2.5 L 0.6 0.4']]);

  /* Greek, small letters */
  /* alpha crosses itself on the right, like a fish, so it is never read as an a */
  add('α', 5.3, [[1, 'M 2.1 4.62 C 1.1 4.62 0.4 3.7 0.4 2.4 C 0.4 1.1 0.9 0.35 1.6 0.35'],
                      [12, 'M 2.1 4.62 C 3.2 4.62 3.3 2.6 3.7 1.3 C 3.9 0.6 4.3 0.2 4.9 0.8'],
                      [1, 'M 4.7 4.65 C 4.1 3.0 3.0 0.35 1.6 0.35']]);
  add('β', 4.6, [[7, 'M 0.6 7.8 L 0.6 -3.1'],
                      [5, 'M 0.6 7.8 C 0.9 8.5 1.6 8.7 2.3 8.6 C 3.1 8.5 3.4 7.8 3.2 7.0 C 3.0 6.2 2.2 5.4 1.2 5.2'],
                      [5, 'M 1.2 5.2 C 2.6 5.1 3.7 4.2 3.7 2.8 C 3.7 1.6 3.4 0.95 3.0 0.65'],
                      [8, 'M 0.65 0.8 C 1.0 0.45 1.4 0.35 1.8 0.35 C 2.3 0.35 2.7 0.45 3.0 0.65']]);                                           // beta
  add('γ', 4.2, [[12, 'M -0.1 4.15 L 0.4 4.65 C 0.8 3.0 1.5 1.2 2.0 -0.2'],
                      [1, 'M 3.3 4.65 C 3.0 3.0 2.3 1.0 1.6 -0.8 C 1.3 -1.7 1.2 -2.6 1.5 -3.3']]);                                            // gamma
  add('δ', 4.3, [[1, 'M 3.3 8.2 C 2.8 8.7 1.6 8.7 1.3 8.0 C 1.0 7.3 1.8 6.6 2.4 6.0 C 2.9 5.5 3.3 5.0 3.4 4.3'],
                      [1, 'M 2.3 4.9 C 1.2 4.8 0.4 3.8 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35'],
                      [5, 'M 3.4 4.3 C 3.5 3.6 3.4 2.6 3.3 2.0 C 3.1 0.9 2.6 0.35 1.8 0.35']]);                                               // delta
  add('ε', 3.6, [[1, 'M 2.9 4.4 C 2.4 4.75 1.1 4.75 0.8 4.0 C 0.6 3.4 1.2 2.8 2.0 2.6'],
                      [1, 'M 2.0 2.6 C 1.0 2.6 0.35 2.0 0.4 1.3 C 0.45 0.6 1.2 0.3 2.0 0.35 C 2.6 0.4 3.0 0.65 3.3 1.0'],
                      [2, 'M 1.4 2.6 L 2.4 2.6']]);                                                                                          // epsilon
  add('θ', 4.0, [[1, 'M 2.0 8.65 C 0.9 8.65 0.4 6.8 0.4 4.5 C 0.4 2.0 1.0 0.35 1.9 0.35'],
                      [5, 'M 2.0 8.65 C 3.0 8.65 3.5 6.8 3.5 4.5 C 3.5 2.0 2.9 0.35 1.9 0.35'],
                      [2, 'M 0.5 4.6 L 3.4 4.6']]);                                                                                          // theta
  add('λ', 4.8, [[12, 'M 0.2 8.4 C 0.6 8.8 1.1 8.6 1.4 7.9 L 3.4 1.0 C 3.6 0.45 4.0 0.3 4.5 0.5'],
                      [1, 'M 2.3 4.8 L 0.4 0.35']]);                                                                                         // lambda
  add('μ', 5.3, [[9, 'M -0.1 4.15 L 0.5 4.65 L 0.5 -3.65'],
                      [8, 'M 0.55 1.4 C 0.6 0.6 1.0 0.35 1.6 0.35 C 2.3 0.35 2.9 1.2 3.3 2.2'],
                      [3, 'M 3.35 4.65 L 3.35 1.15 C 3.35 0.55 3.6 0.32 4.0 0.35 C 4.3 0.38 4.55 0.6 4.8 0.95']]);                            // mu
  add('π', 5.4, [[2, 'M 0.2 4.62 C 1.6 4.75 3.4 4.75 4.9 4.6'],
                      [9, 'M 1.4 4.65 L 1.1 0.35'],
                      [3, 'M 3.5 4.65 L 3.5 1.15 C 3.5 0.55 3.75 0.32 4.15 0.35 C 4.45 0.38 4.7 0.6 4.95 0.95']]);                            // pi
  add('σ', 4.6, [[1, 'M 2.4 4.62 C 1.2 4.62 0.4 3.8 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35'],
                      [5, 'M 2.4 4.62 C 3.2 4.4 3.45 3.5 3.35 2.5 C 3.25 1.2 2.6 0.35 1.8 0.35'],
                      [2, 'M 1.8 4.62 L 4.4 4.65']]);                                                                                        // sigma
  add('τ', 4.0, [[2, 'M 0.2 4.62 L 3.8 4.65'],
                      [3, 'M 1.9 4.65 L 1.9 1.15 C 1.9 0.55 2.15 0.32 2.55 0.35 C 2.85 0.38 3.1 0.6 3.35 0.95']]);                            // tau
  add('φ', 4.8, [[7, 'M 2.4 8.2 L 2.4 -3.1'],
                      [1, 'M 2.4 4.62 C 1.2 4.62 0.4 3.8 0.4 2.5 C 0.4 1.1 1.2 0.35 2.4 0.35'],
                      [5, 'M 2.4 4.62 C 3.6 4.62 4.4 3.8 4.4 2.5 C 4.4 1.1 3.6 0.35 2.4 0.35']]);                                             // phi
  add('ω', 6.2, [[1, 'M 1.2 4.65 C 0.6 4.0 0.35 3.0 0.4 2.0 C 0.45 0.9 1.0 0.35 1.6 0.35 C 2.3 0.35 2.8 1.0 3.0 2.2'],
                      [5, 'M 5.0 4.65 C 5.6 4.0 5.85 3.0 5.8 2.0'],
                      [8, 'M 3.0 2.2 C 3.1 1.0 3.6 0.35 4.4 0.35 C 5.1 0.35 5.7 1.0 5.8 2.0']]);                                             // omega

  /* Greek capitals (the ones shaped like Latin capitals use those) */
  add('Γ', 5.0, [[9, 'M 0.8 8.65 L 0.8 0.35'], [2, 'M 0.3 8.62 L 4.2 8.65 C 4.4 8.65 4.5 8.5 4.5 8.25']]);                           // Gamma
  add('Δ', 6.6, [[1, 'M 3.3 8.65 L 0.4 0.4'], [12, 'M 3.3 8.65 L 6.0 0.4'], [2, 'M 0.3 0.38 L 6.2 0.4']]);                           // Delta
  add('Θ', 6.3, [[1, 'M 2.9 8.65 C 1.3 8.65 0.3 6.6 0.3 4.4 C 0.3 2.0 1.4 0.35 2.9 0.35'],
                      [5, 'M 2.9 8.65 C 4.5 8.65 5.5 6.6 5.5 4.4 C 5.5 2.0 4.4 0.35 2.9 0.35'], [2, 'M 1.4 4.5 L 4.4 4.5']]);               // Theta
  add('Λ', 7.0, [[1, 'M 3.3 8.65 L 0.4 0.35'],
                      [12, 'M 3.3 8.65 C 3.9 6.0 4.6 3.0 5.2 1.0 C 5.4 0.5 5.7 0.3 6.2 0.4 C 6.5 0.5 6.7 0.65 6.9 0.9']]);                   // Lambda
  add('Π', 6.4, [[2, 'M 0.3 8.62 L 6.0 8.65'], [9, 'M 1.2 8.65 L 1.2 0.35'], [9, 'M 5.1 8.65 L 5.1 0.35']]);                         // Pi
  add('Σ', 5.6, [[2, 'M 0.4 8.62 L 5.0 8.65 C 5.2 8.65 5.3 8.5 5.3 8.25'], [12, 'M 0.5 8.6 L 3.0 4.5'], [1, 'M 3.0 4.5 L 0.4 0.4'],
                      [2, 'M 0.4 0.38 L 5.2 0.4 C 5.4 0.4 5.5 0.6 5.55 0.85']]);                                                             // Sigma
  add('Φ', 6.6, [[9, 'M 3.3 8.65 L 3.3 0.35'], [1, 'M 3.3 7.0 C 1.6 7.0 0.4 6.0 0.4 4.5 C 0.4 3.0 1.6 2.0 3.3 2.0'],
                      [5, 'M 3.3 7.0 C 5.0 7.0 6.2 6.0 6.2 4.5 C 6.2 3.0 5.0 2.0 3.3 2.0']]);                                                // Phi
  add('Ω', 6.6, [[1, 'M 3.3 8.65 C 1.6 8.65 0.5 7.0 0.5 5.0 C 0.5 3.2 1.6 1.8 2.3 0.4'],
                      [5, 'M 3.3 8.65 C 5.0 8.65 6.1 7.0 6.1 5.0 C 6.1 3.2 5.0 1.8 4.3 0.4'],
                      [2, 'M 0.7 0.38 L 2.4 0.4'], [2, 'M 4.2 0.38 L 5.9 0.4']]);                                                            // Omega

  /* the rest of Greek */
  add('ζ', 4.0, [[2, 'M 0.8 8.62 L 3.4 8.65'], [1, 'M 3.2 8.6 C 2.0 7.6 0.4 5.6 0.4 3.4 C 0.4 1.6 1.2 0.8 2.4 0.7'],
                 [5, 'M 2.4 0.7 C 3.2 0.6 3.5 0.0 3.3 -0.6 C 3.1 -1.2 2.4 -1.6 1.8 -1.9']]);
  add('η', 4.4, [[13, 'M -0.1 4.15 L 0.5 4.65 L 0.5 0.35'], [11, 'M 0.55 2.9 C 1.0 4.1 1.8 4.65 2.5 4.6 C 3.1 4.55 3.35 4.1 3.35 3.3 L 3.35 -3.65']]);
  /* nu: one straight side, one that bows and turns in at the top; the point tells it from v and upsilon */
  add('ν', 4.2, [[12, 'M 0.0 4.62 L 0.7 4.65 L 1.6 0.35'], [5, 'M 2.9 4.65 C 3.9 4.3 3.5 2.2 1.6 0.35']]);
  add('κ', 4.0, [[9, 'M 0.5 4.65 L 0.5 0.35'], [1, 'M 3.0 4.65 L 0.6 2.3'], [12, 'M 1.4 2.9 L 2.6 0.9 C 2.9 0.45 3.2 0.3 3.6 0.45']]);
  add('ξ', 4.0, [[2, 'M 0.8 8.62 L 3.4 8.65'], [1, 'M 2.8 8.3 C 1.8 8.3 1.2 7.6 1.3 6.9 C 1.4 6.2 2.2 5.8 3.0 5.8'],
                 [1, 'M 3.0 5.8 C 1.6 5.8 0.4 4.8 0.4 3.2 C 0.4 1.6 1.4 0.8 2.4 0.7'], [5, 'M 2.4 0.7 C 3.2 0.6 3.5 0.0 3.3 -0.6 C 3.1 -1.2 2.4 -1.6 1.8 -1.9']]);
  add('ρ', 4.2, [[1, 'M 2.0 4.62 C 1.1 4.62 0.5 3.8 0.5 2.5 L 0.5 -3.6'],
                 [5, 'M 2.0 4.62 C 2.9 4.62 3.4 3.7 3.35 2.5 C 3.3 1.2 2.7 0.35 1.8 0.35 C 1.3 0.35 0.9 0.5 0.6 0.8']]);
  add('ς', 3.6, [[1, 'M 3.1 4.45 C 2.5 4.75 1.1 4.75 0.6 3.8 C 0.2 3.0 0.4 1.8 1.4 1.2 C 2.2 0.8 2.9 0.6 2.9 -0.2 C 2.9 -0.8 2.5 -1.2 2.0 -1.5']]);
  add('υ', 4.0, [[1, 'M 0.6 4.65 C 0.45 3.6 0.4 2.6 0.45 1.8 C 0.5 0.9 1.0 0.35 1.6 0.35'], [5, 'M 3.0 4.65 C 3.4 4.0 3.5 3.0 3.4 2.0'],
                 [8, 'M 1.6 0.35 C 2.5 0.35 3.3 0.9 3.4 2.0']]);
  add('χ', 4.4, [[12, 'M 0.0 4.4 C 0.3 4.7 0.7 4.6 1.0 4.0 L 3.0 -2.4 C 3.3 -3.0 3.7 -3.1 4.1 -2.8'], [1, 'M 3.8 4.65 L 0.4 -3.2']]);
  add('ψ', 4.8, [[7, 'M 2.3 8.2 L 2.3 -3.1'], [1, 'M 0.4 4.65 C 0.35 3.0 0.8 1.2 2.3 1.0'], [5, 'M 4.2 4.65 C 4.3 3.6 4.2 2.6 3.9 2.0'],
                 [8, 'M 2.3 1.0 C 3.0 1.0 3.6 1.4 3.9 2.0']]);
  add('Ξ', 5.6, [[2, 'M 0.4 8.62 L 5.0 8.65'], [2, 'M 1.0 4.6 L 4.4 4.6'], [2, 'M 0.4 0.38 L 5.2 0.4']]);
  add('Ψ', 6.0, [[9, 'M 3.0 8.65 L 3.0 0.35'], [1, 'M 0.4 8.65 C 0.4 6.0 1.2 4.2 3.0 4.0'], [5, 'M 5.6 8.65 C 5.6 7.0 5.4 5.6 4.9 4.8'],
                 [8, 'M 3.0 4.0 C 3.9 4.0 4.5 4.3 4.9 4.8']]);

  /* Latin extended: the Germanic and Nordic letters */
  add('Æ', 7.6, [[1, 'M 3.4 8.65 L 0.4 0.35'], [9, 'M 3.6 8.65 L 3.6 0.35'], [2, 'M 3.0 8.62 L 6.8 8.65'], [2, 'M 1.6 3.6 L 3.6 3.6'],
                 [2, 'M 3.6 4.6 L 6.0 4.6'], [2, 'M 3.6 0.38 L 7.0 0.4']]);
  add('æ', 6.8, [[1, 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5'],
                 [2, 'M 1.5 4.62 C 2.1 4.68 2.7 4.68 3.3 4.62'], [9, 'M 3.3 4.65 L 3.3 1.2'],
                 [1, 'M 5.0 4.6 C 4.2 4.6 3.45 3.8 3.4 2.5 C 3.35 1.1 3.95 0.35 4.8 0.35 C 5.4 0.35 5.85 0.6 6.2 1.0'],
                 [5, 'M 4.8 4.62 C 5.7 4.75 6.25 4.35 6.2 3.7 C 6.15 3.0 5.3 2.55 3.75 2.45']]);
  add('Œ', 7.6, [[1, 'M 3.6 8.65 C 1.6 8.65 0.3 6.6 0.3 4.4 C 0.3 2.0 1.6 0.35 3.6 0.35'], [9, 'M 3.6 8.65 L 3.6 0.35'],
                 [2, 'M 3.6 8.62 L 7.0 8.65'], [2, 'M 3.6 4.6 L 6.2 4.6'], [2, 'M 3.6 0.38 L 7.2 0.4']]);
  add('œ', 6.8, [[1, 'M 2.0 4.62 C 1.1 4.62 0.4 3.8 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35'], [5, 'M 2.0 4.62 C 2.9 4.62 3.4 3.7 3.35 2.5 C 3.3 1.2 2.7 0.35 1.8 0.35'],
                 [1, 'M 5.0 4.6 C 4.2 4.6 3.45 3.8 3.4 2.5 C 3.35 1.1 3.95 0.35 4.8 0.35 C 5.4 0.35 5.85 0.6 6.2 1.0'],
                 [5, 'M 4.8 4.62 C 5.7 4.75 6.25 4.35 6.2 3.7 C 6.15 3.0 5.3 2.55 3.75 2.45']]);
  add('ß', 4.2, [[4, 'M 0.6 7.8 L 0.6 0.35'], [5, 'M 0.6 7.8 C 0.9 8.5 1.6 8.7 2.3 8.6 C 3.1 8.5 3.4 7.8 3.2 7.0 C 3.0 6.2 2.2 5.4 1.4 5.2'],
                 [5, 'M 1.4 5.2 C 2.6 5.0 3.6 4.0 3.6 2.6 C 3.6 1.5 3.3 0.9 2.9 0.6'], [8, 'M 1.4 0.5 C 1.8 0.3 2.4 0.3 2.9 0.6']]);
  add('Ð', 6.5, G.D.s.concat([[2, 'M 0.0 4.6 L 2.0 4.6']]));
  add('ð', 4.3, [[1, 'M 3.3 8.2 C 2.8 8.7 1.6 8.7 1.3 8.0 C 1.0 7.3 1.8 6.6 2.4 6.0 C 2.9 5.5 3.3 5.0 3.4 4.3'],
                 [1, 'M 2.3 4.9 C 1.2 4.8 0.4 3.8 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35'],
                 [5, 'M 3.4 4.3 C 3.5 3.6 3.4 2.6 3.3 2.0 C 3.1 0.9 2.6 0.35 1.8 0.35'], [2, 'M 1.4 6.9 L 3.2 7.5']]);
  add('Þ', 5.0, [[9, 'M 0.8 8.65 L 0.8 0.35'], [5, 'M 0.8 6.6 C 2.5 6.7 4.2 6.3 4.2 4.6 C 4.2 2.9 2.5 2.5 0.9 2.6']]);
  add('þ', 4.5, [[7, 'M 0.5 8.2 L 0.5 -3.1'], [5, 'M 0.55 3.0 C 1.0 4.2 1.8 4.65 2.5 4.6 C 3.2 4.55 3.5 3.8 3.5 2.7 C 3.5 1.4 3.0 0.4 2.1 0.35 C 1.5 0.33 1.0 0.5 0.6 0.8']]);
  add('Ł', 5.3, G.L.s.concat([[1, 'M 2.4 5.8 L 0.0 3.4']]));
  add('ł', 2.5, G.l.s.concat([[1, 'M 1.6 5.6 L -0.4 3.6']]));

  /* Cyrillic capitals */
  add('Б', 5.4, [[9, 'M 0.8 8.65 L 0.8 0.35'], [2, 'M 0.3 8.62 L 4.4 8.65 C 4.6 8.65 4.7 8.5 4.7 8.25'],
                 [5, 'M 0.8 5.0 C 2.6 5.1 4.6 4.6 4.6 2.7 C 4.6 1.1 3.3 0.35 2.0 0.35 C 1.5 0.35 1.0 0.37 0.3 0.4']]);
  add('Д', 6.4, [[1, 'M 2.0 8.65 C 1.9 5.0 1.5 2.0 0.8 0.4'], [9, 'M 5.0 8.65 L 5.0 0.35'], [2, 'M 1.6 8.62 L 5.4 8.65'],
                 [2, 'M -0.2 0.38 L 6.0 0.4'], [9, 'M -0.1 0.4 L -0.1 -1.6'], [9, 'M 5.9 0.4 L 5.9 -1.6']]);
  add('Ж', 7.0, [[9, 'M 3.4 8.65 L 3.4 0.35'], [12, 'M 0.2 8.6 L 3.3 4.6'], [1, 'M 6.6 8.6 L 3.5 4.6'], [1, 'M 3.3 4.6 L 0.2 0.4'], [12, 'M 3.5 4.6 L 6.6 0.4']]);
  add('З', 5.0, [[5, 'M 0.6 7.6 C 1.0 8.4 1.9 8.7 2.8 8.65 C 3.9 8.55 4.3 7.7 4.0 6.7 C 3.7 5.7 2.8 5.0 1.7 4.9'],
                 [5, 'M 1.7 4.9 C 3.3 4.9 4.6 4.0 4.6 2.6 C 4.6 1.7 4.3 1.1 3.8 0.8'], [8, 'M 0.3 1.3 C 0.8 0.6 1.6 0.35 2.4 0.35 C 3.0 0.35 3.4 0.5 3.8 0.8']]);
  add('И', 5.8, [[9, 'M 0.8 8.65 L 0.8 0.35'], [1, 'M 5.0 8.65 L 0.9 0.4'], [9, 'M 5.0 8.65 L 5.0 0.35']]);
  add('Л', 5.8, [[1, 'M 2.6 8.65 C 2.5 5.0 1.7 1.8 0.3 0.4'], [2, 'M 2.2 8.62 L 5.4 8.65'], [9, 'M 5.0 8.65 L 5.0 0.35']]);
  add('У', 5.8, [[12, 'M 0.0 8.2 L 0.5 8.65 C 1.0 7.0 1.9 5.4 3.0 4.4'], [1, 'M 5.4 8.65 C 4.6 6.4 3.4 3.4 2.0 0.4']]);
  add('Ц', 6.0, [[9, 'M 0.8 8.65 L 0.8 0.35'], [9, 'M 4.6 8.65 L 4.6 0.35'], [2, 'M 0.8 0.38 L 5.4 0.4'], [9, 'M 5.3 0.4 L 5.3 -1.6']]);
  add('Ч', 5.4, [[9, 'M 0.8 8.65 L 0.8 6.0'], [8, 'M 0.8 6.0 C 0.8 4.6 1.8 4.0 3.0 4.0 C 3.6 4.0 4.2 4.2 4.6 4.6'], [9, 'M 4.6 8.65 L 4.6 0.35']]);
  add('Ш', 6.8, [[9, 'M 0.8 8.65 L 0.8 0.35'], [9, 'M 3.4 8.65 L 3.4 0.35'], [9, 'M 6.0 8.65 L 6.0 0.35'], [2, 'M 0.8 0.38 L 6.0 0.4']]);
  add('Щ', 7.4, [[9, 'M 0.8 8.65 L 0.8 0.35'], [9, 'M 3.4 8.65 L 3.4 0.35'], [9, 'M 6.0 8.65 L 6.0 0.35'], [2, 'M 0.8 0.38 L 6.8 0.4'], [9, 'M 6.7 0.4 L 6.7 -1.6']]);
  add('Ъ', 5.4, [[2, 'M -0.2 8.62 L 1.4 8.65'], [9, 'M 1.4 8.65 L 1.4 0.35'],
                 [5, 'M 1.4 5.0 C 3.0 5.1 4.8 4.6 4.8 2.7 C 4.8 1.1 3.6 0.35 2.4 0.35 C 2.0 0.35 1.6 0.37 1.0 0.4']]);
  add('Ы', 6.4, [[9, 'M 0.8 8.65 L 0.8 0.35'], [5, 'M 0.8 5.0 C 2.4 5.1 4.0 4.6 4.0 2.7 C 4.0 1.1 2.9 0.35 1.8 0.35 C 1.4 0.35 1.0 0.37 0.4 0.4'], [9, 'M 5.6 8.65 L 5.6 0.35']]);
  add('Ь', 4.8, [[9, 'M 0.8 8.65 L 0.8 0.35'], [5, 'M 0.8 5.0 C 2.4 5.1 4.0 4.6 4.0 2.7 C 4.0 1.1 2.9 0.35 1.8 0.35 C 1.4 0.35 1.0 0.37 0.4 0.4']]);
  add('Э', 6.0, [[5, 'M 0.8 8.2 C 1.4 8.6 2.0 8.7 2.8 8.65 C 4.4 8.6 5.4 6.6 5.4 4.4 C 5.4 2.4 4.8 1.1 3.9 0.6'],
                 [8, 'M 0.8 1.0 C 1.3 0.5 2.0 0.35 2.8 0.35 C 3.2 0.35 3.6 0.45 3.9 0.6'], [2, 'M 2.0 4.6 L 5.2 4.6']]);
  add('Ю', 7.6, [[9, 'M 0.8 8.65 L 0.8 0.35'], [2, 'M 0.8 4.6 L 2.4 4.6'], [1, 'M 4.6 8.65 C 3.2 8.65 2.3 6.6 2.3 4.4 C 2.3 2.0 3.2 0.35 4.6 0.35'],
                 [5, 'M 4.6 8.65 C 6.0 8.65 6.9 6.6 6.9 4.4 C 6.9 2.0 6.0 0.35 4.6 0.35']]);
  add('Я', 5.4, [[1, 'M 4.6 8.62 C 3.0 8.7 1.0 8.6 0.8 6.8 C 0.6 5.2 2.2 4.4 4.4 4.4'], [9, 'M 4.6 8.65 L 4.6 0.35'], [1, 'M 2.6 4.4 L 0.4 0.4']]);

  /* Cyrillic small letters, in the italic forms a Western hand writes */
  add('б', 4.2, [[1, 'M 3.4 8.3 C 2.4 7.9 1.0 7.0 0.6 5.0 C 0.4 3.8 0.4 3.0 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35'],
                 [5, 'M 1.6 4.62 C 2.7 4.7 3.35 3.7 3.35 2.5 C 3.35 1.2 2.7 0.35 1.8 0.35']]);
  add('в', 3.8, [[9, 'M 0.6 4.65 L 0.6 0.35'], [5, 'M 0.6 4.62 C 1.6 4.7 2.8 4.6 2.8 3.6 C 2.8 2.9 2.0 2.6 1.0 2.55'],
                 [5, 'M 1.0 2.55 C 2.4 2.55 3.3 2.0 3.3 1.3 C 3.3 0.9 3.1 0.6 2.8 0.5'], [8, 'M 0.6 0.38 C 1.2 0.3 2.2 0.3 2.8 0.5']]);
  add('г', 3.4, [[9, 'M 0.6 4.65 L 0.6 0.35'], [2, 'M 0.2 4.62 L 2.8 4.65 C 3.0 4.65 3.1 4.5 3.1 4.3']]);
  add('д', 4.8, [[1, 'M 1.6 4.65 C 1.5 2.8 1.2 1.4 0.7 0.4'], [9, 'M 3.6 4.65 L 3.6 0.35'], [2, 'M 1.2 4.62 L 4.0 4.65'],
                 [2, 'M 0.0 0.38 L 4.4 0.4'], [9, 'M 0.1 0.4 L 0.1 -1.4'], [9, 'M 4.3 0.4 L 4.3 -1.4']]);
  add('ж', 5.4, [[9, 'M 2.6 4.65 L 2.6 0.35'], [12, 'M 0.2 4.6 L 2.5 2.5'], [1, 'M 5.0 4.6 L 2.7 2.5'], [1, 'M 2.5 2.5 L 0.2 0.4'], [12, 'M 2.7 2.5 L 5.0 0.4']]);
  add('з', 4.0, [[5, 'M 0.5 4.0 C 0.9 4.55 1.6 4.7 2.2 4.65 C 3.0 4.6 3.3 4.1 3.1 3.5 C 2.9 2.9 2.2 2.6 1.4 2.55'],
                 [5, 'M 1.4 2.55 C 2.6 2.55 3.5 2.0 3.5 1.3 C 3.5 0.95 3.3 0.65 3.0 0.5'], [8, 'M 0.3 0.8 C 0.8 0.45 1.4 0.33 2.0 0.35 C 2.4 0.36 2.7 0.42 3.0 0.5']]);
  add('л', 5.2, [[1, 'M 1.8 4.65 C 1.7 2.8 1.2 1.2 0.3 0.4'], [2, 'M 1.4 4.62 L 3.8 4.65'],
                 [3, 'M 3.5 4.65 L 3.5 1.15 C 3.5 0.55 3.75 0.32 4.15 0.35 C 4.45 0.38 4.7 0.6 4.95 0.95']]);
  add('м', 4.9, [[9, 'M 0.6 4.65 L 0.5 0.35'], [12, 'M 0.6 4.65 L 2.4 0.4'], [1, 'M 4.2 4.65 L 2.4 0.4'], [9, 'M 4.2 4.65 L 4.3 0.35']]);
  add('н', 4.2, [[9, 'M 0.6 4.65 L 0.6 0.35'], [9, 'M 3.6 4.65 L 3.6 0.35'], [2, 'M 0.6 2.5 L 3.6 2.5']]);
  add('ц', 4.4, [[3, 'M -0.1 4.15 L 0.5 4.65 L 0.5 1.4 C 0.5 0.6 1.0 0.35 1.6 0.35 C 2.3 0.35 2.9 1.2 3.3 2.2'], [10, 'M 3.35 4.65 L 3.35 -1.4']]);
  add('ч', 5.1, [[9, 'M 0.6 4.65 L 0.6 3.2'], [8, 'M 0.6 3.2 C 0.7 2.4 1.4 2.1 2.2 2.1 C 2.7 2.1 3.1 2.3 3.4 2.6'],
                 [3, 'M 3.4 4.65 L 3.4 1.15 C 3.4 0.55 3.65 0.32 4.05 0.35 C 4.35 0.38 4.6 0.6 4.85 0.95']]);
  add('ш', 8.1, [[3, 'M -0.1 4.15 L 0.5 4.65 L 0.5 1.4 C 0.5 0.6 1.0 0.35 1.6 0.35 C 2.3 0.35 2.9 1.2 3.3 2.2'],
                 [3, 'M 3.35 4.65 L 3.35 1.4 C 3.35 0.6 3.85 0.35 4.45 0.35 C 5.15 0.35 5.75 1.2 6.15 2.2'],
                 [3, 'M 6.2 4.65 L 6.2 1.15 C 6.2 0.55 6.45 0.32 6.85 0.35 C 7.15 0.38 7.4 0.6 7.65 0.95']]);
  add('щ', 7.0, [[3, 'M -0.1 4.15 L 0.5 4.65 L 0.5 1.4 C 0.5 0.6 1.0 0.35 1.6 0.35 C 2.3 0.35 2.9 1.2 3.3 2.2'],
                 [3, 'M 3.35 4.65 L 3.35 1.4 C 3.35 0.6 3.85 0.35 4.45 0.35 C 5.15 0.35 5.75 1.2 6.15 2.2'], [10, 'M 6.2 4.65 L 6.2 -1.4']]);
  add('ъ', 4.0, [[2, 'M -0.1 4.62 L 1.1 4.65'], [9, 'M 1.1 4.65 L 1.1 0.35'],
                 [5, 'M 1.1 2.8 C 2.3 2.85 3.6 2.6 3.6 1.5 C 3.6 0.7 2.8 0.35 2.0 0.35 C 1.7 0.35 1.4 0.36 0.8 0.4']]);
  add('ы', 4.6, [[9, 'M 0.6 4.65 L 0.6 0.35'], [5, 'M 0.6 2.8 C 1.8 2.85 3.0 2.6 3.0 1.5 C 3.0 0.7 2.2 0.35 1.4 0.35 C 1.1 0.35 0.8 0.36 0.3 0.4'], [9, 'M 4.0 4.65 L 4.0 0.35']]);
  add('ь', 3.6, [[9, 'M 0.6 4.65 L 0.6 0.35'], [5, 'M 0.6 2.8 C 1.8 2.85 3.0 2.6 3.0 1.5 C 3.0 0.7 2.2 0.35 1.4 0.35 C 1.1 0.35 0.8 0.36 0.3 0.4']]);
  add('э', 4.2, [[5, 'M 0.6 4.2 C 1.0 4.55 1.5 4.65 2.0 4.65 C 3.1 4.65 3.7 3.7 3.7 2.5 C 3.7 1.5 3.3 0.8 2.8 0.55'],
                 [8, 'M 0.5 0.8 C 0.9 0.45 1.4 0.35 2.0 0.35 C 2.3 0.35 2.6 0.42 2.8 0.55'], [2, 'M 1.3 2.5 L 3.6 2.5']]);
  add('ю', 5.4, [[9, 'M 0.6 4.65 L 0.6 0.35'], [2, 'M 0.6 2.5 L 1.8 2.5'], [1, 'M 3.4 4.62 C 2.5 4.62 1.8 3.8 1.8 2.5 C 1.8 1.1 2.4 0.35 3.2 0.35'],
                 [5, 'M 3.4 4.62 C 4.3 4.62 4.8 3.7 4.75 2.5 C 4.7 1.2 4.1 0.35 3.2 0.35']]);
  add('я', 4.2, [[1, 'M 3.4 4.62 C 2.2 4.7 0.8 4.6 0.7 3.6 C 0.6 2.7 1.8 2.3 3.2 2.3'], [9, 'M 3.4 4.65 L 3.4 0.35'], [1, 'M 2.0 2.3 L 0.3 0.4']]);

  /* Cyrillic letters that share a shape with Latin or Greek ones; in italic, и п т write as u n m */
  Object.entries({ 'А': 'A', 'В': 'B', 'Г': 'Γ', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'П': 'Π', 'Р': 'P', 'С': 'C', 'Т': 'T',
    'Ф': 'Φ', 'Х': 'X', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'и': 'u', 'п': 'n', 'т': 'm', 'к': 'κ', 'ф': 'φ' })
    .forEach(([cyr, other]) => { G[cyr] = { src: 'extra', w: G[other].w, s: G[other].s }; });

  /* accented letters: the base letter, then its accent, built from the same strokes and set over its middle */
  const marks = {
    grave: [[14, 'M -0.65 1.4 L 0.5 0.2']],
    acute: [[1, 'M 0.45 1.1 L -0.35 0.15']],
    circumflex: [[1, 'M 0.0 1.1 L -0.75 0.15'], [12, 'M 0.0 1.1 L 0.75 0.15']],
    tilde: [[6, 'M -0.95 0.3 C -0.65 0.95 -0.25 1.0 0.05 0.65 C 0.35 0.3 0.75 0.3 1.0 0.95']],
    dieresis: [[14, 'M -0.75 0.75 L -0.4 0.4'], [14, 'M 0.4 0.75 L 0.75 0.4']],
    ring: [[1, 'M 0.0 1.2 C -0.35 1.2 -0.55 0.95 -0.55 0.65 C -0.55 0.35 -0.3 0.1 0.0 0.1'],
           [5, 'M 0.0 1.2 C 0.35 1.2 0.55 0.95 0.55 0.65 C 0.55 0.35 0.3 0.1 0.0 0.1']],
    cedilla: [[14, 'M 0.0 0.25 L 0.25 -0.05 C 0.3 -0.55 0.0 -0.95 -0.45 -1.25']],
    breve: [[8, 'M -0.6 1.15 C -0.45 0.4 0.45 0.4 0.6 1.15']],
    caron: [[12, 'M -0.6 1.1 L 0.0 0.2'], [1, 'M 0.6 1.1 L 0.0 0.2']]
  };
  const shift = (d, dx, dy) => d.replace(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (m, x, y) => (+x + dx).toFixed(2) + ' ' + (+y + dy).toFixed(2));
  /* the middle of a letter, from the points of its strokes between two heights */
  function middle(g, lo, hi) {
    const xs = [];
    g.s.forEach(st => (st[1].match(/-?\d*\.?\d+\s+-?\d*\.?\d+/g) || []).forEach(p => { const v = p.split(/\s+/).map(Number); if (v[1] >= lo && v[1] <= hi) xs.push(v[0]); }));
    return xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : g.w / 2;
  }
  G['ı'] = { src: 'extra', w: G.i.w, s: [G.i.s[0]] };                       // dotless i, the base for accented i
  function compose(ch, base, mark) {
    const b = G[base], cap = /\p{Lu}/u.test(base);
    if (mark === 'cedilla') { add(ch, b.w, b.s.concat(marks.cedilla.map(m => [m[0], shift(m[1], middle(b, 0, 2), 0)]))); return; }
    const x = middle(b, cap ? 4 : 2, cap ? 9 : 5), y = cap ? 9.55 : 5.65;
    add(ch, b.w, b.s.concat(marks[mark].map(m => [m[0], shift(m[1], x, y)])));
  }
  const table = {
    a: { 'à': 'grave', 'á': 'acute', 'â': 'circumflex', 'ã': 'tilde', 'ä': 'dieresis', 'å': 'ring' },
    e: { 'è': 'grave', 'é': 'acute', 'ê': 'circumflex', 'ë': 'dieresis' },
    'ı': { 'ì': 'grave', 'í': 'acute', 'î': 'circumflex', 'ï': 'dieresis' },
    o: { 'ò': 'grave', 'ó': 'acute', 'ô': 'circumflex', 'õ': 'tilde', 'ö': 'dieresis' },
    u: { 'ù': 'grave', 'ú': 'acute', 'û': 'circumflex', 'ü': 'dieresis' },
    n: { 'ñ': 'tilde' }, c: { 'ç': 'cedilla', 'č': 'caron' }, y: { 'ý': 'acute', 'ÿ': 'dieresis' },
    s: { 'š': 'caron' }, z: { 'ž': 'caron' }, 'и': { 'й': 'breve' }, 'е': { 'ё': 'dieresis' },
    A: { 'À': 'grave', 'Á': 'acute', 'Â': 'circumflex', 'Ã': 'tilde', 'Ä': 'dieresis', 'Å': 'ring' },
    E: { 'È': 'grave', 'É': 'acute', 'Ê': 'circumflex', 'Ë': 'dieresis' },
    I: { 'Ì': 'grave', 'Í': 'acute', 'Î': 'circumflex', 'Ï': 'dieresis' },
    O: { 'Ò': 'grave', 'Ó': 'acute', 'Ô': 'circumflex', 'Õ': 'tilde', 'Ö': 'dieresis' },
    U: { 'Ù': 'grave', 'Ú': 'acute', 'Û': 'circumflex', 'Ü': 'dieresis' },
    N: { 'Ñ': 'tilde' }, C: { 'Ç': 'cedilla', 'Č': 'caron' }, Y: { 'Ý': 'acute' },
    S: { 'Š': 'caron' }, Z: { 'Ž': 'caron' }, 'И': { 'Й': 'breve' }, 'Е': { 'Ё': 'dieresis' }
  };
  Object.keys(table).forEach(base => Object.keys(table[base]).forEach(ch => compose(ch, base, table[base][ch])));
  /* o and O with a stroke through them */
  add('ø', G.o.w, G.o.s.concat([[1, 'M 3.5 5.0 L 0.3 -0.2']]));
  add('Ø', G.O.w, G.O.s.concat([[1, 'M 5.6 9.0 L 0.2 -0.2']]));

  /* ligatures: letters joined into one, the f's hook leading into the next letter (fi takes no dot) */
  const shiftAll = (strokes, dx) => strokes.map(st => [st[0], shift(st[1], dx, 0)]);
  const fGap = 2.2, iStem = [G.i.s[0]];
  add('ﬀ', fGap + G.f.w, G.f.s.concat(shiftAll(G.f.s, fGap)));
  add('ﬁ', G.f.w - 0.3 + G.i.w, G.f.s.concat(shiftAll(iStem, G.f.w - 0.3)));
  add('ﬂ', G.f.w - 0.3 + G.l.w, G.f.s.concat(shiftAll(G.l.s, G.f.w - 0.3)));
  add('ﬃ', fGap + G.f.w - 0.3 + G.i.w, G.f.s.concat(shiftAll(G.f.s, fGap), shiftAll(iStem, fGap + G.f.w - 0.3)));
  add('ﬄ', fGap + G.f.w - 0.3 + G.l.w, G.f.s.concat(shiftAll(G.f.s, fGap), shiftAll(G.l.s, fGap + G.f.w - 0.3)));

  /* Greek letters that share a Latin letter's shape, so Greek text can be written in full */
  Object.entries({ '\u0391': 'A', '\u0392': 'B', '\u0395': 'E', '\u0396': 'Z', '\u0397': 'H', '\u0399': 'I', '\u039a': 'K', '\u039c': 'M',
    '\u039d': 'N', '\u039f': 'O', '\u03a1': 'P', '\u03a4': 'T', '\u03a5': 'Y', '\u03a7': 'X', '\u03bf': 'o', '\u03b9': '\u0131',
    '\u00b5': '\u03bc' }).forEach(([greek, latin]) => { G[greek] = { src: 'extra', w: G[latin].w, s: G[latin].s }; });
  /* modern Greek's accent (the tonos, written like an acute) and the dieresis on the small letters */
  Object.entries({ 'α': { 'ά': 'acute' }, 'ε': { 'έ': 'acute' }, 'η': { 'ή': 'acute' }, 'ι': { 'ί': 'acute', 'ϊ': 'dieresis' },
    'ο': { 'ό': 'acute' }, 'υ': { 'ύ': 'acute', 'ϋ': 'dieresis' }, 'ω': { 'ώ': 'acute' } })
    .forEach(([base, m]) => Object.keys(m).forEach(ch => compose(ch, base, m[ch])));

  /* every extra, in the order the Extras practice set shows them */
  window.KIT.extras = [
    'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞŁČŠŽŒ', 'àáâãäåæçèéêëìíîïðñòóôõöøùúûüýÿþłčšžœßı',
    'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ', 'αβγδεζηθικλμνξοπρσςτυφχψωάέήίόύώϊϋ',
    'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя',
    '&@*^~`_|\\[]{}<>ﬀﬁﬂﬃﬄ'].join('');

  /* sample words for the accented letters, using only letters the kit has */
  Object.assign(window.KIT.words, {
    'é': ['café', 'été', 'résumé', 'cliché', 'fiancé', 'purée', 'soufflé', 'née'], 'è': ['crème', 'père', 'mère', 'très'],
    'ê': ['fête', 'tête', 'rêve', 'forêt'], 'ë': ['Noël', 'naïve', 'Zoë'], 'à': ['voilà', 'déjà', 'à la'],
    'â': ['pâte', 'château', 'âge'], 'ä': ['Bär', 'Käse', 'Mädchen'], 'å': ['år', 'båt', 'blå'], 'ã': ['São', 'mãe', 'irmã'],
    'ç': ['façade', 'garçon', 'reçu', 'français'], 'ñ': ['año', 'niño', 'mañana', 'señor', 'jalapeño', 'piñata'],
    'ö': ['schön', 'Köln', 'hören'], 'ü': ['über', 'grün', 'Müller', 'Glück'], 'ó': ['adiós', 'canción', 'corazón'],
    'í': ['día', 'país', 'aquí'], 'ú': ['menú', 'tú', 'último'], 'ô': ['hôtel', 'côte', 'rôle'], 'ø': ['smørbrød', 'sø', 'øl']
  });
})();

/* ---------- math: operators, relations, sets and logic, arrows, calculus, number sets ----------
   The same 14 strokes, on the same lines: operators sit on the math axis, 2.6 nibs up (the bar of + and =),
   relations span the x-height, tall signs (∂ ∀ ∃ ∇ ℝ) take the capital height. The page designer's math boxes
   stretch ∫ ∑ ∏ √ and the brackets to fit what they hold, and the nib stays the same. */
(function () {
  const G = window.KIT.glyphs;
  const add = (ch, w, s) => { G[ch] = { src: 'math', w: w, s: s }; };
  const same = (ch, from) => { G[ch] = { src: 'math', w: G[from].w, s: G[from].s }; };
  const shift = (d, dx) => d.replace(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (m, x, y) => (+x + dx).toFixed(2) + ' ' + y);
  const moved = (strokes, dx) => strokes.map(st => [st[0], shift(st[1], dx)]);
  const dot = (x, y) => [14, 'M ' + x + ' ' + (y + 0.18) + ' L ' + (x + 0.35) + ' ' + (y - 0.17)];
  const bar = (y, a, b) => [2, 'M ' + (a == null ? 0.3 : a) + ' ' + y + ' L ' + (b == null ? 3.2 : b) + ' ' + y];

  /* operators */
  add('\u2212', 3.8, [bar(2.6)]);                                                                   // − minus, as wide as +
  add('±', 3.8, [bar(3.4), [9, 'M 1.75 4.9 L 1.75 1.9'], bar(0.6)]);
  add('\u2213', 3.8, [bar(4.6), bar(1.9), [9, 'M 1.75 3.4 L 1.75 0.4']]);                         // ∓
  add('×', 3.6, [[12, 'M 0.4 3.9 L 3.1 1.3'], [1, 'M 2.75 4.1 L 0.75 1.1']]);
  add('÷', 3.8, [dot(1.55, 4.0), bar(2.6), dot(1.55, 1.2)]);
  add('·', 1.8, [dot(0.6, 2.6)]);
  same('\u22c5', '·');                                                                                // ⋅ dot operator
  add('\u2218', 3.8, [[1, 'M 1.8 3.9 C 1.0 3.9 0.5 3.3 0.5 2.6 C 0.5 1.8 1.0 1.3 1.8 1.3'],      // ∘ composition
    [5, 'M 1.8 3.9 C 2.6 3.9 3.1 3.3 3.1 2.6 C 3.1 1.8 2.6 1.3 1.8 1.3']]);
  add('\u22ef', 4.6, [dot(0.5, 2.6), dot(1.9, 2.6), dot(3.3, 2.6)]);                               // ⋯

  /* relations */
  add('≠', 3.8, [bar(3.4), bar(1.8), [1, 'M 2.5 4.7 L 1.0 0.5']]);
  const wave = y => [6, 'M 0.3 ' + (y - 0.3) + ' C 0.7 ' + (y + 0.4) + ' 1.3 ' + (y + 0.5) + ' 1.8 ' + (y + 0.1) + ' C 2.3 ' + (y - 0.3) + ' 2.8 ' + (y - 0.3) + ' 3.3 ' + (y + 0.4)];
  add('≈', 3.8, [wave(3.4), wave(1.8)]);
  add('\u223c', 3.8, [wave(2.6)]);                                                                  // ∼
  add('≅', 3.8, [wave(4.5), bar(2.5), bar(0.9)]);
  add('≡', 3.8, [bar(4.3), bar(2.6), bar(0.9)]);
  add('≤', 3.8, [[1, 'M 3.2 4.8 L 0.5 3.2'], [12, 'M 0.5 3.2 L 3.2 1.6'], bar(0.6, 0.5, 3.2)]);
  add('≥', 3.8, [[12, 'M 0.6 4.8 L 3.3 3.2'], [1, 'M 3.3 3.2 L 0.6 1.6'], bar(0.6, 0.6, 3.3)]);
  add('≪', 6.4, [[1, 'M 3.2 4.6 L 0.5 2.5'], [12, 'M 0.5 2.5 L 3.2 0.4'], [1, 'M 5.8 4.6 L 3.1 2.5'], [12, 'M 3.1 2.5 L 5.8 0.4']]);
  add('≫', 6.4, [[12, 'M 0.6 4.6 L 3.3 2.5'], [1, 'M 3.3 2.5 L 0.6 0.4'], [12, 'M 3.2 4.6 L 5.9 2.5'], [1, 'M 5.9 2.5 L 3.2 0.4']]);
  add('\u221d', 4.8, [[1, 'M 4.4 3.9 C 3.4 3.9 2.6 2.6 2.2 2.0 C 1.8 1.4 1.4 1.1 1.0 1.1 C 0.5 1.1 0.3 1.6 0.3 2.5 C 0.3 3.4 0.5 3.9 1.0 3.9 C 1.4 3.9 1.8 3.6 2.2 3.0 C 2.6 2.4 3.4 1.1 4.4 1.1']]); // ∝

  /* calculus */
  add('∞', 6.0, [[1, 'M 3.0 2.5 C 2.4 3.4 1.8 3.9 1.2 3.9 C 0.6 3.9 0.3 3.3 0.3 2.5 C 0.3 1.7 0.6 1.1 1.2 1.1 C 1.8 1.1 2.4 1.6 3.0 2.5'],
    [5, 'M 3.0 2.5 C 3.6 3.4 4.2 3.9 4.8 3.9 C 5.4 3.9 5.7 3.3 5.7 2.5 C 5.7 1.7 5.4 1.1 4.8 1.1 C 4.2 1.1 3.6 1.6 3.0 2.5']]);
  add('∂', 4.3, [[1, 'M 3.4 3.0 C 3.0 4.1 2.3 4.62 1.6 4.6 C 0.8 4.55 0.4 3.6 0.4 2.5 C 0.4 1.1 1.0 0.35 1.8 0.35 C 2.7 0.35 3.4 1.4 3.5 2.8'],
    [5, 'M 0.9 7.9 C 1.5 8.6 2.6 8.75 3.2 8.1 C 3.8 7.4 3.8 5.0 3.5 2.8']]);
  add('∇', 6.4, [bar(8.62, 0.3, 6.1), [12, 'M 0.4 8.6 L 3.2 0.35'], [1, 'M 6.0 8.6 L 3.2 0.35']]);
  same('\u2206', 'Δ');                                                                               // ∆ increment
  same('\u2211', 'Σ');                                                                               // ∑ n-ary sum
  same('\u220f', 'Π');                                                                               // ∏ n-ary product
  add('∫', 3.4, [[7, 'M 3.1 8.0 C 2.9 8.6 2.2 8.7 2.0 7.9 L 1.4 -2.8 C 1.2 -3.6 0.5 -3.5 0.3 -2.9']]);
  add('\u222e', 3.8, G['∫'].s.concat([[1, 'M 1.7 4.3 C 0.7 4.3 0.0 3.5 0.0 2.6 C 0.0 1.6 0.7 0.9 1.7 0.9'],   // ∮
    [5, 'M 1.7 4.3 C 2.7 4.3 3.4 3.5 3.4 2.6 C 3.4 1.6 2.7 0.9 1.7 0.9']]));
  add('√', 5.6, [[14, 'M 0.2 3.0 L 1.0 3.5'], [12, 'M 1.0 3.5 L 2.2 0.35'], [1, 'M 4.6 8.65 L 2.2 0.35'], bar(8.62, 4.6, 5.4)]);
  add('′', 1.8, [[1, 'M 1.4 7.4 L 0.5 5.2']]);                                                     // prime
  add('″', 2.8, [[1, 'M 1.4 7.4 L 0.5 5.2'], [1, 'M 2.4 7.4 L 1.5 5.2']]);                         // double prime
  add('°', 3.0, [[1, 'M 1.4 8.65 C 0.7 8.65 0.4 8.1 0.4 7.55 C 0.4 6.9 0.8 6.45 1.4 6.45'],
    [5, 'M 1.4 8.65 C 2.1 8.65 2.4 8.1 2.4 7.55 C 2.4 6.9 2.0 6.45 1.4 6.45']]);

  /* sets */
  add('∈', 4.3, [[1, 'M 3.7 4.6 C 2.0 4.7 0.4 4.2 0.4 2.5 C 0.4 0.8 2.0 0.3 3.7 0.4'], bar(2.5, 0.5, 3.1)]);
  add('∉', 4.3, G['∈'].s.concat([[1, 'M 3.0 5.6 L 1.2 -0.6']]));
  add('∋', 4.3, [[5, 'M 0.4 4.6 C 2.1 4.7 3.7 4.2 3.7 2.5 C 3.7 0.8 2.1 0.3 0.4 0.4'], bar(2.5, 1.0, 3.6)]);
  const cupL = (y0, y1) => 'M 3.9 ' + y1 + ' L 2.3 ' + y1 + ' C 1.1 ' + y1 + ' 0.4 ' + (y1 - (y1 - y0) * 0.22) + ' 0.4 ' + (y0 + y1) / 2 +
    ' C 0.4 ' + (y0 + (y1 - y0) * 0.22) + ' 1.1 ' + y0 + ' 2.3 ' + y0 + ' L 3.9 ' + y0;
  const cupR = (y0, y1) => 'M 0.4 ' + y1 + ' L 2.0 ' + y1 + ' C 3.2 ' + y1 + ' 3.9 ' + (y1 - (y1 - y0) * 0.22) + ' 3.9 ' + (y0 + y1) / 2 +
    ' C 3.9 ' + (y0 + (y1 - y0) * 0.22) + ' 3.2 ' + y0 + ' 2.0 ' + y0 + ' L 0.4 ' + y0;
  add('⊂', 4.4, [[1, cupL(0.4, 4.6)]]);
  add('⊃', 4.4, [[5, cupR(0.4, 4.6)]]);
  add('⊆', 4.4, [[1, cupL(1.8, 5.4)], bar(0.5, 0.4, 3.9)]);
  add('⊇', 4.4, [[5, cupR(1.8, 5.4)], bar(0.5, 0.4, 3.9)]);
  add('∪', 4.4, [[3, 'M 0.5 4.65 L 0.5 2.1 C 0.5 0.9 1.2 0.35 2.15 0.35 C 3.1 0.35 3.8 0.9 3.8 2.1 L 3.8 4.65']]);
  add('∩', 4.4, [[1, 'M 2.15 4.65 C 1.2 4.65 0.5 4.1 0.5 2.9 L 0.5 0.35'], [5, 'M 2.15 4.65 C 3.1 4.65 3.8 4.1 3.8 2.9 L 3.8 0.35']]);
  add('∅', 5.0, [[1, 'M 2.5 6.65 C 1.3 6.65 0.6 5.2 0.6 3.5 C 0.6 1.7 1.3 0.35 2.5 0.35'],
    [5, 'M 2.5 6.65 C 3.7 6.65 4.4 5.2 4.4 3.5 C 4.4 1.7 3.7 0.35 2.5 0.35'], [1, 'M 4.6 7.6 L 0.4 -0.6']]);
  same('\u2216', '\\');                                                                              // ∖ set minus

  /* logic and proofs */
  add('∀', 5.4, [[12, 'M 0.3 8.65 L 2.7 0.35'], [1, 'M 5.1 8.65 L 2.7 0.35'], bar(5.4, 1.25, 4.15)]);
  add('∃', 4.8, [bar(8.62, 0.4, 4.0), [9, 'M 4.0 8.65 L 4.0 0.35'], bar(4.6, 1.0, 4.0), bar(0.38, 0.4, 4.0)]);
  add('∄', 4.8, G['∃'].s.concat([[1, 'M 3.6 9.4 L 0.9 -0.4']]));
  add('¬', 3.8, [bar(3.4), [9, 'M 3.2 3.4 L 3.2 1.9']]);
  add('∧', 4.2, [[1, 'M 2.1 4.65 L 0.4 0.35'], [12, 'M 2.1 4.65 L 3.8 0.35']]);
  add('∨', 4.2, [[12, 'M 0.4 4.65 L 2.1 0.35'], [1, 'M 3.8 4.65 L 2.1 0.35']]);
  add('∴', 3.6, [dot(1.45, 4.3), dot(0.5, 1.0), dot(2.4, 1.0)]);                                   // therefore
  add('∵', 3.6, [dot(0.5, 4.3), dot(2.4, 4.3), dot(1.45, 1.0)]);                                   // because
  add('∎', 4.4, [0.7, 1.35, 2.0, 2.65, 3.3, 3.8].map(x => [9, 'M ' + x + ' 4.4 L ' + x + ' 0.4']).concat([bar(4.4, 0.7, 3.8), bar(0.4, 0.7, 3.8)])); G['∎'].solid = 6;   // end of proof: a solid block, stems pulled side by side; □ is the open one
  add('⊥', 4.4, [[9, 'M 2.1 4.65 L 2.1 0.4'], bar(0.38, 0.3, 3.9)]);
  add('∠', 4.4, [[1, 'M 3.3 5.2 L 0.4 0.4'], bar(0.38, 0.4, 4.0)]);
  add('‖', 2.6, [[7, 'M 0.7 8.2 L 0.7 -3.1'], [7, 'M 1.9 8.2 L 1.9 -3.1']]);                        // norm, parallel
  same('∥', '‖');
  same('∣', '|');                                                                                    // divides
  add('∤', 3.0, [[7, 'M 1.4 8.2 L 1.4 -3.1'], [1, 'M 2.5 4.6 L 0.3 1.6']]);

  /* arrows: the shaft on the axis, the head pulled in two strokes */
  const right = x => [[12, 'M ' + (x - 1.5) + ' 4.5 L ' + x + ' 2.6'], [1, 'M ' + x + ' 2.6 L ' + (x - 1.9) + ' 0.7']];
  const left = x => [[1, 'M ' + (x + 1.9) + ' 4.5 L ' + x + ' 2.6'], [12, 'M ' + x + ' 2.6 L ' + (x + 1.5) + ' 0.7']];
  add('→', 6.2, [bar(2.6, 0.3, 5.3)].concat(right(5.5)));
  add('←', 6.2, left(0.5).concat([bar(2.6, 0.7, 5.7)]));
  add('↔', 7.4, left(0.5).concat([bar(2.6, 0.7, 6.5)], right(6.7)));
  add('↦', 6.4, [[9, 'M 0.4 3.9 L 0.4 1.3'], bar(2.6, 0.5, 5.5)].concat(right(5.7)));
  /* the double arrows: two shafts that stop at the head, which opens wider than they do */
  const rightD = x => [[12, 'M ' + (x - 2.2) + ' 5.5 L ' + x + ' 2.6'], [1, 'M ' + x + ' 2.6 L ' + (x - 2.7) + ' -0.3']];
  const leftD = x => [[1, 'M ' + (x + 2.7) + ' 5.5 L ' + x + ' 2.6'], [12, 'M ' + x + ' 2.6 L ' + (x + 2.2) + ' -0.3']];
  add('⇒', 7.0, [bar(3.5, 0.3, 5.3), bar(1.7, 0.3, 5.3)].concat(rightD(6.3)));
  add('⇐', 7.0, leftD(0.4).concat([bar(3.5, 1.4, 6.4), bar(1.7, 1.4, 6.4)]));
  add('⇔', 8.6, leftD(0.4).concat([bar(3.5, 1.4, 6.8), bar(1.7, 1.4, 6.8)], rightD(7.8)));

  /* brackets: floor, ceiling, angle */
  add('⌊', 2.8, [[9, 'M 1.0 8.65 L 1.0 -3.0'], bar(-2.98, 1.0, 2.3)]);
  add('⌋', 2.8, [[9, 'M 1.7 8.65 L 1.7 -3.0'], bar(-2.98, 0.4, 1.7)]);
  add('⌈', 2.8, [bar(8.62, 1.0, 2.3), [9, 'M 1.0 8.65 L 1.0 -3.0']]);
  add('⌉', 2.8, [bar(8.62, 0.4, 1.7), [9, 'M 1.7 8.65 L 1.7 -3.0']]);
  add('⟨', 2.8, [[1, 'M 2.3 8.65 L 0.5 2.8'], [12, 'M 0.5 2.8 L 2.3 -3.0']]);
  add('⟩', 2.8, [[12, 'M 0.5 8.65 L 2.3 2.8'], [1, 'M 2.3 2.8 L 0.5 -3.0']]);

  /* the number sets, double-struck the pen's way: a second stroke beside the stem, a nib and a half away */
  const twin = (ch, base) => add(ch, G[base].w + 1.3, [[9, 'M 0.8 8.65 L 0.8 0.35'], bar(8.62, 0.4, 2.1), bar(0.38, 0.4, 2.1)].concat(moved(G[base].s, 1.3)));
  twin('ℕ', 'N'); twin('ℝ', 'R'); twin('ℙ', 'P');
  add('ℤ', 7.2, [bar(8.62, 0.4, 6.4), [1, 'M 5.0 8.65 L 0.4 0.35'], [1, 'M 6.4 8.65 L 1.8 0.35'], bar(0.38, 0.4, 6.6)]);
  add('ℂ', G.C.w, G.C.s.concat([[9, 'M 1.6 7.2 L 1.6 1.8']]));
  add('ℚ', G.Q.w, G.Q.s.concat([[9, 'M 1.6 7.4 L 1.6 1.6']]));

  /* Greek letters mathematicians write another way */
  add('\u03f5', 3.9, [[1, 'M 3.3 4.3 C 2.8 4.65 2.5 4.65 2.1 4.62 C 1.0 4.55 0.4 3.7 0.4 2.5 C 0.4 1.2 1.0 0.35 2.0 0.35 C 2.6 0.35 3.0 0.5 3.4 0.9'], bar(2.55, 0.5, 2.8)]);   // the round epsilon
  same('\u03d5', 'φ');

  /* more logic and proof */
  add('⊢', 4.4, [[9, 'M 0.6 4.65 L 0.6 0.35'], bar(2.5, 0.6, 3.8)]);
  add('⊬', 4.4, G['⊢'].s.concat([[1, 'M 3.2 5.0 L 1.2 0.0']]));
  add('⊨', 4.4, [[9, 'M 0.6 4.65 L 0.6 0.35'], bar(3.4, 0.6, 3.8), bar(1.6, 0.6, 3.8)]);
  add('⊤', 4.4, [bar(4.62, 0.3, 3.9), [9, 'M 2.1 4.6 L 2.1 0.35']]);
  const ring = (x, y, r) => { const k = 0.55 * r, f = n => n.toFixed(2); return [[1, 'M ' + f(x) + ' ' + f(y + r) + ' C ' + f(x - k) + ' ' + f(y + r) + ' ' + f(x - r) + ' ' + f(y + k) + ' ' + f(x - r) + ' ' + f(y) + ' C ' + f(x - r) + ' ' + f(y - k) + ' ' + f(x - k) + ' ' + f(y - r) + ' ' + f(x) + ' ' + f(y - r)],
    [5, 'M ' + f(x) + ' ' + f(y + r) + ' C ' + f(x + k) + ' ' + f(y + r) + ' ' + f(x + r) + ' ' + f(y + k) + ' ' + f(x + r) + ' ' + f(y) + ' C ' + f(x + r) + ' ' + f(y - k) + ' ' + f(x + k) + ' ' + f(y - r) + ' ' + f(x) + ' ' + f(y - r)]]; };
  add('⊕', 6.2, ring(3.0, 2.6, 2.6).concat([bar(2.6, 0.4, 5.6), [9, 'M 3.0 5.2 L 3.0 0.0']]));
  add('⊗', 6.2, ring(3.0, 2.6, 2.6).concat([[12, 'M 1.2 4.4 L 4.8 0.8'], [1, 'M 4.2 4.9 L 1.8 0.3']]));
  add('⊼', 4.2, [bar(6.2, 0.5, 3.7)].concat(G['∧'].s));
  add('⊽', 4.2, [bar(6.2, 0.5, 3.7)].concat(G['∨'].s));
  add('□', 5.0, [[9, 'M 0.6 4.6 L 0.6 0.4'], bar(0.38, 0.6, 4.4), bar(4.6, 0.6, 4.4), [9, 'M 4.4 4.6 L 4.4 0.4']]);
  add('◇', 5.4, [[1, 'M 2.6 6.0 L 0.4 2.6'], [12, 'M 0.4 2.6 L 2.6 -0.8'], [12, 'M 2.6 6.0 L 4.8 2.6'], [1, 'M 4.8 2.6 L 2.6 -0.8']]);
  add('≔', 5.4, [dot(0.4, 3.4), dot(0.4, 1.8), bar(3.4, 1.9, 4.8), bar(1.8, 1.9, 4.8)]);
  add('↯', 4.2, [[1, 'M 3.2 8.65 L 0.9 4.9'], bar(4.9, 0.9, 3.2), [1, 'M 3.2 4.9 L 1.2 0.35'], [9, 'M 0.9 2.2 L 1.2 0.35'], [1, 'M 2.8 1.4 L 1.2 0.35']]);
  add('⇏', 7.0, G['⇒'].s.concat([[1, 'M 3.5 5.4 L 1.5 -0.2']]));
  add('⊄', 4.4, G['⊂'].s.concat([[1, 'M 3.2 5.6 L 1.2 -0.6']]));
  add('≢', 3.8, G['≡'].s.concat([[1, 'M 2.8 5.6 L 0.8 -0.4']]));
  add('↑', 3.8, [[9, 'M 1.7 6.6 L 1.7 0.35'], [1, 'M 1.7 6.65 L 0.2 4.4'], [12, 'M 1.7 6.65 L 3.2 4.7']]);
  add('↓', 3.8, [[9, 'M 1.7 6.65 L 1.7 0.4'], [12, 'M 0.2 2.3 L 1.7 0.35'], [1, 'M 3.2 2.6 L 1.7 0.35']]);

  /* ---------- electrical ----------
     Every part sits on one wire, 2.6 nibs up, that runs from its left edge to its right edge, so parts written side
     by side join into a circuit. */
  const part = (ch, w, s) => { G[ch] = { src: 'circuit', w: w, s: s }; };
  const wire = (a, b) => bar(2.6, a, b), up = (x, hi, lo) => [9, 'M ' + x + ' ' + hi + ' L ' + x + ' ' + lo];
  part('\ue000', 4, [wire(0, 4)]);
  part('\ue001', 9.4, [wire(0, 1.2), [1, 'M 2.0 4.8 L 1.2 2.6'], [12, 'M 2.0 4.8 L 3.6 0.4'], [1, 'M 5.2 4.8 L 3.6 0.4'], [12, 'M 5.2 4.8 L 6.8 0.4'], [1, 'M 7.8 2.6 L 6.8 0.4'], wire(7.8, 9.4)]);
  part('\ue002', 7.8, [wire(0, 3.0), up(3.0, 5.2, 0.0), up(4.9, 5.2, 0.0), wire(4.9, 7.8)]);
  const hump = x => [11, 'M ' + x + ' 2.6 C ' + x + ' 5.4 ' + (x + 2.2).toFixed(1) + ' 5.4 ' + (x + 2.2).toFixed(1) + ' 2.6'];
  part('\ue003', 9.4, [wire(0, 1.4), hump(1.4), hump(3.6), hump(5.8), wire(8.0, 9.4)]);
  const tri = (a, z, h) => [up(a, 2.6 + h, 2.6 - h), [12, 'M ' + a + ' ' + (2.6 + h) + ' L ' + z + ' 2.6'], [1, 'M ' + z + ' 2.6 L ' + a + ' ' + (2.6 - h)]];
  const diode = [wire(0, 2.0)].concat(tri(2.0, 5.2, 2.4), [up(5.4, 5.2, 0.0), wire(5.4, 7.6)]);
  part('\ue004', 7.6, diode);
  part('\ue005', 7.6, diode.concat([[1, 'M 4.6 7.6 L 3.4 5.8'], bar(7.6, 3.6, 4.6), [1, 'M 6.8 7.6 L 5.6 5.8'], bar(7.6, 5.8, 6.8)]));
  part('\ue006', 7.6, [wire(0, 3.0), up(3.0, 6.0, -0.8), up(4.8, 4.2, 1.0), wire(4.8, 7.6)]);
  part('\ue007', 8.0, [wire(0, 2.0), [1, 'M 5.6 5.4 L 2.0 2.6'], up(6.0, 3.2, 2.0), wire(6.0, 8.0)]);
  const round = s => [wire(0, 1.4)].concat(ring(4.6, 2.6, 3.2), s, [wire(7.8, 9.2)]);
  part('\ue008', 9.2, round([[6, 'M 2.8 2.4 C 3.2 4.0 4.2 4.0 4.6 2.6 C 5.0 1.2 6.0 1.2 6.4 2.8']]));
  part('\ue009', 9.2, round([bar(2.6, 2.2, 4.4), up(3.3, 3.9, 1.3), bar(2.6, 5.6, 6.8)]));
  part('\ue00a', 9.2, round([bar(2.6, 2.7, 6.3), [12, 'M 5.1 3.8 L 6.4 2.6'], [1, 'M 6.4 2.6 L 5.1 1.4']]));
  part('\ue00b', 9.2, round([[12, 'M 2.4 4.8 L 6.8 0.4'], [1, 'M 6.8 4.8 L 2.4 0.4']]));
  part('⏛', 8.4, [wire(0, 8.4), up(1.8, 4.6, 0.6), bar(0.6, 1.8, 6.6), bar(4.6, 1.8, 6.6), up(6.6, 4.6, 0.6)]);
  part('\ue00c', 6.4, [wire(0, 2.4), up(2.4, 5.6, -0.4), [1, 'M 5.2 7.0 L 2.4 3.8'], [12, 'M 2.4 1.4 L 5.2 -1.8'], [1, 'M 5.2 -0.2 L 5.2 -1.8'], bar(-1.8, 3.8, 5.2)]);
  part('\ue00d', 10.4, [wire(8.8, 10.4)].concat(tri(1.6, 8.8, 5.0), [bar(4.6, 0, 1.6), bar(0.6, 0, 1.6), bar(4.6, 2.6, 4.0), bar(0.6, 2.5, 4.7), up(3.6, 1.8, -0.6)]));
  part('⏚', 6.0, [wire(0, 2.9), up(2.9, 2.6, 0.2), bar(0.2, 0.5, 5.3), bar(-1.3, 1.4, 4.4), bar(-2.8, 2.3, 3.5)]);
  const ins = [bar(4.2, 0, 1.8), bar(1.0, 0, 1.8)], gate = (x, bubble) => (bubble ? ring(x + 0.9, 2.6, 0.9).concat([wire(x + 1.8, x + 3.4)]) : [wire(x, x + 1.8)]);
  const andBody = [up(1.8, 5.8, -0.6), bar(5.8, 1.8, 4.2), bar(-0.6, 1.8, 4.2), [5, 'M 4.2 5.8 C 8.2 5.8 8.2 -0.6 4.2 -0.6']];
  const orBody = [[5, 'M 1.2 5.8 C 2.5 4.0 2.5 1.2 1.2 -0.6'], [5, 'M 1.2 5.8 C 4.4 5.8 6.2 4.6 7.2 2.6'], [1, 'M 7.2 2.6 C 6.2 0.6 4.4 -0.6 1.2 -0.6']];
  part('\ue010', 9.0, ins.concat(andBody, gate(7.2)));
  part('\ue011', 9.0, ins.concat(orBody, gate(7.2)));
  part('\ue012', 9.2, [wire(0, 1.6)].concat(tri(1.6, 5.8, 2.8), gate(5.8, true)));
  part('\ue013', 10.6, ins.concat(andBody, gate(7.2, true)));
  part('\ue014', 10.6, ins.concat(orBody, gate(7.2, true)));
  part('\ue015', 10.4, [bar(4.2, 0, 1.6), bar(1.0, 0, 1.6), [5, 'M 0.8 5.8 C 2.1 4.0 2.1 1.2 0.8 -0.6']].concat(moved(orBody, 1.4), gate(8.6)));
  part('∿', 6.0, [[6, 'M 0.4 2.4 C 1.0 5.2 2.4 5.2 3.0 2.6 C 3.6 0.0 5.0 0.0 5.6 2.8']]);
  part('⎓', 5.4, [bar(3.6, 0.3, 4.8), bar(1.6, 0.3, 1.3), bar(1.6, 2.05, 3.05), bar(1.6, 3.8, 4.8)]);
  part('⎍', 6.6, [bar(0.4, 0, 1.8), up(1.8, 4.8, 0.4), bar(4.8, 1.8, 4.8), up(4.8, 4.8, 0.4), bar(0.4, 4.8, 6.6)]);
  add('℧', G['Ω'].w, G['Ω'].s.map(st => [st[0], st[1].replace(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (m, x, y) => x + ' ' + (9 - y).toFixed(2))]));

  /* ---------- astronomy, geometry and physics ----------
     Circles are pulled as two bowls, left (1) then right (5), from the top; docs/SYMBOLS.md gives each one's geometry. */
  const seg = (a, b) => { const l = a[1] >= b[1] ? [a, b] : [b, a], dx = l[1][0] - l[0][0], dy = l[0][1] - l[1][1];   // a straight edge, pulled downward, or across if it is flat
    return dy < 0.4 ? [2, 'M ' + Math.min(a[0], b[0]) + ' ' + a[1] + ' L ' + Math.max(a[0], b[0]) + ' ' + b[1]] : [Math.abs(dx) < 0.3 ? 9 : dx > 0 ? 12 : 1, 'M ' + l[0].join(' ') + ' L ' + l[1].join(' ')]; };
  const edges = (P, E) => E.map(e => seg(P[e[0]], P[e[1]]));
  const round2 = n => Math.round(n * 100) / 100, spin = (x, y, r, n, from) => Array.from({ length: n }, (_, i) => { const a = (from + 360 * i / n) * Math.PI / 180; return [round2(x + r * Math.cos(a)), round2(y + r * Math.sin(a))]; });
  add('☉', 6.6, ring(3.1, 3.0, 2.65).concat([dot(2.93, 3.0)]));                                     // the sun
  add('☽', 5.4, [[5, 'M 0.7 6.0 C 3.1 6.2 4.6 4.8 4.6 3.1 C 4.6 1.4 3.1 0.0 0.7 0.2'], [5, 'M 0.7 6.0 C 2.0 5.2 2.6 4.2 2.6 3.1 C 2.6 2.0 2.0 1.0 0.7 0.2']]);
  add('☾', 5.4, [[1, 'M 4.4 6.0 C 2.0 6.2 0.5 4.8 0.5 3.1 C 0.5 1.4 2.0 0.0 4.4 0.2'], [1, 'M 4.4 6.0 C 3.1 5.2 2.5 4.2 2.5 3.1 C 2.5 2.0 3.1 1.0 4.4 0.2']]);
  add('☿', 6.0, [[3, 'M 1.0 7.6 C 1.2 6.0 1.9 5.4 2.8 5.4 C 3.7 5.4 4.4 6.0 4.6 7.6']].concat(ring(2.8, 3.6, 1.8), [up(2.8, 1.8, -1.6), bar(0.1, 1.4, 4.2)]));
  add('♀', 6.0, ring(2.8, 4.6, 2.2).concat([up(2.8, 2.4, -1.6), bar(0.3, 1.3, 4.3)]));
  add('♁', 6.0, [up(2.8, 8.4, 4.5), bar(6.5, 1.3, 4.3)].concat(ring(2.8, 2.3, 2.2)));
  add('♂', 7.2, ring(2.7, 2.4, 2.2).concat([[1, 'M 6.0 6.5 L 4.2 4.0'], bar(6.55, 4.0, 6.0), up(6.0, 6.5, 4.4)]));
  add('♃', 6.2, [[5, 'M 0.7 6.2 C 1.1 7.6 3.1 7.6 3.1 5.7 C 3.1 4.0 1.9 2.4 0.5 1.4'], bar(1.4, 0.5, 5.5), up(4.3, 7.2, -1.4)]);
  add('♄', 5.8, [up(1.7, 8.3, 0.4), bar(6.9, 0.4, 3.3), [11, 'M 1.7 3.4 C 2.4 4.8 4.4 4.8 4.4 3.2 C 4.4 1.9 3.0 1.2 3.0 0.2 C 3.0 -0.8 3.8 -1.0 4.7 -0.4']]);
  add('☄', 8.4, ring(1.8, 1.8, 1.4).concat([[1, 'M 3.6 7.6 L 2.1 4.0'], [1, 'M 6.4 7.0 L 3.2 3.4'], [1, 'M 7.6 4.4 L 3.8 2.2']]));   // a comet
  { const s = spin(4.6, 3.4, 4.6, 5, 90); add('☆', 9.6, edges(s, [[0, 2], [0, 3], [1, 4], [1, 3], [4, 2]])); }                          // a star, in five strokes
  add('☌', 6.8, ring(2.5, 2.2, 2.0).concat([[1, 'M 5.9 6.6 L 3.9 3.7']]));                          // conjunction
  add('☍', 7.6, ring(1.7, 1.5, 1.35).concat([[1, 'M 4.7 4.7 L 2.6 2.6']], ring(5.6, 5.7, 1.35)));   // opposition
  add('☊', 6.8, ring(1.3, 1.2, 0.95).concat([[1, 'M 3.2 6.8 C 1.2 6.8 0.1 4.6 1.5 2.1'], [5, 'M 3.2 6.8 C 5.2 6.8 6.3 4.6 4.9 2.1']], ring(5.1, 1.2, 0.95)));   // ascending node
  add('ℏ', G.h.w, G.h.s.concat([[1, 'M 2.3 7.5 L -0.5 6.3']])); same('ħ', 'ℏ');
  add('ℓ', 4.2, [[4, 'M 0.3 1.5 C 1.9 2.8 3.5 5.4 3.3 7.3 C 3.2 8.8 1.8 8.9 1.5 7.2 C 1.1 5.0 1.2 2.6 1.5 1.4 C 1.8 0.2 2.9 0.1 3.7 1.2']]);
  add('△', 6.4, edges([[3.1, 5.6], [0.4, 0.4], [5.8, 0.4]], [[0, 1], [0, 2], [1, 2]]));
  add('○', 6.2, ring(3.0, 2.6, 2.4));
  add('∟', 4.6, [up(0.7, 4.65, 0.4), bar(0.38, 0.7, 4.1)]);
  add('∡', 5.0, [[1, 'M 3.7 5.4 L 0.4 0.4'], bar(0.38, 0.4, 4.6), [5, 'M 2.2 4.7 C 3.4 4.0 3.9 2.2 3.4 -0.6']]);
  add('⌒', 6.4, [[6, 'M 0.4 1.6 C 1.4 4.6 4.8 4.6 5.8 1.6']]);
  add('∶', 1.9, [dot(0.6, 4.0), dot(0.6, 1.2)]); add('∷', 3.8, [dot(0.6, 4.0), dot(0.6, 1.2), dot(2.4, 4.0), dot(2.4, 1.2)]);   // is to; as
  same('⟂', '⊥');
  add('♭', 4.0, [up(0.7, 8.4, 0.5), [5, 'M 0.7 3.4 C 1.7 4.7 3.3 4.4 3.2 3.0 C 3.1 1.8 1.8 1.0 0.7 0.5']]);
  add('♯', 5.0, [up(1.4, 6.6, -1.2), up(3.4, 7.0, -0.8), [2, 'M 0.3 4.0 L 4.5 4.7'], [2, 'M 0.3 1.2 L 4.5 1.9']]);
  /* Kepler's five regular solids, seen a little from above or square to a face, and a planet's orbit */
  add('\ue020', 7.6, edges([[3.4, 7.6], [0.4, 1.7], [4.4, 0.0], [6.8, 2.6]], [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3]]));
  add('\ue021', 7.8, edges([[0.5, 5.0], [4.9, 5.0], [4.9, 0.4], [0.5, 0.4], [2.5, 7.0], [6.9, 7.0], [6.9, 2.4]], [[0, 1], [0, 3], [1, 2], [3, 2], [4, 0], [5, 1], [4, 5], [5, 6], [6, 2]]));
  add('\ue022', 8.4, edges([[3.9, 8.4], [0.4, 3.8], [2.9, 2.4], [7.4, 3.4], [3.9, -1.6]], [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [1, 4], [2, 4], [3, 4]]));
  { const o = spin(5.6, 3.4, 5.2, 10, 90), p = spin(5.6, 3.4, 2.9, 5, 90), P = o.concat(p);
    add('\ue023', 11.6, edges(P, o.map((_, i) => [i, (i + 1) % 10]).concat(p.map((_, i) => [10 + i, 10 + (i + 1) % 5]), p.map((_, i) => [10 + i, 2 * i])))); }
  { const o = spin(6.4, 3.4, 6.6, 6, 90), p = spin(6.4, 3.4, 3.4, 3, 90), P = o.concat(p);
    add('\ue024', 13.2, edges(P, o.map((_, i) => [i, (i + 1) % 6]).concat([[6, 7], [7, 8], [8, 6]], ...p.map((_, i) => [-1, 0, 1].map(d => [6 + i, (2 * i + d + 6) % 6]))))); }
  add('\ue025', 11.8, [[1, 'M 5.6 6.2 C 2.4 6.2 0.4 4.8 0.4 3.0 C 0.4 1.2 2.4 -0.2 5.6 -0.2'], [5, 'M 5.6 6.2 C 8.8 6.2 10.8 4.8 10.8 3.0 C 10.8 1.2 8.8 -0.2 5.6 -0.2']].concat(ring(2.9, 3.0, 0.9), ring(9.4, 5.2, 0.8)));

  window.KIT.math = [
    '\u2212±\u2213×÷·\u2218\u22ef', '≠≈\u223c≅≡<>≤≥≪≫\u221d', '∞∂∇∑∏∫\u222e√′″°',
    '∈∉∋⊂⊃⊆⊇∪∩∅∖', '∀∃∄¬∧∨⊕⊗⊼⊽⇒⇐⇔⇏⊢⊬⊨⊤⊥↯□◇≔∴∵∎', '∠‖∣∤≢⊄', '→←↔↦↑↓', '⌊⌋⌈⌉⟨⟩', 'ℕℤℚℝℂℙ',
    '☉☽☾☿♀♁♂♃♄☄☆☌☍☊', '\ue020\ue021\ue022\ue023\ue024\ue025', '△○∟∡⌒∶∷⟂ℏħℓ♭♯'].join('');
  window.KIT.circuit = '\ue000\ue001\ue002\ue003\ue004\ue005\ue006\ue007\ue008\ue009\ue00a\ue00b⏛\ue00c\ue00d⏚\ue010\ue011\ue012\ue013\ue014\ue015∿⎓⎍℧';
  window.KIT.extras += [...window.KIT.math + window.KIT.circuit].filter(c => window.KIT.extras.indexOf(c) < 0).join('');
})();
