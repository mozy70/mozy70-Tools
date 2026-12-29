#!/bin/bash
# butun arayuz sinamalari sirayla; ciktilari /tmp/ui/<ad>.txt
cd "$(dirname "$0")"; mkdir -p /tmp/ui; for t in ${@:-ui5 ui10 ui11 ui12 ui13 ui16 ui17 ui18 ui20 ui21 ui23 ui24 ui25}; do JVM=1 KES=300 timeout 420 python3 $t.py > /tmp/ui/$t.txt 2>&1; echo "$t cikis $? $(grep -c PAGEERROR /tmp/ui/$t.txt) sayfa hatasi $(grep -o 'ZAMAN.*\|Traceback\|AssertionError.*\|TimeoutError.*' /tmp/ui/$t.txt | head -2 | tr '\n' ' ')"; done
