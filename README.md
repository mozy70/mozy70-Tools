# mozy70 qpAdm and Academic Tools

Antik ve modern genotip verisi için Android uygulaması. Dört program tek uygulamada: **qpAdm Studio**, **Adna Merge Studio**, **ADMIXTURE by mozy70** ve **DATES by mozy70**. Hesaplar telefonda yapılır; uygulamanın internet izni yoktur. Geliştiren: mozy70.

**v1.2_test bir test sürümüdür.**

## Sorumluluk ve iletişim

- qpAdm Studio bölümündeki f2, f3, f4, D, FST ve qpAdm hesapları ADMIXTOOLS 2 sürüm 2.0.10'dan C++'a taşınmıştır; bölüm ADMIXTOOLS yazarlarının ürünü değildir. ADMIXTURE by mozy70, ADMIXTURE modelinin; DATES by mozy70, DATES v4010'un bağımsız ve resmî olmayan uygulamalarıdır. Hiçbiri o programların yazarlarının ya da bağlı oldukları kurumların ürünü değildir.
- DATES bölümünün dayandığı DATES by mozy70 programı, DATES'in geliştiricilerinden ve yöntem makalesinin yazarlarından birinin Türkiye saatiyle 9 Aralık 2026 tarihli izniyle yayımlanmaktadır.
- Bu metindeki hiçbir ifade, anılan programların yazarlarının bu uygulamayı incelediği, test ettiği, onayladığı ya da desteklediği anlamına gelmez.
- Bu uygulamada çıkabilecek hatalar ve orijinal programlardan farklar bu uygulamaya ve geliştiricisine (mozy70) aittir. Sorularınızı ve hata bildirimlerinizi o programların yazarlarına değil mozy70'e iletin: bu deponun **Issues** bölümü.
- Uygulama hiçbir garanti olmaksızın sunulur. Kullanımı ve sonuçların yorumlanması kullanıcının sorumluluğundadır.

## Kurulum

1. Bu deponun **Releases** bölümünden `mozy70_Tools_v1.2_test.apk` dosyasını indirin.
2. Dosyayı açın; telefon sorarsa bu kaynaktan kuruluma izin verin.

Android 8 ya da üstü ve 64 bit ARM (arm64) işlemci gerekir. Yeni test sürümü eskisinin üzerine kurulur, kitler ve sonuçlar kalır. Test sürümleri test anahtarıyla imzalıdır: "test" ibaresi kalkan ilk sürüme geçerken uygulamanın kaldırılıp yeniden kurulması gerekir ve kitler ile sonuçlar silinir.

## Neler yapar

- **Panel ve kitler:** TGENO, PACKEDANCESTRYMAP, metin EIGENSTRAT ve PLINK setleri yerinden okunur, kopyalanmaz. AncestryDNA, 23andMe, MyHeritage ve FamilyTreeDNA ham dosyaları bir kez eklenir ve panele uyarlanır. Panel, kitler ve sanal etiketler dört bölümde ortaktır.
- **qpAdm Studio:** tek model, çoklu hedef, sıralı modeller, rotasyon, ön tanımlı modeller; popdrop ve rankdrop; f3, f4, D ve FST; allsnps TRUE ve FALSE; Excel, RAW ve PNG çıktısı. Rotasyonda süzgeçten geçmeyen modeller de nedenleriyle gösterilir.
- **Adna Merge Studio:** panele kit ve set ekleme, biçim dönüştürme, birey çıkarma ve bölme, TGENO panele yerinde ekleme ve geri alma.
- **ADMIXTURE by mozy70:** denetimli, izdüşümlü ve denetimsiz kestirim; çapraz doğrulama, SNP bootstrap'i ve referans jackknife'ı.
- **DATES by mozy70:** karışım tarihi kestirimi, toplu koşu ve duyarlılık analizi.

Arayüz Türkçe ve İngilizcedir. Panel dosyaları uygulamayla gelmez; kullandığınız verinin koşullarına uymak size aittir.

## Doğrulama

