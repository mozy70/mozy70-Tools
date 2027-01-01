# HTML sürümü: derleme ve sınama

Ubuntu 24.04: `clang lld wasi-libc libclang-rt-18-dev-wasm32 python3`.

1. `./derle_motor.sh` dört motoru `build/*.wasm` olarak derler.
2. `python3 yap_html.py` tek dosyayı kurar: `build/mozy70_Tools_HTML_v<sürüm>.html`. Sürüm numarası `SURUM` dosyasındadır. Sayfalar `uyg/yap.py` ile üretilir (`MZ_SURUM`, `MZ_CIKTI` ortam değişkenleri), sonra burada tarayıcıya uyarlanır; uygulamanın kaynak dosyaları değişmez. Beklenen parça bulunamazsa derleme durur.
3. Sürüm denetimi: `python3 ../uyg/surum_denetimi.py build/web 1.0_test ..`.
4. Sınama: `test/hepsi.sh`; gerekenler betiğin başında.

| Dosya | İş |
|---|---|
| `web.cpp`, `pthread.h` | Motorların WebAssembly girişi; tek iş parçacıklı derleme |
| `isci.js` | Motor işçisi: dosyadan okuma, belleğe ya da diske yazma |
| `hizmet.js` | Android hizmetinin tarayıcı karşılığı: dosya izinleri, kit ve kayıt deposu, motor sırası, çok işçili rotasyon, pano, kaydetme |
| `onyuk.js`, `kaynak.js` | Ayar deposu; gömülü sayfaların birleştirilmesi |
| `masaustu.css`, `genis.css` | 1100 piksel ve üstü ekran düzeni |
| `metin_html.js`, `metin_sayfa.json` | Tarayıcıya göre değişen metinler |
| `bildirim_ek.txt` | wasi-libc / musl / cloudlibc bildirimi |
