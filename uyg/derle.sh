#!/bin/bash
# mozy70 qpAdm and Academic Tools - APK derlemesi. Ubuntu paketleri: android-sdk-platform-23 aapt dalvik-exchange zipalign apksigner g++-aarch64-linux-gnu default-jdk
# Kullanim: ./derle.sh [anahtar.jks parola]   (verilmezse sinama anahtariyla imzalanir)
set -e
cd "$(dirname "$0")"; unset JAVA_TOOL_OPTIONS
B=build; AJ=/usr/lib/android-sdk/platforms/android-23/android.jar; P=aarch64-linux-gnu; MOT=../motor; SUR=$(cat SURUM); JH=$(dirname "$(find /usr/lib/jvm -name jni.h | head -1)")
mkdir -p $B; python3 yap.py > $B/yap.txt
rm -rf $B/apk $B/sinif $B/stub $B/o $B/gen $B/varlik; mkdir -p $B/apk/lib/arm64-v8a $B/sinif $B/stub/sinif $B/o $B/gen $B/varlik; cp -r $B/web $B/varlik/web
# bionic libc yerine ayni adli bos kitaplik: simgeler telefonda sistemin libc.so'sundan cozulur
CF="-DMZ_ANDROID -std=c++17 -O3 -Wall -Wextra -Wno-misleading-indentation -Wno-unused-function -Wno-unused-variable -Wno-stringop-overflow -fPIC -fvisibility=hidden -ffp-contract=off -fno-math-errno -fno-exceptions -fno-rtti -fno-threadsafe-statics -fno-stack-protector -mno-outline-atomics -mbranch-protection=none -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=0 -fno-asynchronous-unwind-tables -fno-unwind-tables"
for m in dates/dates admixture/admx qpadm/qpadm ams/ams; do a=$(basename $m); [ $a = qpadm ] && o=qpa || o=$a; $P-g++ $CF -c -o $B/o/$a.ham.o $MOT/$m.cpp; $P-ld -r --force-group-allocation -o $B/o/$a.tek.o $B/o/$a.ham.o; K=""; for s in ac kapat dosya_ekle dosya_birak iptal komut; do K="$K --keep-global-symbol=${o}_$s"; done; $P-objcopy $K $B/o/$a.tek.o $B/o/$a.o; done
$P-g++ $CF -I$JH -I$JH/linux -c -o $B/o/kopru.o jni/kopru.cpp
# motorlarin ve koprunun disaridan bekledigi simgeler: hepsi bionic'te (API 26) vardir; liste degisirse derleme durur
$P-nm -u $B/o/{dates,admx,qpadm,ams,kopru}.o | awk '$1=="U"{print $2}' | sort -u | grep -vE '^(dates|admx|qpa|ams)_(ac|kapat|dosya_ekle|dosya_birak|iptal|komut)$' > $B/simge.txt
IZIN="abort calloc clock_gettime close free fputs fsync ftruncate fwrite lseek malloc memchr memcmp memcpy memmove memset pread pthread_cond_signal pthread_cond_wait pthread_create pthread_join pthread_mutex_destroy pthread_mutex_init pthread_mutex_lock pthread_mutex_unlock pwrite qsort realloc snprintf stderr strchr strcmp strlen strncmp strtod sysconf vsnprintf"
for s in $(cat $B/simge.txt); do case " $IZIN __errno_location " in *" $s "*) ;; *) echo "BEKLENMEYEN SIMGE: $s"; exit 1;; esac; done
for s in $IZIN __errno; do [ $s = stderr ] && echo "void*stderr;" || echo "void $s(void){}"; done > $B/stub/libc.c
$P-gcc -w -fno-builtin -shared -nostdlib -Wl,-soname,libc.so -o $B/stub/libc.so $B/stub/libc.c
# glibc'nin errno erisimi -> bionic
echo 'extern int*__errno(void);__attribute__((visibility("hidden"))) int*__errno_location(void){return __errno();}' > $B/stub/errno.c; $P-gcc -O2 -fPIC -mbranch-protection=none -mno-outline-atomics -fno-asynchronous-unwind-tables -c -o $B/o/errno.o $B/stub/errno.c
$P-g++ -shared -nostdlib -nostartfiles -Wl,-soname,libmozy70.so -Wl,--no-undefined -Wl,-z,max-page-size=16384 -Wl,-z,noexecstack -Wl,-z,now -Wl,-z,relro -Wl,--hash-style=both -o $B/apk/lib/arm64-v8a/libmozy70.so $B/o/{dates,admx,qpadm,ams,kopru,errno}.o -L$B/stub -lc
$P-strip --strip-unneeded $B/apk/lib/arm64-v8a/libmozy70.so
sed -i "s/android:versionName=\"[^\"]*\"/android:versionName=\"$SUR\"/" AndroidManifest.xml
aapt package -f -m -J $B/gen -M AndroidManifest.xml -S res -I $AJ
javac -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath $AJ -d $B/stub/sinif $(find stub -name "*.java")
javac -Xlint:all,-options,-deprecation,-serial -encoding UTF-8 -source 8 -target 8 -bootclasspath $AJ -classpath $B/stub/sinif -d $B/sinif $(find java $B/gen -name "*.java")
dalvik-exchange --dex --min-sdk-version=26 --output=$B/apk/classes.dex $B/sinif
rm -f $B/ham.apk $B/hiza.apk
aapt package -f -M AndroidManifest.xml -S res -A $B/varlik -I $AJ -F $B/ham.apk
(cd $B/apk && aapt add ../ham.apk classes.dex lib/arm64-v8a/libmozy70.so >/dev/null)
zipalign -f -p 4 $B/ham.apk $B/hiza.apk
AN=${1:-$B/sinama.jks}; PA=${2:-sinama70}
[ -f "$AN" ] || keytool -genkeypair -keystore "$AN" -storepass "$PA" -keypass "$PA" -alias mozy70 -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=mozy70" 2>/dev/null
C="$B/mozy70_Tools_v$SUR.apk"
apksigner sign --ks "$AN" --ks-pass pass:"$PA" --key-pass pass:"$PA" --min-sdk-version 26 --out "$C" $B/hiza.apk
apksigner verify --verbose --min-sdk-version 26 "$C" | head -4
ls -l "$C"
