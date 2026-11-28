# Editing and building

[Back to the README](../README.md)

The kit is one HTML page and three scripts, with no build step. Open `index.html` in a browser, or use the [published site](https://vonglurt.github.io/chancerycursive/).

| File | What it holds |
| --- | --- |
| `js/letters.js` | The 14 strokes, every character's stroke recipe and pen paths, and sample words. Measured in nib widths. |
| `js/quotes.js` | The quote and word lists. Add a list by copying one. |
| `js/kit.js` | The renderer and the page layouts. A broad nib held at 45° is swept along each path. |
| `index.html` | The dashboard, the settings screen and the styles. A Content Security Policy lets it load only this site's own files. |
| `js/vendor/` | jsPDF 2.5.1 and svg2pdf.js 2.2.3 (MIT), for Save as PDF. |
| `assets/ui-fonts/` | EB Garamond and IBM Plex Sans (SIL OFL 1.1), the interface fonts. |
| `tools/font/` | Builds every font file in `fonts/` from `js/letters.js`. |
| `tools/make-pdfs.sh` | Regenerates the ready-made PDFs in `print/` with headless Chrome. |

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

## Rebuild the PDFs

```sh
tools/make-pdfs.sh        # set CHROME=/path/to/chrome to use another browser
```

## License

The kit's code is MIT. The font files are MIT or the SIL Open Font License 1.1 ([details](../fonts/LICENSE.md)). Copyright (c) 2026 vonglurt.
