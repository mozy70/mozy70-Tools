#!/bin/bash
# Android icin yerel kitaplik denemesi: NDK olmadan, C kitapligina karsi; C++ standart kitapligi gerektirmez. Eksik simge kalirsa listeler.
cd "$(dirname "$0")" && O=${1:-/tmp/motor_so} && mkdir -p $O && F="-DMZ_ANDROID -std=c++17 -O3 -fPIC -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics -fno-stack-protector -mno-outline-atomics -mbranch-protection=none -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=0"
for m in dates/dates admixture/admx;do aarch64-linux-gnu-g++ $F -c -o $O/$(basename $m).o $m.cpp||exit 1;done
aarch64-linux-gnu-nm -u $O/*.o|grep " U "|sort -u|awk '{print $2}'|tr '\n' ' ';echo;ls -la $O/*.o
