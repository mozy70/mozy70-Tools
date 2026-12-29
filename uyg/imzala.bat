@echo off
rem mozy70 qpAdm and Academic Tools - APK ve AAB imzalama. Parola yalniz apksigner'a, bu pencerede girilir; hicbir yere yazilmaz.
setlocal
cd /d "%~dp0"
set "KS=C:\mozy70_imza\mozy70.jks"
set "S=1.0"
if not exist "%KS%" goto anahtaryok
rem Java: once Program Files altindaki kurulum, yoksa PATH
set "J="
for /d %%d in ("%ProgramFiles%\Java\jdk*" "%ProgramFiles%\Java\jre*") do if exist "%%d\bin\java.exe" set "J=%%d\bin\java.exe"
if not defined J where java >nul 2>nul && set "J=java"
if not defined J goto javayok
echo.
echo [1/2] APK (GitHub ve telefon). Anahtarin parolasini yazip Enter'a basin; yazarken gorunmez.
"%J%" -jar apksigner.jar sign --ks "%KS%" --ks-key-alias mozy70 --min-sdk-version 26 --v4-signing-enabled false --out "mozy70_Tools_v%S%.apk" "mozy70_Tools_v%S%_imzasiz.apk"
if errorlevel 1 goto hata
echo.
echo [2/2] AAB (Google Play). Ayni parolayi bir kez daha yazin.
"%J%" -jar apksigner.jar sign --ks "%KS%" --ks-key-alias mozy70 --min-sdk-version 21 --v1-signing-enabled true --v2-signing-enabled false --v3-signing-enabled false --v4-signing-enabled false --out "mozy70_Tools_v%S%.aab" "mozy70_Tools_v%S%_imzasiz.aab"
if errorlevel 1 goto hata
echo.
"%J%" -jar apksigner.jar verify --min-sdk-version 26 --print-certs "mozy70_Tools_v%S%.apk"
if errorlevel 1 goto hata
echo.
echo TAMAM. Bu klasorde: mozy70_Tools_v%S%.apk (telefon, GitHub) ve mozy70_Tools_v%S%.aab (Google Play)
goto son
:anahtaryok
echo Anahtar yok: %KS%
echo Once anahtar_olustur.bat dosyasini calistirin.
goto son
:javayok
echo Java bulunamadi.
goto son
:hata
echo.
echo IMZALANAMADI. Yukaridaki iletiyi Claude'a gonderin; parolayi gondermeyin.
:son
echo.
pause
