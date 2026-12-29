#!/bin/bash
# masaustu sinamasi: ayni Java siniflari ve ayni JNI kodu, x86 motorlarla
set -e
cd "$(dirname "$0")"; unset _JAVA_OPTIONS JAVA_TOOL_OPTIONS; U=../..; M=$U/../motor; JH=$(dirname "$(find /usr/lib/jvm -name jni.h | head -1)"); mkdir -p b/o b/s
CF="-std=c++17 -O2 -g -fPIC -fvisibility=hidden -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics"
for m in dates/dates admixture/admx qpadm/qpadm ams/ams; do a=$(basename $m); [ $a = qpadm ] && o=qpa || o=$a; if [ ! -f b/o/$a.o ] || [ -n "$(find $M -name '*.h' -newer b/o/$a.o -o -name $a.cpp -newer b/o/$a.o)" ]; then g++ $CF -c -o b/o/$a.h.o $M/$m.cpp; ld -r --force-group-allocation -o b/o/$a.t.o b/o/$a.h.o; K=""; for s in ac kapat dosya_ekle dosya_birak iptal komut; do K="$K --keep-global-symbol=${o}_$s"; done; objcopy $K b/o/$a.t.o b/o/$a.o; fi; done
g++ $CF -I$JH -I$JH/linux -c -o b/o/kopru.o $U/jni/kopru.cpp; g++ $CF -I$JH -I$JH/linux -c -o b/o/yerli.o yerli.cpp
g++ -shared -o b/libmozy70.so b/o/{dates,admx,qpadm,ams,kopru,yerli}.o -lpthread
rm -rf b/s; mkdir b/s; J=/usr/share/java/com.android.json.jar
javac -nowarn -Xlint:none -encoding UTF-8 -cp $J -d b/s $(find src -name "*.java") $U/java/com/mozy70/tools/{Motor,BagServisi,Kayit,HesapServisi,Kopru}.java
