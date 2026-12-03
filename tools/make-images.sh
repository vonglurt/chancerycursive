#!/bin/zsh
# SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
# Regenerate the README's pictures and the sample PDF from the current kit and fonts:
#   docs/images/font-families.png    the three font families, Regular and Italic
#   docs/images/worksheet-sample.png a letter sheet (lowercase a), landscape
#   docs/sample-2.0mm-letter.pdf     a font specimen at a 2.0 mm pen's size, then that letter sheet
# Needs headless Chrome, Ghostscript and ImageMagick. Usage: tools/make-images.sh
# (set CHROME to use another Chrome or Chromium)
cd "${0:A:h}/.."
CH="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
VERSION=$(sed -n "s/^  const VERSION = '\([0-9.]*\)'.*/\1/p" js/kit.js)
TMP=$(mktemp -d)
chrome() { rm -rf "$TMP/prof"; mkdir -p "$TMP/prof"; "$CH" --headless=new --disable-gpu --user-data-dir="$TMP/prof" --allow-file-access-from-files "$@" 2>/dev/null; }
FONTS="file://$PWD/fonts"; UI="file://$PWD/assets/ui-fonts"
face() { print -r -- "@font-face{font-family:'$1';font-style:$2;src:url($FONTS/$3.woff2) format('woff2')}"; }

# the three families
cat > "$TMP/families.html" <<EOF
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
$(face CC normal ChanceryCursive-Regular) $(face CC italic ChanceryCursive-Italic)
$(face CCI normal ChanceryCursiveInline-Regular) $(face CCI italic ChanceryCursiveInline-Italic)
$(face CCS normal ChanceryCursiveSplitNib-Regular) $(face CCS italic ChanceryCursiveSplitNib-Italic)
html,body{margin:0;background:#fff;color:#000} body{padding:10px 14px;font-size:136px;line-height:1.28;white-space:nowrap}
i{font-style:italic}
</style></head><body>
<div style="font-family:CC">Chancery Cursive <i>Italic</i></div>
<div style="font-family:CCI">Inline <i>Inline Italic</i></div>
<div style="font-family:CCS">Split Nib <i>Split Nib Italic</i></div>
</body></html>
EOF
chrome --hide-scrollbars --window-size=1900,720 --virtual-time-budget=5000 --screenshot="$TMP/families.png" "file://$TMP/families.html"
magick "$TMP/families.png" -colorspace Gray -trim +repage -bordercolor white -border 16 docs/images/font-families.png

# a letter sheet: lowercase a, landscape, as it prints
BASE="paper=letter&ink=bw&slant=7&layout=copy&wscale=1&track=0&wordsp=3.8&pen=2"
chrome --no-pdf-header-footer --virtual-time-budget=60000 --print-to-pdf="$TMP/letters.pdf" "file://$PWD/index.html?$BASE&view=letters&set=af&orient=landscape"
gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pnggray -r110 -dFirstPage=1 -dLastPage=1 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 -sOutputFile=docs/images/worksheet-sample.png "$TMP/letters.pdf"
gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -dFirstPage=1 -dLastPage=1 -sOutputFile="$TMP/sheet.pdf" "$TMP/letters.pdf"

# the specimen: the family names at 75.6 pt, the size for a 2.0 mm pen
cat > "$TMP/specimen.html" <<EOF
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
$(face CC normal ChanceryCursive-Regular) $(face CC italic ChanceryCursive-Italic)
@font-face{font-family:'Plex';src:url($UI/ibmplexsans-latin.woff2) format('woff2')}
@page{size:11in 8.5in;margin:0} html,body{margin:0} body{position:relative;width:11in;height:8.5in;font-family:CC}
.page{position:absolute;left:0.5in;top:0.3in;right:0.5in}
.label{font:600 7pt Plex,Helvetica,sans-serif;letter-spacing:1.4pt;color:#6b6b6b;text-transform:uppercase;margin-top:18pt}
.name{font-size:75.6pt;line-height:1.05} .text{font-size:75.6pt;line-height:1.12;margin-bottom:6pt}
.foot{position:absolute;left:0.5in;right:0.5in;bottom:0.3in;font:7.5pt Plex,Helvetica,sans-serif;color:#444;display:flex;justify-content:space-between}
</style></head><body><div class="page">
<div class="label">Regular · upright</div><div class="name">Chancery Cursive</div><div class="text">The quick brown fox jumps over the lazy dog.</div>
<div class="label">Italic · 7° slant</div><div class="name"><i>Chancery Cursive</i></div><div class="text"><i>The quick brown fox jumps over the lazy dog.</i></div>
</div><div class="foot"><span>Chancery Cursive Regular and Italic, v$VERSION. The names at 75.6 pt, the size for a 2.0 mm pen. Print at 100% (Actual size).</span><span>MIT or OFL · github.com/vonglurt/chancerycursive</span></div>
</body></html>
EOF
chrome --no-pdf-header-footer --virtual-time-budget=5000 --print-to-pdf="$TMP/specimen.pdf" "file://$TMP/specimen.html"
gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -sOutputFile=docs/sample-2.0mm-letter.pdf "$TMP/specimen.pdf" "$TMP/sheet.pdf"
rm -rf "$TMP"
magick identify docs/images/font-families.png docs/images/worksheet-sample.png
echo "docs/sample-2.0mm-letter.pdf v$VERSION"
