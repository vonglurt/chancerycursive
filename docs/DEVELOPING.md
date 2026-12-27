# Editing and building

[Back to the README](../README.md)

The kit is one HTML page and eight scripts, with no build step. Open `index.html` in a browser, or use the [published site](https://vonglurt.github.io/chancerycursive/).

| File | What it holds |
| --- | --- |
| `js/letters.js` | The 14 strokes, every character's stroke recipe and pen paths, and sample words. Measured in nib widths. |
| `js/symbols.js` | The common name, other names and typed shorthand of every symbol. The designer's search and the character map read it. |
| `js/quotes.js` | The quote and word lists. Add a list by copying one. |
| `js/kit.js` | The renderer and the page layouts. A broad nib held at 45°, 1 nib wide and 0.09 nib thick, is swept along each path. |
| `js/presets.js` | The page designer's templates (presets, in the code): finished designs to load, each filed under its `group`. Add one by pasting the line that **Copy as text** gives you. |
| `js/math.js` | Written math for the page designer: reads the formulas, lays them out for the pen, and holds the symbol palette and the worked examples. |
| `js/poster.js` | The page designer: its boxes, layouts and panel. It stretches the pen paths and draws them with the nib in `js/kit.js`. |
| `index.html` | The dashboard, the settings screen and the styles. A Content Security Policy lets it load only this site's own files. |
| `js/vendor/` | jsPDF 2.5.1 and svg2pdf.js 2.2.3 (MIT), for Save as PDF; Clipper 6.4.2 (Boost), which merges each letter's nib track into one outline and insets it for the inline. |
| `assets/ui-fonts/` | EB Garamond and IBM Plex Sans (SIL OFL 1.1), the interface fonts. |
| `tools/font/` | Builds every font file in `fonts/` from `js/letters.js`. |
| `tools/make-standalone.py` | Packs the whole kit into one offline HTML file for the releases. |
| `tools/make-pdfs.sh` | Regenerates the ready-made PDFs in `print/` with headless Chrome. |
| `tools/check-nib-width.js` | Checks that letters come out exactly as wide as the nib. |

After editing anything in `js/` or `assets/`, run `python3 tools/stamp-assets.py`. It tags the links in `index.html` with a hash of each file (`js/kit.js?v=…`), so visitors' browsers load the new version at once instead of a cached copy.

## Rebuild the fonts

```sh
pip install fonttools skia-pathops brotli      # BinHex output needs Python 3.10 or older
node tools/font/export-glyphs.js > /tmp/glyphs.json
python3 tools/font/build_fonts.py /tmp/glyphs.json fonts
```

The numbered strokes image in the README comes from the same geometry:

```sh
python3 tools/font/stroke_image.py /tmp/glyphs.json docs/images/strokes.svg
```

## Check the nib width

Every letter, solid or inline, must be exactly as wide as the nib: a broad stroke measures one nib from outer edge to outer edge, and the inline's line sits inside that edge. After changing the drawing code in `js/kit.js`, run:

```sh
node tools/check-nib-width.js
```

It sweeps the kit's own nib along test strokes for 1.5 to 4.0 mm pens and prints the widths; it exits with an error if a broad stroke is not the nib's width.

## Build the offline copy

```sh
python3 tools/make-standalone.py        # writes chancery-cursive-v<version>-offline.html
```

It packs `index.html`, the scripts, the interface fonts and the PDF maker into one HTML file that needs no internet connection. Attach it to each release.

## Rebuild the PDFs

```sh
tools/make-pdfs.sh        # set CHROME=/path/to/chrome to use another browser
```

## License

The kit's code is MIT. The font files are MIT or the SIL Open Font License 1.1 ([details](../fonts/LICENSE.md)). Copyright (c) 2026 vonglurt.
