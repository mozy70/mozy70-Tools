#!/bin/bash
# dort motoru WebAssembly'ye derler. Ubuntu 24.04: clang lld wasi-libc libclang-rt-18-dev-wasm32
set -e
cd "$(dirname "$0")"; M=../motor; mkdir -p build
CF="--target=wasm32-wasi -std=c++17 -O3 -msimd128 -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics -I. -Wall -Wno-unused-function -Wno-unused-variable -Wno-unused-private-field -Wno-psabi"
for m in dates/dates:dates admixture/admx:admx qpadm/qpadm:qpa ams/ams:ams; do k=${m%%:*}; o=${m##*:}
clang++ $CF -DONEK=$o -mexec-model=reactor -nostdlib++ -Wl,--max-memory=4294901760 -Wl,-z,stack-size=8388608 -Wl,--stack-first -Wl,--strip-all -o build/$o.wasm $M/$k.cpp web.cpp; done
ls -l build/*.wasm
