#!/bin/zsh
# Render trifold.html → print PDF (with 3 mm bleed) + PNG previews.
# Usage: scripts/render.sh   (run from anywhere)
set -euo pipefail
DIR="${0:A:h:h}"
OUT="$DIR/output"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p "$OUT"

"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --allow-file-access-from-files --virtual-time-budget=15000 \
  --print-to-pdf="$OUT/Sanu-Mayuri-Trifold-PRINT-bleed3mm.pdf" \
  "file://$DIR/trifold.html" 2>/dev/null

# Hi-res spreads (300 dpi) and light previews (110 dpi)
cd "$OUT"
gs -q -dBATCH -dNOPAUSE -sDEVICE=png16m -r300 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 -dMaxBitmap=500000000 \
  -o spread-%d-300dpi.png Sanu-Mayuri-Trifold-PRINT-bleed3mm.pdf
gs -q -dBATCH -dNOPAUSE -sDEVICE=png16m -r110 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 \
  -o preview-%d.png Sanu-Mayuri-Trifold-PRINT-bleed3mm.pdf
mv "$OUT/spread-1-300dpi.png" "$OUT/Outside-spread-300dpi.png"
mv "$OUT/spread-2-300dpi.png" "$OUT/Inside-spread-300dpi.png"
mv "$OUT/preview-1.png" "$OUT/Outside-preview.png"
mv "$OUT/preview-2.png" "$OUT/Inside-preview.png"
ls -la "$OUT"
