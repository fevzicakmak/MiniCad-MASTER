# MiniCad v16 • Geometri önizlemesi

Bu klasör development dalındaki 50fea05a2b966c793e08b596b6dd9e899b0ff13c tabanından üretilen yerel uygulamayı içerir. Diğer dağıtımların derleme akışı değişmedi.

Uygulama için bu klasörde `python -m http.server 3000 --directory minicad` çalıştırıp http://localhost:3000/ adresini açın. Kaynakları yeniden derlemek için aynı klasörde `python build.py` çalıştırın. `original.html` derleme girdisidir. Dosyaları `sha256sum -c SHA256SUMS` ile kontrol edebilirsiniz.

## Değişiklikler

- Dokunarak aks seçimi, eğik kesim, hizalama ve kolon tutamaçları
- Düğüm aksları üzerinde çokgen kolon düzenleme ve perde birleşimi önizlemesi
- Kiriş ve perdelerde ortak aks zorunluluğu ve perde bölme
- Perde konturlarının kolon ve kitle sınırlarına göre çizimi

## Doğrulama ve açık konular

Yerel Chromium ve Python Playwright ile sunucu çalışırken `python test.py` geçti. Fiziksel iPhone ve iPad testi, depo genelindeki regresyonlar ve statik hesap doğrulaması yapılmadı. Bu sürüm geometri incelemesi içindir. Çokgen kesitler için statik analiz desteklenmez. Net beton hacmi geometrik ön kontrolde gösterilir. Analitik yük modeli ayrı tutulur. Gömülü hesap motorunun kaynak konumları değiştiğinden Worker çıktısı ayrıca doğrulanmalıdır. Mühendislik tasarımı için kullanmayın.

Kullanım ayrıntıları README.txt içinde. polygon-clipping 0.15.7 lisansı clipping-license.txt içinde.

## v12–v16

- Kolonlarda iki aksın kesişimi zorunlu. Kiriş ve perde uçları ana aks üzerinde mesafeyle saklanabildiğinden kesim noktaları yeni aks üretmez.
- Mevcut projelerde Aks menüsündeki yardımcı aks temizliğinde adayları inceleyip seçin. Yeni düğüm biçimini eski sürümler desteklemeyebilir. Projenizi yedekleyin.
- Dokunma takibi, açılış ekranı, uygulama simgeleri, kiriş birleşimleri ve geometrik net hacim güncellendi.
- Ek kontroller için yerel sunucu açıkken `python gesture-test.py` ve `python splash-test.py` çalıştırın.
