/*
  Chancery Cursive Practice Kit: stroke and letter data
  ======================================================

  This is the file to edit as you work through Ken Brown's lessons.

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
    8:  { name: 'Cup tail',        src: 'video',    w: 2.6, d: 'M 2.0 -2.7 C 1.95 -3.45 1.4 -3.7 0.8 -3.6 C 0.5 -3.55 0.25 -3.4 0.1 -3.2',
          desc: 'A small turn to the left at the bottom of a long stem: the foot of f.' },
    9:  { name: 'Straight stem',   src: 'inferred', w: 1.6, d: 'M 0.5 8.65 L 0.5 0.35',
          desc: '9 nibs, no exit. Stems of h and k; descenders of p and q.' },
    10: { name: 'Descender tail',  src: 'inferred', w: 4.0, d: 'M 3.2 4.65 L 3.2 -2.5 C 3.2 -3.3 2.7 -3.65 1.9 -3.65 C 1.2 -3.65 0.6 -3.45 0.2 -3.0',
          desc: 'Waistline down 9 nibs, turning left at the bottom: g, j, y.' },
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
    /* ---------- lowercase: a to f from Ken Brown's video ---------- */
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
      [8, 'M 1.6 -2.7 C 1.55 -3.45 1.0 -3.7 0.4 -3.6 C 0.1 -3.55 -0.15 -3.4 -0.3 -3.2'],
      [2, 'M 0.5 4.62 L 2.9 4.66'] ] },

    /* ---------- lowercase: g to z, proposed ---------- */
    g: { src: 'proposed', w: 4.6, s: [
      [1, 'M 2.1 4.6 C 1.3 4.65 0.45 3.9 0.4 2.5 C 0.35 1.1 0.95 0.35 1.7 0.35 C 2.3 0.35 2.8 0.8 3.15 1.5'],
      [2, 'M 1.5 4.62 C 2.1 4.68 2.7 4.68 3.3 4.62'],
      [10, 'M 3.3 4.65 L 3.3 -2.5 C 3.3 -3.3 2.8 -3.65 2.0 -3.65 C 1.3 -3.65 0.7 -3.45 0.3 -3.0'] ] },
    h: { src: 'proposed', w: 5.3, s: [
      [9, 'M 0.5 8.65 L 0.5 0.35'],
      [11, 'M 0.55 2.9 C 1.0 4.1 1.8 4.65 2.5 4.6 C 3.1 4.55 3.35 4.1 3.35 3.3 L 3.35 1.15 C 3.35 0.55 3.6 0.32 4.0 0.35 C 4.3 0.38 4.55 0.6 4.8 0.95'] ] },
    i: { src: 'proposed', w: 2.5, s: [
      [3, 'M 0.55 4.65 L 0.55 1.15 C 0.55 0.55 0.8 0.32 1.2 0.35 C 1.5 0.38 1.75 0.6 2.0 0.95'],
      [14, 'M 0.75 6.45 L 1.1 6.1'] ] },
    j: { src: 'proposed', w: 2.4, s: [
      [10, 'M 1.0 4.65 L 1.0 -2.5 C 1.0 -3.3 0.5 -3.65 -0.3 -3.65 C -0.8 -3.65 -1.2 -3.45 -1.5 -3.1'],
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
      [5, 'M 1.9 2.5 C 2.7 2.15 3.1 1.6 2.9 1.0 C 2.6 0.3 1.4 0.25 0.3 0.6'] ] },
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
      [10, 'M 3.35 4.65 L 3.35 -2.5 C 3.35 -3.3 2.85 -3.65 2.05 -3.65 C 1.35 -3.65 0.75 -3.45 0.35 -3.0'] ] },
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
      [10, 'M 2.4 8.65 L 2.4 -1.5 C 2.4 -2.6 1.8 -3.3 0.9 -3.4 C 0.3 -3.45 -0.2 -3.2 -0.5 -2.9'] ] },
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
      [5, 'M 3.2 4.3 C 4.3 3.7 4.9 2.8 4.6 1.6 C 4.3 0.5 3.0 0.25 2.0 0.35 C 1.2 0.4 0.6 0.7 0.2 1.1'] ] },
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
      [5, 'M 1.5 3.8 C 2.8 3.8 3.9 3.1 3.9 2.0 C 3.9 0.9 3.0 0.35 2.0 0.35 C 1.3 0.35 0.7 0.6 0.3 1.1'] ] },
    4: { src: 'proposed', w: 4.7, s: [
      [1, 'M 2.9 6.65 L 0.3 2.0'],
      [2, 'M 0.3 2.0 L 4.0 2.0'],
      [9, 'M 3.0 4.6 L 3.0 0.35'] ] },
    5: { src: 'proposed', w: 4.7, s: [
      [13, 'M 1.0 6.65 L 0.8 3.6'],
      [5, 'M 0.8 3.6 C 1.6 4.3 2.6 4.4 3.3 3.9 C 4.0 3.4 4.1 2.2 3.8 1.3 C 3.4 0.4 2.4 0.3 1.6 0.35 C 1.0 0.4 0.6 0.6 0.3 0.9'],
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
      [10, 'M 2.2 6.65 C 3.3 6.65 3.9 5.7 3.9 4.4 C 3.9 2.4 3.2 0.9 2.0 0.4 C 1.4 0.2 0.8 0.3 0.3 0.7'] ] },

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
    '/': { src: 'proposed', w: 3.6, s: [ [1, 'M 3.2 8.65 L 0.3 -1.0'] ] }
  },

  /* Sample words for each letter sheet. a to f use only the letters a to f. */
  words: {
    a: ['bad', 'cab', 'dab'],     b: ['babe', 'bead', 'ebb'],   c: ['cab', 'face', 'aced'],
    d: ['dad', 'add', 'deed'],    e: ['bee', 'cede', 'fee'],    f: ['fade', 'deaf', 'beef'],
    g: ['egg', 'gag', 'big'],     h: ['the', 'hah', 'high'],    i: ['bid', 'iris', 'idea'],
    j: ['jab', 'jig', 'jade'],    k: ['ink', 'kick', 'bake'],   l: ['all', 'ill', 'lull'],
    m: ['mum', 'mime', 'ham'],    n: ['nun', 'nine', 'ban'],    o: ['odd', 'onto', 'moon'],
    p: ['pop', 'pip', 'apple'],   q: ['quad', 'aqua', 'quiz'],  r: ['err', 'rare', 'roar'],
    s: ['sass', 'sees', 'is'],    t: ['tot', 'tilt', 'at'],     u: ['up', 'unit', 'nut'],
    v: ['vivid', 'eve', 'ova'],   w: ['wow', 'we', 'two'],      x: ['ox', 'axe', 'flex'],
    y: ['yay', 'any', 'yolk'],    z: ['zoo', 'fizz', 'zigzag'],
    A: ['Anyone'], B: ['Brush'], C: ['Chancery'], D: ['Draw'], E: ['Every'], F: ['Form'],
    G: ['Grace'], H: ['Hand'], I: ['Italic'], J: ['Join'], K: ['Keep'], L: ['Letter'],
    M: ['Make'], N: ['Nib'], O: ['Order'], P: ['Pen'], Q: ['Quill'], R: ['Rhythm'],
    S: ['Slant'], T: ['Trace'], U: ['Unity'], V: ['Vellum'], W: ['Write'], X: ['Xerxes'],
    Y: ['Yes'], Z: ['Zeal'],
    0: ['10', '20', '30'], 1: ['11', '12', '1522'], 2: ['22', '12', '2026'], 3: ['33', '13', '345'],
    4: ['44', '14', '45'], 5: ['55', '15', '505'], 6: ['66', '16', '1650'], 7: ['77', '17', '1776'],
    8: ['88', '18', '1858'], 9: ['99', '19', '1939']
  },

  /* Review sheets pick words from this list that use only the letters in the set. */
  wordList: ('a ace aced add bad bade bead bed bee beef cab cad cafe cede dab dad deaf decaf deed ebb face faced fad fade faded fed fee feed ' +
    'and any area back bake been big bird cage call came can cold come cut day did dig dog each egg even fall far fig fish five ' +
    'gift give glad gold good hand have head hide high hill home ink jam jig join just keep kind king lake land learn like line ' +
    'make man may mind more name near nib nine none note old once only open page pen pick plan quick quiet quill rain read ' +
    'ride rule sand seed side sign slant some song stem stroke take than then time tone true unit upon very vine wave well ' +
    'wind wing word work write year yes young zero zone').split(' ')
};
