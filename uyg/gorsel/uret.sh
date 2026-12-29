#!/bin/bash
# simge ve bildirim resimleri logo paketinin SVG'lerinden uretilir (rsvg-convert, ImageMagick)
set -e; cd "$(dirname "$0")"; R=../res; T=$(mktemp -d)
rsvg-convert -w 432 -h 432 on.svg -o $R/mipmap-xxxhdpi/simge_on.png; rsvg-convert -w 432 -h 432 tek_renk.svg -o $R/mipmap-xxxhdpi/simge_tek.png; rsvg-convert -w 96 -h 96 bildirim.svg -o $R/drawable-xxxhdpi/bildirim.png
rsvg-convert -w 768 -h 768 zemin.svg -o $T/z.png; rsvg-convert -w 768 -h 768 on.svg -o $T/o.png; convert $T/z.png $T/o.png -composite -crop 512x512+128+128 +repage \( -size 512x512 xc:black -fill white -draw "roundrectangle 0,0 511,511 96,96" \) -alpha off -compose CopyOpacity -composite -resize 192x192 $R/mipmap-xxxhdpi/simge.png
sed 's/width="1200" height="320" viewBox="0 0 1200 320"/viewBox="92 50 1012 220"/' yatay.svg > ../web/logo.svg; rm -r $T
