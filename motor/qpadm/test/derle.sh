#!/bin/bash
cd "$(dirname "$0")/.." && CF="-std=c++17 -Wall -Wextra -Wno-misleading-indentation -Wno-psabi -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics"
g++ $CF -O3 -o test/qpa_cli qpadm.cpp test/qpa_cli.cpp -lpthread && g++ $CF -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=undefined -o test/qpa_cli_asan qpadm.cpp test/qpa_cli.cpp -lpthread && { [ "$1" != arm ] || aarch64-linux-gnu-g++ $CF -O3 -mno-outline-atomics -static -o test/qpa_cli_arm qpadm.cpp test/qpa_cli.cpp -lpthread; }
