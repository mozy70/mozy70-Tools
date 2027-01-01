#!/bin/bash
# butun HTML sinamalari. Gerekenler: playwright + chromium; s5, s6, s8 icin Xvfb, openbox, xdotool, imagemagick. Veri: yapay panel /tmp/w/p (motor/qpadm/test/uret.py /tmp/w/p 300000 7 0.3), gercek parca /tmp/g2/g (sinama/gercek_alt_kur.py), yerel motorlar motor/*/test/*_cli
cd "$(dirname "$0")"; mkdir -p /tmp/hs; for t in ${@:-s1 s2 s3 s4 s5 s7 s8}; do timeout 560 python3 $t.py > /tmp/hs/$t.txt 2>&1; echo "$t $(grep -h 'SONUC' /tmp/hs/$t.txt | tail -1) | $(grep -c 'PAGEERROR' /tmp/hs/$t.txt) sayfa hatasi | $(grep -hE '^(KALDI|HATA )' /tmp/hs/$t.txt | head -3 | tr '\n' ' ')"; done
