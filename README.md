# Chancery Cursive Practice Kit

Printable practice sheets for Chancery italic, built on the 14 numbered strokes from Ken Brown's calligraphy video course.

**Open the kit:** https://vonglurt.github.io/chancerycursive/

## Start here

Open the **Full workbook** tab and print it: every lesson in order in one black & white printout, with a contents page, a box to tick for each lesson and page numbers. Basic strokes come first, then letters, stroke order and joins, a few random quotes, and last a composition page for practicing a finished piece. The *Start here* panel on the site links each lesson and remembers which ones you've opened and printed (in your browser only). On an iPad, save the PDF and write over it in a drawing or notes app.

## What it makes

- **Ruled paper** (full lines, or edge marks only for composition) sized to your pen: small letters 5 nib widths, tall letters 9, descenders 4, and 1 nib between lines (14 nibs from line to line). A nib ladder on the first line shows the 4 / 5 / 4 / 1 spacing.
- **Basic strokes**: the 14 strokes on one chart, then a full sheet for each stroke: the stroke alone, then inside every letter that uses it, with its start dot and direction drawn at full size. Quick one-line drills are still there too.
- **Letter sheets** for every lowercase and capital letter, number and symbol: each one built up stroke by stroke right on the writing line (numbered start dots, arrows, stroke numbers), then the same build-up to trace, a line of letters to trace, then a line with only the start points (a numbered dot and a short arrow where each stroke begins) so you write the letter yourself at the right spacing, and a full line of sample words.
- **Stroke order** tables for a–z, A–Z, 0–9 and symbols, or everything at once, grouped into families that start with the same stroke. Each step is captioned with the stroke's name, and combination practice follows: every letter pair within a group (aa ac ad ...), then words made from those letters.
- **Words**: quote lists to trace and copy, filed by purpose:
  - *For an occasion*: congratulations, welcome, plaques and wall pieces, epitaphs for a headstone or memorial card, declarations, vows and certificate wording.
  - *Advice and goals*: presidents' advice, sayings from other languages, Alan Watts, 60s and 70s peace and love, bucket-list goals.
  - *Faith and philosophy*: the Ten Commandments, the Qur'an, the Tao Te Ching, the Dhammapada.
  - *Movies, TV and games*: Star Trek, the Rules of Acquisition, The Godfather, The Matrix, anime and gaming.
  - *Just for fun*: satirical advice, Demotivators, LinkedIn parodies.
  - *Word lists*: world cities, rivers and waterways.

  Everything is kept civil: nothing crude, cruel or political.
- **Custom Composition**: type any text and it wraps and centers (or aligns left or right) as you type. An example to trace or copy comes first, then a composition area whose guide marks sit out in the left and right margins, with a small center tick above each line, so the writing area stays completely clean for your own layout. Optional extra blank pages and an appendix with a letter sheet for every letter in your text.
- **Random quote**: each press picks a quote, breaks down every letter in it stroke by stroke (with ruled space after each letter for extra practice), then gives full-quote practice lines.
- **Full workbook**: all of the above in lesson order with a contents page and page numbers. Choose everything (the default: a–z, A–Z, 0–9 and symbols), a–z and 0–9, a–z or a–f, how many random quotes, and which lessons to include.

Pen widths: 2.0 mm, 3.0 mm or any custom width. Paper: US Letter or A4, portrait or landscape. Ink: black & white (default) or color. Sliders set letter width, letter spacing (kerning) and word spacing.

| Pen | Ascender | x-height | Descender | Gap | Line to line |
|---|---|---|---|---|---|
| 2.0 mm | 8 mm | 10 mm | 8 mm | 2 mm | 28 mm |
| 3.0 mm | 12 mm | 15 mm | 12 mm | 3 mm | 42 mm |

## Printing

Use **Print…** in the kit, or **Save PDF**, and print at **100% / Actual size**. "Fit to page" shrinks the sheets and the nib widths stop matching your pen. Ready-made PDFs are in [`print/`](print/).

Sheets are laid out with page breaks in mind: a quote, a combination group or a composition that would be split across two pages moves whole to the next page, unless it is longer than a page anyway. A traced line always stays on the same page as its copy line.

## Editing

- `js/letters.js`: the 14 strokes, every letter's stroke recipe and shape, and sample words. Shapes are measured in nib widths, so they print correctly at any pen size.
- `js/quotes.js`: the quote and word lists. Add a list by copying an existing one.
- `js/kit.js`: draws the sheets; a broad nib held at 45° is swept along each stroke, so thick and thin come out the way a real pen makes them.
