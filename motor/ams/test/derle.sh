#!/bin/bash
cd "$(dirname "$0")/.." && CF="-std=c++17 -Wall -Wextra -Wno-misleading-indentation -Wno-psabi -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics"
g++ $CF -O3 -o test/ams_cli ams.cpp test/ams_cli.cpp -lpthread && g++ $CF -O1 -g -fsanitize=address,undefined -fno-sanitize-recover=undefined -o test/ams_cli_asan ams.cpp test/ams_cli.cpp -lpthread && { [ "$1" != arm ] || aarch64-linux-gnu-g++ $CF -O3 -mno-outline-atomics -static -o test/ams_cli_arm ams.cpp test/ams_cli.cpp -lpthread; }