- **qpAdm ve f istatistikleri:** admixtools 2.0.10 ile iki yapay panelde 46 senaryoda ve AADR v66'dan alınan 220 bireylik parçada bir modelle karşılaştırıldı. Gerçek veride en büyük göreli fark 1,2e-8.
- **ADMIXTURE ve DATES:** sayılar, bu programların HTML sürümlerindeki JavaScript motorlarıyla aynıdır.
- **Sınanmayan:** ekran uzun süre kapalıyken süren uzun hesaplar.

## Notlar ve sınırlar

- Bu sürümde yoktur: qpGraph, akrabalık denetimi, `.anno` penceresi, harita, Y-SNP, VCF, kalite kontrol ve karşılaştırma bölümleri.
- Kesilen iş kaldığı yerden sürmez; yalnız ADMIXTURE'ın hedef başına koşusunda isteğe bağlı ara kayıt vardır. Uzun hesaplar için Ayarlar'dan pil kısıtlaması kaldırılmalıdır.
- `adjust_pseudohaploid` kapatılınca tek alelli (psödo-haploid) örneklerin FST değeri yüksek çıkar; bu değerler diploit örneklerinkiyle karşılaştırılmamalıdır.
- qpAdm taramalarında çok sayıda model denemek yanlış keşif oranını yükseltir; denenen model sayısı sonuçla birlikte bildirilmelidir.

## Kaynaktan derleme

Ubuntu 24.04; NDK ve Gradle gerekmez.

```
sudo apt install android-sdk-platform-23 aapt dalvik-exchange zipalign apksigner g++-aarch64-linux-gnu default-jdk nodejs python3
cd uyg
./derle.sh
```

Çıktı `uyg/build/` altındadır ve orada üretilen bir sınama anahtarıyla imzalanır. Kendi anahtarınız için: `./derle.sh anahtar.jks parola`.

- `uyg/`: uygulama (Java, JNI köprüsü, sayfalar, derleme betiği, arayüz sınamaları)
- `motor/`: dört C++ hesap motoru ve sınamaları
- `girdi/`: uygulamaya uyarlanan DATES by mozy70 v1.1 ve ADMIXTURE by mozy70 v1.1_test sayfaları

## Atıf

Sonuçları kullanırken ilgili yöntemin makalesine atıf yapın ve kullandığınız programı belirtin.

- **qpAdm, f istatistikleri:** Patterson N et al. (2012) Genetics 192:1065-1093. Haak W et al. (2015) Nature 522:207-211. Maier R et al. (2023) eLife 12:e85492.
- **ADMIXTURE:** Alexander DH, Novembre J, Lange K (2009) Genome Research 19:1655-1664. Alexander DH, Lange K (2011) BMC Bioinformatics 12:246.
- **DATES:** Chintalapati M, Patterson N, Moorjani P (2022) eLife 11:e77625.

Tam liste `LISANS_METNI.md` dosyasındadır.

## Lisans

Telif Hakkı (C) 2026 mozy70. GNU GPL sürüm 3 (`LICENSE`) ve madde 7 (b), (c) uyarınca ek şartlar. Ek şartlar, izin ve üçüncü taraf bildirimleri `LISANS_METNI.md` dosyasındadır.

---

# mozy70 qpAdm and Academic Tools (English)

An Android application for ancient and modern genotype data. Four programs in one application: **qpAdm Studio**, **Adna Merge Studio**, **ADMIXTURE by mozy70** and **DATES by mozy70**. All computation happens on the phone; the application has no internet permission. Developed by mozy70.

**v1.2_test is a test release.**

## Responsibility and contact

- The f2, f3, f4, D, FST and qpAdm computations of the qpAdm Studio section are a C++ port of ADMIXTOOLS 2 version 2.0.10; the section is not a product of the ADMIXTOOLS authors. ADMIXTURE by mozy70 and DATES by mozy70 are independent, unofficial implementations of the ADMIXTURE model and of DATES v4010. None of them is a product of the authors of those programs or of their institutions.
- The program DATES by mozy70, on which the DATES section is based, is published with the permission, dated 9 December 2026 (Türkiye time), of one of the developers of DATES and authors of its method paper.
- Nothing in this text means that the authors of the programs named here have reviewed, tested, approved or endorsed this application.
- Any errors in this application, and any differences from the original programs, belong to this application and its developer (mozy70). Please send questions and bug reports to mozy70, not to the authors of those programs: use the **Issues** section of this repository.
- The application is provided without any warranty. Its use and the interpretation of the results are the responsibility of the user.

