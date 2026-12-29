#!/bin/bash
# sinama derlemeleri: x86 (hizli), x86 (bellek denetimli), arm64 (telefonun islemcisi)
cd "$(dirname "$0")/.." && CF="-std=c++17 -Wall -Wextra -Wno-misleading-indentation -Wno-unused-function -Wno-unused-variable -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics"
g++ $CF -O3 -o test/admx_cli admx.cpp test/admx_cli.cpp -lpthread && g++ $CF -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=undefined -o test/admx_cli_asan admx.cpp test/admx_cli.cpp -lpthread && { [ "$1" != arm ] || aarch64-linux-gnu-g++ $CF -O3 -mno-outline-atomics -static -o test/admx_cli_arm admx.cpp test/admx_cli.cpp -lpthread; }
