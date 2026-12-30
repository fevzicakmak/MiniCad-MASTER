MiniCad yerel düzenleme sürümü
index.html bağımsız uygulamadır. Tarayıcıda açın. Projeyi düzenlemeden önce yedekleyin.
Kaynak derleme için python build.py komutunu çalıştırın. Çıktı minicad/index.html dosyasıdır.
Test için Chromium ve Python Playwright kurulu bir ortamda python -m http.server 3000 --directory minicad ve ayrı bir terminalde python test.py çalıştırın.
Perde bölme yeni çizimler içindir. Kolon kesimi referans hattının kolon iziyle kesişimine dayanır. Eğik birleşimlerde kesit çakışmalarını inceleyin.
Alt kat kontrolü kesintisiz orta çizgi temasını arar. En alt kattaki temeli, kapasiteyi, donatıyı, yük aktarımını veya yönetmeliğin tamamını doğrulamaz. Tasarım ve mühendis onayı gereklidir.
https://help.idecad.com.tr/ideCAD/b3-tuerue-duezensizlik-3-6-2-4
Eğik kesilen çokgen kolonlar yalnız çizim içindir. Çokgen kolon içeren modellerde statik analiz desteklenmez.
Perde konturları her açılışta ve düzenlemede yeniden hesaplanır. Kitle yoksa kattaki tek radye sınır kabul edilir. Sınır üzerindeki perde içe oturtulur. Çok parçalı sonuçlar için analitik sürekliliği inceleyin. Bu düzeltme çizim ve 3B görünüm içindir. Analitik yük modeli ayrıdır. Geometrik metraj için v15 açıklamasına bakın.
polygon-clipping 0.15.7 lisansı clipping-license.txt içindedir.
Noktasal kolon-perde köşe temasında sarı uyarıdan önizlemeyi açın. Onay, aktif kattaki kolonun gerçek kesitini çokgene dönüştürür ve perde referans ofsetini çizimdeki konuma eşler. Diğer katların sürekliliği ve donatı ayrıca kontrol edilmelidir. Ortak kenar uzunluğu yük aktarımı veya tasarım onayı değildir.
Kolonu seçip Çokgen kolon düğmesine dokunun. Ölçüler bağlı düğüme göre plan yönlerinde cm cinsindendir. Seçili köşeyi aksa taşımak için aks adına dokunun. L, T, altıgen veya serbest kesit kullanılabilir.
Kiriş ve perde için aktif katta iki uçtan geçen ortak bir aks gereklidir. Önceden çizilmiş akssız elemanlar otomatik silinmez.
Kolonun referans düğümü aktif katta en az iki farklı, paralel olmayan aksın kesişiminde bulunmalıdır. Hizalama eksik aks oluşturmaz.
Yerel v13. Dokunma kesintileri ve görünüm koruma için python gesture-test.py çalıştırın. Bu test sentetik dokunma olayları kullanır.
v14. Açılış ekranı ve uygulama simgeleri eklendi. splash-test.py mobil ve masaüstü açılışını sınar.
v15. Kiriş seçip Net hacim düğmesine dokunun. Kot aralıklarında katı konturların birleşimi alınır. Kirişler derinlik sırasıyla işlenir. Kitle sınırı veya tek radye, konsol dışı kirişleri kırpar. Tamamen örtüşen kirişler kontrol gerektirir. Bu ölçüm statik hesaba aktarılmaz.
v16. Kiriş ve perde uçları mevcut aks üzerindeki mesafeyle saklanabilir. Eski sürümlerde açmadan önce yedek alın. Aks menüsü ile yardımcı aks adaylarını inceleyebilirsiniz.
v17. Analiz menüsünde düğüm aktarımını kontrol edin. Test için python worker-test.py çalıştırın.