## Installation

1. Download `mozy70_Tools_v1.2_test.apk` from the **Releases** section of this repository.
2. Open the file; if the phone asks, allow installation from this source.

Android 8 or later and a 64-bit ARM (arm64) processor are required. A new test release is installed over the previous one and keeps your kits and results. Test releases are signed with a test key: when moving to the first release without "test" in its name, the application has to be uninstalled and installed again, and kits and results are deleted.

## What it does

- **Panel and kits:** TGENO, PACKEDANCESTRYMAP, text EIGENSTRAT and PLINK datasets are read where they are, without copying. Raw data files from AncestryDNA, 23andMe, MyHeritage and FamilyTreeDNA are added once and adapted to the panel. The panel, the kits and the virtual labels are shared by the four sections.
- **qpAdm Studio:** single model, several targets, sequential models, rotation, predefined models; popdrop and rankdrop; f3, f4, D and FST; allsnps TRUE and FALSE; Excel, RAW and PNG output. In a rotation, the models that do not pass the filter are shown too, with the reason.
- **Adna Merge Studio:** adding kits and datasets to the panel, format conversion, removing and splitting individuals, adding to a TGENO panel in place and undoing it.
- **ADMIXTURE by mozy70:** supervised, projection and unsupervised estimation; cross-validation, SNP bootstrap and reference jackknife.
- **DATES by mozy70:** estimation of admixture dates, batch runs and sensitivity analysis.

The interface is in Turkish and English. No panel files come with the application; complying with the terms of the data you use is your responsibility.

## Validation

- **qpAdm and f-statistics:** compared with admixtools 2.0.10 in 46 scenarios on two simulated panels, and with one model on a subset of 220 individuals from AADR v66. The largest relative difference on the real data is 1.2e-8.
- **ADMIXTURE and DATES:** the numbers are identical to those of the JavaScript engines in the HTML versions of these programs.
- **Not tested:** long computations while the screen stays off for a long time.

## Notes and limits

- Not in this release: qpGraph, kinship check, `.anno` window, map, Y-SNP, VCF, quality control and comparison sections.
- An interrupted job does not resume where it stopped; only the per-target runs of ADMIXTURE have an optional interim record. For long computations, lift the battery restriction under Settings.
- With `adjust_pseudohaploid` switched off, FST values of pseudo-haploid samples come out too high; they should not be compared with those of diploid samples.
- Trying many models in qpAdm screens raises the false discovery rate; the number of models tried should be reported together with the result.

## Building from source

Ubuntu 24.04; no NDK and no Gradle needed.

```
sudo apt install android-sdk-platform-23 aapt dalvik-exchange zipalign apksigner g++-aarch64-linux-gnu default-jdk nodejs python3
cd uyg
./derle.sh
```

The output is in `uyg/build/` and is signed with a test key generated there. For your own key: `./derle.sh key.jks password`.

- `uyg/`: the application (Java, JNI bridge, pages, build script, interface tests)
- `motor/`: the four C++ computation engines and their tests
- `girdi/`: the pages of DATES by mozy70 v1.1 and ADMIXTURE by mozy70 v1.1_test that are adapted to the application

## How to cite

When you use the results, please cite the paper of the method and name the program you used.

- **qpAdm, f-statistics:** Patterson N et al. (2012) Genetics 192:1065-1093. Haak W et al. (2015) Nature 522:207-211. Maier R et al. (2023) eLife 12:e85492.
- **ADMIXTURE:** Alexander DH, Novembre J, Lange K (2009) Genome Research 19:1655-1664. Alexander DH, Lange K (2011) BMC Bioinformatics 12:246.
- **DATES:** Chintalapati M, Patterson N, Moorjani P (2022) eLife 11:e77625.

The full list is in `LISANS_METNI.md`.

## Licence

Copyright (C) 2026 mozy70. GNU GPL version 3 (`LICENSE`) with additional terms under section 7 (b), (c). The additional terms, the permission statement and the third-party notices are in `LISANS_METNI.md`.
