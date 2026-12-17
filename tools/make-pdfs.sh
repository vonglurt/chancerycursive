#!/bin/zsh
# SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
# Regenerate the ready-made PDFs in print/ with headless Chrome.
# Usage: tools/make-pdfs.sh ['math-*']   only the PDFs whose names match, or all of them (set CHROME to use another Chrome or Chromium)
cd "${0:A:h}/.."
CH="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d)
BASE="paper=letter&ink=bw&slant=7&layout=copy&wscale=1&track=0&wordsp=3.8"
COMP="compText=Congratulations!%0AYou%20have%20completed%0AChancery%20Cursive.&compAlign=center&compModel=ghost&compGuides=edges&compEdge=16&compExtra=0"
PICKS="wbPicks=trek:6,watts:0,plaque:0&wbN=3"
typeset -A J
J=(
 composition-congratulations-2.0mm-with-appendix "view=compose&$COMP&compAppendix=1"
 composition-paper-2.0mm-landscape "view=paper&paperGuides=edges&orient=landscape"
 composition-paper-2.0mm-portrait "view=paper&paperGuides=edges"
 alphabet-everything-2.0mm-portrait "view=alphabet&set=all"
 alphabet-everything-3.0mm-portrait "view=alphabet&set=all&pen=3"
 alphabet-everything-2.0mm-landscape "view=alphabet&set=all&orient=landscape"
 letters-a-f-2.0mm "view=letters&set=af"
 letters-a-f-3.0mm "view=letters&set=af&pen=3"
 letters-a-z-2.0mm "view=letters&set=lc"
 letters-everything-2.0mm "view=letters&set=all"
 random-quote-example-2.0mm "view=study&pick=foreign:0"
 ruled-paper-2.0mm-landscape "view=paper&paperGuides=full&orient=landscape"
 ruled-paper-2.0mm-portrait "view=paper&paperGuides=full"
 ruled-paper-3.0mm-landscape "view=paper&paperGuides=full&pen=3&orient=landscape"
 ruled-paper-3.0mm-portrait "view=paper&paperGuides=full&pen=3"
 stroke-chart-and-quick-drills-2.0mm "view=strokes&strokesShow=drills"
 stroke-chart-and-sheets-2.0mm "view=strokes&strokesShow=each"
 stroke-order-a-f-grouped "view=order&set=af&arrange=group&combos=both"
 stroke-order-a-z-grouped "view=order&set=lc&arrange=group&combos=both"
 stroke-order-everything-grouped "view=order&set=all&arrange=group&combos=both"
 words-ferengi-rules-2.0mm-landscape "view=words&coll=ferengi&quote=all&orient=landscape"
 words-pangrams-2.0mm "view=words&coll=pangrams&quote=all"
 words-congratulations-2.0mm "view=words&coll=congrats&quote=all"
 words-welcome-2.0mm "view=words&coll=welcome&quote=all"
 words-plaques-2.0mm "view=words&coll=plaque&quote=all"
 words-epitaphs-2.0mm "view=words&coll=memorial&quote=all"
 words-declarations-and-certificates-2.0mm "view=words&coll=declaration&quote=all"
 workbook-a-f-2.0mm "view=workbook&wbSet=af&$PICKS&$COMP"
 workbook-a-z-2.0mm "view=workbook&wbSet=lc&$PICKS&$COMP"
 workbook-everything-2.0mm "view=workbook&wbSet=all&$PICKS&$COMP"
 workbook-everything-2.0mm-landscape "view=workbook&wbSet=all&orient=landscape&$PICKS&$COMP"
 tournament-round-robin-7-seats "view=tournament&tnFormat=rr&tnSeats=7"
 tournament-round-robin-5-seats "view=tournament&tnFormat=rr&tnSeats=5"
 tournament-knockout-8-seats "view=tournament&tnFormat=ko"
 tournament-double-elimination-8-seats "view=tournament&tnFormat=de"
 tournament-swiss-10-seats "view=tournament&tnFormat=swiss"
 tournament-pools-and-final-8-seats "view=tournament&tnFormat=pools"
 tournament-arena-7-seats "view=tournament&tnFormat=arena"
 tournament-rules-explained "view=tnrules"
 math-symbols-2.0mm "view=alphabet&set=math"
 math-electrical-symbols-2.0mm "view=alphabet&set=circuit"
 math-character-map "view=charmap"
 math-logic-glossary-2.0mm "view=poster&posterPreset=logic-glossary"
 math-logic-2.0mm-landscape "view=poster&posterPreset=logic"
 math-circuits-2.0mm-landscape "view=poster&posterPreset=circuits"
 math-calculus-2.0mm-landscape "view=poster&posterPreset=calculus"
 math-limits-2.0mm-landscape "view=poster&posterPreset=limits"
 math-laplace-2.0mm-landscape "view=poster&posterPreset=laplace"
 math-inverse-2.0mm "view=poster&posterPreset=inverse"
 math-proof-2.0mm-landscape "view=poster&posterPreset=proof"
 page-design-header-and-footer-2.0mm "view=poster&posterLayout=meme"
 page-design-quote-and-author-2.0mm-landscape "view=poster&posterPreset=quote"
 page-design-all-around-2.0mm-landscape "view=poster&posterLayout=frame&posterOrient=landscape"
)
for name q in ${(kv)J}; do
  [[ -z "$1" || "$name" == ${~1} ]] || continue
  rm -rf "$TMP/prof"; mkdir -p "$TMP/prof"
  # view param must win over the hash, so order: base first, job params after (later keys override earlier in load())
  # the kit reads the FIRST value of a repeated key, so defaults go in only when the job has none
  extra=""; [[ "$q" == *orient=* ]] || extra="$extra&orient=portrait"; [[ "$q" == *pen=* ]] || extra="$extra&pen=2"
  url="file://$PWD/index.html?$BASE&$q$extra"
  "$CH" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir="$TMP/prof" --virtual-time-budget=60000 --print-to-pdf="print/$name.pdf" "$url" 2>/dev/null
  n=$(python3 -c "import re;print(len(re.findall(rb'/Type\s*/Page[^s]',open('print/$name.pdf','rb').read())))")
  echo "$name $n"
done
rm -rf "$TMP"
