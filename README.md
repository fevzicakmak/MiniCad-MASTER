> **Güncel sürüm [MiniCad-v236](MiniCad-v236/) · [Uygulama](MiniCad-v236/minicad/index.html) · [Devir](MiniCad-v236/MiniCad_MASTER_DEVIR.md) · [Testler](MiniCad-v236/plan/G01.md)**
> G02 ve BA07 açık. Kesin tasarım kilitli.

> **DUR · MiniCad-MASTER’a başka hesap veya ajanla devam ediyorsan önce [Madde 1 ve ortak geliştirme yönergesini](https://github.com/fevzicakmak/MiniCad-MASTER/blob/development/AGENTS.md) oku.** Uzak development başını, aktif sürümü, açık plan işini ve son testi doğrula. İlk mesajında bunları ve sıradaki adımı bildir. İnternetsiz çalışmada paket içindeki AGENTS.md dosyasını oku ve güncelliğin doğrulanamadığını belirt.

# MiniCad v236 • Geometri önizlemesi

Bu klasör development dalındaki 5301acc37a4ce7b3d37f574f9ba84fa299797793 tabanından üretilen yerel uygulamayı içerir. Diğer dağıtımların derleme akışı değişmedi.

Uygulama için bu klasörde `python -m http.server 3000 --directory minicad` çalıştırıp http://localhost:3000/ adresini açın. Kaynakları yeniden derlemek için aynı klasörde `python build.py` çalıştırın. `original.html` derleme girdisidir. Dosyaları `sha256sum -c SHA256SUMS` ile kontrol edebilirsiniz.

## Değişiklikler

- Dokunarak aks seçimi, eğik kesim, hizalama ve kolon tutamaçları
- Düğüm aksları üzerinde çokgen kolon düzenleme ve perde birleşimi önizlemesi
- Kiriş ve perdelerde ortak aks zorunluluğu ve perde bölme
- Perde konturlarının kolon ve kitle sınırlarına göre çizimi

## Doğrulama ve açık konular

Yerel Chromium ve Python Playwright ile sunucu çalışırken `python test.py` geçti. Fiziksel iPhone ve iPad testi, depo genelindeki regresyonlar ve statik hesap doğrulaması yapılmadı. Bu sürüm geometri incelemesi içindir. Çokgen kesitler yalnız tek kat düşey yük ön hesabında desteklenir. Net beton hacmi geometrik ön kontrolde gösterilir. Analitik yük modeli ayrı tutulur. Worker başlatma ve koordinat aktarımı Chromium’da sınandı. Statik çözüm doğrulaması ayrıdır. Mühendislik tasarımı için kullanmayın.

Kullanım ayrıntıları README.txt içinde. polygon-clipping 0.15.7 lisansı clipping-license.txt içinde.

## v12–v16

- Kolonlarda iki aksın kesişimi zorunlu. Kiriş ve perde uçları ana aks üzerinde mesafeyle saklanabildiğinden kesim noktaları yeni aks üretmez.
- Mevcut projelerde Aks menüsündeki yardımcı aks temizliğinde adayları inceleyip seçin. Yeni düğüm biçimini eski sürümler desteklemeyebilir. Projenizi yedekleyin.
- Dokunma takibi, açılış ekranı, uygulama simgeleri, kiriş birleşimleri ve geometrik net hacim güncellendi.
- Ek kontroller için yerel sunucu açıkken `python gesture-test.py` ve `python splash-test.py` çalıştırın.

## v18 • Düşey yük ön hesabı

Analiz menüsünde aktif kat için ortak E değeri (MPa), düşey bileşke (kN) ve plan koordinatları (cm) girilir. Örnek düğmesi 30.000 MPa ve 1.000 kN kullanır. Bileşke konumu mesnet merkezlerinin aritmetik ortalamasıdır. Örnek değerler gerçek proje girdileri değildir.

Kat üstü rijit, alt uçlar düşeyde sabittir. Kesit merkezlerinde EA/L yayları ve üç denge denklemi kullanılır. Kat üstüne erişmeyen perdeler dışarıda kalır. Ağırlıklar, diğer katlar, zemin ve eğilme etkileri otomatik modellenmez. Bu sonuçlar bina tasarımı veya güvenlik değerlendirmesi için kullanılamaz. Test için python axial-test.py çalıştırın.

## v19 · Analiz → Kat kat yük aktarımı

Üç bağımsız örnek ve açık proje seçeneği bulunur. Katlar aşağıdan yukarıya sıralıdır. Her seviyede yalnız o seviyeye eklenen pozitif yükü, global bileşke koordinatlarını ve katın elastisite modülünü girin. Öz ağırlığı gerekiyorsa girdilere dahil edin. Örnek planlarda aks aralıkları 600 × 400 cm'dir.

Sabit taban ve rijit kat plakaları arasında kesit merkezlerine bağlı düşey EA/L yayları kullanılır. Negatif kuvvet çekmedir. Mesnet sürekliliği, eğilme, zemin, deprem ve yönetmelik uygunluğu değerlendirilmez. Ön hesap tasarım onayı sağlamaz.

Yerel sunucu 3000 portunda çalışırken Python, NumPy, Playwright ve Chromium ile python multi-test.py çalıştırılabilir. 3 örnek ve 24 değişken modelde 417 mesnet sonucu bağımsız global rijitlik çözümü ile karşılaştırıldı. Testler kolonlu örnekleri kapsar.

## v20 · Katlar arası geometrik örtüşme

Analiz → Kat kat yük aktarımı bölümünde beş bağımsız örnek var. Son ikisi kolon ve perde içerir. Alt kattaki tam boy perdeler ve kolonlarla üst kesitin ortak alanı hesaplanır. Eksik örtüşme uyarısı yük hesabını durdurmaz. Yüzde, yük aktarım oranı veya kapasite değildir. Tek başına kenar teması alan oluşturmaz.

29 modelde 437 mesnet bağımsız çözümle karşılaştırıldı. Ayrıca bölünmüş mesnet, arada boşluk ve yalnız kenar teması sınandı.

## v21 · Örtüşme planı

Analiz → Kat kat yük aktarımı → Yük girmeden örtüşmeyi incele. Kısmi veya eksik örtüşme halinde kesit ve alt kat arasında geçiş yapılabilir. Yeşil ortak alanı, kırmızı üst kesitin örtüşmeyen bölümünü, mavi gri alt mesnetleri gösterir. Alanlar cm² cinsindendir. Bu geometrik kontrol taşıma kapasitesini belirlemez.

## v22 · Alt mesnetlerin ortak alanları

Örtüşme planında alt mesnet adına dokunarak üst kesitle ortak alanını sarı renkte görebilirsiniz. Aynı düğmeye tekrar dokunarak vurguyu kaldırabilirsiniz. Tam örtüşen kesitler ayrı düğmeyle açılır. Yüzdeler üst kesit alanına göredir ve kuvvet paylaşımını ifade etmez.

## v23 · Kuvvet katkıları

Katları hesapla → Kuvvet katkıları. Üst kattaki elemanlardan birini veya alt katın ek yükünü seçin. Her kaynak ayrı uygulanarak aynı doğrusal rijit plaka modeliyle alt mesnet tepkileri hesaplanır. Katkılar işaretlidir ve toplamları ilgili mesnet kuvvetini verir. Doğrudan temas basıncı, aktarma kirişi davranışı veya kapasite hesabı yapılmaz. 29 modelde 1604 katkı bağımsız alt yapı çözümleriyle karşılaştırıldı.

## v24 · Kat yükünü tabana kadar izle

Çok katlı modellerde Katları hesapla düğmesinden sonra Kat yükünü tabana kadar izle panelini açın. Seçilen katın ek yükü tek başına uygulanır. Alt seviyelerin her birinde mesnetlere katkısı tüm yüklerin toplam etkisiyle yan yana görünür. Aynı yükün farklı seviyelerdeki değerleri birbirine eklenmez. Hesap sabit tabanda sonlanır. 29 modelde 1.060 katkı bağımsız global rijitlik çözümüyle karşılaştırıldı.

## v25 · Çok noktalı düşey yükler

Her katta ilk noktayı girin ve Noktasal yük ekle ile ek yükleri tanımlayın. Yükler pozitif ve kN, global X ve Y koordinatları cm cinsindendir. E tüm kat mesnetlerinde ortaktır. Bileşke yük ve konumu anlık güncellenir. Girdiler geçicidir. Hesap kat başına tek bileşke ile yapılır. Yerel eğilme ve zımbalama değerlendirilmez. 24 modelin her katında üç ayrı yük bağımsız global rijitlik hesabına doğrudan uygulandı.

## v26 · Planda yerleştir

Kat kat yük aktarımı bölümünde bir yükün Planda yerleştir düğmesine basın. Tam boy mesnetlerin gösterildiği şemaya dokununca ilgili noktanın global X ve Y değerleri cm olarak doldurulur. Numaralı işaretler yükleri, sarı halka tüm geçerli girdilerin bileşkesini gösterir. Hassas yerleşim için koordinatları kontrol edip düzenleyin. Döşeme sınırı denetlenmez. Girdiler geçicidir.

## v27 · Döşeme ve boşluk kontrolü

Kat kat yük aktarımında her yük noktası geçerli net döşeme çokgenleriyle karşılaştırılır. Dış kenar dahil, boşluk kenarı hariç tutulur. Turuncu noktalar kontrol gerektirir. Uyarı verilen yükler hesaba dahil edilir. Döşeme olmayan veya geometrisi doğrulanamayan katlar ayrıca belirtilir. Kontrol plan geometrisine dayanır ve yerel taşıma kapasitesini değerlendirmez.

## v28 · Döşeme yayılı yükleri

Kat kat yük aktarımında her geçerli döşeme için düzgün yayılı yük (kN/m²) girilebilir. Boşluklar çıkarılır ve net alanın ağırlık merkezine eşdeğer kuvvet uygulanır. Sadece yayılı yük için ilk noktanın yük, X ve Y alanları boş bırakılır. Kat E değeri gerekir. Öz ağırlık otomatik eklenmez. Boşluklu döşeme örneğinde 23 m² × 5 kN/m² = 115 kN. Yerel döşeme davranışı modellenmez.

## v29 · Projeye kaydedilen döşeme yükleri

Döşemeyi seçip Döşeme yükleri düğmesini açın. Ek sabit G ve hareketli Q değerlerini kN/m² cinsinden girin. Beton öz ağırlığı isteğe bağlıdır. Başlangıç değeri 25 kN/m³ olup düzenlenebilir. Kalınlık değişince yeniden hesaplanır. Mükerrer yüklemeyi önlemek için beton ağırlığını ek G içinde ayrıca girmeyin.

Analiz → Kat kat yük aktarımı, kayıtlı yük varsa Açık proje ile başlar. Katsayısız G + öz ağırlık + Q toplamını net alana uygular. Kat geneli yükleri ayrıca eklemez. E elle girilir. Ön hesap ekranındaki değişiklikler geçicidir. Ana betonarme tasarım ve yük birleşimleri kapsam dışındadır.

## v30 · Kata bağlı noktasal yükler

Analiz → Kat kat yük aktarımı → Açık proje bölümünde katlara ait noktasal yükler ve isteğe bağlı E değerleri, Noktaları ve kat E değerlerini kaydet düğmesiyle birlikte saklanır. İlk noktayı temizle ve Noktayı kaldır işlemlerinden sonra da kaydedin. Kayıtlı koordinatlar global cm cinsindedir. Geometri değişirse konumları kontrol edin. Yayılı yükleri kalıcı değiştirmek için döşeme özelliklerini kullanın. Sadece ön hesap kapsamında kullanılır.

## v31 · Ana planda noktasal yükler

Plan veya Kalıp görünümünde Seç → Noktasal yükler düğmesini açın. Sarı işarete dokunarak yükü düzenleyin. Boş bir noktaya dokunarak yeni yük girin. Yakın yükler için açılır listeden seçim yapabilirsiniz. Değişiklikler aktif katın düşey ön hesap girdilerine kaydedilir. Normal seçime dönmek için Yük düzenlemeyi bitir düğmesine basın.

## v32 · Yayılı yük görünümü

Plan veya Kalıp → Seç → Yayılı yükler. Yeşil döşemelerde yük kaydı vardır. Turuncu döşemelerde yük girilmemiştir. Net alana dokunarak düzenleyin. Dar alanlarda etiket kısalır. Ayrıntılar için yakınlaşın. Geçersiz geometriler gösterilmez. Renkler taşıma kapasitesi değerlendirmesi içermez.

## v33 · Analiz → Kat yük özeti

Kayıtlı ek sabit yük, etkinleştirilen döşeme öz ağırlığı, hareketli yük ve sınıflandırılmamış noktasal yükler kat ve proje bazında gösterilir. Sabit G, ek sabit ve öz ağırlığın ara toplamıdır. Geçici girdiler dahil edilmez. Eksik kayıtlar uyarı ile dışarıda kalır. Konum uyarısı olan noktalar dahildir. Çakışan net alanlarda proje toplamı gösterilmez. Bu döküm katsayısızdır.

## v34 · Noktasal yük sınıfları

Seç → Noktasal yükler veya Analiz → Kat kat yük aktarımı → Açık proje ekranında her nokta için G (sabit) veya Q (hareketli) seçilip kaydedilebilir. Eski kayıtlar sınıfsız kalır ve planda soru işareti ile gösterilir. Kat yük özetinde sınıfsız noktalar ayrı satırda yer alır ve genel toplama bir kez katılır. G ve Q sınıfları katsayısız toplamı değiştirmez. Tasarım birleşimleri oluşturulmaz.

## v35 · Katsayı karşılaştırması

Analiz → Kat yük özeti → G ve Q katsayılarını karşılaştır. Örnek 1,4 ve 1,6 değerleri değiştirilebilir. Her katın kayıtlı yükleri ve katsayılı bileşke konumu gösterilir. Sınıfsız noktalar, eksik döşeme yükleri, kayıt bulunmayan katlar veya alan hataları karşılaştırmayı engeller. Mesnet hesabına aktarılmaz. Yönetmelik uygunluğu veya kapasite denetimi yapılmaz.

## v36 · Katsayılı mesnet ön hesabı

Analiz → Kat yük özeti → G ve Q katsayılarını karşılaştır → Mesnet kuvvetlerini karşılaştır. Kat E değerlerinin kayıtlı olması gerekir. G + Q ve seçilen katsayılar için ayrı bileşkeler kullanılır. Sıfır yüklü katlarda yukarıdan gelen yükler korunur. Katsayı değişince tablo temizlenir. Eksenel yaylar, rijit plakalar ve sabit taban varsayılır. Kapasite ve yönetmelik kontrolü yapılmaz.

## v37 · Mesnet kuvvet planı

Mesnet kuvvetlerini karşılaştır düğmesinden sonra kat ve yük durumunu seçin. Kesite veya değer etiketine dokunun. Yakın kesitler için mesnet listesini kullanın. Seçilen kesitin iki kuvveti ve farkı kN olarak gösterilir. Turkuaz basınç, turuncu çekme, gri sayısal tolerans içinde sıfır, sarı çerçeve seçimdir. Renkler kapasite değerlendirmesi içermez.

## v38 · Ortalama eksenel gerilme

Mesnet kuvvetlerini karşılaştır → Plan büyüklüğü → Ortalama eksenel gerilme. MPa cinsinden ortalama değer, 10 × N (kN) / A (cm²) ile bulunur. Seçilen kat ve yük durumunda en büyük mutlak değere geçilebilir. Basınç pozitif, çekme negatiftir. Eğilme, yerel gerilme dağılımı ve kesit yeterliliği incelenmez.

## v39 · Kat kısalması ve düşey hareket

Mesnet kuvvetlerini karşılaştır → Plan büyüklüğü menüsünde kat kısalması ve sabit tabana göre üst uç hareketi mm olarak seçilebilir. Kısalma ve aşağı yön pozitiftir. Negatif değerler sırasıyla uzama ve yukarı hareket gösterir. Seçilen elemanın G + Q ve katsayılı sonuçları yan yana verilir. Rijit plakalı elastik ön hesap zemin oturması, sünme veya rötreyi kapsamaz.

## v40 · İki mesnet arasında düşey hareket farkı

Sonuç planında bir mesnet seçin, Seçili mesnedi referans al düğmesine ve ikinci mesnede dokunun. Düşey hareket farkı ikinci üst ucun tabana göre hareketinden ilk üst ucun hareketi çıkarılarak bulunur. Aşağı yön pozitiftir. Eğim binde olarak verilir. En büyük hareket farkını bul seçili kat ve yük durumundaki en küçük ve en büyük hareketleri karşılaştırır. Kat değişince referans temizlenir. Rijit plaka ön hesabı zemin oturması veya döşeme sehimi hesabı içermez.

## v41 · Katlara göre en büyük hareket farkı

Mesnet sonuçlarında Katlara göre en büyük hareket farkı bölümünü açın. G + Q ve katsayılı durum için ayrı ayrı en büyük ve en küçük düşey hareketlerin farkı mm cinsinden gösterilir. Hücreye dokunulduğunda kat, yük durumu ve mesnet çifti seçilir. Yeşil vurgu sütun maksimumudur. Eşit hareketlerde gösterilen çift olası çiftlerden biridir.

## v42 · Mesnet raporu

Mesnet kuvvetlerini karşılaştır → Mesnet raporunu indir (CSV). UTF-8 BOM, noktalı virgül ayırıcı ve ondalık virgül kullanılır. Her katın her mesnedi için G + Q ve katsayılı değerler ayrı satırlardadır. Kat uyarıları ilgili yük durumunun ilk mesnet satırında, çekme uyarıları eleman satırındadır. Rapor rijit plaka ön hesabını kapsar.

## v43 · Yazdırılabilir rapor

Mesnet kuvvetlerini karşılaştır → Yazdır / PDF önizlemesi. Açılan pencerede yazdırma düğmesine dokunup tarayıcınızın PDF kaydetme seçeneğini kullanabilirsiniz. Sonuçlar ön hesap içindir. Örnek PDF bağımsız iki katlı test modelinden üretilmiştir.

## v44 · PDF mesnet planları

Her kat yazdırmada yeni sayfada başlar. Şematik kesitler katsayılı eksenel kuvvetlerle etiketlenir. Dar alanlara sığmayan etiketler için tabloya bakın. Örnek PDF iki katlı bağımsız test modelini gösterir.

## v45 · Kat denge tablosu

PDF önizlemesinde her kata eklenen döşeme ve nokta yükleri, üst kat tepkileri, kat mesnetlerinin tepkileri ve mutlak denge farkları gösterilir. Momentler mesnetlerin ortak alan merkezine göredir. Kontrolün sayısal toleransı, en az 1 kN alınan yerel ve üstten gelen yük büyüklükleri toplamının 1e-7 katıdır. Moment farkları en az 1 m alınan en büyük eksen koluna bölünerek karşılaştırılır. Sayısal denge, model veya tasarım yeterliliği anlamına gelmez.

## v46 · Ekranda kat dengesi

Analiz → Kat yük özeti → G ve Q katsayılarını karşılaştır → Mesnet kuvvetlerini karşılaştır → Kat dengesi. Kuvvet ve iki moment farkı ilgili sayısal toleranslarla gösterilir. Hata durumunda panel açılır ve ilgili CSV satırlarına uyarı eklenir. Bu kontrol taşıma kapasitesi ve yüklerin eksiksizliği hakkında karar vermez.

## v47 · Kolon ve perde öz ağırlığı

Mesnet kuvvetlerini karşılaştır → Kolon ve perde öz ağırlığını ekle. Bu ayrı senaryoda varsayılan 25 kN/m³ değiştirilebilir. Düzgün yayılı ağırlık iki uca yarı yarıya uygulanır. Üst ve alt uç eksenel kuvvetleri ortalama kuvvetten ağırlığın yarısı çıkarılıp eklenerek bulunur. Kısa perdeler hariçtir. Kiriş ve döşemelerle ortak hacimler ayrıca düşülmez. Ana plan ve raporlar bu ek yükü içermez.

## v48 · Öz ağırlıklı raporlar

Öz ağırlıkla hesapla sonrasında bu bölüme özel CSV ve PDF düğmelerini kullanın. Ana raporlar değişmez. Kat dengesi alt uçta alınır. Üst ve alt uç kuvvetleri ayrı, gerilmeler ve plan değerleri alt uç için verilir. Örnek PDF 1,4G + 0Q testini içerir. Ortak kiriş ve döşeme hacimleri düşülmez.

## v49 · Ortak beton hacmi

Öz ağırlıklı ayrı senaryoda net döşemeyle tam boy kolon ve perdelerin ortak hacmi otomatik döşeme öz ağırlığından düşülür. Kat kotları boyunca kalan alan ve merkez yeniden hesaplanır. Ek sabit ve hareketli yükler korunur. Kiriş ve kısa perde öz ağırlıkları kapsam dışındadır. Örnekte G + Q taban tepkisi 925,36 kN olur. Bu sürüm v47 ve v48 ortak hacim açıklamalarını günceller.

## v50 · Net kiriş öz ağırlığı

Kolon ve perde öz ağırlığını ekle bölümünde Kiriş öz ağırlığını dahil et seçeneğini açın. Net kiriş hacminde kolon, perde, diğer kirişler ve otomatik öz ağırlığı açık döşemelerle ortak beton çıkarılır. Ağırlık, her parçanın alan merkezinde rijit kat plakasına G olarak uygulanır. Kiriş uç tepkileri ve eğilme hesabı yapılmaz. Elle tanımlanan yüklerde mükerrer ağırlığı kontrol edin. Kısa perde ağırlığı hariçtir. Eski örnek PDF kirişsiz modeli gösterir.

## v51 · Kiriş kesme ve moment ön hesabı

Kiriş öz ağırlığını dahil et → Öz ağırlıkla hesapla → Kiriş kesme ve moment ön hesabı. Normal kirişlerde uç düğümleri basit mesnet varsayılır. Net beton ağırlığı boyuna izdüşüm üzerinden integre edilir. A ucundan kesit konumunu kaydırıcıyla seçin. Süreklilik, ara mesnet, diğer yükler ve burulma modellenmez. Sonuçlar ayrı ön hesap içindir ve kat tepkilerine tekrar eklenmez.

## v52 · Kiriş diyagramları

Kiriş kesme ve moment ön hesabında V ve M diyagramlarına dokunun veya kaydırıcıyı kullanın. Sarı işaretler aynı kesiti gösterir. Maksimum momente git düğmesi hesaplanan tepe noktasını seçer. Grafikler örneklenmiş eğrilerdir. Seçilen kesit değeri doğrudan net öz ağırlıktan hesaplanır. v51 kapsamı geçerlidir.

## v53 · Kiriş ek yükleri

Basit mesnetli kiriş ön hesabında net öz ağırlığa ek olarak açıklık boyunca düzgün yayılı yük (kN/m) ve bir tekil yük (kN) tanımlanabilir. Tekil yük konumu A ucundan metre olarak girilir. Grafik yük noktasında sağ kesmeyi, metin iki tarafı gösterir. Ek yükler yalnız açık panelde geçerlidir. Kat hesabı, proje kaydı ve raporlara aktarılmaz.

## v54 · Kalıcı kiriş ek yükleri

Kalıp görünümünde kirişi seçip Kiriş yükleri düğmesini açın. Yayılı ve tekil yüke ayrı G veya Q sınıfı verin. Mesafe A ucundan metredir. Her iki yükü sıfırlayıp kaydederek silebilirsiniz. Diyagram ekranında da kaydedilebilir. Kayıtlı yükler kat plakasına global koordinatlarında uygulanır. Diyagramdaki mesnet tepkileri ayrıca eklenmez. Kat yük özetinde noktasal kiriş yükü ve yayılı kiriş yükü sınıflarına göre gruplanır. Aynı yükü bir de kat noktası olarak girmeyin. Kiriş geometrisini değiştirince yük konumunu kontrol edin. Ön hesap tasarım onayı değildir.

## v55 • Analiz → Sürekli kiriş ön hesabı
İki açıklık, basit dış mesnetler, B üzerinde süreklilik, sabit E ve açıklık başına sabit brüt dikdörtgen kesit. Üç moment denklemiyle hesaplanır. Ortak uçlu doğrusal normal kiriş çiftleri yalnız girdi kaynağıdır. Mesnetleri kullanıcı doğrular. Öz ağırlık ve döşeme yükleri otomatik eklenmez. Katsayısız ek yükler alınır. Proje değişmez. Yönetmelik ve donatı kontrolü yapılmaz.
Yerel sunucu 3000 portunda çalışırken python continuous-test.py ile sınanır.

## v56 • Sürekli kiriş diyagramları
Moment ve kesme kuvvetini diyagrama dokunarak veya sürgüyle okuyun. Mesnet ve tekil yük düğmeleri tam konuma gider. x her iki açıklık için A’dan ölçülür. Pozitif değerler yukarıdadır.


## v56 · Betonarme rapor ve proje teslimi

Rapor kapsamı, otomasyon kuralları, mevcut kaynaklar ve açık testler aşağıdaki planda tutulur.

[İnceleme](plan/README.md) · [Yapılacaklar](plan/ISLER.md) · [Rapor dizini](plan/DIZIN.md)

## v57 · Analiz → Düğüm ve yük denetimi

Katlara kaydedilmiş E, döşeme yükleri ve sınıflandırılmış yüklerle açın. Aks başvurularını ve düşey mesnet tepkilerini kat başlıklarına dokunarak inceleyin. Ayrıntılar [G01 kaydında](plan/G01.md).

## v58 · Analiz → 3B düğüm ve mesnetler

Eleman seçin. Önceki ve Sonraki ile uç veya ağ düğümünü değiştirin. Ötelemeler ve dönmeler için bağ denklemi katılımı, temel üzerinde tutulu öteleme ve doğrusal yaylar listelenir. Kayıtsız mesnetler otomatik sabitlenmez. Bu ekran ön modelin denetimidir. Statik çözüm ve yönetmelik onayı vermez.

## v59 · Analiz → Rijitlik ve denge

E (MPa) ve Poisson oranını girip global rijitliği denetleyin. Rank sınırı 240 serbestlik. Seçilen tek çubuk için altı uç yüküyle ayrı konsol deneyi yapılabilir. Deneme malzemesi ve yükleri kaydedilmez. Bina çözümü ve tasarım onayı verilmez.

## v60 · Analiz → Düğüm ve yük denetimi

Bina tabanında G, Q ve G+Q seçimi, katlarda mesnet başına üç ayrı tepki ve çekme uyarıları. Kayıtlı yüklerle rijit kat ve doğrusal eksenel mesnet ön hesabı. Gerekli girdiler kat E, geçerli yüklü döşeme ve sınıflandırılmış yükler. Kolon, perde ve kiriş öz ağırlıkları hariçtir. Taban toplamı en alt katın mesnetlerinden gelir. Temel ve zemin etkileşimi, yatay etkiler ve tasarım doğrulaması kapsam dışıdır.

## v61 · Analiz → 3B düğüm ve mesnetler

Analitik modelde alan dağıtımlı mesnet tanımı kaydedilmiş temel için Rijit temel bölümünü açın. Deneme yükleri alan merkezinde global eksenlere göre uygulanır. Momentleri bu merkeze taşıyarak girin. Tutulu ötelemelerin toplam tepkisi ve yayların toplam tepkisi ayrı gösterilir. Proje yükleri otomatik aktarılmaz. Üstyapı, temel esnekliği, tek yönlü temas ve taşıma gücü kapsam dışıdır.

## v62 · Analiz → 3B düğüm ve mesnetler → Rijit temel

Alan dağıtımlı mesnet kaydı bulunan temel için Elle giriş, G+Q, G veya Q seçin. Kayıtlı düşey yükler için tek radye, tam taban kesiti teması ve başarılı kat yükü denetimi gerekir. Temel tepkilerini hesapla düğmesi seçilen yükü merkezdeki kuvvet ve momentlere dönüştürür. Kolon, perde, kiriş ve temel öz ağırlıkları hariçtir. Döşeme öz ağırlığı yük ayarına bağlıdır.

Düşeyde yalnız basınç seçimi, her düğümde düşey yay gerektirir. Açılan düğümlerde düşey tepki sıfırdır. Yatay kısıtlar değişmez. Düğüm sayısı temas alanı değildir. İki yönlü yay varsayılanı korunur. Esnek temel, üstyapı ile etkileşim, zemin taşıma gücü ve kayma kontrolü bu ön hesapta yoktur.

## v63 · Zemin basıncı haritası

Analiz → 3B düğüm ve mesnetler → Rijit temel. Düşey yayları tanımlı radye için tepkileri hesaplayın. Her düğümün düşey kuvveti kendisine komşu üçgenlerin alanlarının üçte birleri toplamına bölünür. Harita mavi–turuncu aralığında basıncı, griyle ayrılmayı ve pembeyle çekmeyi gösterir. En yakın düğüm dokunarak seçilir. Ortalama ayrılan bölgeler dahil tüm alan içindir.

Zemin raporundaki sınır ilgili yük ve basınç tanımıyla uyumluysa kPa olarak girilebilir. Tekrar hesaplandığında sınır sıfırlanır. Net/brüt dönüşüm, katsayılı yük ve geoteknik uygunluk kontrolü yapılmaz. Çekme varsa karşılaştırma durur. Geçerli bir düşey yay dağılımı olmadan harita üretilmez.

## v64 · Esnek radye ön hesabı

Analiz → 3B düğüm ve mesnetler → Esnek radye · Ağ karşılaştırması. Kayıtlı yatak katsayılı yatay radye için E ve Poisson oranını girin. Düzgün yayılı yük veya tek radyeye aktarılan G, Q, G+Q düşey tepkileriyle iki ağı çözün. İlk ağ en fazla 750 üçgen, her üçgenin dörde bölündüğü ikinci ağ en fazla 3000 üçgendir.

Kolon ve perde tepkileri kesit merkezinde tekil düşey yüklerdir. Temel ağına aktarım üçgen şekil fonksiyonlarıyla yapılır. Brüt DKMT ve doğrusal iki yönlü Winkler yayları kullanılır. Tüm elemanların öz ağırlıkları dahil değildir. Ayrılma, çatlama, yatay yükler, ortak çözüm ve dayanım kontrolü yoktur. İki ağ karşılaştırması tasarım veya yakınsama onayı vermez.

## v65 · Esnek radye temas seçimi

v64 deneyine iki yönlü yayların yanında yalnız basınç seçeneği eklendi. Aynı fiziksel yükler iki ayrı ağda çözülür. Çekmeye geçen yaylar ayrılır, yeniden basınca girenler geri eklenir. Her ağda en fazla 25 çözüm yapılır. Yakınsamama, kararsızlık veya denge sorunu varsa sonuç yayımlanmaz. Ayrılan düğüm sayıları ve en büyük açıklık karşılaştırılır. Gri bölge ayrık ağ gösterimidir. Gerçek temas alanı olarak kullanmayın.

## v66 · Kolon ve perde yüklerinin dağılımı

Analiz → 3B düğüm ve mesnetler → Esnek radye → G, Q veya G+Q. Varsayılan aktarım artık net kesit alanı üzerindeki düzgün eksenel yüktür. Önceki tekil yaklaşım da seçilebilir. Her üçgen ile kesitin kesişiminde doğrusal şekil fonksiyonları alan ve birinci momentler üzerinden tümleştirilir. İki ağda alan, kuvvet ve momentler korunmazsa sonuç gösterilmez.

Kesit yükleri bölümündeki N/A kolon veya perdeye aittir. Gerçek yüzey gerilmesi ölçümü, zemin basıncı veya zımbalama kontrolü değildir. Uç momentleri ve üstyapı etkileşimi bu deneye dahil değildir.

## v67 · Esnek radye için elle girilen ek uç momentleri

Analiz → 3B düğüm ve mesnetler → Esnek radye → G, Q veya G+Q → Net kesit alanına dağıt → Ek uç momentleri. Radyeye etkiyen global Mx ve My değerlerini net kesit merkezi için kN·m olarak girin. Boş alan sıfırdır. Her yük durumunun geçici girdileri ayrıdır. G+Q için birleşik momenti ayrıca girin. Tekil yük yönteminde momentler uygulanmaz.

Düşey ön hesap yalnız N üretir. Mx ve My üstyapıdan alınmaz. Aşağı pozitif doğrusal kesit yükü için kesit merkezine göre ∫q dA = N, ∫yq dA = −Mx, ∫xq dA = My. Her üçgenle kesişen alanda doğrusal şekil fonksiyonlarıyla çarpım tümleştirilir. Negatif kesit yükleri bağlantı incelemesi gerektirir. Bu yükler zemin basıncı değildir. Tasarım, ankraj, zımbalama ve yönetmelik kontrolü yapılmaz.

## v68 · Analiz → 3B → Radye

Aktif geometriden deneysel 3B düşey çözüm için tek radye ve döşeme gerekir. Formdaki ortak malzeme, yatak ve yatay yay katsayıları, eleman ek yükleri ve kütle katsayısını açıkça girin. En az bir pozitif Q gerekir. Projedeki diğer yük panelleri kullanılmaz. G ve Q için kütle katılımı açık, girdi geçicidir.

G+Q ve 1,4G+1,6Q ayrı çözülür. Radye tarafındaki kısıt tepkileri ilgili kesitin merkezinde, radye orta düzleminde toplanır. Altı bileşen, temel dışı tüm yüklerle dengelenmelidir. Tekil bir mesnete ayrıştırılamayan bağlar reddedilir. N basınçta pozitif, Mx ve My global sağ el kuralındadır. Bu üç etki doğrusal kesit dağılımıyla esnek radyeye uygulanır. Radye yükü bir kez dahil edilir. Toplam düşey tepki ve moment dengesi kontrol edilir. Yatay kesmeler ve burulma bu plak deneyine yüklenmez. İkinci çözüm üstyapıya geri beslenmez.

R1 çerçevesi geçti. W2 perde örneği iki durumda da tekil bulundu. Perde aktarımı ve yönetmelik uygunluğu doğrulanmadı.

## v69 · G01 ve BA23 açık

Analiz → 3B → Radye → Katlar arası perde bağlantısını dene. Ayrı deneyde eşleşen yüzlerin iki yük durumundaki alt/üst Fz değerleri gösterilir. Standart çözüm değişmedi. Ortak radye tepkilerinin ayrıştırılması, bağımsız fiziksel doğrulama ve kesin tasarım açık.

## v70 · G01 ve BA23 açık

Analiz → 3B → Radye → Perdeli modeli radyeye aktar · deney. Eşleşen kat birleşimleri için kısıt çözümü, ortak temel tepkileri ve çekme uyarısı. W2 brüt yükleriyle sınandı. Standart çözüm değişmedi. Başka geometriler, yerel zemin basınçları ve gerçek yük panelleriyle doğrulama açık. Kesin tasarım kilitli.

## v71 · G01 ve BA23 açık

Basınç haritasında ayrılmış düğümlerin alanı ve oranı, kenar bağlantısına göre bölge seçimi. Her üçgenin üçte biri ilgili köşeye verilir. Bu pay fiziksel açıklık sınırı değildir. Altı senaryoda aynı ayrık model için bağımsız NumPy hesabı yapıldı. Sürekli ortam, gerçek proje, normatif doğrulama ve tasarım onayı açık.

## v72 · G01 ve BA23 açık

Analiz → 3B → Radye → Kayıtlı döşeme yüklerini al. Yalnız boş alanlara Q ve öz ağırlıktan ayrılmış ek G aktarılır. Kayıtlı beton birim ağırlığı ortak değerle uyuşmalıdır. Öz ağırlığı ayrılmamış kayıtlarda G elle kontrol edilir. Nokta ve kiriş yükleri, normatif doğrulama ve kesin tasarım açık.

## v73 · G01 ve BA23 açık

Analiz → 3B → Radye → Kayıtlı kiriş yüklerini al. Tam açıklık yayılı ek yükü kayıtlı sınıfın boş alanına alır. Diğer alanlar elle kontrol edilir. Sonuçta aktarılan kirişler ve açıklık başına yükler listelenir. Tekil kiriş yükünde toplu kiriş aktarımı durur. Tekil yüklerin konumlu aktarımı ve kesin tasarım açık.

## v74 · G01 ve BA23 açık

Analiz → 3B → Radye → Tekil kiriş yüklerini dahil et. Seçenek yalnız kayıt varsa görünür ve başlangıçta kapalıdır. Kirişte kayıtlı düşey G/Q tekil yükü A ucundan ölçülen konumda geçici analiz düğümüne uygulanır. Yayılı yükler ayrı alınır. Kat nokta yükleri, karmaşık birleşimler, normatif doğrulama ve kesin tasarım açık.

## v75 · G01 ve BA23 açık

Analiz → 3B → Radye → Kat nokta yüklerini dahil et. Seçenek kayıt varsa görünür, varsayılan kapalıdır. Sadece aynı katta tek bir net döşeme içindeki G/Q nokta yükleri üçgen köşelerine doğrusal dağıtılır. Sınır, boşluk, belirsiz konum ve eksik sınıfta işlem durur. Yerel gerilme, zımbalama ve kesin tasarım doğrulanmadı.

## v76 · G01 ve BA23 açık

Analiz → 3B → Radye → sonuç → Kayıtlı yüklerin karşılaştırması. Kayıt, elle eşleşme, fark, inceleme ve hariç durumları gösterilir. Düğüm yük toplamları ve iki birleşimin tepkileri kontrol edilir. Liste yalnız kayıtlı ek yükleri kapsar. Eşit değerler kaynak veya proje tamlığı kanıtı değildir. Normatif ve kesin tasarım onayı açık.

## v77 · G01 ve BA23 açık

Analiz → 3B → Radye → Yükleri önceden kontrol et. Form alanları ve yük seçimleri için eksik veya hatalı satıra dokunarak düzeltme. Alanlar tamamlandığında kayıt karşılaştırması, girdi onayından sonra yüklerin ağa aktarım kontrolü. Seçili tekil Q tek başına kullanılabilir. Ağ kontrolü statik çözüm, tasarım veya uygunluk onayı sağlamaz.

## v78 · G01 ve BA23 açık

Analiz → 3B → Radye → Radye taslağını kaydet / Taslağı geri yükle. Tarayıcıda aynı proje ve tam model sürümü başına bir kayıt. Form değerleri, tekil yük seçimleri ve aktarılan alanların kaynak türü tutulur. Onay ve sonuçlar tutulmaz. İlk düzenlemeye kadar geri yükleme geri alınabilir. Site verileri silindiğinde taslak kaybolur. Proje dosyasına aktarım ve cihazlar arası eşitleme yoktur.

## v79 · G01 ve BA23 açık

Analiz → 3B → Radye → Radye birleşim karşılaştırması. İki geçerli sonuç aynı ağda eşleştirilir. Tepki, tepe basıncı, en büyük oturma ve ayrılan düğümlerin alan payı gösterilir. Tepe düğümleri seçilebilir. Ayrı yük durumlarına ortak uygunluk kararı verilmez. Fiziksel cihaz ve kesin tasarım doğrulaması açık.

## v80 · G01 ve G02 açık

Analiz → 3B → Radye → 3B çöz ve çubuk kuvvetlerini incele. Aynı deneysel tek radye ve döşeme koşulları geçerlidir. Perde sürekliliği için ayrı perdeli aktarım seçeneği kullanılır. İki düşey birleşim, yerel kesit kuvvetleri ve parça diyagramları. Deprem, kesit tasarımı ve nihai rapor kilitli.

## v81 · G01 ve G02 açık

Analiz → 3B → Radye → 3B çöz ve çubuk kuvvetlerini incele → 3B çerçeve. Yatay sürükleme, parça seçimi, gerçek ve otomatik ölçekli ötelenmeler, yerel kuvvet diyagramı. Yalnız kiriş ve kolonlar gösterilir. Ötelenme parça başına 21 noktada uç değerlerden enterpole edilir. Kesin sehim, deprem ve tasarım doğrulaması açık.

## v82 · G01 ve G02 açık

Analiz → 3B → Radye → 3B çerçeve → Kabuk görünümü. Deplasman modunda aynı ölçekte kiriş, kolon, perde ve döşeme. Tek yüzey seçimi ve görünür yüzeylerde en büyük düğüm ötelenmesinin global bileşenleri. Üçgenler düğüm konumlarını birleştirir. Temel kabuğu, gerilme hesabı ve kesin sehim kontrolü bu görünümün dışında.

## v83 · G02 açık

Analiz → 3B → Radye → çubuk kuvvetleri veya perdeli aktarım → Döşeme ve perde kuvvet haritası. Yüzey başına düzlemde ortak eksenler, N11/N22/N12, M11/M22/M12, Q1/Q2. Üç Gauss noktası ortalaması, işaretli renk ölçeği ve değer inceleme. Yerel tepe, yakınsama, deprem ve nihai tasarım doğrulaması açık.

## v84 · BA07 açık

Analiz → 3B → Radye → Modal analiz · İlk 6 mod. Aktif modelde brüt kesit, radye dahil toplu kütle ve G + ψQ ön yükünde sabit temas ile periyot, frekans, etkin kütle payları ve hareketli mod görünümü. Altı mod yalnız ön inceleme içindir. Otomatik mod sayısı, bağımsız ağ doğrulaması, spektrum, modal birleştirme ve normatif kabul açık. Kesin tasarıma aktarım yok.

## v85 · BA07 açık

Analiz → 3B → Radye → Modal analiz · Otomatik. X ve Y yatay etkin kütle paylarını ayrı ayrı inceleyin. Ön inceleme hedefi her iki yönde %95. İlk geçen 4, 8 veya 16 modluk grup gösterilir. Serbestlik sayısı daha düşükse arama o sayıda durur. Sınırda hedef eksikse uyarı verilir. Payda radye ve kısıtlı düğümler dahil brüt yönsel kütledir. Bu seçim asgari mod sayısını veya yönetmelik yeterliliğini kanıtlamaz. Spektrum, yakın modlar, modal birleştirme ve mühendis kabulü açık.

## v86 · BA07 açık

Analiz → 3B → Radye → Modal analiz · Otomatik → Yatay elastik spektrum. X/Y ön hedefi sağlanınca Ss, S1 ve ZA–ZE girilir. %5 sönüm, brüt kesit ve sabit temasla radye dahil toplam atalet, mod katkıları ve en büyük düğüm ötelemesi gösterilir. Herhangi iki modun küçük/büyük periyot oranı ≥0,8 ise SRSS gizlenir. Manuel harita verileri, normatif kapsam, mod yeterliliği ve bağımsız mühendis kabulü doğrulanmadı. Azaltma, taban kesmesi ölçekleme, dışmerkezlik, eleman kuvveti ve işaretli birleşimler açık. Tasarım aktarımı kapalı.

## v87 · BA07 açık

Analiz → 3B → Radye → Modal analiz · Otomatik → Yatay elastik spektrum → Spektrumu hesapla → Azaltılmış spektrum ve taban kesmesi. R, D, I elle girilir. Seçilen yönde Ra, SaR ve radye dahil azaltılmış atalet gösterilir. Ayrı referans hesabında kütle, periyot, modal taban kesmesi ve düzensizlik kararı dışarıdan sağlanır. Ölçek uygulanmaz. Otomatik taban kesmesi çıkarımı, katsayı seçimi, periyot sınırı, düzensizlik kontrolü, normatif ve mühendis kabulü açık. Tasarım aktarımı kapalı.

## v88 · BA07 açık

Azaltılmış spektrumu hesapla → Radye kotu üstü kesme. Tek radye kotu düşey yayların UZ numaralarıyla bulunur. Kotun 1 µm üzerinde kalan düğümlerin işaretli modal ataletleri her modda toplanır ve CQC uygulanır. Aynı kottaki tüm düğüm kütleleri dışarıda kalır. Denge kontrolü tüm modelle yapılır. Temel ve üstyapı ortak kot kütle tahsisi, bağımsız eleman uç kuvvetleri, yönetmelik tabanı ve ölçek aktarımı açık. Kesin tasarım kapalı.

## v89 · BA07 açık

Azaltılmış spektrum → Radye kotu üstü kesme → Yay tepkisi ile denge. Yatay yay kuvvetlerinden taban kotu ataleti işaretli olarak çıkarılır ve üst düğüm ataleti ile mod bazında karşılaştırılır. Aynı modal çözüm kullanılır. Çerçeve tabanındaki eleman uçları ve ara kot ataleti ayrı gösterilir. Kısıt kuvvetlerinin bağımsız ayrıştırılması, perde doğrulaması ve normatif taban kesmesi açık. Tasarım aktarımı kapalı.

## v90 · BA07 açık

Azaltılmış spektrum → Kesit dengesi → Mod bazında kısıt ve denge farkı. Bağımlı serbestliklerde λMφ − Kφ ve aktif temas katkısıyla net kısıt etkisi hesaplanır. Serbest koordinatlarda sanal iş dengesi denetlenir. Yatay yay, taban ataleti ve eleman kesiti farkları mod bazında karşılaştırılır. Tekil bağ dayanımı, çok katlı perde ve normatif taban kesmesi doğrulanmadı. Tasarım aktarımı kapalı.

## v91 · BA07 ve BA09 açık

Analiz → 3B → Radye → Modal analiz · Katlar arası perde deneyi. Uyumlu perde çiftlerinde süreklilik, kısıt rankı ve rijit hareket kontrol edilir. Otomatik modal analiz veya perde deneyinde yatay elastik spektrumdan sonra azaltılmış spektrumu hesaplayın. Denge denetimleri geçerse kolon uçlarında işaretli mod farklarının CQC bileşkesi mm ve Δ/h binde olarak görünür. Kat özetinde en büyük kolon oranı yer alır. Ölçekleme, etkin ötelenme, perde uçları, burulma, ikinci mertebe ve normatif uygunluk açık. Kesin tasarıma aktarılmaz.

## v92 · BA09 açık

Analiz → 3B → Radye → Modal analiz → Yatay elastik spektrum → Azaltılmış spektrumu hesapla → Perde uçlarında göreli öteleme. Katlar arası uyumlu perdelerde perde deneyini seçin. Denge sağlandığında perde orta yüzeyinin A ve B uçlarında işaretli üst-alt farklar CQC ile birleştirilir. Kat başlığı en yüksek perde Δ/h oranını gösterir. Ayrıntılarda X, Y, yükseklik, mm ve binde oranı bulunur. Sonuçlar azaltılmış ve ölçeklenmemiştir. A1, etkin ötelenme, λ ve ikinci mertebe açık. Tasarım aktarımı kapalı.

## v93 · BA09 açık

Azaltılmış spektrumu hesapla → Burulma ön incelemesi. Denge sağlandığında aynı kat kotundaki kolon ve perde uçları yük yönüne dik koordinata göre gruplanır. İki en dış taşıyıcı hattında en büyük CQC genliği seçilir. Tepe oranı genlik karşılaştırmasıdır. Fark ve ortalama işaretli modal değerlerden ayrı birleştirilir. İç noktada daha büyük hareket varsa gösterilir. Ek dışmerkezlik, diyafram kapsamı, bodrum geçişi ve normatif A1 kararı açık. Tasarıma aktarılmaz.

## v94 · BA09 açık

Azaltılmış spektrum → Burulma ön incelemesi → ±%5 döşeme dışmerkezliği · Deney. Her döşeme kendi enine referans genişliğini kullanır. Pozitif kaydırma X yükünde +Y, Y yükünde +X yönündedir. Birim ivmede net ek kuvvet sıfır, moment ±0,05 B m olur. Döşeme düğümlerindeki yük çifti mevcut modlara yansıtılır. Mod şekilleri ve diğer kütleler sabittir. Kat diyaframı ayrımı, tüm kat kütlesi, kaydırılmış yük için mod yakınsaması ve A1 kararı açık. Ölçek ve tasarım aktarımı kapalı.

## v95 · BA09 açık

Azaltılmış spektrum → Burulma ön incelemesi → Kat kütlesiyle ±%5 dışmerkezlik. Aynı üst kot ve ortak tam referans kenarı ile geometrik grup aranır. Kiriş ve döşeme kütlesi sahibi kata, kolon ve perde düğümleri kot oranında alt ve üst seviyeye atanır. Radye ve taban payı ek moment dışında kalır. Kütle matrisi değişmez. Kat momenti döşeme düğümlerine kuvvet çiftiyle aktarılır. Rijitlik, fiziksel diyafram sürekliliği, kaydırılmış yükte yeterli mod, gerçek bina genişliği ve A1 doğrulaması açık. Tasarım aktarımı kapalı.

## v96 · BA09 açık

Burulma ön incelemesi → Kat kütlesiyle ±%5 dışmerkezlik. Döşeme üçgenleri, kirişler ve iki elemanlı yatay kısıtlar üzerinden X ve Y bağlantısı taranır. Bağ doğrulanamazsa kat deneyi durur. ± toplam yük ve saf ek kuvvet çifti için Σ(φᵀf)² / Σ(fᵢ²/mᵢ) gösterilir. %95 yalnız inceleme hedefidir. Tam uzay paydasında kısıt etkisi ve mod kesmesi birlikte görülür. Kısıtlı uzay karşılaştırması, rijitlik, modal yakınsama, A1 ve yönetmelik kabulü açık. Tasarım aktarımı kapalı.

## v97 · BA09 açık

Kat kütlesiyle ±%5 dışmerkezlik → Modal yük temsili. Pozitif kütleli tüm doğrultularda M^(-1/2)f vektörü M^(1/2)T sütun uzayına izdüşürülür. Tam yük normunun karesi üzerinden temsil edilen, kısıtların dışladığı ve izin verilen ancak seçili modların kapsamadığı paylar gösterilir. Ayrıca yalnız izin verilen pay içindeki temsil hesaplanır. Sayısal denetimler başarısızsa ayrım gösterilmez. Bu oranlar yanıt hatasını ölçmez. Mod yakınsaması, rijit diyafram ve A1 kabulü açık. Tasarım aktarımı kapalı.

## v98 · BA09 açık

Burulma ön incelemesi → Kat kütlesiyle ±%5 dışmerkezlik → Burulma için mod sayısını karşılaştır. Seçilen yönde mevcut gruptan başlayarak 4, 8, 16 mod sırasıyla denenir. Aynı kat, eleman, uç ve işaretin öteleme farkı iki büyüklüğün maksimumuna bölünür. Üç yük için kısıtlı uzayda %95 temsil ve son adımda en çok %1 değişim deney hedefidir. İkinci adım yoksa yakınsama doğrulanmaz. Sonuçlar ana çözüme aktarılmaz. Yönetmelik kabulü ve A1 açık.

## v99 · BA09 açık

Burulma için mod sayısını karşılaştır → 4, 8, 16, 24 ve 32 mod. 24 ve 32 yalnız karşılaştırmada etkin. Ana çözüm 16 ile sınırlı. Son iki çözümde kritik uç çifti değişirse hedef sağlanmış sayılmaz. Aynı çiftlerde hareket farkı ve tekil uçlarda öteleme değişimi en çok %1, izin verilen üç yükün temsili en az %95 deney hedefidir. W2 modelinde 32 modla saf ek moment X %7,75 ve Y %29,28. Yakınsama ve A1 kararı açık. Tasarım aktarımı kapalı.

## v100 · BA09 açık

Burulma ön incelemesi → Kat kütlesiyle ±%5 dışmerkezlik → Ek moment için Ritz analizi. Yatay ek kuvvet çiftine özgü 8, 16 ve 32 vektörle kısıtlı yük temsili, özçift artıkları ve beş frekansta normalize skaler harmonik esneklik karşılaştırılır. C = (1/s) M deney sönümü kullanılır. W2 iki katlı örnekte 32 vektör X %85,28 ve Y %89,36. Yakınsamamış vektörler de izdüşüme dahildir. Ana modal çözüm, spektrum, eleman tasarımı ve A1 kararına aktarılmaz.

## v101 · BA09 açık

Kat kütlesiyle ±%5 dışmerkezlik → Ritz ile kat ötelemelerini karşılaştır. Girilen spektrum, R, D ve I ile her işaret için ayrı toplam yük ve ayrı Ritz uzayı kullanılır. Katlarda en büyük kolon veya perde uç farkı ve ayrıntılar mm olarak gösterilir. 8/16/32/42 vektörde kısıtlı toplam yük temsili ≥%95 ve her uçta değişim ≤%1 koşulları iki ardışık artışta aranır. Deney hedefleri yönetmelik kabulü sağlamaz. Saf moment yeterliliği, diyafram, ölçek, A1 ve tasarım aktarımı açık.

## v102 · BA09 açık

Ritz ile kat ötelemelerini karşılaştır → Kat uçları ve komşu katlar. Kararlı her ±%5 durumu ayrı incelenir. Enine iki taşıyıcı uçtaki en büyük CQC genliklerinin ortalaması, uç maksimumunun ortalamaya oranı ve ortalamanın kat yüksekliğine bölümü (‰) kullanılır. Son büyüklük bitişik alt ve üst katla ayrı karşılaştırılır. İç tepe uyarılır. Kopuk kat, sıfır kot geçişi veya sıfıra yakın paydada ilgili komşu oranı verilmez. Sıfır kot gerçek bodrum sınırını belirlemez. Eşzamanlılık, diyafram ve yönetmelik kapsamı doğrulanmadı. A1/B2 kararı ve tasarım aktarımı kapalı.

## v103 · BA09 açık

Burulma ön incelemesi → Kat kütlesiyle ±%5 dışmerkezlik → X ve Y kat ötelemelerini özetle. Aynı spektrum, R, D ve I ile yönlere özel kuvvet ve uç listeleri oluşturulur. Her katta kolon ve perde uçlarının en büyük göreli ötelemesi kat yüksekliğine bölünür. Yönler ayrı gösterilir. Dört kararlı durum gerekir. Çubukların ölçeği en büyük gözlenen orandır. Yönlere özel katsayı, taban ölçeklemesi, diyafram ve mevzuat doğrulaması açık. Tasarıma aktarılmaz.

## v104 · BA09 açık

Azaltılmış spektrum ve taban kesmesi → Katsayı kullanımı → X ve Y ayrı. İlk R ve D alanları X içindir. Y kendi değerlerini kullanır. I ve spektrum ortaktır. Referans ölçeğini hesapla düğmesi, seçilen yönde girilen modal taban kesmesi için hedef γE × Ve ve ölçek sonrasındaki değeri gösterir. Yön değişince referanslar temizlenir. Referans seçimi ve düzensizlik kararı kullanıcıya aittir. Modele, Ritz sonuçlarına veya tasarıma otomatik aktarım yoktur. Yönetmelik teyidi açık.

## v105 · BA09 açık

Azaltılmış spektrum ve taban kesmesi → Radye üstü kesmeyi hedefle karşılaştır. Aynı yön ve kesite ait referans kütle, periyot ve düzensizlik kararı gerekir. Modal taban kesmesi alanı kullanılmaz. Aktif modelin radye üstü CQC kesmesi, yay ve kısıt dengesi kontrolünden sonra hedefle karşılaştırılır. Her işaretli mod katkısı max(1, hedef / kesme) ile önizlemede çarpılır ve yeniden CQC ile birleştirilir. Radye kotundaki düğüm kütleleri dışarıda. Referans uyumu ve normatif taban tanımı doğrulanmadı. Modele ve tasarıma aktarılmaz.

## v106 · BA09 açık

Azaltılmış spektrumu hesapla → Kat kesmeleri. İlk kesit radye kotunda, sonraki kesitler bir önceki döşemenin üst kotunda. Kesit üzerindeki düğümlerin işaretli modal ataletleri ara kotlar dahil toplanır. Kesit düzlemindeki düğümler hariçtir. CQC toplamdan sonra uygulanır. Radye üstü kesmeyi hedefle karşılaştır → Ölçekli kat kesmeleri aynı katsayıyla deneysel önizleme sağlar. Grafik her listede kendi en büyük değerine göre çizilir. Üst kat eleman uç dengesi, diyafram ve mevzuat teyidi açık. Tasarıma aktarılmaz.

## v107 · BA09 açık

Kat kesmeleri → Kat ayrıntısı → Modal denge ayrıntıları. Her modda ölçeksiz kesme, kesiti geçen elemanların üst düğüm kuvvetleri, kısıt etkileri ve varsa tabandaki ara kot ataleti toplamıyla karşılaştırılır. Farkın mutlak değeri 1e-5 × max(1 kN, |kesme|) ile sınanır. Bu sayısal tolerans yönetmelik sınırı değildir. Kolon ve perde CQC değerleri ayrı gösterilir. Toplam CQC işaretli modal toplamdan hesaplanır. Bağımsız mühendislik doğrulaması ve tasarım aktarımı açık.

## v108 · BA09 açık

Azaltılmış spektrumu hesapla → Kiriş ve kolon uç kuvvetleri → Parça → Mod. Yerel N, Vy, Vz, T, My ve Mz başlangıç ve bitiş kesitlerinde sunulur. Modal yer değiştirmeler φ Γ SaR g / λ ile hesaplanır. Kiriş ve kolon parçasının elastik düğüm kuvvetleri yerel ve global matrislerle karşılaştırılır. Kesit işareti ilk uçta ters çevrilir. CQC genlikleri eşzamanlı değildir. Ek dışmerkezlik, ölçek, işaretli yük birleşimi ve tasarım aktarımı kapsam dışı.

## v109 · BA09 açık

Azaltılmış spektrumu hesapla → X ve Y · Uç kuvveti zarfları. İki yönde radye kesit dengesi aranır. Her kiriş ve kolon parçasının iki ucunda N, Vy, Vz, T, My ve Mz için ayrı ayrı ±X ±0,30Y ile ±0,30X ±Y adayları gösterilir. Bileşen bazında en büyük genlik, uç ve yön ailesi belirtilir. Eşitlikte ilk uç ve eşit uç sayısı gösterilir. CQC genliklerinden eşzamanlı işaretli kuvvet takımı türetilmez. G/Q, düşey deprem, ölçek, ek dışmerkezlik, yönetmelik teyidi ve tasarım aktarımı açık.

## v110 · BA09 açık

Azaltılmış spektrumu hesapla → G + Q ve yatay deprem → Parça → Bileşen. Modal modelin aynı sisteminde G+Q tek yük durumu olarak çözülür. Temas durumu, yay rijitliği, kesit konumu, parça ve eksenler denetlenir. Modal ön yükten farklı temas veya deprem genliğinde temas değişimi riski birleşimi engeller. İşaretli statik kesite iki yatay yönün %100/%30 skaler zarfı eklenir. Bileşenler eşzamanlı değildir. Düşey deprem, ölçek, dışmerkezlik, diğer birleşimler, mevzuat teyidi ve tasarım aktarımı açık.

## v111 · BA09 açık

G + Q ve yatay deprem → Kritik uçlar. Tüm çubuklar, kolonlar ve kirişler için altı bileşenin alt ve üst sınırları iki uçtan taranır. Yuvarlanmamış değeri eşit tüm uçlar listelenir. Uç düğmesi ilgili parça ve bileşeni açar. Kritik değerler ayrı bileşenlere aittir. Eşzamanlı tasarım kuvveti veya dayanım kararı üretmez. v110 kapsam sınırları geçerlidir.

## v112 · BA09 açık

G + Q ve yatay deprem → Kritik uçlar → Katları karşılaştır. Bileşen ve eleman türünü seçin. Orta çizgi sıfırı, çubuklar her kattaki işaretli aralığı gösterir. Kritik uç katı seçimi yalnız kritik listeyi süzer. Kat sırası model dizininden gelir. Çubuk içermeyen katlar listelenmez. Alt ve üst değerler ayrı uçlardan gelebilir. v110 tasarım ve mevzuat sınırlamaları korunur.

## v113 · BA09 açık

Azaltılmış spektrumu hesapla → A veya B durumu ve yatay deprem. Mevcut combo63jCases ile A = (1 + 0,2 SDS) G + Q, B = (0,9 − 0,2 SDS) G. Her biri ayrı statik çözüm, temas taraması, skaler yatay zarf ve kritik kat listesi kullanır. Kullanılamayan durum diğerinden tamamlanmaz. Deneysel katsayılar düşey spektrum çözümü veya yönetmelik onayı sağlamaz. Ek dışmerkezlik, ölçek, eşzamanlı tasarım kuvvetleri ve tasarım aktarımı kapsam dışı.

## v114 · BA07 açık

Tamamlanan otomatik modal analiz → ideCAD raporuyla modal karşılaştırma. Tek analiz durumunda her satır MiniCad mod no, rapor mod no, rapor T (s), tekil Ux, Uy (0–1) alanlarından oluşur. Boşlukla ayırın. Kullanıcı model ve mod şekli eşleşmesini kontrol eder. İmzalar MiniCad çözümünün güncelliği içindir. Yüzde fark 100 × (Tmodel − Trapor) / Trapor. Kütle oranları yüzde puan farkı olarak sunulur. Otomatik mod eşleştirme, PDF aktarımı, eşdeğerlik ve tasarım onayı yoktur. Referans değerler projeye kaydedilmez.

## v115 · BA06 / BA07 açık

Otomatik modal analiz → ideCAD · Kat kütlesi ön kontrolü. Alttan hariç kat sayısını ve rapor sıfırının model kotunu seçin. Her dahil kat için sıra, Hi (m), wi (tf) girin. Standart yerçekimi dönüşümüyle MiniCad eksi rapor farkı ve rapora göre yüzde hesaplanır. Kot eşleme toleransı 5 mm, yalnız veri kontrolü içindir. Radye ve taban payı karşılaştırma dışında. Modal model değişmez. Eşdeğerlik ve tasarım kararı üretilmez.

## v116 · BA07 açık

Analiz → aktif model formu → Brüt ve etkin kesitleri karşılaştır · Deney. Perdesiz çerçevede ilk altı periyot sıra bazında karşılaştırılır. Mod biçimleri otomatik eşleştirilmez. Her modelde G + ψQ temas çözümü ayrıdır. Deney katsayıları kiriş EI 0,35, kolon EI 0,70, döşeme zar ve eğilme 0,25, radye 1. Etkin sonuçlar kuvvet, spektrum, donatı ve kesin rapora aktarılmaz. Sırada aynı rijitlikle kuvvet geri hesabı ve bağımsız model doğrulaması var. Normatif kabul ve ideCAD eşdeğerliği açık.

## v117 · BA07 açık · Etkin kesitte yatay uç kuvvetleri

Analiz → aktif model formu → Brüt ve etkin kesitleri karşılaştır → Yatay elastik spektrum → Azaltılmış spektrum. Ss, S1 ve zemini, ardından yön ile R, D, I değerlerini girin. Kiriş ve kolon uç kuvvetlerinde başlangıç ve bitişi, yerel eksenleri, işaretli modları ve CQC genliklerini inceleyin.

Perdesiz çerçevelerde etkin çözümün eleman matrisleri aynen kullanılır. Her modda taban ve kat dengesi aranır. Kesme farkı sınırı 1e−5 × max(1 kN, mutlak talep), eleman uç dengesi sayısal sınırı 1e−7 × max(1, en büyük mutlak bileşen). Bunlar sayısal test toleranslarıdır. CQC genlikleri eşzamanlı değildir. Ek dışmerkezlik, ölçek, düşey yük birleşimi ve kesin rapor kapalıdır. Tasarım onayı ve ideCAD eşdeğerliği verilmedi.

Sonraki iş, etkin rijitlikte düşey yük uç kuvvetlerini eleman yüklerinin ankastrelik kuvvetleriyle birlikte doğrulamak. İlk kabul örneğinde düzgün yayılı yük altında ankastre kirişin uç kesme büyüklüğü qL/2, uç momenti büyüklüğü qL²/12 olmalı. Temas durumu değişen çözümleri otomatik birleştirme.

## v118 · G02 ve BA07 açık

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri. Perdesiz çerçevede G veya G+Q seçin. Etkin rijitlikle çözülen düğüm hareketlerinden düzgün yayılı yüklerin eşdeğer düğüm yüklerini çıkararak başlangıç ve bitişte işaretli yerel kesit kuvvetlerini inceleyin. Başlangıçta düğüm kuvvetinin tersi, bitişte aynı işaret kullanılır.

Yatay elastik spektrum → Azaltılmış spektrum → G + Q ve yatay deprem. Her bileşenin G+Q değerine X ve Y CQC genliklerinin büyüğü ile küçüğünün %30'u toplamını ayrı ayrı ekleyip çıkarır. İki yönün taban ve kat dengeleri, modal ön yük ile temas durumu ve yay rijitliği eşleşmesi, temas değişimi riski ve eleman uçları denetlenir. Temas taraması doğrusal olmayan dinamik çözüm yerine kullanılamaz. Ek dışmerkezlik, ölçek ve düşey spektrum kapsam dışı. Uç aralıkları eşzamanlı kuvvet takımı oluşturmaz. Yönetmelik ve ideCAD eşdeğerliği doğrulanmadı. Kesin tasarım ve rapor kilitli.

Sıradaki iş etkin kesitte açıklık içi kritik kesitlerin konumlarını ve aynı konumdaki altı işaretli düşey bileşeni göstermek. İki ucu ankastre düzgün yayılı yükte açıklık ortası moment büyüklüğü qL²/24 ve sıfır kesme ile doğrula.

## v119 · G02 açık · Kiriş kritik kesitleri

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş → Kritik kesitler ve diyagram. My, Mz, Vy veya Vz seçin. En küçük ve en büyük düğmeleriyle kesite gidin ya da diyagramda bir konuma dokunun. Altı yerel bileşen aynı x konumuna ve aynı yük durumuna aittir. Global kuvvet ve moment bileşenleri aynı kesit merkezinde ve aynı kesit yüzünde gösterilir.

Düzgün yayılı yükte kesme doğrusal, moment ikinci derecedendir. Uçlara ek olarak My için Vz, Mz için Vy sıfır noktası parça içindeyse hesaba girer. Konum analiz parçasının başlangıcından metre olarak ölçülür. Ara düğümlerde komşu parçalar ayrı incelenir. Eşit uç değerlerinde bir konum seçilir. Modal işaretli birleşim, yönetmelik kabulü, kesin tasarım ve rapor kapalıdır.

Sonraki iş aynı kirişin ardışık parçalarını ortak mesafede göstermek. Ara düğümdeki tekil yükte kesme sıçramasını ve tekil moment yoksa moment sürekliliğini bağımsız örnekle kontrol et.

## v120 · G02 açık · Bütün kiriş

Analiz → gerekiyorsa Tekil kiriş yükleri seçimini etkinleştir → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Bütün kiriş. Aynı kirişin birden fazla analiz parçası varsa My, Mz, Vy ve Vz diyagramlarında x ilk istasyondan ölçülür. En küçük ve en büyük düğmeleri parça içlerini ve ara düğümün iki yüzünü tarar. Kesin tasarım ve yük birleşimi kabulü kapalıdır.

Aynı eleman kimliği, tek yönlü kesintisiz istasyon sırası ve aynı yerel eksenler aranır. Ayrı çizilmiş kirişler birleştirilmez. Ara düğüm tablosunda global sağ eksi sol kesit etkisine kısıt tepkisi eklenir. Beklenen düşey değer aşağı yönlü tekil P, kalan beş bileşen sıfırdır. Mutlak fark 1e-6 × max(1, fark büyüklüğü, tepki büyüklüğü) sınırını aşarsa bütün diyagram gösterilmez. Bu sayısal kontrol yönetmelik kabulü değildir.

Sonraki iş, birden fazla elemanın bağlandığı gerçek ara mesnetlerde tüm uçları ve mesnet tepkilerini birlikte doğrulamak. İki açıklıklı bağımsız örnekte düğümün altı denge denklemini kontrol et.

## v121 · G02 açık · Kiriş mesnetleri ve düğüm dengesi

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi. Perdesiz etkin modelde doğrudan kolon kısıtı bulunan kiriş düğümleri listelenir. Aynı geometrik düğümde ters doğrultulu kiriş kolları ara mesnet olarak işaretlenir. Bu sınıflandırma kesit sürekliliğini veya mesnet idealizasyonunu onaylamaz.

Kiriş eksenindeki düğüme etkiyen global uç kuvvetlerine kolon bağlantısı, diğer kısıtlar ve nokta yükleri eklenir. Altı bileşen ayrı ayrı denetlenir. Sayısal sınır 1e−6 × max(1, ilgili bileşenin en büyük mutlak katkısı). Fz yukarı pozitif, momentler aynı düğümde değerlendirilir. Kolon tarafındaki farklı kota taşınmış uç tesiri ve temel tepkisi ayrı büyüklüklerdir. Birleşim dayanımı, kesin tasarım ve rapor kabulü kapalıdır.

Sıradaki iş, kolonun iki istasyonuna dağıtılan etkileri kiriş eksenindeki bağlantı noktasına moment kollarıyla taşımak. Bağımsız eksantrik bağlantı örneğinde karşılıklı kuvvet ve moment toplamlarının sıfır olduğunu denetle.

## v122 · G02 açık · Kolon bağlantısında moment aktarımı

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi → Bağlantı veya Ara mesnet → Moment aktarımı.

Doğrudan tek kolona bağlanan kiriş düğümünde her kolon istasyonunun bağlantı kuvveti F ve momenti M, kiriş düğümünden istasyona uzanan r koluyla aynı noktaya taşınır. Global eksenlerde M + r × F toplanır. Kiriş tarafındaki karşı etkiyle birlikte altı kalanın her biri için sayısal sınır 1e−6 × max(1, iki karşılıklı bileşenin mutlak değerleri). Aktarım hatasında dengede etiketi ve mesnet özeti Fz değeri verilmez. Ayrıştırılamayan bağlantılar için sonuç üretilmez. Bu kontrol bağlantının yük aktarımıyla sınırlıdır. Kolonun toplam iç kuvveti, donatı, birleşim dayanımı ve yönetmelik kabulü kapsam dışıdır.

Sonraki iş aynı fiziksel birleşime farklı kotlardan bağlanan kirişleri kolon üzerinde ortak referansa taşımak. İki farklı kiriş yüksekliğinde ortak noktadaki toplamın seçilen ara taşıma noktasından bağımsız olduğunu sınamak.

## v123 · G02 açık · Farklı kotlardan kolon aktarımı

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi → Farklı kotlardan kolon aktarımı. Son bölüm aynı kolon elemanına birden fazla kotta doğrudan kiriş bağlantısı varsa görünür.

Her yük durumu ayrı işlenir. Kolonun en yüksek eksen ucu ortak referanstır. Kolon istasyonlarındaki kuvvet ve momentler r × F eklenerek doğrudan ve kiriş düğümleri üzerinden taşınır. Her bağlantıda ve toplamda doğrudan ve dolaylı aktarımlar ile karşılıklı etkiler denetlenir. Bileşen başına sınır 1e−6 × max(1, iki büyüklüğün mutlak değerleri). Tek düğüm birden fazla kolona bağlıysa veya denge doğrulanmazsa ilgili toplam gizlenir. Bu bileşke yalnız bağlantı etkilerini kapsar. Kolon tasarımı, donatı ve yönetmelik kabulü kapalıdır.

Sonraki iş ortak referansta hangi bağlantının momenti yönettiğini ve her kuvvetin moment kolu katkısını göstermek. Ters işaretli iki katkıda toplam ve tekil yatay momentlerin ayrı kaldığını denetle.

## v124 · G02 açık · Kirişlerin moment katkıları

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi → Kirişlerin moment katkıları. Kolonu açın ve global Mx, My veya Mz seçin.

Her kirişin aynı kolondaki uç etkileri eleman kimliğiyle toplanır. Kolon üst eksen ucuna göre uç momenti ve r × F ayrı gösterilir. En büyük mutlak katkı belirlenirken işaretler korunur. 1e-9 × max(1, tepe büyüklüğü) içindeki eşitler birlikte gösterilir. Sayısal sıfırda lider seçilmez. Kirişlerin netine diğer bağlantılar ve nokta yükleri eklenir. Kolon tarafıyla bileşen başına 1e-6 × max(1, iki mutlak büyüklük) içinde uyuşmayan veya ayrılamayan bağlantılar sıralanmaz. Bu ayrım yalnız düğüm dengesini açıklar. Tasarım birleşimi veya toplam kolon kesit kapasitesi değildir.

Sıradaki iş kolon ve kirişlerin ortak referansını plan üzerinde işaretlemek. Aynı adı kullanan farklı katlarda kimlik eşlemesini ve geometri değişikliğinde eski vurgunun temizlenmesini sınamak.

## v125 · G02 açık · Kat kopyalama ve moment katkılarının planda incelenmesi

Kat yönetimi → Kat kopyala → Akslar. Hedef kattaki eski akslara ek olarak yalnız açıkça aktarılan kaynağın işlem öncesi aksları kolon doğrulamasında kullanılabilir. İki aks kesişimi zorunlu. Kopya başarısız olursa işlem geri alınır. Boş hedefte silme seçeneği gereksizdir.
Etkin düşey yük uç kuvvetleri → moment katkısı → Kalıp planında göster. Sarı kolon ve turkuaz kirişleri inceleyip Sonuca dön ile analize geçin. Yeni hesap yöntemi eklenmedi. Sıradaki kabul testi çok katlı modelde farklı yük ve eksen seçimleri arasında doğru kat ve vurgunun korunması, model değişince eski sonuçtan geçişin engellenmesi.

## v126 · G02 açık · Kalıp planında moment ekseni

Yerel v125 korundu. development başlangıcı ad98bc39f95e464ac04a70925140e3a41673f212. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. Etkin düşey yük uç kuvvetleri → mesnetler → moment katkıları → Kalıp planında göster. Kat, kolon, yük ve eksen başlığı eklendi. R2 iki katta G ve G+Q için 12 geçişte kimlik farkı sıfır.
2. Planda moment ekseni seçildiğinde mutlak katkısı en büyük kirişler gösterilir. Sonuca dön ile tablo aynı ekseni açar. 12 seçimde kiriş ve eksen farkı sıfır.
3. Sonuç kaldırılmışsa veya model ve girdi geçerliliği doğrulanamazsa geri dönüş engellenir. route126-test.py yük değişimi deneyi geçti.
Yerel farklar base68.js, route126-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, açık konular, sürüm, plan/ISLER.md ve G01, SHA256SUMS. Yeni hesap yöntemi yok. Fiziksel cihaz ve bağımsız normatif kabul yapılmadı. Tasarım ve rapor kilitleri korunuyor. Sonraki adım seçili kirişin işaretli moment katkısını kN·m olarak Kalıp üzerinde göstermek ve tabloyla karşılaştırmak.
Chromium testleri route126, focus125, preview125, identity125, contributions124, rank124, copy125 geçti. Diğer testler çalıştırılmadı. Derleme tekrarlanabilir.

## v127 · G02 açık · İşaretli kiriş katkısı

development ad98bc39f95e464ac04a70925140e3a41673f212. Yerel v126 üzerine çalışıldı. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a aktarım yapılmadı.
1. gravity118 → supports121 → contributions124 → panel124 → focus125. Aynı sayısal biçimle global eksene göre işaretli katkı gösterilir. Kiriş uç momenti ve kuvvet kolu etkisinin toplamıdır. Yeni hesap yöntemi eklenmedi.
2. Kalıp planında seçili kiriş veya mutlak katkısı en büyük kirişler için panelde kN·m değerleri gösterilir. Eksen değişince seçim otomatik sıralamaya döner.
3. Kiriş üstü etiketler ekran içinde konumlandırılır. Çakışmada yer bulunamazsa değer panelden okunur. Sonraki kabul hedefi üst üste gelen kirişlerde etiket ve bağlantı çizgilerinin fiziksel iPhone ve iPad'de incelenmesi.
Yerel değişiklikler base68.js, tags127-test.js, signed127-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER.md, G01 ve SHA256SUMS. Fiziksel cihaz ve bağımsız mühendis onayı yok. Tasarım ve rapor kilitleri korunuyor.
tags127 (Node), signed127, focus125, preview125, identity125, contributions124, rank124 ve route126 (Chromium) geçti. R2 iki kat G/G+Q üç eksende 12 geçişte tabloda ve çizimde gösterilen katkılarda biçimlendirme sonrası fark sıfır. Diğer testler çalıştırılmadı. Tekrarlı derleme aynı SHA256 değerini verdi.

## v128 · G02 açık · Kalıp planında kiriş seçimi

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v127 korundu. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. layout128 etiket ve bağlantı çizgisinin kapladığı alanı ayırır. Yakın kirişler ve ekran sınırları Node ile sınandı.
2. gravity118 → supports121 → contributions124 → panel124 → focus125. İşaretli kN·m etiketi kirişin izdüşümüne bir çizgi ve noktayla bağlanır. Yer yoksa panel kullanılır. Hesap yöntemi değişmedi.
3. Kalıp planında Kiriş katkısı listesinden tek kiriş seçilebilir. Sonuca dön seçimi korur. Eksen değişince en büyük mutlak katkılar yüklenir.
Yerel farklar base68.js, layout128-test.js, tablet128-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER.md, G01 ve SHA256SUMS. Fiziksel cihazlar ve bağımsız normatif kabul sınanmadı. Tasarım ve rapor kilitleri korunuyor. Sonraki adım seçilen kirişte uç momenti ve kuvvet kolu katkısının toplamını plan panelinde tabloyla eşleştirmek.
Node layout128 ve tags127, Chromium tablet128, signed127, route126, focus125, preview125 ve identity125 geçti. R2 iki kat G/G+Q üç eksende tabletin 12 seçiminde kimlik ve dönüş farkı sıfır. Diğer testler çalıştırılmadı. Tekrarlı derleme aynı SHA256 değerini verdi.

## v129 · G02 açık · Kiriş momentinin bileşenleri

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v128 korundu. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a aktarım yapılmadı.
1. Aktif model → gravity118 → supports121 → contributions124 → panel124 → focus125. parts129 mevcut çözümdeki uç momenti ile kuvvet kolu etkisini toplama karşı denetler. Tolerans 1e-9 × max(1, mutlak bileşenler, mutlak toplam) kN·m. Uyuşmayan etiket gösterilmez. Yeni çözüm yöntemi yok.
2. Kalıp planında seçilen kiriş için işaretli iki bileşen ve toplam kN·m gösterilir. Değerler ayrı yuvarlanır.
3. Plan etiketi seçimi toplam, uç momenti ve kuvvet kolu etkisi arasında geçiş sağlar. Otomatik kiriş sıralaması toplam katkıya göre kalır.
Yerel değişiklikler base68.js, parts129-test.js, breakdown129-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, açık konular, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız normatif doğrulama yapılmadı. Tasarım ve rapor kilitleri korunuyor. Sıradaki kabul hedefi seçili kirişin kuvvet kolu etkisini global r × F bileşenleriyle açıklamak ve bağımsız sayısal örnekle doğrulamak.
Node parts129, layout128, tags127 ve Chromium breakdown129, signed127, focus125, preview125, identity125, contributions124, rank124 geçti. R2 iki kat G/G+Q üç eksen 12 seçimde 36 etiket eşleşti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v130 · G02 açık · Global kuvvet kolu hesabı

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v129 korundu. Yerel Git geçmişi ve ayrı manifesto bulunmadı. GitHub'a yazılmadı.
1. Aktif model → gravity118 → supports121 → transfer122 → rank124 → focus125. Her uçta global r = uç konumu − kolon üst referansı (m), F (kN). cross130 seçilen eksendeki r × F terimlerini mevcut kN·m toplamıyla kontrol eder. Tolerans 1e-9 × max(1, iki toplamın mutlak değerleri). Tutarsız etiket gösterilmez.
2. NumPy cross ile iki sentetik örnek, ters yük, üç eksen ve çoklu uç kontrolü 1e-10 mutlak ve bağıl toleransta geçti. Bu denetim çözüm modelini bağımsız doğrulamaz.
3. Kalıp planında kiriş → Kuvvet kolu hesabı. Her uçta iki çarpım ve işaretli fark gösterilir. Mevcut statik dönüşüm açıklanır. Yeni yönetmelik kabulü yok.
Yerel farklar base68.js, cross130-test.js, numeric130-test.py, trace130-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER.md, G01 ve SHA256SUMS. Fiziksel cihaz ve bağımsız mühendis onayı yok. Tasarım ve rapor kilitleri korunuyor. Sonraki kabul hedefi kat ve eleman kimliğiyle seçili bağlantı hesabının inceleme raporunda gösterilmesi ve girdi değişince kaldırılması.
Node cross130, parts129, tags127, layout128 ve Chromium trace130, signed127, numeric130, contributions124, focus125, arm122 geçti. R2 iki kat G/G+Q üç eksen 12 seçimde açılır ayrıntı toplam farkı sıfır. Tablet denemesinden sonra kaydırma sınırı eklendi ve telefon görünümünde sınandı. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v131 · G02 açık · Bağlantı inceleme raporu

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v130 korundu. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. Aktif model → gravity118 → supports121 → transfer122 → rank124 → panel124 → connection131. Seçilen kirişler, kat adı ve model sırası, kolon ve kiriş kimlikleri, G veya G+Q, global eksen ve referans birlikte kaydedilir. Her uç için r (m), F (kN), r × F ve momentler (kN·m) gösterilir. parts129 ve cross130 önceki 1e-9 ölçekli toplam kontrolünü uygular.
2. Kirişlerin moment katkıları → Planda vurgula → Bağlantı inceleme raporu. Seçim değişince önceki görünüm kaldırılır. İnceleme bir yük durumuyla sınırlıdır. Yönetici birleşim ve kesin uygunluk raporu kapsam dışıdır.
3. TXT indirilmeden hemen önce kimlik ve güncellik yeniden denetlenir. İndirilen kopya sabittir. Model değişirse eski dosya kendiliğinden güncellenmez.
Yerel farklar base68.js, connection131-test.py, review131-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz, bağımsız mühendis onayı ve normatif doğrulama yapılmadı. Tasarım kilitleri korunuyor. Sonraki adım aynı bağlantı için G ve G+Q katkılarını ayrı satırlarda karşılaştırmak ve iki çözümün model kimliğini doğrulamak.
Node cross130, parts129 ve Chromium review131, connection131, trace130, numeric130, preview125, contributions124 geçti. 12 seçim ve iki TXT indirmesinde metin farkı sıfır. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v132 · G02 açık · Aynı bağlantıda G ve G+Q

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v131 korundu. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. delta132 işaretli uç momenti, kuvvet kolu etkisi ve toplam farkını (G+Q) − G olarak hesaplar. Karşıt işaret, geçersiz veri ve farklı kimlik testleri geçti.
2. Aktif model → panel118 → gravity118 → supports121 → contributions124 → pair132. Aynı etkin kesit modeliyle ikinci çözüm ilk karşılaştırma isteğinde alınır. Kat, kolon, referans, kiriş, uç konumları ve global eksen eşleştirilir. R1 ve R2 modellerinde 72 satır iki yönden karşılaştırıldı. Mutlak tolerans 1e-9 kN·m, bağıl 1e-10.
3. Kirişlerin moment katkıları → Planda vurgula → G ve G+Q karşılaştır → Raporu indir (.txt). Fark yuvarlama öncesi alınır. Bağımsız Q çözümü veya yönetici tasarım birleşimi olarak kullanılmaz.
Yerel farklar base68.js, delta132-test.js, pair132-test.py, compare132-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz, normatif doğrulama ve bağımsız mühendis onayı açık. Tasarım kilitleri korundu. Sonraki kabul hedefi iki yükte temel temas durumlarını karşılaştırıp değişen mesnetleri raporda ayırmak.
Node delta132, cross130, parts129 ve Chromium compare132, review131, pair132, connection131, preview125, contributions124, gravity118 geçti. 12 seçimde karşılaştırma satırları ve iki TXT eşleşti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v133 · G02 açık · Temel–zemin teması

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v132 korundu. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. contact133 her yay için eşsiz düşey serbestlik, rijitlik, temel kimliği, alan ve koordinat eşleşmesini arar. Mevcut tek yönlü yay çözümünde aşağı yer değiştirme d > 0 ise basınç, aksi halde açık. Tepki k × max(0,d) kN. Tolerans 1e-9 × max(1, beklenen tepki).
2. Aktif model → panel118 → gravity118 → foundation133. Aynı etkin kesit modeli için iki ayrı düşey çözümün sonuçları kullanılır. İkinci çözüm kiriş karşılaştırmasıyla paylaşılır. R1/R2 standart yükte 85’er yay, değişen temas yok. Tek kenar kirişinde 500 kN/m sentetik hareketli yük yalnız açılma testi içindir.
3. Düşey kuvvetleri hesapla → Temel teması · G ve G+Q. TXT dosyasında açılan, basınca geçen, aynı durumda kalan yaylar, koordinatlar, mm ve kN değerleri yer alır.
Yerel farklar base68.js, contact133-test.js, soil133-test.py, edge133-test.py, report133-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz, taşıma gücü, normatif doğrulama ve mühendis onayı açık. Tasarım kilitleri korunuyor. Sonraki kabul hedefi temas değişimlerinin planda yay koordinatlarıyla eşleştirilmesi.
Node contact133, delta132 ve Chromium edge133, report133, soil133, compare132, pair132, gravity118 geçti. Kenar yükünde 85 yayın 39 tanesi açıldı. İki sırada aynı sonuç, iki TXT dosyasında metin farkı sıfır. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v134 · G02 açık · Temel temas planı

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v133 korundu. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. Aktif model → gravity118 → foundation133 → map134. Radye sınırı cm’den metreye çevrilir. Yay X/Y koordinatları metre, iki eksen aynı ölçekte ve +Y yukarı doğru çizilir.
2. Temel teması · G ve G+Q ekranında açılan, basınca geçen, basınçta kalan ve açık kalan yaylar ayrı renk ve sayılarla gösterilir. R1 yüksek yük örneğinde 39 açılan yay kimliği eşleşti.
3. Noktaya dokunma, düşey serbestlik listesinden seçim ve değişenleri süzme. Deplasman mm, tepki ve fark kN. TXT sayısal rapordur. Yeni hesap veya taşıma gücü kabulü eklenmedi.
Yerel farklar base68.js, map134-test.js, dots134-test.py, touch134-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız normatif onay açık. Tasarım kilitleri korunuyor. Sonraki kabul hedefi G ve G+Q temas basınçlarını kPa cinsinden aynı ölçekte göstermek ve tepki/alan oranıyla doğrulamak.
Node map134, contact133 ve Chromium touch134, dots134, report133, edge133, soil133, compare132 geçti. 85 düğüm, 39 değişen ve boş filtre kontrol edildi. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v135 · G02 açık · Temel taban basınçları

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v134 korundu. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. Aktif model → gravity118 → foundation133 → pressure135. Yay tepkisi (kN) / temsil alanı (m²) ile çözüm basıncı (kPa) karşılaştırılır. Tolerans 1e-9 × max(1, hesaplanan basınç). Alan, temas durumu veya basınç tutarsızsa gösterim engellenir.
2. Düşey kuvvetleri hesapla → Temel teması · G ve G+Q → Temel görünümü. Düğüm basınçları iki durumda da aynı beş renk aralığında gösterilir. Gri sıfırdır. Ölçek tüm yayların iki çözümdeki ortak maksimumuna dayanır. R1 yüksek yükte 170 değer eşleşti, 39 açık yayda sıfır. Sürekli alan interpolasyonu ve taşıma gücü kontrolü yok.
3. TXT raporunda yay alanı, iki basınç ve en yüksek değerler. Rapor yuvarlama kontrolü NumPy ile 3e-6 bağıl ve 1e-9 mutlak toleransta.
Yerel farklar base68.js, pressure135-test.js, heat135-test.py, export135-test.py, dots134-test.py düğüm seçicisi, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız normatif onay açık. Tasarım kilitleri korunuyor. Sonraki kabul hedefi her yükte en yüksek basınçlı düğümleri ve eşit değerleri plan üzerinde seçebilmek.
Node pressure135, map134, contact133 ve Chromium export135, heat135, dots134, touch134, report133, edge133, soil133 geçti. İki indirme ve 85 satır kontrol edildi. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v136 · G02 açık · En yüksek temel basıncı

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v135 korundu. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. Aktif model → gravity118 → foundation133 → pressure135 → peak136. Her yükün pozitif maksimumu tüm yaylardan yuvarlama öncesi bulunur. Gösterim için bağıl eşitlik toleransı 1e-9. Tümü sıfırsa nokta vurgulanmaz.
2. Temel teması · G ve G+Q → Temel görünümü → G veya G+Q basıncı. Sarı kareler maksimum noktaları belirtir. Maksimuma git veya Sonraki maksimum ile seçilir. Yalnız değişenler filtresi değeri yeniden hesaplamaz, gizlenen maksimum sayısını belirtir.
3. TXT raporunda her yük için temel kimliği, düşey serbestlik, X/Y (m) ve kPa listesi yer alır. Yeni tasarım yöntemi yok.
Yerel değişiklikler base68.js, peak136-test.js, jump136-test.py, ties136-test.py, report136-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız mühendis onayı açık. Taşıma gücü doğrulanmadı. Tasarım kilitleri korunuyor. Sonraki kabul hedefi her yükte toplam temas alanı ve bileşke tepkiyi yay toplamlarıyla denetlemek.
Node peak136, map134, pressure135, contact133 ve Chromium ties136, report136, jump136, export135, heat135, dots134, touch134, report133 geçti. Üç eşit nokta, sıfır basınç, iki yükte rapor ve plan kimlikleri eşleşti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v137 · G02 açık · Temas alanı ve düşey denge

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v136 korundu. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. balance137 doğrulanmış yayların temsil alanlarını, basınçtaki alanı ve düşey tepkiyi toplar. X/Y koordinatları tepki ağırlıklı ortalamadır. Sıfır tepkide konum tanımsızdır. Analitik örnekte 3/8 m², 40 kN ve (3, −2) m doğrulandı. Hatalı denge ve farklı çözücü toplamı reddedildi.
2. Aktif model → gravity118 → foundation133 → balance137. +Z yukarı, ΣFz = yük + yay tepkileri + kısıt tepkileri. Kalıntı ve yay toplamı ile çözücü arasındaki fark için tolerans 1e-6 × max(1, |yük|, tepki, |kısıt|) kN. R1, R2 ve yüksek kenar yükünde altı çözüm. NumPy basınç × alan ve merkez karşılaştırması 1e-9 mutlak ve 1e-10 bağıl toleransta geçti. En büyük mutlak kalıntı 6,24e-11 kN, yay farkı sıfır.
3. Temel teması · G ve G+Q ekranında ve TXT raporunda tüm yaylara ait alan, bileşke, denge ve tolerans yer alır. Temas alanı ağ yaklaşımıdır. Yeni yönetmelik kabulü veya taşıma gücü onayı yok.
Yerel değişiklikler base68.js, balance137-test.js, result137-test.py, report137-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız mühendis onayı açık. Tasarım kilitleri korunuyor. Sonraki kabul hedefi G ve G+Q bileşke konumlarını temel planına işlemek ve koordinatları raporla karşılaştırmak.
Node balance137, pressure135, contact133, peak136 ve Chromium report137, result137, report136, touch134, edge133, soil133, gravity118 geçti. İki TXT özeti ekranla eşleşti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v138 · G02 açık · Bileşke konumları

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v137 korundu. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. Aktif model → gravity118 → foundation133 → balance137 → map134 → centers138. Tüm yayların düşey tepki bileşkeleri çizilir. Sıfır tepki, geçersiz koordinat veya denge hatasında ilgili simge gizlenir.
2. Temel teması · G ve G+Q ekranında beyaz baklava G, pembe artı G+Q. Simgeler bağımsız açılıp kapatılır. R1, R2 ve kısmi temasta altı konum NumPy basınç × alan ağırlıklı ortalamasıyla 1e-8 SVG birimi içinde eşleşti.
3. G+Q konumundan G konumu çıkarılır. Plan ve TXT raporunda işaretli ΔX, ΔY ve düzlemdeki uzaklık metre olarak gösterilir. Bu değerler yükler arasındaki bileşke konum farkıdır, zemin deplasmanı hesabı değildir.
Yerel farklar base68.js, centers138-test.js, mobile138-test.py, plot138-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz, taşıma gücü ve bağımsız normatif onay açık. Tasarım kilitleri korunuyor. Sonraki hedef radye alan merkezine göre bileşke dışmerkezliklerini bağımsız geometrik örneklerle sınamak.
İlk tarayıcı testi başlatma denemesi otomatik inceleme kullanım sınırına takıldı. Yeniden çalıştırılan Chromium mobile138, plot138, report137, report136, touch134, result137 ve Node centers138, balance137, map134 geçti. 3 ve −4 m fark için uzaklık 5 m. İki TXT özeti ekranla eşleşti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v139 · G02 açık · Radye alan merkezine göre dışmerkezlik

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v138 korundu. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. area139 doğrulanmış radye sınırında işaretli üçgen alanlarıyla geometrik merkez hesaplar. Dikdörtgen ve L kesit, ters sıra ve ötelenmiş koordinatlarda analitik kontrol 1e-9 içinde geçti.
2. Aktif model → gravity118 → foundation133 → balance137 → ecc139. Tek boşluksuz radyede yay alanı ve geometrik alan farkı 1e-6 × max(1, alan) m² ile sınırlıdır. Pozitif dengeli tepkide ex = Xr − Xc, ey = Yr − Yc, e = hypot(ex,ey). Altı çözüm NumPy alan ve basınç ağırlıklı merkezlerle 1e-8 m içinde eşleşti. Kısmi temasta G+Q için ey yaklaşık −1,54565 m. Analitik (−3,4) m için e = 5 m.
3. Temel teması · G ve G+Q → açık mavi halka ve kesikli bağlantılar. Plan ve TXT ortak dışmerkezlik özeti kullanır. Geometrik alan merkezi kullanılır. Kütle merkezi ve taşıma gücü kabulü kapsam dışıdır.
Yerel farklar base68.js, area139-test.js, ecc139-test.py, mobile139-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve normatif onay yok. Tasarım kilitleri korunuyor. Sonraki hedef radye merkezine göre momentlerin doğrudan yay toplamlarıyla karşılaştırılması.
Node area139, centers138, balance137, map134 ve Chromium mobile139, ecc139, plot138, report137, report136, touch134, result137 geçti. İki TXT özeti ekranla eşleşti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v140 · G02 açık · Radye merkezinde moment dengesi

development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v139 korundu. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. mom140 düşey zemin tepkisinin Mx = ey × R ve My = −ex × R değerlerini tek tek yayların işaretli moment toplamlarıyla karşılaştırır. Tolerans 1e-9 × (1 + mutlak yay momentleri toplamı) kN·m. İşaret, öteleme ve hatalı bileşke testleri geçti.
2. Aktif model → gravity118 → foundation133 → audit140 → summary137 → describe140. Yük, tüm yay ve kısıt momentleri M − r × F ile radye alan merkezine, yay düğümü kotuna taşınır. Her eksende genel tolerans 1e-6 × max(1, mutlak moment terimleri) kN·m. R1/R2 ve kısmi temasta altı çözüm NumPy çapraz çarpımına göre 1e-8 mutlak ve 1e-10 bağıl toleransta geçti. Yüksek kenar yükünde Mx −4000 kN·m. En büyük genel kalıntı yaklaşık 1,03e-9 kN·m.
3. Temel teması · G ve G+Q ekranı ve iki TXT indirmesi eşleşti. Node mom140, area139, centers138, balance137 ve Chromium report140, audit140, mobile139, plot138, result137, gravity118 geçti. Kesintiden önce başlatılan testlerin çıkışları doğrulandı. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.
Yerel farklar base68.js, mom140-test.js, audit140-test.py, report140-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız normatif onay açık. Denge kontrolü taşıma gücü kabulü sağlamaz. Tasarım kilitleri korunuyor. Sonraki hedef G ve G+Q moment farklarını iki bağımsız yük çözümünden karşılaştırıp temas değişimlerini aynı tabloda göstermek.

## v141 · G02 açık · Temas gruplarına göre moment farkları

development ad98bc39f95e464ac04a70925140e3a41673f212 kontrol edildi. Yerel v140 üzerinden devam edildi. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. group141 dört temas durumunu eşleşmiş yaylardan hesaplar. Eksik veya tutarsız eşleşmede karşılaştırmayı durdurur.
2. compare141 ortak radye merkezi ve dengeyi denetler. Üç sentetik durumda NumPy basınç integrali ve çapraz çarpım geçti (atol 1e-8, rtol 1e-10). Grup toplamı sapması <1e-12. R1 kenar yükünde 39/85 yay açıldı, ΔA −9,50 m², ΔMx −4000 kN·m.
3. Aktif model → gravity118 → foundation133 → summary137 → describe141 ekran ve soilReport133 TXT. İlk testte R2 yerine R1 beklentisi kullanıldı. R2 için 92,360 kN ile tekrar geçti. Her iki yük seçiminde TXT ekranla aynı.
Yerel farklar base68.js, group141-test.js, diff141-test.py, report141-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve bağımsız normatif onay açık. Denge kontrolü taşıma gücü kabulü sağlamaz. Tasarım kilitleri korunuyor. Sonraki hedef gruptan yayları planda seçmek ve seçilen yay sayısını, tepki ve moment toplamlarını raporla eşleştirmek.
Node group141, mom140, area139, balance137 ve Chromium diff141, report141 (düzeltilmiş), report140, audit140, mobile139, report136, edge133 geçti. Diğer testler çalıştırılmadı. Tekrarlı derleme SHA256 eşleşti.

## v142 · G02 açık · Temel planında grup seçimi

development ad98bc39f95e464ac04a70925140e3a41673f212 doğrulandı. Yerel v141 temel alındı, Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. filter142 aynı durum kodlarını kullanarak tüm, değişen ve dört ayrı temas grubunu ayırıyor.
2. gravity118 → foundation133 → soilMap134 içinde seçim noktaları, tepe işaretlerini ve düğüm listesini birlikte süzüyor.
3. subtotal142 görünür yaylardan ortak merkeze göre ΔA, ΔR, ΔMx ve ΔMy topluyor. describe141 TXT ile 0,001 gösterim hassasiyetinde eşleşme denetlendi. Boş grup veri yok olarak ayrılıyor. TXT tüm grupları koruyor.
Yerel farklar base68.js, filter142-test.js, map142-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, devir, açık konular, sürüm kaydı, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Bağımsız mühendis ve normatif kabul açık, kesin tasarım kilitli. Sonraki hedef seçilen yayların kimliklerini ve toplamlarını ayrı dışa aktarmak, boş ve eski sonuçları engellemek.
Node filter142, group141, mom140 ve Chromium map142, diff141, report141, touch134, mobile139 geçti. Üç sentetik senaryoda sayım farkı sıfır. NumPy kıyası atol 1e-8, rtol 1e-10 geçti. İki derlemenin SHA256 değeri aynı.

## v143 · G02 açık · Temel temas grubu TXT

development ad98bc39f95e464ac04a70925140e3a41673f212 doğrulandı. Yerel v142 üzerinden ilerledi. Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. rows143 her görünür yay için düşey serbestliği ve durumunu doğrular. group141 ile ΔA, ΔR, ΔMx, ΔMy hesaplar. Dört durum ve boş liste sınandı.
2. Aktif model → gravity118 → foundation133 → soilMap134 → selection143. G ve G+Q için radye, merkez, yay kimlikleri, koordinatlar, tepkiler, işaretli farklar ve subtotal142 özeti ayrı TXT içinde. Tam rapor değişmedi. Üç sentetik durumda görünen kimliklerle fark sıfır. Basınç × alan ve moment kolları ile karşılaştırma atol 1e-8, rtol 1e-10.
3. Boş seçim, tutarsız filtre, denge hatası ve değişmiş model için indirme engeli. Testte model değişimi sonrası indirme sayacı denetlendi.
Yerel farklar base68.js, rows143-test.js, export143-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis kabulü açık, kesin tasarım kilitli. Sonraki hedef etkin kesit düşey yük incelemesinde eleman seçimiyle iki yük halinin aynı uçtaki kuvvetlerini raporla eşleştirmek.
Node rows143, group141, filter142 ve Chromium export143, map142, report141, touch134, diff141 geçti. İlk export143 geçersizleştirme denemesinde sayaç sonraki senaryoya sızdı ve zaman aşımı oldu. Testte click geri yüklenerek üç senaryo yeniden geçti. İki derleme SHA256 eşit.

## v144 · G02 açık · Çubuk uç kuvvetleri

development ad98bc39f95e464ac04a70925140e3a41673f212 doğrulandı. Yerel v143 temel alındı. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. ends144 yerel eksenleri, uçları ve sonlu değerleri doğrular. Başlangıçta eksi, bitişte artı işaretle iki uçta altışar bileşen. Sentetik işaret ve hata testleri geçti.
2. Aktif model → gravity118 → foundation133 → pair144. R1 ve R2 için 24 çubukta iki yük sırası eşit. NumPy ham uç kuvvetlerinden dönüşüm kıyası atol 1e-8 ve rtol 1e-10 geçti. İlk testte tarayıcı kapanışındaki ad çakışması düzeltildi ve tekrar geçti. Bu karşılaştırma çözücünün bağımsız mühendislik doğrulaması değildir.
3. Eleman ayrıntısı → review131 → report144. Kat, eleman, çubuk, düğüm, konum, yerel eksen, G, G+Q ve işaretli fark ekran ve TXT üzerinde. Bağımsız Q çözümü veya tasarım zarfı çıkarılmaz.
Yerel farklar base68.js, ends144-test.js, pair144-test.py, report144-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis kabulü açık, kesin tasarım kilitli. Sonraki hedef seçili çubuğun başlangıç ve bitişini planda işaretlemek ve bölünmüş kirişlerde düğüm kimliklerini doğrulamak.
Node ends144 ve Chromium pair144, report144, compare132, report141, export143 geçti. TXT ile ekran birebir eşleşti. Dört ondalık gösterimde fark sapması <0,00016. Tekrarlı derleme SHA256 eşit.

## v145 · G02 açık · Çubuk uçlarını kalıp planında gösterme

development 104c491fad942aa3bea185d5482678217cb295b6 doğrulandı. Yerel v144 bütünlük kontrolü geçti. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a aktarılmadı.
1. nodes145 düğüm kimliği ve üç koordinatın birebir eşleşmesini arar. Metreden santimetreye dönüşüm, bölünmüş ve ters yönlü kiriş ile düşey kolon sentetik testlerinde sapma sıfır. Hatalı kayıtlar reddedildi.
2. Aktif model → gravity118 → panel118 → focus145. report144 ile aynı from/to ve start80/end80 kullanılır. R2 üzerinde G ve G+Q için kolon ve kirişten plana geçiş ve geri dönüş sınandı.
3. drawEnds145 başlangıç ve bitiş için ayrı işaretler, kotlar ve seçim sunar. Kaynak sonuç kaldırılınca vurgu temizlenir.
Yerel farklar base68.js, nodes145-test.js, focus145-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Bölünmüş kiriş düğüm sınaması birim testi düzeyinde. Normatif ve bağımsız mühendis kabulü açık, kesin tasarım kilitli. Sonraki hedef plan üzerinde seçilen uçta işaretli kuvveti göstermek ve her bileşeni report144 ile karşılaştırmak.
Node nodes145, ends144 ve Chromium focus145, focus125, compare132, report144, pair144 geçti. A/B tekil ve birlikte tuval çizimi ile eski vurgu temizliği geçti. İki derleme SHA256 eşit.

## v146 · G02 açık · Kalıp planında yerel uç kuvvetleri

development 104c491fad942aa3bea185d5482678217cb295b6 kontrol edildi. Yerel v145 üzerinden devam edildi. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. values146 ile N, Vy, Vz (kN) ve T, My, Mz (kN·m) iki uç için dört ondalık gösteriliyor. Eksik ve geçersiz değerler reddedildi.
2. layout146 ayrı etiketler için 280, 390 ve 768 piksel genişlikte ortak nokta, sınır ve tek uç testlerini geçti. Yeterli yer yoksa değer panelden okunur.
3. Aktif model → gravity118 → foundation133 → pair144 → focus145 → drawEnds145. G, G+Q ve Δ seçimi. R2 kiriş ve kolonda iki giriş yükü × iki eleman × iki uç × altı bileşen × üç sütun = 144 değer report144 ile dört ondalıkta birebir. Δ bağımsız Q çözümü değildir.
Yerel farklar base68.js, values146-test.js, layout146-test.js, plan146-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Görüntü karşılaştırması bağımsız mühendislik doğrulaması sağlamaz. Tasarım kilitli. Sonraki hedef kiriş boyunca kritik kesit konumunu planda göstermek ve işaretli momenti kesit raporuyla eşleştirmek.
Node values146, layout146, ends144, nodes145 ve Chromium plan146, focus145, report144, pair144 geçti. Başlık düzeltmesi sonrası plan146 tekrar geçti. İki derleme SHA256 eşit.

## v147 · G02 açık · Kiriş kritik kesiti

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v146 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. peak147-test.js parça ofsetini, dört bileşende iki sınırı, hatalı konum ve denge reddini sınadı. analytic147-test.py iki analitik Mz tepe değerini ve konumunu doğruladı (atol 1e-8, rtol 1e-9).
2. Aktif model → gravity118 → panel119 → chain120 → peak147. Aynı elemanın sıralı parçalarında My, Mz, Vy ve Vz için işaretli en büyük veya en küçük değer. Eşitlikte ilk eşleşme gösterilir. Ara düğüm dengesi sağlanmazsa seçim engellenir. G ve G+Q ayrı. diagram147 ile R2 G+Q değerleri ve mesafeler dört ondalıkta eşleşti.
3. section119 → focus145 → drawEnds145. Plan etiketi yerel kesit kuvveti ve bütün kiriş mesafesini gösterir. Panel parça mesafesini ayrıca belirtir.
Yerel farklar base68.js, peak147-test.js, analytic147-test.py, diagram147-test.py, plan147-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık. Tasarım kilitli. Sonraki hedef seçili kritik kesitin altı işaretli bileşenini konum ve yük bilgisiyle TXT raporuna aktarmak ve ekranla eşleştirmek.
Node peak147, nodes145, values146 ve Chromium analytic147, diagram147, plan147, span120, jump120, plan146, focus145 geçti. 16 seçimde uçlardan doğrusal enterpolasyonla çizim farkı en fazla 1e-6 piksel. İki derleme SHA256 eşit.

## v148 · G02 açık · Kritik kesit raporu

development bb3ca271abb5673588794c89895dfab794d922f6 kontrol edildi. Yerel v147 üzerinden devam edildi. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. components148 altı yerel ve altı global bileşeni aynı kesit yüzünde kN ve kN·m ile gösterir. Eksik veya sonlu olmayan veri reddedilir.
2. Aktif model → gravity118 → chain120 → peak147 → section119 → report148. G veya G+Q altında bütün kirişte seçilen işaretli sınır, parça, kat, düğümler, kiriş ve parça mesafeleri, XYZ ve eksenler kayıtlı. İki analitik örnekte konum ve Mz (atol 1e-8, rtol 1e-9), dört ondalıklı TXT yerel/global değerler (atol 0,0000501) geçti.
3. panel147 ve review131 ile seçime bağlı ekran ve TXT. Değer veya bileşen değişince rapor kapanır. İndirmeden önce model ve metin tekrar denetlenir.
Yerel farklar base68.js, section148-test.js, analytic148-test.py, report148-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis kabulü açık, kesin tasarım kilitli. Sonraki hedef aynı kritik kesitte G ve G+Q etkilerini, aynı parça ve konum doğrulamasıyla karşılaştırmak.
Node section148, peak147, ends144 ve Chromium report148, plan147, analytic148, report144, report141, compare132 geçti. 16 TXT ekran ile birebir eşleşti. Model değişiminden sonra indirme sayısı sıfır. İki derlemenin SHA256 değeri aynı.

## v149 · G02 açık · Aynı kritik kesitte G ve G+Q

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v148 üzerinden devam edildi. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. delta149 aynı XYZ için yerel ve global altışar işaretli bileşeni karşılaştırır. Eksik, sonlu olmayan veya farklı konumdaki sonuçlar reddedilir.
2. Aktif model → gravity118 → foundation133 → pair149 → section119. Her iki yük için parça sırası, mesafe, düğüm dengesi ve seçilen çubuğun eksenleri doğrulanır. Referans yükün seçtiği x sabit tutulur. İki analitik örnekte kesme ve moment fonksiyonlarıyla karşılaştırma geçti (atol 1e-8, rtol 1e-9). 5,70 m örnekte tepe konumları 2,85 ve 2,0691 m.
3. panel147 → report149 → review131. Aynı kesitte iki yük ve yuvarlama öncesi Δ, birim ve referans yük gösterilir. Bağımsız Q çözümü veya tasarım zarfı üretilmez.
Yerel farklar base68.js, delta149-test.js, analytic149-test.py, report149-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef G ve G+Q tepe konumlarını birlikte planda işaretlemek ve her konumdaki değerleri karşılaştırma raporuyla eşleştirmek.
Node delta149, section148, peak147 ve Chromium report149, analytic149, report148, plan147, pair144, span120, jump120 geçti. 16 TXT birebir, 192 satırda gösterilen fark sapması <0,00016. Model değişimi sonrası eski indirme engellendi. İki derleme SHA256 eşit.

## v150 · G02 açık · İki kritik kesiti planda göster

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel Git geçmişi ve ayrı manifesto yok. v149 bütünlük kontrolü sonrası yerel geliştirme. Uzak yazma yapılmadı.
1. Aktif model → gravity118 → foundation133 → peaks150. My, Mz, Vy veya Vz için seçilen işaretli sınır her yükte ayrı aranır. pair149 her konumda iki çözümü karşılaştırır. analytic150 iki sentetik örnekte konum, moment ve kesme için atol 1e-8, rtol 1e-9 geçti.
2. draw150 turkuaz ve sarı halkaları gerçek kesit koordinatlarında gösterir. markers150 ve layout146 ile yakın ve ortak konumlarda etiket çakışması sınandı.
3. panel147 → focus145 → draw150. G ve G+Q kritik noktaları için kiriş başlangıcından mesafe, parça kimliği ve iki işaretli değer aynı panelde.
Yerel farklar base68.js, markers150-test.js, analytic150-test.py, plan150-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef iki kritik konumu tek raporda göstermek ve her satırı aynı kesit karşılaştırmasıyla doğrulamak.
İlk plan150 denemesinde 390×699 görünümde tuval 58 piksele düştü. Çift kesit görünümünde modelleme araçları geçici gizlendi ve plan yeniden sığdırıldı. plan147 iki düğmeyi aynı adla bulduğundan yeni komutun adı ayrıldı. Her iki test yeniden geçti. 16 seçimde iki etiket ve referans rapor değerleri doğrulandı. Node markers150, layout146, peak147, delta149 ve Chromium plan150, analytic150, report149, plan147, focus145 geçti.

## v151 · G02 açık · İki kritik kesit raporu

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v150 bütünlük kontrolü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Kullanıcı kararıyla uzak yazma yapılmadı.
1. same151 aynı eleman, bileşen ve sınırı denetler. Eşit mesafede komşu parça uçları ayrı tutulur. Eşitlik yuvarlamadan önce değerlendirilir.
2. Aktif model → gravity118 → peaks150 → pair149 → report151. Aynı ve farklı konumlu iki analitik örnekte dört özet satırının x, Mz ve Δ değerleri 0,0000501 mutlak toleransta geçti. Tasarım zarfı üretilmedi.
3. panel147 ve review131 ile iki konumun özet tablosu ve report149 ayrıntıları tek TXT dosyasında. Referans yük, kiriş, parça, kat, XYZ, yerel ve global değerler korunur.
Yerel farklar base68.js, same151-test.js, analytic151-test.py, report151-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef seçili kirişin dört bileşeninin iki sınırını tek özet tabloda vermek ve satırları tekil raporlarla doğrulamak.
Node same151, markers150, delta149, section148, peak147 ve Chromium report151, analytic151, report149, report148, plan150 geçti. 16 indirmede metin farkı sıfır. Sekiz seçimde iki yük sırası eşit. Model değişince indirme engellendi. İki derlemenin SHA256 değeri aynı.

## v152 · G02 açık · Kiriş kritik değerleri

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v151 üzerinden devam edildi. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. Aktif model → gravity118 → peaks150 → rows152. My, Mz, Vy ve Vz için her iki yükte işaretli minimum ve maksimumlar. Eleman, yük sırası, birim, sonlu değer ve sınır sırası doğrulanır.
2. summary152 kiriş başlangıcından mesafe ve parça başlangıcından x değerini ayrı gösterir. İki sentetik analitik örnekte 32 değer kontrolü geçti. Dört ondalık için mutlak tolerans 0,0000501.
3. panel147 → review131 → table152. 16 satır yatay kaydırılabilir tablo ve TXT olarak sunulur. Her sınır kendi konumuna aittir. Bu tablo tasarım zarfı değildir.
Yerel farklar base68.js, rows152-test.js, analytic152-test.py, report152-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef tablodaki satırdan ilgili kesiti planda açıp değer ve konumu satırla eşleştirmek.
Node rows152, same151, delta149, peak147 ve Chromium report152, analytic152, report151, report149, plan150, report144, report141 geçti. İki giriş yükünde 16 satır ayrı raporlarla eşleşti. İki TXT tablosu ekranla aynı. Model değişimi sonrası indirme sıfır. Tekrarlı derleme SHA256 eşit.

## v153 · G02 açık · Özet satırından kalıp planına

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v152 bütünlük kontrolü geçti. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. row153 sekiz sütunu ve kesit koordinatlarını denetler. Plan koordinatı yuvarlanmış tablo değerinden türetilmez.
2. Aktif model → gravity118 → peaks150 → summary152 → table152 → focus145. R2 üzerinde G ve G+Q girişlerinden 16 satırın her biri seçildi. İlk testte diyagramı açma adımı eksik olduğu için zaman aşımı oldu. Adım eklenip tekrar çalıştırıldı.
3. Seçili satırdan açılan planda tablo korunur. Dönüşte işaret, yatay kaydırma ve klavye odağı geri yüklenir. Model değişimi ve sonuç bağlantısı denetlenir.
Yerel farklar base68.js, row153-test.js, touch153-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef seçilen satırdan aynı kesitin altı bileşenini açmak ve bunları report149 ile doğrulamak.
Node row153, rows152, nodes145, peak147 ve Chromium touch153, report152, analytic152, plan147, plan150, report151 geçti. İlk kaydırma testi gerçek seçim konumu yerine istenen 40 pikseli varsaydı ve başarısız oldu. Tıklama anında ölçerek tekrarlandı. 32 dönüşte yatay fark sıfır, satır odağı ve çizilen etiket doğru. Eski model açılmadı. İki derleme SHA256 eşit.

## v154 · G02 açık · Seçili kesit bileşenleri

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v153 üzerinden devam edildi. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. matrix154 yerel ve global altışar satırı G, G+Q, Δ ve birimle verir. Tutarsız fark ve eksik değerler reddedilir.
2. Aktif model → gravity118 → peaks150 → row153 → section154. Referans yükün altı yerel ve global değeri ile tam koordinatlar section119 üzerinden doğrulanır. İki analitik örnek ve iki yük seçimi için mutlak tolerans 0,0000501. Değiştirilmiş koordinat reddedildi.
3. focus145 → panel154. Kalıp planından ayrılmadan altı bileşen incelenir. Eksen değişimi konumu değiştirmez. Δ bağımsız yük çözümü değildir.
Yerel farklar base68.js, matrix154-test.js, analytic154-test.py, panel154-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef plan üzerinden seçili kesit raporunu indirmek ve model değişiminde eski dosya üretimini engellemek.
Node matrix154, row153, rows152, delta149 ve Chromium panel154, touch153, analytic154, report152, plan150, plan147 geçti. İlk panel154 denemesinde gizli yönetici görünümü sonucu kapattı. Bağlı plan, sürüm ve model kontrolüyle düzeltildi. Yeniden sınanan 32 seçimde 384 satır report149 ile eşleşti. Tekrarlı derleme SHA256 eşit.

## v155 · G02 açık · Kalıp planından kesit raporu

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v154 bütünlük kontrolü geçti. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. name155 kat, kiriş, parça, bileşen, sınır, yük ve kiriş mesafesini dosya adına ekler. Geçersiz seçim ve dosya adı karakterleri sınandı.
2. Aktif model → gravity118 → peaks150 → row153 → section154 → export155 → report149. İki analitik model ve iki referans yük için yerel ve global TXT değerleri 0,0000501 mutlak toleransta geçti. Değiştirilmiş matris reddedildi.
3. panel154 ile iki eksen takımını aynı TXT içinde indir. Aktif plan, analiz, model, seçili satır ve görünür tablo yeniden denetlenir.
Yerel farklar base68.js, name155-test.js, analytic155-test.py, download155-test.py, minicad/index.html, AGENTS işaretçisi, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef etkin modelin tüm kirişlerinde kritik kesitleri kat bazında listelemek ve her kiriş özetine bağlamak.
Node name155, matrix154, row153, delta149, section148 ve Chromium download155, analytic155, panel154, report149, report152 geçti. 32 TXT birebir eşleşti. Eski düğme, model değişimi ve sonuç kaldırma durumlarında indirme sıfır. Tekrarlı derleme SHA256 eşit.

## v156 · G02 açık · Kat bazında kirişler

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v155 bütünlük kontrolü geçti. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. floors156 kat numarası ve eleman kimliği ile parçaları birleştirir. Aynı adlı kirişleri ayırır ve eksik çubukları bildirir.
2. Aktif model → gravity118 → foundation133 → floorRows156 → peaks150. R1 ve R2 toplam 12 kiriş, 192 sonuç tekil summary152 ile dört ondalıkta eşleşti. Bu karşılaştırma bağımsız çözücü doğrulaması sağlamaz.
3. panel156 → beam156 → table152 → focus145. Kat ve bileşen filtreleri, kritik kesite geçiş, dönüş ve model değişince eski satırların kaldırılması sınandı.

Yerel farklar base68.js, floors156-test.js, groups156-test.py, panel156-test.py, minicad/index.html, AGENTS sürümü, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Fiziksel cihaz ve diğer testler çalıştırılmadı. Normatif ve bağımsız mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef kat genelinin TXT raporunu üretmek ve her satırı kiriş özetiyle eşleştirmek.
Node floors156, rows152, row153, same151 ve Chromium panel156, groups156, report152, touch153, plan150, report151 geçti. Tekrarlı derleme SHA256 eşit.

## v157 · G02 açık · Kat kirişlerini indir · TXT

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v156 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. sections157 eksik, yanlış kirişli veya eksik satırlı raporu reddeder.
2. Aktif model → gravity118 → foundation133 → panel156 → report157 → summary152. Filtrelerden bağımsız G ve G+Q için My, Mz, Vy, Vz alt ve üst sınırları alınır. R1 ve R2 sentetik modellerinde 12 kiriş ve 192 satır tekil özetlerle birebir eşleşti.
3. Seçilen katın bütün kirişleri tek dosyaya alınır. Model değişince eski sonuç indirilemez.

Yerel farklar base68.js, sections157-test.js, report157-test.py, download157-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz, bağımsız çözüm ve diğer testler çalıştırılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat raporunda her bileşenin uç değerini yöneten kiriş ve kesiti göstermek ve tüm satırlarla karşılaştırmak.
Node sections157, floors156, rows152, row153, same151 ve Chromium download157, panel156, report157, groups156, download155, report152 geçti. İlk download157 ölçümünde Playwright döndürülen sayaç fonksiyonunu çağırdı. Kurulumun dönüşü kaldırılınca model değişimi sonrası sıfır indirme doğrulandı. Dört TXT dosyasında 256 satır ekranla aynı.

## v158 · G02 açık · Kat uç değerleri

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v157 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. limits158 yerel My, Mz, Vy, Vz için her yük ve sınırı ayrı karşılaştırır. Yuvarlama öncesi işaretli değerler kullanılır. Tam eşitlikte ilk kiriş gösterilir.
2. Aktif model → gravity118 → foundation133 → summary152 → report157. R1 ve R2 sentetik modellerinde 192 ayrıntı satırı ve 48 uç değer Math.min ve Math.max ile tekil özetlerden kontrol edildi. Sapma yok. Bu kontrol çözümü bağımsız olarak doğrulamaz.
3. panel156 → floorRows156 → limits158 → line158. G ve G+Q satırlarından ilgili kiriş kartına geçilir. Eksik sonuçta özet gösterilmez.

Yerel farklar base68.js, limits158-test.js, report158-test.py, panel158-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz, bağımsız çözüm ve diğer testler çalıştırılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat uç değerinden doğrudan plan kesitine gitmek ve dönüşte kat ve filtreleri korumak.
Node limits158, sections157, floors156, rows152, row153, same151 ve Chromium panel158, report158, download157, panel156, report157, groups156 geçti. Mobil görünümde 8 Mz Min satırı TXT ve odaklanan kirişle eşleşti.

## v159 · G02 açık · Kat uç değerinden plandaki kesite geçiş

development bb3ca271abb5673588794c89895dfab794d922f6 doğrulandı. Yerel v158 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. GitHub'a yazılmadı.
1. source159 önceki tablo kaynağını korur. Kat özetinde eleman ve satır metni uyuşmazsa kesit aktarımını reddeder.
2. Aktif model → gravity118 → foundation133 → panel156 → limits158 → focus145. Mevcut kart geçişi korundu. G ve G+Q için ayrı plan düğmeleri eklendi.
3. panel154 → export155 → report149. Sonuca dönüşte ilgili plan düğmesine odaklanılır.

Yerel farklar base68.js, source159-test.js, plan159-test.py, export159-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz, bağımsız çözüm ve diğer testler çalıştırılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef plan görünümünden çıkmadan aynı kesitte G ve G+Q farkını incelemek ve tüm altı bileşeni kesit raporuyla karşılaştırmak.
Node source159, limits158, sections157, floors156, rows152, row153 ve Chromium plan159, export159, panel158, report158, touch153 geçti. 8 geçiş ve kesit TXT karşılaştırması eşleşti. download155 paralel koşuda Vy etiketini okuyamadı, tek başına geçti. Aralıklı görünürlük sorununun nedeni kesinleşmedi.

## v160 · G02 açık · Sabit kesitte düşey yük farkı

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v159 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. offset160 kenar boşluğunu dikkate alır. Dört geometride yinelenen kaydırma sıfır.
2. focus145 → frame160. Kesit açılırken ve ayrıntı paneli boyut değiştirirken görünürlük sağlanır. 8 zorlanmış ekran dışı durumda etiket çizildi. Önceki aralıklı hatanın tek nedeni olduğu doğrulanmadı.
3. Aktif model → gravity118 → foundation133 → section154 → panel154. Kritik konum ve rapor referansı sabitken altı yerel bileşen için G, G+Q ve farkı izlenir.

Yerel farklar base68.js, offset160-test.js, visible160-test.py, compare160-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef normal formdan düşey çözümde kat yük toplamlarını mesnet tepkileriyle karşılaştırmak ve denge sapmasını göstermek.
Node offset160, matrix154, source159, row153, limits158 ve Chromium compare160, visible160, export159, panel154 geçti. 48 bileşen gösterimi tabloyla aynı, yuvarlanmış fark sapması 0,000151 birimden küçük. download155 paralel koşuda dönüşte satır odağı beklerken zaman aşımı verdi, tek başına geçti. Aralıklı dönüş riski açık. Diğer testler çalıştırılmadı.

## v161 · G02 açık · Kat yükleri ve düşey denge

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v160 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. loads161 etkin çözümün düşey düğüm yüklerini elemanın tanım katına göre gruplar. Temel ayrı tutulur. İki katlı elle hesaplanan örnekte G toplamları −9, −4, −12 kN, Q toplamları 0, −8, 0 kN ile tam eşleşti.
2. gravity118 → balance161 → balance137. R1 ve R2 G ve G+Q için katlar ve temel toplamı ile çözücü yük farkı 1e-8 kN altında. Zemin ve kısıt tepkileri dahil en büyük mutlak kalan 6,25e-11 kN altında. 1 kN hata reddedildi. Mevcut bağıl 1e-6 sayısal tolerans korundu.
3. panel118 → panel161. Seçilen yük durumu için +Z yukarı alınır. Bina dengesi katlar arası kuvvet aktarımını doğrulamaz.

Yerel farklar base68.js, loads161-test.js, balance161-test.py, panel161-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözücü testi yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat yüklerini temel raporuna bağlamak ve TXT değerlerini iki yük durumunda ekranla eşleştirmek.
Node balance137, mom140, loads161, offset160 ve Chromium panel161, balance161, visible160, report158 geçti. R2 toplamları G −626,33 ve G+Q −718,69 kN. Model değişince panel temizlendi. Diğer testler çalıştırılmadı.

## v162 · G02 açık · Temel raporunda kat yükleri

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v161 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. balanceText162 ekranda ve TXT içinde aynı işaret, birim ve hassasiyeti kullanır. −10 ve −20 kN için −30 kN toplam, +29 ve +1 kN tepkiyle sıfır kalan gösterildi.
2. Aktif model → gravity118 → foundation133 → balance161 → soilReport133. R1 ve R2 sentetik modellerinde iki durumun sırası ile yük, yay ve kısıt toplamları denetlenir. Ters sıra reddedildi.
3. table162 katları ve temeli ayrı gösterir. G ve G+Q sütunları, toplam ve ΣFz satırları ile TXT düğmesi uzun temas listesinin önüne alındı.

Yerel farklar base68.js, text162-test.js, pair162-test.py, download162-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat yüklerinin eleman türüne göre dağılımını göstermek ve alt toplamları kat toplamlarıyla eşleştirmek.
Node loads161, balance137, mom140, text162 ve Chromium download162, pair162, report137, panel161, balance161, report141 geçti. İki yük seçiminde ekran ile TXT eşleşti. Diğer testler çalıştırılmadı.

## v163 · G02 açık · Eleman türüne göre düşey yükler

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v162 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. loads161 → types163. Düşey yük vektöründeki her düğüm, sahibi olan elemanın tür ve tanım katıyla eşleştirilir. Elle oluşturulan örnekte G+Q kolon −6, kiriş −8, perde −3 ve döşeme −16 kN. İki parçalı kiriş tek sayıldı. Mesnet kuvveti veya katlar arası yük aktarımı bu yöntemle ölçülmez.
2. Aktif model → gravity118 → balance161 → foundation133 → soilReport133 → report163. R1 ve R2 kat toplamlarına göre G ve G+Q mutlak farkları 1e-8 kN altında. İki yük durumunda uyuşmayan eleman dağılımı reddedildi.
3. table163 açılır tablosunda adet, G, Q ve G+Q gösterilir. TXT satırlarında eleman kimlikleri yer alır.

Yerel farklar base68.js, types163-test.js, report163-test.py, mobile163-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef tür satırından tekil eleman yüklerine inmek ve toplamların eşleşmesini doğrulamak.
Node types163, loads161, text162, balance137 ve Chromium mobile163, report163, download162, panel161, balance161, pair162 geçti. Mobil görünümde iki yük seçiminde tablo satırları indirilen TXT ile eşleşti. Diğer testler çalıştırılmadı.

## v164 · G02 açık · Tekil eleman yükleri

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v163 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. loads161 → types163. Düşey düğüm yükleri eleman kimliğine göre toplandı. İki S1 için −1 ve −5 kN ayrı kaldı. İki parçalı kiriş −8 kN, perde −3 kN ve döşeme G+Q −16 kN elle beklenen değerlerle eşleşti.
2. Aktif model → gravity118 → balance161 → foundation133 → soilReport133 → report163. R1 ve R2 için düğüm vektörlerinden tekrar toplanan G ve Q ile tekil değer farkları en fazla 1e-9 kN. Bu işlem bağımsız çözüm doğrulaması sağlamaz. Yükler elemana atanmış düğüm yükleridir.
3. table163 tür düğmesi tekil kartları açar. TXT raporunda kat, tür, ad, kimlik, G, Q ve G+Q yer alır.

Yerel farklar base68.js, members164-test.js, report164-test.py, mobile164-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef tekil yükten plandaki elemana geçmek ve dönüşte aynı kaydı korumak.
Node members164, types163, loads161, text162 ve Chromium mobile164, report164, mobile163, report163, panel161, balance161 geçti. Mobil kartlar, adet ve TXT eşleşti. Diğer testler çalıştırılmadı.

## v165 · G02 açık · Tekil yük kartından kalıp planına geçiş

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v164 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. memberPlan165 eleman anahtarı, kaynak kimliği, tür ve katı denetler. Temel için kayıtlı plan katını kullanır. İki S1 doğru ayrıldı, bozuk referanslar reddedildi.
2. Aktif çözüm → foundation133 → table163 → bind165 → openPlan145 → drawFocus125. Düğüm yükü kartından kalıp planına geçilir. R2 üzerinde G ve G+Q için vurgulanan nesne, kart ve TXT karşılaştırıldı.
3. Sonuca dönüşte aynı kart odaklanır. Model değişirse plan yük özeti kaldırılır. Hesap motoru ve yük değerleri değişmedi.

Yerel farklar base68.js, resolve165-test.js, plan165-test.py, stale165-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef aynı türdeki yükleri planda sırayla incelemek ve dönüşte son gösterilen kartı odaklamak.
Node resolve165, members164, types163, loads161 ve Chromium stale165, plan165, mobile164, report164, plan159, focus125 geçti. Enter ve boşluk tuşu, bekleme, dönüş ve model değişimi sınandı. Diğer testler çalıştırılmadı.

## v166 · G02 açık · Kalıp planında elemanlar arasında geçiş

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v165 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. sequence166 aynı kat ve türdeki kartları kimlikleriyle eşler. Aynı ad, ters kart sırası ve yinelenen kimlik sınandı.
2. Aktif model → gravity118 → foundation133 → table163 → bind165 → drawFocus125. Önceki ve Sonraki düğmeleri rapor sırasını izler. İlk nav166 denemesi gizli tabloyu bekledi. Referans değerler plan öncesinde alınarak test düzeltildi.
3. Sonuca dön son gösterilen karta odaklanır. Model değişimi kontrolü aktif kartı izler. Yük ve çözüm hesabı değişmedi.

Yerel farklar base68.js, sequence166-test.js, nav166-test.py, return166-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat ve tür içinde en büyük mutlak düşey yükü belirlemek ve G ile G+Q için tekil rapor satırlarıyla karşılaştırmak.
Node sequence166, resolve165, members164, types163 ve Chromium return166, nav166, stale165, plan165, mobile164, report164 geçti. R2 iki yük seçiminde kart metinleri ve plan değerleri aynı. Diğer testler çalıştırılmadı.

## v167 · G02 açık · Tür içinde en büyük mutlak düşey yükler

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v166 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. peaks167 her kat ve tür içinde G ve G+Q için yuvarlanmamış mutlak değerleri karşılaştırır. −10 ve +10 kN eşitliğinde ilk kayıt −10 kN korunur. Sıfır ve geçersiz girdiler sınandı.
2. Aktif model → gravity118 → foundation133 → types163 → report163 → line167. R1/R2 tekil kayıtları üzerinde Math.max ile seçilen kimlik, işaretli değer ve tam eşitlik sayısı eşleşti. Düğüm yükü büyüklüğü kapasite veya tasarım uygunluğu göstermez.
3. table163 üzerinden her iki yük durumu için bind165 ile planda vurgulama ve son karta dönüş.

Yerel farklar base68.js, peaks167-test.js, report167-test.py, mobile167-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef yük denetiminde eleman bazında öz ağırlık ile ek sabit yükün ayrıştırılabilirliğini kontrol etmek ve toplamları G vektörüyle karşılaştırmak.
Node peaks167, sequence166, resolve165, members164, types163 ve Chromium mobile167, report167, mobile164, report164, stale165, nav166 geçti. Mobil düğmeler ve TXT aynı, plan vurgusu ve dönüş kimliği doğrulandı. Diğer testler çalıştırılmadı.

## v168 · G02 açık · Öz ağırlık ve ilave G

development 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4 doğrulandı. Yerel v167 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. build.py üzerinden load52Build düğüm yükü eklenirken eleman bazında düşey G katkılarını öz ağırlık ve açık yük kayıtları olarak ayırır. Çözücüye verilen toplam vektör değişmedi. R1/R2 toplam 29 elemanda G sapması 1e-9 kN altında.
2. gravity118 → balance161 → split168 → report163. Elle hesaplanan 0,30 × 0,60 × 4 m çubuk için 25 kN/m³ ile −18 kN, ek −2 kN/m ve +1 kN ile −7 kN, toplam −25 kN kontrol edildi. Eksik, fazla ve tutarsız kaynaklar reddedildi.
3. table163 ve bind165 eleman özetinde ve planda aynı işaretli yükleri kN olarak gösterir.

Yerel farklar build.py, base68.js, sources168-test.py, split168-test.js, mobile168-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef ilave G için nokta, çizgi ve yüzey kayıtlarını ayrı gösterip alt toplamları doğrulamak.
Node split168, peaks167, members164, types163, loads161 ve Chromium sources168, mobile168, report167, balance161, mobile167, nav166 geçti. Ek kayıtlar olmadan aynı yük motoruyla hesaplanan öz ağırlıklar 1e-9 kN içinde eşleşti. Mobil ekran, plan ve indirme eşleşti. Diğer testler çalıştırılmadı.

## v169 · G02 açık · İlave sabit yük kaynakları

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Onaylı v168 aktarımı tek commit ile tamamlandı. Yerel Git geçmişi ve ayrı manifesto yok. v169 yerelde.
1. build.py → load52Build içinde düşey G katkıları kayıt türüyle biriktirilir. R1/R2 sentetik modellerinde +3 kN nokta ve −2 kN/m çizgi kontrol edildi. −7 kN/m Q sabit yüke alınmadı. Yüzey katkısı ayrı izlendi. Yük vektörü hesabı değişmedi.
2. gravity118 → balance161 → split168 → report163. İlave G ile üç bileşenin toplamı 1e-8 × maks(1, |ilave G|) kN içinde olmalı. Eksik, sonsuz veya tutarsız kayıt reddedildi.
3. table163 ve bind165 ile TXT aynı işaretli düşey bileşkeleri kN olarak gösterir. Bu değerler çizgi ve yüzey yüklerinin eleman üzerindeki toplamlarıdır.

Yerel farklar build.py, base68.js, split168-test.js, mixed169-test.py, parts169-test.js, mobile169-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef hareketli yükleri aynı üç türde izlemek ve toplam Q ile eşleştirmek.
Node parts169, split168, peaks167, members164, types163 ve Chromium mixed169, sources168, report167, balance161, nav166 geçti. mobile169 paralel çalışmada kart odağı beklerken zaman aşımı verdi. Tek başına geçti, aralıklı dönüş riski açık. Diğer testler çalıştırılmadı.

## v170 · G02 açık · Hareketli yüklerin düşey bileşenleri

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v169 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. build.py → load52Build. G ve Q katkıları ayrı tutulur. R1 ve R2 üzerinde 29 elemanda +4 kN nokta, −7 kN/m çizgi ve yüzey yüklerini içeren modellerde Q vektörü ile alt toplam farkı 1e-9 kN altında. Çözüm vektörü değiştirilmedi.
2. gravity118 → balance161 → split168 → live170 → report163. Üç bileşen toplamının Q ile fark sınırı 1e-8 × maks(1, |Q|) kN. Elle toplama örneği +4 −21 −10 = −27 kN. 1 kN hata ve eksik kayıt reddedildi.
3. table163, bind165 ve TXT aynı işaretli düşey bileşkeleri kN olarak gösterir. Yük şiddetleri eleman üzerinde toplanmıştır.

Yerel farklar build.py, base68.js, split168-test.js, parts169-test.js, mixed170-test.py, live170-test.js, mobile170-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef G ve Q kaynaklarını kat bazında karşılaştırmak ve bileşen toplamlarını kat yükleriyle doğrulamak.
Node live170, parts169, split168, peaks167, members164, types163 ve Chromium mobile170, mixed170, mixed169, report167, balance161, nav166 geçti. Mobil görünümde Q kartı, plan ve TXT eşleşti. Diğer testler çalıştırılmadı.

## v171 · G02 açık · Kat bazında düşey yük bileşenleri

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v170 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. floors171 elemanları tanım katında toplar. Temel ayrı tutulur. Elle G −23, Q −5, G+Q −28 kN örneği tam eşleşti. Yinelenen eleman ve 1 kN tutarsızlık reddedildi.
2. Aktif model → gravity118 → foundation133 → balance161 → rows171 → soilReport133. R1 ve R2 için 3 kat ve 2 temel toplamlarında düğüm vektörlerine göre G ve Q farkı 1e-9 kN altında. Kabul sınırı 1e-8 × maks(1, |referans|) kN. Bu işlem bağımsız çözücü doğrulaması sağlamaz.
3. table171 öz ağırlık, nokta, çizgi, yüzey ve toplamları G, Q, G+Q sütunlarıyla gösterir. İşaret +Z yukarıdır.

Yerel farklar base68.js, floors171-test.js, report171-test.py, mobile171-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat bazındaki bileşenleri bina toplamlarıyla karşılaştırmak ve yük vektöründen sapmayı göstermek.
Node floors171, live170, parts169, split168, types163, loads161 ve Chromium mobile171, report171, download162, panel161, mixed170, balance161 geçti. İki yük seçiminde mobil kat tabloları ile indirilen TXT aynı. Diğer testler çalıştırılmadı.

## v172 · G02 açık · Bina ve temel yük toplamları

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v171 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. floors171 → building172. Elle G −23, Q −5, G+Q −28 kN sınandı. 1 kN tepki hatası yük kontrolünü etkilemeden dengeyi bozdu. 1 kN çözücü sapması yük kontrolünde yakalandı.
2. Aktif model → gravity118 → foundation133 → balance161 → summary172 → soilReport133. R1/R2 için G ve G+Q çözücü yükü, Q ise bunların farkıdır. Ayrıca doğrudan düğüm vektörlerine göre fark 1e-9 kN altında. En büyük çözücü farkı <4,84e-13 kN, düşey kalan <6,22e-11 kN. Yük sınırı 1e-8 × maks(1, |referans|) kN, kuvvet dengesi balance137 toleransını kullanır. Bu işlem bağımsız çözücü doğrulaması sağlamaz.
3. table172 G ve G+Q için kuvvet dengesini ayrı sunar. Q için bağımsız tepki çözümü yapılmaz.

Yerel farklar base68.js, building172-test.js, report172-test.py, mobile172-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz ve bağımsız çözüm yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat yüklerinin orijine göre momentlerini düğüm kuvvet ve momentlerinden bulup çözücüyle doğrulamak.
Node building172, floors171, live170, parts169, split168, loads161 ve Chromium mobile172, report172, mobile171, report171, panel161, balance161 geçti. İlk mobil beklenti değişmemiş R2 içindi. 65 cm kirişli modelin düğüm vektörleriyle tekrar doğrulandı. G −630,83, Q −92,36, G+Q −723,19 kN. Diğer testler çalıştırılmadı.

## v173 · G02 açık · Kat momentleri ve bina dengesi

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v172 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. moments173 global orijine göre Σ(M + r × F) kullanır. Tanım katı ve temel ayrı tutulur. Elle G (−19,19,7), G+Q (−25,23,8) kN·m elde edildi. 1 kN·m hata ve tekrarlı serbestlik yakalandı.
2. Aktif model → gravity118 → balance161 → moments173 → soilReport133. R1 ve R2 için NumPy ile aynı düğüm verilerinden fark ≤1e-9 kN·m. Çözücü yük farkı <9,1e-13, denge kalanı <1,68e-10 kN·m. Yük toleransı eksen başına 1e-8 × maks(1, |referans|), denge toleransı 1e-6 × maks(1, mutlak yük ve tepki momentleri). Bağımsız çözüm doğrulaması yapılmadı.
3. table173 ve TXT, G ve G+Q için global Mx, My, Mz yüklerini ve bina tepkilerini gösterir. Bu değerler kat kesit tesirleri değildir.

Yerel farklar base68.js, moments173-test.js, report173-test.py, mobile173-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz testi yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef orijin değişiminde moment dönüşümünü ve denge kalanını analitik örnekle sınamak.
Node moments173, building172, floors171, mom140, balance137, loads161 ve Chromium mobile173, report173, mobile172, report172, panel161, balance161 geçti. Mobil tablo satırları TXT ile eşleşti. Diğer testler çalıştırılmadı.

## v174 · G02 açık · Radye merkezine göre momentler

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v173 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. shift174 global O noktasından P noktasına M(P) = M(O) − OP × F dönüşümünü uygular. P=(1,−2,3) m için elle (−23,11,3) kN·m. Tepkide +1 kN X hatası (0,−3,−2) kN·m kalan üretti.
2. Aktif model → gravity118 → foundation133 → audit140 → moments173 → soilReport133. Radye merkezinin X,Y koordinatları ve yay kotu kullanıldı. R1/R2 G ve G+Q kat momentleri aynı düğüm verileriyle NumPy karşılaştırmasında 1e-9 kN·m içinde. Dönüştürülen yük farkı <1,37e-12 ve denge kalanı <4,70e-11 kN·m. Bağımsız çözüm doğrulaması yapılmadı.
3. table173 ayrı referans başlıkları ve kN·m birimiyle iki tablo grubu sunar. Merkez veya kot doğrulanmazsa uyarı verir.

Yerel farklar base68.js, shift174-test.js, report174-test.py, mobile174-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz testi yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef kat yük bileşkelerinin plandaki konumlarını hesaplamak ve momentlerle doğrulamak.
Node shift174, moments173, building172, floors171, mom140, balance137 ve Chromium mobile174, report174, mobile173, report173, mobile172, report172 geçti. Mobil tablolar ve TXT satırları eşleşti. Diğer testler çalıştırılmadı.

## v175 · G02 açık · Kat yük bileşkeleri

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v174 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. center175 global X = −My/Fz, Y = Mx/Fz. Düğüm momentleri dahil, Mz ayrı. Net yatay kuvvet veya sıfıra yakın Fz için eşik 1e-9 × maks(1, Σ|Fz|) kN. Elle −10 kN altında (2,3) m ve +5 kN·m ek momentle (2,2.5) m.
2. Aktif model → gravity118 → moments173 → centers175 → soilReport133. R1/R2 aynı düğüm verileriyle NumPy karşılaştırmasında 10 bileşke için moment farkı ≤1e-9 kN·m. Bağımsız çözüm doğrulaması yapılmadı.
3. panel175 → openPlan145 → mark175. Katlar için sarı hedef, temel için sayısal sonuç. Bunlar tanım katına ait statik yük bileşkeleridir. Kütle merkezi hesabı kapsam dışıdır.

Yerel farklar base68.js, center175-test.js, report175-test.py, mobile175-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz testi yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef aynı katta G ve G+Q bileşkelerini birlikte çizip aralarındaki mesafeyi koordinatlarla doğrulamak.
Node center175, shift174, moments173, building172, floors171, mom140 ve Chromium mobile175, report175, mobile174, report174, mobile173, report173 geçti. 8 plan geçişinde konum ve dönüş doğrulandı. Diğer testler çalıştırılmadı.

## v176 · G02 açık · G ve G+Q bileşkeleri

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı. Yerel v175 bütünlüğü geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazma yapılmadı.
1. pair176 aynı katın G+Q koordinatlarından G koordinatlarını çıkarır. Mesafe düzlemde Öklid uzaklığıdır. Geçersiz sonuç için işaret konmaz.
2. Aktif model → gravity118 → moments173 → centers175 → pairs176 → soilReport133. R1/R2 NumPy karşılaştırmasında ΔX, ΔY ve mesafe farkı ≤1e-12 m. Bağımsız çözüm doğrulaması yapılmadı.
3. panel175 → openPlan145 → mark176. Aynı katta iki nokta çakışsa da halka ve artı ayırt edilebilsin. Temel için sayısal sonuç. Statik yük bileşkeleri, kütle merkezi kapsam dışı.

Yerel farklar base68.js, pair176-test.js, report176-test.py, mobile176-test.py, minicad/index.html, README, AGENTS, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Fiziksel cihaz testi yapılmadı. Normatif kabul ve mühendis onayı açık, kesin tasarım kilitli. Sonraki hedef etkin kat kütle merkezi girdilerini denetlemek ve toplamları kütle matrisiyle doğrulamak.
Node pair176, center175, shift174, moments173, building172, floors171 ve Chromium mobile176, report176, mobile175, report175, mobile174, report174 geçti. Diğer testler çalıştırılmadı.

## v177 · G02 / BA07 açık · Eleman katına göre kütle merkezleri

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı, uzak v168. Yerel v176 SHA256 geçti. Git geçmişi ve ayrı manifesto yerelde yok. Uzak yazılmadı.
1. modal84 → foundation133 → balance161.types → mass177. Eleman katı üzerinden tam köşegenin X bileşeni bir kez sayılır. XYZ eşitliği, sıfır dönme kütlesi, DOF tekilliği ve toplam (bağıl 1e-9) aranır. Σ(m·r)/Σm için 4 t el hesabında (4,−1) m sapma sıfır.
2. report177 → soilReport133. R1/R2 temel dahil 54.426486 ve 66.693315 t. Aynı model Y köşegeni NumPy karşılaştırması ≤1e-9 t ve m. Bağımsız fiziksel model doğrulaması yok.
3. panel175 → openPlan145 → mark175. Kat satırı plana gider, temel sayısaldır. Düşey elemanların kayıt katı esas alındığından diyafram veya etkin modal kütle kabulü yapılamaz. Normatif kabul, fiziksel cihaz ve mühendis onayı açık. Kesin tasarım kilitli.
Yerel farklar base68.js, mass177-test.js, report177-test.py, mobile177-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Sonraki adım iki katlı modelde düğüm kotuna dağıtımı bağımsız el hesabıyla karşılaştırmak ve temel dahil kütle korunmasını göstermek.
Node mass177, pair176, center175, shift174, moments173, building172, floors171 ve Chromium mobile177, report177, mobile176, report176, mobile175, report175 geçti. Diğer testler çalıştırılmadı.

## v178 · G02 / BA07 açık · Gerçek düğüm kotları

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı, uzak v168. Yerel v177 SHA256 geçti. Git geçmişi ve ayrı manifesto yerelde yok. Uzak yazılmadı.
1. modal84 → foundation133 → balance161.types → mass177. Tam öteleme köşegeninde X kütlesini gerçek Z değerine göre bir kez say. Yakın kotları birleştirme. İki katlı el örneğinde varsayılan uç kütleleriyle −1, 2, 5 m kotlarında 5, 8, 4 t ve merkezler (0,0), (3,1.5), (−3,3) m. Sapma sıfır. Boş ara kotun merkezi tanımsız.
2. levels178 → soilReport133. R1/R2 temel dahil toplam farkları −7.11e−15 ve 0 t, bağıl sınır 1e−9. NumPy aynı model Y yönü üzerinden merkez ve kütle karşılaştırması ≤1e−9 m ve t. Bağımsız fiziksel model doğrulanmadı.
3. Temel teması → Düğüm kotlarına göre kütle. Ara kotlar grafik katı sayılmaz. Diyafram kabulü, fiziksel cihaz, normatif ve mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, levels178-test.js, report178-test.py, mobile178-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Sonraki hedef her kotun kaynağını eleman bazında açmak ve katkı toplamlarını kot satırıyla bağıl 1e−9 içinde doğrulamak.
Node levels178, mass177, pair176, center175, shift174, moments173, building172, floors171 ve Chromium mobile178, report178, mobile177, report177, mobile176, report176 geçti. Diğer testler çalıştırılmadı.

## v179 · G02 / BA07 açık · Kot kütlesine eleman katkıları

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı, uzak v168. Yerel v178 SHA256 geçti. Git geçmişi ve ayrı manifesto yerelde yok. Uzak yazılmadı.
1. modal84 → foundation133 → mass177 → parts179. Aynı elemanın aynı kottaki düğümlerini birleştir. Σm katkı farkı sınırı kot kütlesinin 1e−9 katı. 8 t el örneğinde 6, 1 ve 1 t için %75, %12.5 ve %12.5 sapma sıfır. Sıfır toplamda pay tanımsız.
2. levels178 → soilReport133. R1/R2 tam Y köşegeni üzerinden Python ile yeniden gruplamada her katkı farkı <1e−9 t. Aynı model kullanıldı, fiziksel model bağımsız doğrulanmadı.
3. Temel teması → Düğüm kotlarına göre kütle → kot satırı. Kayıt katını gerçek Z kotundan ayrı göster. Diyafram, fiziksel cihaz, normatif ve mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, parts179-test.js, report179-test.py, mobile179-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Sonraki hedef katkıdan kaynak elemana planda gitmek, dönüşte aynı kot ve eleman odağını korumak ve değişmiş modeli engellemek.
Node parts179, levels178, mass177, pair176, center175, shift174, moments173, building172, floors171 ve Chromium mobile179, report179, mobile178, report178, mobile177, report177 geçti. Diğer testler çalıştırılmadı.

## v180 · G02 / BA07 açık · Kütle katkısından plana

development e8359662771fe71701922ce855545d6a1af87364 doğrulandı, uzak v168. Yerel v179 SHA256 geçti. Git geçmişi ve ayrı manifesto yerelde yok. Uzak yazılmadı.
1. levels178 → parts179 → target180 → memberPlan165. Kot ile kaynak katını karıştırmamak için satır, anahtar ve plan nesnesi doğrulanır. Aynı ad, yanlış kot ve çift kimlik sınandı.
2. Temel teması → Düğüm kotlarına göre kütle → kot → katkı düğmesi. bind165 ve openPlan145 ile sarı vurgu, Z, ton ve pay. Sonuca dön ile aynı satır odağı.
3. Kaynak model kimliği açılışta, içerik ve analiz durumları planda da denetlenir. Hesap yöntemi değişmedi. Fiziksel cihaz, normatif ve bağımsız mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, target180-test.js, mobile180-test.py, stale180-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. Tekrarlı derleme SHA256 eşit. Sonraki hedef aynı elemanın tüm kotlardaki katkılarını toplamak ve eleman kütlesiyle bağıl 1e−9 içinde karşılaştırmak.
Node target180, resolve165, parts179, levels178, mass177, pair176, center175 ve Chromium stale180, mobile180, mobile179, report179, plan165, stale165 geçti. Diğer testler çalıştırılmadı.

## v181 · G02 açık · Tek işlemle statik ön inceleme

development başlangıcı e8359662771fe71701922ce855545d6a1af87364. Onaylı v180 aktarımı 7accc2ce642c13088d2a7ba492153b5d781776f2 doğrulandı. v168 korundu. Yerelde Git geçmişi ve ayrı manifesto yok. v181 yalnız yerelde.
1. Doğrulanmış form → modal84 etkin kesit → gravity118 G+Q → foundation133 G → denge, moment ve kütle → soilReport133. R1/R2 iki durum geçti. Yöntem ve toleranslar değişmedi.
2. Tek dokunuşla iki düşey çözüm, temel teması ve kütle özeti. R2 85 yay, TXT ve ekrandaki metin aynı.
3. Model değişince sonuç ve indirme kaldırılır. Modal çözüm, deprem ve betonarme kapsam dışı. Fiziksel cihaz ve bağımsız mühendislik doğrulaması yapılmadı. Tasarım kilitli.
Yerel farklar base68.js, static181-test.py, batch181-test.py, stale181-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef otomatik ön incelemede hatalı aşamayı ve kaynağını göstermek, eksik girişte çözüm başlatmamak.
Node target180, resolve165, parts179, levels178, mass177, pair176, center175 ve Chromium stale181, batch181, static181, mobile180, stale180, report179 geçti. Diğer testler çalıştırılmadı.

## v182 · G02 açık · Otomatik ön inceleme hata takibi

development 7accc2ce642c13088d2a7ba492153b5d781776f2 doğrulandı. Uzak v180. Yerel v181 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. Form → issues77 ve kullanıcı onayı. Veri kaynağı, E, eleman G ve onay eksik olduğunda dört odak hedefi ve sıfır modal84 çağrısı.
2. static181 → modal84 → gravity118 → foundation133 → denge → kütle → soilReport133. Yapay G+Q denge ve kütle hatalarında rapor çağrısı sıfır. Yöntem, katsayılar ve sayısal toleranslar değişmedi.
3. status182 çözüm sonrasında tamamlanan, başarısız ve çalıştırılmayan adımları ayırır. G+Q çözümüne enjekte edilen hata ve yeniden deneme. Deprem ve betonarme kapsam dışı. Fiziksel cihaz ve bağımsız mühendis doğrulaması yapılmadı. Tasarım kilitli.
Yerel farklar base68.js, steps182-test.js, inputs182-test.py, flow182-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef otomatik statik sonuçlardan kat ve eleman ayrıntısına ikinci çözüm olmadan ulaşmak ve model değişince kapatmak.
Node steps182, target180, resolve165, parts179, levels178, mass177, pair176 ve Chromium flow182 (test düzeltmesi sonrası), inputs182, pre77, stale181, batch181, static181, mobile180, report179 geçti. Diğer testler çalıştırılmadı.

## v183 · G02 açık · Otomatik statik sonuçların incelenmesi

development 7accc2ce642c13088d2a7ba492153b5d781776f2 doğrulandı. Uzak v180. Yerel v182 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. static181 → show181 → table171. R2 iki kat ve temel yükleri için G ve G+Q toplam iki gravity118 çağrısı.
2. table163 → bind165 → openPlan145. Her gruptan ilk elemanın kimliği ve görünürlüğü, sonuç kartına odak dönüşü sınandı. Rapor ve plan incelemesinde ek çözüm sayısı sıfır.
3. review131 ve show181 yalnız bağlı plan açıkken sonuçları korur. Model değişince vurgu, tablo ve indirme kaldırılır. Hesap yöntemi ve toleranslar değişmedi. Fiziksel cihaz, bağımsız mühendis doğrulaması ve normatif kabul açık. Tasarım kilitli.
Yerel farklar base68.js, floor183-test.py, plan183-test.py, stale183-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef G ve G+Q çubuk uç kuvvetlerini otomatik sonuçta tekrar çözmeden göstermek ve mevcut tekil çözümle karşılaştırmak.
Node steps182, target180, resolve165, parts179, levels178, mass177, pair176 ve Chromium stale183, plan183, floor183, flow182, inputs182, stale181, batch181, static181, mobile180 geçti. Diğer testler çalıştırılmadı.

## v184 · G02 açık · Otomatik kiriş ve kolon uç kuvvetleri

development 7accc2ce642c13088d2a7ba492153b5d781776f2 doğrulandı. Uzak v180. Yerel v183 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. static181 → frames184 → foundation133.ends → pair144. R1 8, R2 16 çubukta 12 yerel bileşen G ve G+Q ayrı çalıştırmaları ile mutlak 1e−9 kN veya kN·m içinde. Aynı motor, bağımsız fiziksel doğrulama yok.
2. panel184 yerel başlangıç ve bitiş tabloları. R2 iki gravity118 çağrısı, ek çözüm sıfır. Δ yalnız durum farkı. Tek başına Q veya tasarım zarfı kabul edilmez.
3. report144 → otomatik TXT. Başlangıç işareti ters, bitiş aynı. Hesap yöntemi değişmedi. Fiziksel cihaz, bağımsız mühendis ve normatif kabul açık. Tasarım kilitli.
Yerel farklar base68.js, steps182-test.js test modeli, forces184-test.py, table184-test.py, report184-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef otomatik uç tablosundan plan üzerindeki iki düğümü göstermek ve aynı karta ek çözüm olmadan dönmek.
Node ends144, steps182, target180, resolve165, parts179, levels178, mass177 ve Chromium report184, forces184, table184, stale183, plan183, flow182, inputs182, stale181, static181 geçti. report184 ve table184 başlık seçicisi düzeltildikten sonra tekrarlandı. Diğer testler çalıştırılmadı.

## v185 · G02 açık · Otomatik sonuçtan uç düğümlerine geçiş

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v184 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. static181 → panel184 → stations185 → nodes145. Her uç için tek kimlik, aynı eleman ve XYZ tam eşleşmesi aranır. Hatalı kot ve çift kayıt reddedildi.
2. focus145 → values146. R2 mobil kiriş ve kolonda A/B eksenel kuvvetleri G, G+Q ve Δ için dört ondalıkta tabloyla aynı. Ek gravity118 çağrısı sıfır. Dönüşte kart odağı ve rapor korunur.
3. Model değiştiğinde plan ve rapor geçersizleşir. Hesap yöntemi ve toleranslar değişmedi. Fiziksel cihaz, bağımsız mühendis ve normatif kabul açık. Tasarım kilitli.
Yerel farklar base68.js, stations185-test.js, plan185-test.py, stale185-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef otomatik uç sonuçlarını kat ve türle süzmek ve filtre değişiminde eski seçim taşınmadığını doğrulamak.
Node stations185, nodes145, values146, ends144, steps182, target180, resolve165 ve Chromium stale185, plan185, forces184, table184, report184, stale183, plan183, flow182 geçti. Diğer testler çalıştırılmadı.

## v186 · G02 açık · Kat ve türe göre uç kuvvetleri

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v185 SHA256 geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. static181 → panel184 → index186. Eleman kimliği ile yükün kayıt katı eşleşir. Aynı kat adı, çok parçalı kiriş, eksik ve çift kimlik sınandı.
2. filter186. R2 iki kat ve iki türde her seçim 4 çubuk, sıfırlama 16 çubuk. Eski kart kapanır. G ve G+Q dışında ek çözüm yok.
3. report144 → filtreli TXT. Ana rapor tüm çubukları içerir. Yöntem ve toleranslar değişmedi. Fiziksel cihaz, bağımsız mühendis ve normatif kabul açık. Tasarım kilitli.
Yerel farklar base68.js, filter186-test.js, mobile186-test.py, export186-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef seçilen bileşende en büyük mutlak uç değerini işareti, yük durumu ve eşzamanlı altı bileşenle göstermek ve ayrı taramayla karşılaştırmak.
Node filter186, stations185, nodes145, values146, ends144, steps182, target180, resolve165 ve Chromium export186, mobile186, stale185, plan185, forces184, table184, report184, flow182 geçti. Diğer testler çalıştırılmadı.

## v187 · G02 açık · Kritik yerel uç bileşeni

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v186 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. static181 → frames184 → peak187. G ve G+Q altında her iki uçta en büyük mutlak bileşenin işareti ve aynı altı değer tutulur. Eşitlikte liste sırasıyla ilk çubuk, A sonra B, G sonra G+Q. Δ taranmaz.
2. peakText187 → ana ve filtreli TXT. R1/R2 toplam 24 çubuk, 12 seçim. Ayrı çözüm çıktılarını Python ile taramada kimlikler aynı, altı değer mutlak 1e−9 kN veya kN·m içinde. Aynı motor kullanıldı. Fiziksel cihaz ve bağımsız model doğrulaması yapılmadı. Ara kesitler ve diğer birleşimler kapsam dışı. Tasarım kilitli.
3. panel184 → kritik uç özeti ve tablo hücresi. Filtre değişince vurgu temizlenir. Ek çözüm beklenmez.
Yerel farklar base68.js, peak187-test.js, scan187-test.py, mobile187-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef kritik uca tek dokunuşla gidip planda seçili yük, bileşen ve ucu tabloyla doğrulamak.
Node peak187, filter186, stations185, nodes145, values146, ends144, steps182, target180 ve Chromium mobile187, scan187, export186, mobile186, stale185, plan185, forces184, report184 geçti. Diğer testler çalıştırılmadı.

## v188 · G02 açık · Kritik ucu planda göster

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v187 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. static181 → frames184 → peak187 → selection188. Aynı uçtaki altı değer ve seçilen büyüklük eşleşmelidir. 24 sentetik seçim ve değiştirilmiş değerlerin reddi.
2. panel184 → focus145 → values146. R2 ikinci katta kiriş ve kolon için altı bileşenin uç, yük ve işaretli değeri özetle karşılaştırıldı. Mutlak fark <0.0001 kN veya kN·m. Ek gravity118 çağrısı sıfır.
3. Filtre değişiminden önceki seçim engellenir. Model değişiminde açık plan işaretleri ve rapor kaldırılır. Yalnız G ve G+Q yerel uç değerleri. Ara kesit, tam birleşim zarfı, fiziksel cihaz ve bağımsız mühendislik doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, selection188-test.js, plan188-test.py, stale188-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef kiriş açıklığındaki kritik kesitleri otomatik sonuçlara bağlamak ve açıklık momenti uçlardan büyük olan basit kirişle doğrulamak.
Node selection188, peak187, filter186, stations185, nodes145, values146, ends144, steps182 ve Chromium stale188, plan188, mobile187, scan187, export186, mobile186, stale185, plan185 geçti. Diğer testler çalıştırılmadı.

## v189 · G02 açık · Açıklık ve uçlarda kiriş kritik kesitleri

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v188 SHA256 geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. critical119 · basit mesnet, sabit EI, düzgün yayılı yük, analitik uç dönmeleri ±wL³/(24EI). L/2 noktasında wL²/8. 4 m ve 12 kN/m için 24, 5.7 m ve 7 kN/m için 28.42875 kN·m. Sapma ≤7.11e−15 kN·m, mutlak tolerans 1e−8. Tüm model çözümü doğrulanmadı.
2. static181 → spans189 → summary152 → peaks150 → TXT. R1/R2 toplam 12 kiriş ve 192 satırda seçilen değer ve aynı kesit bileşeni farkı <0.0001. Yalnız G ve G+Q, yerel My, Mz, Vy, Vz sınırları. Eşitlikte tek konum. Başarısız kiriş ayrıca belirtilir.
3. panel189 tek çözüm akışındaki sonuçları kullanır. Fiziksel cihaz, tam birleşim zarfı ve bağımsız mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, steps182-test.js, simple189-test.py, report189-test.py, mobile189-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef otomatik kritik kesit kartından planda gerçek kesit konumuna gidip mesafeyi ve dönüş odağını doğrulamak.
Node selection188, peak187, filter186, stations185, nodes145, values146, ends144, steps182 ve Chromium mobile189, report189, simple189, analytic119, plan188, stale188, scan187, export186, flow182 geçti. Diğer testler çalıştırılmadı.

## v190 · G02 açık · Kritik kesitin plandaki konumu

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v189 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. spans189 → chain120 → position190. Parça başlangıcına uzaklık ve x toplamı ile uçlar arası doğrusal XYZ hesabı mutlak 1e−7 m içinde aranır. 3-4-5 eğik parçada x=2.5 m, toplam 6.5 m, XYZ sapması sıfır.
2. panel189 → row153 → section154 → focus145. R2 ilk kirişte 16 kartın yük ve bileşenleri, görünür konum, mesafe ve işaretli değerleri doğrulandı. Yuvarlatılmış değer farkı <0.0001 m, kN veya kN·m. Ek çözüm yok.
3. Global XYZ gösterimi ve aynı kesitte bileşen değişimi. G ve G+Q ön incelemesi. Fiziksel cihaz, tam tasarım zarfı ve bağımsız mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, position190-test.js, plan190-test.py, stale190-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef aynı kirişin G ve G+Q kritik kesitlerini tek planda karşılaştırmak ve farklı konumlar ile çakışan konumları sınamak.
Node position190, selection188, peak187, filter186, stations185, nodes145, values146, ends144, steps182 ve Chromium stale190, plan190, mobile189, report189, simple189, plan188, stale188 geçti. Diğer testler çalıştırılmadı.

## v191 · G02 açık · İki kritik konumun karşılaştırılması

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v190 SHA256 geçti. Yerelde Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. spans189 → compare191 → same151 ve position190. Aynı eleman, bileşen ve sınır için kiriş boyunca |s(G+Q)−s(G)|. Ortak düğümde 0 m ve ayrı konumda 2 m el hesabı tam eşleşti. Eşit uç değerlerinde seçilmiş birer konum gösterilir.
2. panel189 → focus145 → draw150. R2 mobil ilk kirişte dört bileşen, iki sınır, G ve G+Q konumları ekran içinde, kart mesafe farkı <0.0001 m. Ek çözüm sıfır.
3. Ana TXT raporu ve model değişiminde geçersizleştirme. Fiziksel cihaz, tam tasarım zarfı ve bağımsız mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, compare191-test.js, plan191-test.py, report191-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef seçilen katın kritik kirişlerini otomatik sonuçlarda sıralamak ve her sınırı ayrı taramayla doğrulamak.
Node compare191, markers150, position190, selection188, peak187, filter186, stations185, nodes145, steps182 ve Chromium report191 (test kapanışı düzeltildikten sonra), plan191, analytic150, stale190, plan190, mobile189, report189, simple189 geçti. Diğer testler çalıştırılmadı.

## v192 · G02 açık · Kat bazında kritik kiriş sıralaması

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v191 SHA256 geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. spans189 → rank192. Minimum artan, maksimum azalan işaretli değerlerle sıralanır. Eşitlikte model sırası korunur.
2. floors192 → ana TXT. Eksik kiriş varsa ilgili kat sınırı verilmez. R1/R2 üç katta G ve G+Q, My, Mz, Vy, Vz, min ve maks için 48 seçim aynı sonuçlar üzerinde Python taramasıyla eşleşti. Bağımsız fiziksel model doğrulaması yapılmadı.
3. panel189 kat ve sıralama seçimi. Hesap motoru ve toleranslar değişmedi. Fiziksel cihaz, tam tasarım zarfı ve mühendis onayı açık. Tasarım kilitli.
Yerel farklar base68.js, rank192-test.js, report192-test.py, mobile192-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef katın yönetici kesitini doğrudan planda açmak ve yük, konum, bileşen ile rapor eşleşmesini doğrulamak.
Node rank192, compare191, markers150, position190, selection188, peak187, filter186, stations185, steps182 ve Chromium mobile192, report192, report191, plan191, stale190, plan190, mobile189, simple189 geçti. Diğer testler çalıştırılmadı.

## v193 · G02 açık · Katın kritik kiriş kesitinden plana

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v192 SHA256 geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. rank192 → leader193 → floors192. Aynı kat, işaretli min/maks, yük ve eleman kimliği aranır. Eşitlikte model sırası korunur. Eksik kiriş varsa kat sınırı gösterilmez.
2. panel189 → bindSection → focus145. R2 iki kat, dört bileşen, iki yük ve iki sınır için 32 seçimde kat ve TXT satırı eşleşti. Ek çözüm yok.
3. Altı eşzamanlı değer, eski seçim ve model değişimi kontrolü. G ve G+Q ön incelemesi. Fiziksel cihaz, tam tasarım zarfı ve bağımsız mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, leader193-test.js, plan193-test.py, stale193-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef G ve G+Q için katın kritik kirişinin değişip değişmediğini göstermek ve farklı kirişleri aynı kesit gibi değerlendirmemek.
Node leader193, rank192, compare191, markers150, position190, selection188, peak187, filter186, steps182 ve Chromium stale193, plan193, mobile192, report192, report191, plan191, stale190, plan190 geçti. Diğer testler çalıştırılmadı.

## v194 · G02 açık · Kritik kiriş değişimi

development 4a15364116a1e025d8b43f61fb9732204e3ea18c doğrulandı. Uzak v184. Yerel v193 SHA256 geçti. Yerel Git geçmişi ve ayrı manifesto yok. Uzak yazılmadı.
1. rank192 → leader193 → change194. G ve G+Q için eleman kimliğini, aynı kirişte başlangıçtan mesafeyi karşılaştır. Tam eşitlikte ilk elemanı göster ve kesin değişim yorumu verme.
2. static181 → floors192 → TXT. R1/R2 üç katta My, Mz, Vy, Vz için iki uç değerin kiriş, birim ve konumlarını Python ile satır bazında karşılaştır. Yeni mühendislik hesabı yok.
3. panel189 → bindSection → focus145. Diğer yükün kesitini planda aç. Fiziksel cihaz, tam tasarım zarfı ve bağımsız mühendis doğrulaması açık. Tasarım kilitli.
Yerel farklar base68.js, change194-test.js, report194-test.py, mobile194-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256. Sonraki hedef eşit kritik değerli tüm kirişleri seçebilmek. Kabul için iki eşit kiriş doğru katta ayrı ayrı açılmalı ve değişen modelde eski seçim engellenmeli.
Node change194, leader193, rank192, compare191, markers150, position190, selection188, peak187, steps182 ve Chromium mobile194, report194, stale193, plan193, mobile192, report192, report191 geçti. Diğer testler çalıştırılmadı.

## v195 · G02 açık · Eşit kritik kirişler

development 4a15364116a1e025d8b43f61fb9732204e3ea18c, uzak v184. Yerel v194 bütünlüğü geçti, geçmiş ve ayrı manifesto yoktu. Yerel başlangıç 54b9ab7, uzakla birleştirilmedi.
1. rank192 → leader193 aynı kat, yük, bileşen ve uç için tam eşit değerleri toplar. Yuvarlama ile yaklaşık eşit olanları katmaz. Kimlik uyuşmazlığında durur.
2. static181 → floors192 ve change194 her eşit kirişin değer, birim, kimlik ve konumunu TXT rapora taşır. Üç kirişli sentetik tabloda 32/32 satır sayısı, kimlik kontrolleri geçti.
3. panel189 → bindSection → focus145. R2 modelinde sıralama eşitliği testte yapay olarak zorlandı. 12/12 mobil Chromium geçişinde gerçek kesit kimliği, kat, yük ve dönüş odağı eşleşti. Eski seçim reddedildi.
Yerel farklar base68.js, ties195-test.js, mobile195-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Hesap yöntemi değişmedi. G ve G+Q ön incelemesi. Fiziksel cihaz ve bağımsız mühendis onayı açık, tasarım kilitli. Sonraki adım gerçek çözümde eşitlik üreten simetrik modelle plan ve rapor kimliklerinin birebir doğrulanması.
Node ties195, change194, leader193, rank192, compare191, markers150, position190, selection188, peak187, steps182 ve Chromium mobile195, mobile194, report194, stale193, plan193, mobile192, report192, report191 geçti. Diğer testler çalıştırılmadı.
Kullanıcı onaylı v195 aktarımı · development tabanı 4a15364116a1e025d8b43f61fb9732204e3ea18c · Etkin klasör MiniCad-v195/.

## v196 · G02 açık · Sayısal olarak yakın kritik kirişler

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel v195 SHA256 uzak paketle eşleşti. Ayrı manifesto yok. Uzak yazılmadı.
1. static181 → leader193. Tam eşitlik ve ham uç değişmez. Fark sıfırdan büyük ve 1e-12 × max(1, |uç|) sınırını aşmıyorsa yalnız gösterimde ≈ kullan. Bu bir yönetmelik toleransı değildir.
2. change194 → floors192. TXT içinde fark ve birim. R1 ve R2 için Python ile üç kat, 24 satır. R1 G Vz maksimumları 7,5 kN değerinden en çok 3,06e-13 kN ayrıldı (test sınırı 1e-10). Tam eşitlik bu çözümde görülmedi.
3. panel189 → bindSection. R2 simetrik modelin gerçek form çözümünde iki katta G ve G+Q yakın Vz uçları rapor, plan, geri dönüş ve değişiklik engeliyle sınandı. İlk test kiriş adındaki ayracı yanlış okudu, düzeltilip geçti.
Yerel farklar base68.js, near196-test.js, report196-test.py, mobile196-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Fiziksel cihaz, bağımsız çözüm ve mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef seçilen katın mesnet tepkileriyle düşey dengeyi incelemek. Kabul için G ve G+Q yüklerinin ayrı denge farkını bağımsız toplamla doğrula.
Node near196, ties195, change194, leader193, rank192, compare191, markers150, position190, selection188, peak187, steps182 ve Chromium mobile196, report196, mobile195, mobile194, report194, stale193, plan193, mobile192, report192, report191 geçti. Diğer testler çalıştırılmadı.

## v197 · G02 açık · Kat düşey dengesi

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v196 9c04270 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. gravity118 → transfer197. Kayıtlı eleman katına göre düşey serbestliklerde yük vektörü + kısıt tepkisi + temas yayı. Yukarı pozitif kN. Aynı binada birbirini götüren iki kat hatası testte yakalandı.
2. static181 → report197. G ve G+Q için mutlak fark 1e-6 × max(1, |yük|, |net bağlantı|, |yay|) kN sınırını aşarsa ön inceleme durur. Sayısal kontrol, yönetmelik toleransı değildir. Sabit referans yüklerden ayrı toplamla R1/R2 kontrolü 1e-8 kN içinde. En büyük artık R1 6,24e-11 ve R2 4,37e-11 kN.
3. panel197. R2 dokunmatik Chromium testi iki kat ve temel seçiminde indirilen TXT ile eşleşti. Ek çözüm yok, girdi değişince sonuç silindi.
Yerel farklar base68.js, steps182-test.js, transfer197-test.js, report197-test.py, mobile197-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Net bağlantı toplamı tekil kolon doğrulaması sağlamaz. R1 G kolon alt uç toplamı yaklaşık 162,61 kN, kat yük büyüklüğü 173,03 kN. Sonraki adım 10,42 kN farkı çubuk, kabuk ve kısıt katkıları üzerinden izlemek ve dengeyi bağımsız doğrulamak. Fiziksel cihaz ve mühendis onayı açık, tasarım kilitli.
Node transfer197, loads161, building172, steps182, ends144, near196, ties195 ve Chromium mobile197, report197, static181, batch181, stale181, balance161, report172, mobile196 geçti. Diğer testler çalıştırılmadı.

## v198 · G02 açık · Kolon alt ucu ve temel tepkisi

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v197 f0ebc80 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. gravity118 → transfer62vRecover → column198. Düşey, aşağıdan yukarı tanımlı kolonların alt düğümünde alan bağlantısı, ara bağlantı ve diğer kısıtların katsayı × çarpan toplamları. Net tepkiyle fark sınırı 1e-6 × max(1, |net|) kN. Uç farkı ayrı tutulur.
2. report198. R1 G için bağımsız ara katkı −(60+65,0275)×0,25/3 = −10,41895833 kN. Temel bağlantısı 173,0275 kN, alt uç 162,60854167 kN. R1 ve R2 G ve G+Q için temel bağlantıları toplamı üst yapı yük büyüklüğüyle 1e-8 kN içinde eşleşti. R2 ilk denemede eksen tam eşitliği nedeniyle dışlandı. Düşey eksen kontrolünde 1e-12 tolerans kullanıldı.
3. panel198. R2 mobil Chromium yük seçimi, TXT uyumu ve model değişikliği kontrolü. Ayrıştırma başarısızlığı ayrıca gösterilir.
Yerel farklar base68.js, column198-test.js, report198-test.py, mobile198-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Hesap motoru değiştirilmedi. Tam bağımsız model doğrulaması, fiziksel cihaz ve mühendis onayı açık. Tasarım kilitli. Sonraki hedef ara bağlantı katkılarını kaynak kirişlere ayırmak ve her kolonda toplamlarını doğrulamak.
Node column198, transfer197, loads161, building172, steps182, ends144, near196, ties195 ve Chromium mobile198, report198, mobile197, report197, static181, batch181, stale181, balance161 geçti. Diğer testler çalıştırılmadı.

## v199 · G02 açık · Kirişlerden kolon alt düğümüne katkılar

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v198 e9b86e1 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. gravity118 → column198 → sources199. Alan bağlantılı düşey kolonların ara bağlantılarında kiriş düğümü ve kolon kimliğini izle. Kiriş Z tepkisi × kolon/kiriş kısıt katsayısı oranı. Tekil kaynak bulunamazsa ayrıştırma hatası göster. Kolon ara toplamı sınırı 1e-8 × max(1, |ara toplam|) kN.
2. lines199 → TXT. R1 ve R2, G ve G+Q toplam 32 katkı satırı. Python ile kot oranı kontrolü 1e-8 kN içinde. R1 G simetrik uç başına −125,0275/8 × 0,25/3 = −1,30236979 kN. Bu değer yalnız alt düğüm payıdır.
3. panel199. R2 form çözümünde dört kolon filtresi, indirilen rapor, ek çözüm sayısı ve girdi değişimi kontrolü.
Yerel farklar base68.js, sources199-test.js, mobile199-test.py, report199-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Hesap yöntemi değişmedi. Tam model doğrulaması, fiziksel cihaz ve mühendis onayı açık. Tasarım kilitli. Sonraki hedef aynı bağlantının üst düğüm payını da göstermek ve iki payın kiriş tepkisiyle dengesini sınamak.
Node sources199, column198, transfer197, loads161, building172, steps182, ends144 ve Chromium mobile199, report199, mobile198, report198, mobile197, report197, static181, batch181, stale181 geçti. Diğer testler çalıştırılmadı.

## v200 · G02 açık · Alt ve üst düğüm payları

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v199 016bf83 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. gravity118 → sources199 → joint200. Alan bağlantılı düşey kolonun aynı ara bağlantı denklemindeki iki Z katsayısını kiriş katsayısına oranla. Kiriş tepkisi + alt pay + üst pay. Sınırlar 1e-8 × max(1, |kiriş tepkisi|) kN ve normalize katsayılar toplamı için 1e-10. Sıfır kuvvette yanlış katsayı testi geçti.
2. lines199 → text200 → TXT. R1/R2 G ve G+Q toplam 32 satır. Üst payın kot oranıyla ayrı hesabı 1e-8 kN içinde. En büyük düşey artık R1 1,78e-15, R2 7,11e-15 kN.
3. panel199. Kolon ve yük durumuna göre denge sayıları, kontrol dışı satır ve hata gösterimi. R2 Chromium filtreleri ve rapor karşılaştırması.
Yerel farklar base68.js, joint200-test.js, mobile200-test.py, report200-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Kısıt denklemi iç tutarlılık kontrolüdür. Tek başına yük yolunu veya birleşim dayanımını doğrulamaz. Fiziksel cihaz ve mühendis onayı açık. Tasarım kilitli. Sonraki hedef seçilen satırdan kaynak kiriş ve kolonun planda açılması, kimlik ve eski sonuç engelinin sınanması.
Node joint200, sources199, column198, transfer197, loads161, building172, steps182, ends144 ve Chromium mobile200, report200, mobile199, report199, mobile198, report198, mobile197, report197, static181, stale181 geçti. Diğer testler çalıştırılmadı.

## v201 · G02 açık · Bağlantı satırından kalıp planına

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v200 479c89b SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. lines199 → target201. Eleman türü, kimlik ve düğüm eşleşmesi tekil değilse geçiş reddedilir. Aynı isim ve belirsizlik test edildi.
2. panel199 → buttons201 → stations185 → focus145. R2 dokunmatik Chromium testinde iki kiriş, G ve G+Q, kiriş ucu ve iki kolon düğümü için 12 geçiş. İlk testte rapor ayracı düzeltildi. Kimlik, yük, geri odak ve ek çözüm olmaması kontrol edildi.
3. Bağlantı durumu filtresi. Eski satırın tıklanması ve plan açıkken modelin değişmesi sınandı.
Yerel farklar base68.js, target201-test.js, mobile201-test.py, stale201-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Hesap değişmedi. Fiziksel cihaz ve bağımsız mühendis onayı açık. Tasarım kilitli. Sonraki hedef bağlantı başına kiriş ve kolon düğüm kotlarını raporda göstermek ve ara kot oranını geometriden doğrulamak.
Node target201, joint200, sources199, column198, transfer197, steps182, ends144, selection188 ve Chromium stale201, mobile201, mobile200, report200, mobile199, report199, plan185, stale181 geçti. Diğer testler çalıştırılmadı.

## v202 · G02 açık · Ara bağlantı kotları

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v201 810f861 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. sources199 → geometry202. Düşey kolonun ara bağlantısında alt pay (üst kot − kiriş kotu)/boy, üst pay (kiriş kotu − alt kot)/boy. İşaretli kısıt katsayıları ile bu payların toplamlarının en büyük mutlak değeri için sayısal sınır 1e-10. Ters katsayılar, negatif kot, sıfır boy ve eksik veri denendi.
2. lines199 → text202. TXT satırında üç Z kotu (m), geometrik paylar ve katsayı sapması. Python ile R1 ve R2 referans kotları ve 32 satır denetlendi. En büyük sapma 4,45e-16 altında.
3. panel199 → status202. R2 mobil Chromium rapor eşleşmesi ve ayrı yapay hatalı/eksik örneklerde filtre sınandı.
Yerel farklar base68.js, geometry202-test.js, mobile202-test.py, report202-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Kontrol aynı analitik modelin düğüm koordinatlarına dayanır. Fiziksel cihaz ve bağımsız mühendis onayı açık. Tasarım kilitli. Sonraki hedef düğüm kotunu aktif modeldeki kat yüksekliği ve kiriş derinliğiyle karşılaştırmak. Kabul için farklı derinlikte iki kirişte ve değiştirilmiş kotta doğrulama gerekir.
Node geometry202, target201, joint200, sources199, column198, transfer197, steps182, ends144 ve Chromium mobile202, report202, stale201, mobile201, mobile200, report200, mobile199, report199, static181, stale181 geçti. Diğer testler çalıştırılmadı.

## v203 · G02 açık · Proje kotu karşılaştırması

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v202 138f4fa SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. sources199 → project203. Aktif proje datum ve zemin katından kat yüksekliklerini topla. Kolon için taban ve tavan, kiriş için tavan eksi yarı kesit yüksekliği. cm → m. Eleman anahtarı kat, sıra ve kimlikle doğrulanır. Bodrum, üst kat, yanlış kimlik ve 1 cm ötelenme sınandı.
2. lines199 → text203. Beklenen üç kot, kiriş yüksekliği ve en büyük mutlak fark. Sayısal eşik 1e-7 m. İki sentetik modelde aynı katta 50 ve 65 cm kirişler, G ve G+Q için 32 satırda en büyük fark 0 m.
3. panel199 → status202. Proje kotu denetimi filtreye dahil. R2 mobil rapor ve yapay 1 cm ortak ötelenme örneği. Eski mobile202 testinin yapay verisine proje bilgisi eklendi.
Yerel farklar base68.js, project203-test.js, mobile203-test.py, report203-test.py, mobile202-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Kapsam alan bağlantılı düşey kolonlardaki ara kiriş kayıtları. Bağımsız mühendis onayı ve fiziksel cihaz testi açık. Kesin tasarım kilitli. Sonraki hedef eksik bağlantıları görünür kılmak için proje kiriş uçları ile rapora alınan uçların kapsamını karşılaştırmak. Uygulanmaz ve eksik ayrı sayılmalı.
Node project203, geometry202, target201, joint200, sources199, column198, transfer197, steps182, ends144 ve Chromium mobile203, report203, mobile202, report202, stale201, mobile201, mobile200, report200, static181, stale181 geçti. Diğer testler çalıştırılmadı.

## v204 · G02 açık · Kiriş uç kayıtları

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v203 5f2d9a2 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. Aktif proje → coverage204 → chain120. Kiriş başına iki dış uç, eleman ve düğüm kimliğiyle düşey kısıt ve G/G+Q kayıt karşılaştırması. Birim testinde bölünmüş kiriş, eksik kayıt ve serbest uç adayı ayrıldı.
2. static181 → summary204 → TXT. R1 ve R2 toplam 24 uç, 16 eşleşme ve 8 üst kat ucu alan bağlantılı kolon kontrolü dışında. Kimlik ve sayı farkı sıfır.
3. panel204. Mobil Chromium durum filtresi, indirilen TXT, ek çözüm ve değişiklik sonrası sonuç temizliği.
Yerel farklar base68.js, steps182-test.js, coverage204-test.js, mobile204-test.py, report204-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Yalnız ön inceleme sonuç üretirse gösterilir. Eşleşme kayıt varlığıdır. Mesnet yeterliliği, dayanım veya bütün yük yolunu doğrulamaz. Fiziksel cihaz ve bağımsız mühendis onayı açık, tasarım kilitli. Sonraki hedef üst kat kolonlarının bağlantılarını alan bağlantısı gerektirmeden ayrı izlemek. R2 üst kat sekiz uçta kaynak düğüm doğrulanmalı.
Node coverage204, project203, geometry202, target201, joint200, sources199, column198, transfer197, steps182 ve Chromium mobile204, report204, mobile203, report203, mobile201, static181, batch181, stale181 geçti. Diğer testler çalıştırılmadı.

## v205 · G02 açık · Dolaylı kolon bağlantıları

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v204 2fe23a5 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. gravity118 → column198 → sources199. Alan bağlantısı olmayan düşey kolonların ara bağlantılarını ayrı topla. Temel tepkisi toplamına katma. Birim testinde sıfır yük, bozuk denge ve doğrudan kolon ayrımı sınandı.
2. coverage204 → upperLines205. İlk denemede rapor değişken kapsamı düzeltildi. R1 ve R2 toplam 24 uç eşleşti. R2 üst katın 8 ucunda G ve G+Q için 16 satır. Python ile 3,30 / 5,85 / 6,10 m kotları ve 0,25/2,80 alt payı kontrol edildi. Farklar 1e-8 m ve 1e-8 kN altında.
3. panel205 → buttons201. R2 mobil Chromium iki yük, altı plan geçişi, yük ve kat kimliği, geri odak ve ek çözüm olmaması geçti.
Yerel farklar base68.js, upper205-test.js, report205-test.py, mobile205-test.py, mobile204 ve report199/200/202/203/204 kapsam beklentileri, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Eşleşme iki yükün kayıt varlığıdır. Kolon sürekliliği ve birleşim dayanımı doğrulanmadı. Fiziksel cihaz ve mühendis onayı açık, tasarım kilitli. Sonraki hedef üst kolonun alt kattaki taşıyıcıyla bağlantısını izlemek ve düşey süreksizliği ayırmak.
Node upper205, coverage204, project203, geometry202, target201, joint200, sources199, column198, transfer197, steps182 ve Chromium mobile205, report205, mobile204, report204, report203, report202, report200, report199, report198, mobile201, stale181 geçti. Diğer testler çalıştırılmadı.

## v206 · G02 açık · Katlar arası kolon bağlantıları

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v205 c60fb7b SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. static181 → continuity206. Komşu kat kolonlarının uç koordinatları arasındaki 3B mesafe ≤ 1e-7 m ve tekil eşleşme aranır. Üç öteleme (m), üç dönme (rad), sıfır sağ taraf ve zıt katsayı kontrolü. Ters işaret, eksik Rz ve 1 cm kaçıklık testleri geçti.
2. summary206 → TXT. R1 tek kat, R2 3,30 m kotunda dört çift ve 24 kısıt. Beklenen kimliklerden sapma yok. R2 kontrol kopyasından dönme denklemleri çıkarılınca 12 eksik kısıt saptandı.
3. panel206 → focus145. R2 filtre, indirilen rapor, üst ve alt uç geçişleri, odak, ek çözüm sayısı ve değişiklik sonrası sonuç temizliği.
Yerel farklar base68.js, steps182-test.js, continuity206-test.js, mobile206-test.py, report206-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Yalnız ön inceleme sonuç üretirse gösterilir. Doğrudan eşleşme bulunmaması tek başına süreksizlik kanıtı değildir. Eksantrik, kiriş ve perde aktarımları, fiziksel cihaz ve mühendis onayı açık. Kesin tasarım kilitli. Sırada doğrudan eşleşen düğümlerin G ve G+Q altında düşey kuvvet katkılarını ayırmak ve denge farkını bağımsız toplamla sınamak var.
Node continuity206, upper205, coverage204, project203, geometry202, target201, joint200, sources199, column198, transfer197, steps182 ve Chromium mobile206, report206, mobile205, report205, mobile204, report204, static181, batch181, stale181 geçti. Diğer testler çalıştırılmadı.

## v207 · G02 açık · Katlar arası düşey kuvvetler

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v206 dfeea56 SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. gravity118 → forces207 → pair207. Z serbestliğinde doğrudan kolon kısıtı ve diğer kısıt katkıları, katsayı × çarpan olarak ayrılır. Karşılıklı kuvvet toplamı ve iki uçtaki katkı toplamı eksi net tepki ayrı değerlendirilir. Her artık için sınır 1e-8 × max(1, ilgili kuvvet büyüklükleri) kN. İşaret, eksik veri ve birbirini götüren iki hata sınandı.
2. continuity206 → line207 → TXT. R1 tek kat. R2 dört üst kolonda G 157,29 ve G+Q 180,97 kN. Referans toplamlarından sapma 5e-12 kN altında. Python toplamları ve sekiz yük satırında en büyük artık 2,39e-12 kN.
3. panel206 → focus145. R2 mobil Chromium seçili yük, plan, TXT, çözüm sayısı ve sonuç geçersizleştirme denetimi.
Yerel farklar base68.js, pair207-test.js, mobile207-test.py, report207-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Çarpanlar aynı çözümün tepkilerinden elde edilir. Bu tutarlılık kontrolü bağımsız yapı çözümü veya birleşim dayanımı onayı değildir. Fiziksel cihaz ve mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef kat bazında doğrudan aktarım toplamını üst kat yükleriyle karşılaştırmak ve diğer yük yolları varsa farkı ayrı göstermek.
Node pair207, continuity206, upper205, coverage204, project203, geometry202, joint200, sources199, column198, transfer197, steps182 ve Chromium mobile207, report207, mobile206, report206, mobile205, report205, static181, batch181, stale181 geçti. Diğer testler çalıştırılmadı.

## v208 · G02 açık · Kat sınırında düşey aktarım

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v207 7c999cf SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. transfer197 ve continuity206 → cuts208. Seçilen kat ve üzeri için aşağı yöndeki yük, yukarı net bağlantı ve yay toplamları. Yalnız sınırdaki doğrulanan kolon çiftleri doğrudan katkı sayılır. Sayısal eşik 1e-6 × max(1, mutlak toplamlar) kN. Üç katlı yapay sayısal testte 100 − 80 = 15 + 5 kN ve denge artığı sıfır. Eksik veri ve bozuk denge ayrıldı.
2. static181 → text208. R1 tek kat uygulanmaz. R2 G 157,29 ve G+Q 180,97 kN için Python toplam kontrolü. Kolon farkı en çok 4,58e-12 kN, denge artığı en çok 2,85e-14 kN. Test sınırı 1e-8 kN.
3. panel208. Mobil Chromium R2 iki yük satırı, indirilen TXT, çözüm sayısı ve model değişikliği kontrolü.
Yerel farklar base68.js, steps182-test.js, cuts208-test.js, mobile208-test.py, report208-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Kalan katkı diğer yük yollarıyla doğrulanmamış kolonları birlikte içerebilir. Fiziksel cihaz ve mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef kalan katkıyı kat sınırından geçen kısıt türlerine göre ayrıştırmak ve net tepki ile karşılaştırmak.
report197-test.py satır seçimi düzeltildi. Node cuts208, pair207, continuity206, upper205, coverage204, project203, geometry202, joint200, sources199, column198, transfer197, steps182 ve Chromium mobile208, report208, mobile207, report207, mobile206, report206, report197, static181, batch181, stale181 geçti. Diğer testler çalıştırılmadı.

## v209 · G02 açık · Sınırdan geçen düşey kısıt kuvvetleri

development 42c52cdd7bef366d487270b7623ee312a0cde10e, uzak v195. Yerel başlangıç v208 da6833f SHA256 geçti. Ayrı manifesto yok. Uzak yazılmadı.
1. transfer62vRecover → crossings209. Çubuk ve kabuk düğümlerinin eleman katlarına göre sınırı geçen Z kısıtlarında üst taraftaki katsayı × çarpan toplamını tür bazında ayır. Üç katlı yapay testte 80 + 20 kN ve 10 + 20 kN. Kat içi 999 kN dışarıda. Net toplam değişmeden 2 kN karşılıklı hata yakalandı.
2. cuts208 → reconcile209 → lines209. Net tepki farkı ve her denklemin iki tarafındaki kuvvet toplamlarının mutlak değerleri toplamı için v208 sayısal sınırı. R1 tek kat. R2 dört kolon bağlantısı G 157,29 ve G+Q 180,97 kN. En büyük net fark 4,55e-12 kN altında, karşılıklı fark 0 kN.
3. panel208. Mobil Chromium yük satırları, indirilen TXT ve girdi değişikliği.
Yerel farklar base68.js, crossings209-test.js, mobile209-test.py, report209-test.py, minicad/index.html, AGENTS, README, ana plan, açık konular, devir, sürüm, plan/ISLER ve G01, SHA256SUMS. İki derleme aynı SHA256.
Kontrol aynı çözümden türetilir. Karma taşıyıcıların gerçek çözümü, fiziksel cihaz ve mühendis onayı açık. Kesin tasarım kilitli. Sonraki hedef karma modelde kat sınırındaki kolon dışı kısıtların eleman kimliklerini gösterip toplamlarını doğrulamak.
Node crossings209, cuts208, pair207, continuity206, upper205, coverage204, project203, geometry202, joint200, sources199, column198, transfer197, steps182 ve Chromium mobile209, report209, mobile208, report208, mobile207, report207, report197, static181, batch181, stale181 geçti. Diğer testler çalıştırılmadı.
Kullanıcı onaylı v209 aktarımı · development tabanı 42c52cdd7bef366d487270b7623ee312a0cde10e · Etkin klasör MiniCad-v209/.

## v210 · G02 açık · Kat sınırında eleman katkıları
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · Yerel v210, GitHub v209. base68.js → minicad/index.html, elements210-test.js, mobile210-test.py, AGENTS.md, plan ve devir belgeleri, SHA256SUMS yenilendi.
1. Kısıt terimleri kat ve eleman kimliğine bağlandı. Sentetik kabuk −20/+8/+12 kN, sapma 0.
2. Üst ve alt taraf ayrı toplandı. Birbirini götüren 2 kN hata ve tekrar saptandı. Kat sınırı toleransı kullanıldı.
3. static181 → Kat sınırında düşey aktarım → Eleman katkıları ve metin raporu. R2 G/G+Q 157,29/180,97 kN, sapma <1e-8 kN. İki çözüm ve değişiklikte geçersizleştirme korundu.
Node elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 ve Chromium mobile210 report209 geçti. Diğer testler çalıştırılmadı. Aynı çözümün iç denetimi. Fiziksel cihaz, normatif ve bağımsız mühendis kabulü açık, kesin tasarım kilitli. Sırada karma perde-kolon modelinde bağımsız serbest cisim dengesiyle her sınırın tolerans içinde doğrulanması var.

## v211 · G02 açık · Deneysel karma kat dengesi
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210 ve v211 yerelde. GitHub v209. base68.js → minicad/index.html, mixed211-test.py, AGENTS.md, plan ve devir belgeleri, SHA256SUMS.
1. wallTrial69 → wallReport69 → mixed211. Kat ve üstünü serbest cisim alarak tüm düşey bağlantı tepkilerini topladık. İç bağlantılar toplamda sadeleşir.
2. W2 ve W3 için bağımsız hacim ve alan hesabı. Yalnız sentetik deneyde perde ve döşeme yüzlerine ek G ve Q uygulanır. G+Q ve 1.4G+1.6Q için 6 karşılaştırma geçti. En büyük net fark 8,51e-11 kN altında, test sınırı 1e-7 kN. Ekranda bağıl 1e-6, en az 1e-6 kN.
3. panel211 kat ve eleman dökümü, 2 kN hata testi geçti. Chromium mixed211 wall69 mobile210 report209 ve Node elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Toplam denge tekil dağılımı kanıtlamaz. Normal etkin kesit akışı perdeleri kapsamıyor. Kesin tasarım, normatif ve mühendis kabulü kilitli. Sonraki adım simetrik karma modelde karşılıklı eleman tepkilerinin eşitliğini bağıl 1e-6 içinde sınamak.

## v212 · G02 açık · Simetrik karma model
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–212 yerel, GitHub v209. base68.js → minicad/index.html, symmetry212-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. wallTrial69 → mixed211 → boundary212. Kat içi tepkileri ayırmak için sınırı geçen kısıtların üst kuvvetleri toplandı.
2. Simetrik W2 deneyinde G+Q ve 1.4G+1.6Q altında iki perde ve iki kolon bağlantısının çift farkları <1e-10 kN, bağıl sınır 1e-6. Toplam fark sınırı 1e-7 kN. Karma iki ve üç kat regresyonu geçti.
3. panel211 ayrı kesit dökümü. Chromium symmetry212 mixed211 wall69 mobile210 report209 ve Node elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
G+Q perde başına 111 kN, kendi yüzey yüküne eşit. Simetri doğru yük paylaşımını kanıtlamaz. Sonraki deney yalnız döşeme yükünü değiştirip perde ve kolon artışlarını karşılaştırmalı. Artış toplamı ek yükle bağıl 1e-6 içinde uyuşmalı ve sıfır perde katkısının bağlantı nedeni incelenmeli. Normatif ve bağımsız kabul açık, kesin tasarım kilitli.

## v213 · G02 açık · Döşeme yükü artışı
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–213 yerel, GitHub v209. base68.js → minicad/index.html, slab213-test.py, links213-test.js, AGENTS.md, plan, devir ve SHA256SUMS.
1. Simetrik W2 üst katında iki 3,70 × 3,70 m döşemeye +1 kN/m² Q. G+Q ve 1.4G+1.6Q artışları 27,38 ve 43,808 kN. İki kolon eşit pay aldı. Farklar <1e-7 kN. Perde başına artış <4e-11 kN. Bu test mevcut açığı gösteriyor, doğru paylaşım kabulü değildir.
2. wallTrial69 → mixed211 → wallLinks213. Üst kattaki iki perde için aynı kat düşey kısıtlarında döşemeye yol yok. Dolaylı rijitlik etkileri kapsam dışı.
3. panel211 otomatik açılan uyarı. Chromium slab213 symmetry212 mixed211 wall69 mobile210 report209 ve Node links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Çözücü değişmedi. Sonraki adım perde üst kenarı ve kiriş bağlantı adaylarının neden elendiğini düğüm bazında incelemek. Doğrulanmış temas için bağımsız rijitlik modeliyle yük payı ve bağıl 1e-6 denge aranmalı. Normatif ve bağımsız mühendis kabulü açık, kesin tasarım kilitli.

## v214 · G02 açık · Çakışan perde ve kolon uçları
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–214 yerel, GitHub v209. build.py, base68.js → minicad/index.html, cap214-test.py, endpoints214-test.js, AGENTS.md, plan, devir ve SHA256SUMS.
1. W2 üst perde 6,20 m, kiriş ekseni 5,95 m. Dağıtılmış aday yok. Doğrudan kiriş bağlantısının elenme nedeni henüz kesinleşmedi.
2. Ayrı deney düğmesi → wallTrial69 → cap214 → mixed211. Aynı kat ve belgeli düşey örtüşmede iki farklı kolon üstü ile çakışan perde uçlarında yalnız düşey öteleme eşitliği. Rijit hareket ve rank kontrolleri korundu.
3. +1 kN/m² döşeme Q artışında G+Q ve 1.4G+1.6Q için perde başına 5,450853 ve 8,721364 kN, kolon bağlantısı başına 8,239147 ve 13,182636 kN. Toplam ve simetri farkı <1e-7 kN. Chromium cap214 slab213 symmetry212 mixed211 wall69 mobile210 report209 ve Node endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler, düğmeye doğrudan dokunma ve fiziksel cihaz denenmedi.
Normal çözüm değişmedi. Bağımsız rijitlik modeliyle pay ve ağ yakınsaması incelenmeli. Bağıl denge <1e-6 gerekli, tek başına yetersiz. Sürekli kiriş bağlantısı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v215 · G02 açık · Ağ hassasiyeti
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–215 yerel, GitHub v209. base68.js → minicad/index.html, mesh215-test.py, panel215-test.py, compare215-test.js, endpoints214-test.js, AGENTS.md, plan, devir ve SHA256SUMS.
1. W2 döşeme artışında 200/150/100 cm G+Q perde toplamları 10,901705 / 10,897430 / 10,819138 kN. Altı toplam farkı <1e-7 kN. mesh215 simetri BAŞARISIZ. 150 cm G+Q ve 1.4G+1.6Q çift farkları kolon 0,006661 / 0,010658 kN, perde 0,000147 / 0,000236 kN. Bağıl sınır 1e-6. Dört sapma testte açık bırakıldı.
2. compare215 kat, birleşim, bağlantı ve kimlik eşleştirmesi. İki farklı E ile basit eksenel paralel yayda cap214 kısıt çözümü ve EA/L pay farkı <1e-10 kN. Tam W2 modeli bağımsız doğrulanmadı.
3. wallTrial69 → mixed211 → panel215. 200 → 100 cm, 280 → 592 düğüm. Chromium panel215 cap214 slab213 symmetry212 mixed211 wall69 mobile210 report209 ve Node compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sırada 150 cm ağda eş düğüm, üçgen ve yük simetrisi incelenecek. Tüm çiftler bağıl 1e-6 içinde olmalı. Yakınsama, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v216 · G02 açık · Ağ simetrisi
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–216 yerel, GitHub v209. build.py → minicad/index.html, topology216-test.py, flip216-test.js, AGENTS.md, plan, devir ve SHA256SUMS.
1. W2 150 cm ağında 180° döndürünce 4 döşemede 32 üçgen eşleşmedi. Perde ve radye eşleşti.
2. meshImprove köşegen seçiminde yuvarlama belirsizliğini en kısa kenara göre açıya dönüştürdük. 200/150/100 cm ağlarda tüm üçgenler ve kabuk düğüm G/Q toplamları (1e-6 kN) eşleşti. mesh215 özgün bağıl 1e-6 sınırıyla geçti. 150 cm iki birleşimde en büyük çift farkı 6,36e-10 kN altında. G+Q perde artış toplamı 10,901254 kN.
3. Üç ölçekte gerçek iyileşme ve korunan kenar sınandı. Node flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 ve Chromium worker topology216 mesh215 panel215 cap214 slab213 symmetry212 mixed211 wall69 mobile210 report209 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sırada farklı açıklık ve asimetrik yükte aynalanmış iki modelin düşey tepkilerini bağıl 1e-6 ile karşılaştırmak var. Tam modelde yük dağılımının bağımsız doğrulaması, yakınsama, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v217 · G02 açık · Tek döşemenin yük etkisi
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–217 yerel, GitHub v209. base68.js → minicad/index.html, mirror217-test.py, changes217-test.js, panel217-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. 350/450 cm açıklık ve aynası, 200 ve 150 cm ağ. Üst dar panelde +1 kN/m² Q. G+Q ve 1.4G+1.6Q toplam artışı 11,84 ve 18,944 kN. Bağımsız alan hesabına fark <1e-7 kN. 16 eşleşmede bağıl fark <1e-6.
2. changes217 kat, birleşim, grup ve kimlikle işaretli tepki farklarını toplar. 150 cm G+Q uzak perde −0,371944 kN değişim gösterdi. Bu tek başına çekme anlamına gelmez.
3. panel217 → wallTrial69 → mixed211. Geçici yük, seçim ve eski sonuç testleri geçti. Chromium panel217 mirror217 panel215 cap214 slab213 mixed211 ve Node changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım kat sınırlarında düşey yükün moment dengesini kuvvet kolları ve bağlantı momentleriyle bağımsız sınamak. Bağıl hedef 1e-6. Tam modelde dağılım, yakınsama, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v218 · G02 açık · Kat sınırında moment dengesi
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–218 yerel, GitHub v209. base68.js → minicad/index.html, moment218-test.js, mirror218-test.py, panel218-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. wallTrial69 → mixed211 → moment218. Üst serbest cisimde global orijine göre r × F + M. Üç eksenli elle hesap, 1 kN·m hata ve yinelenen serbestlik sınandı. Her eksende bağıl 1e-6, alt sınır 1e-6 kN·m.
2. Aynalanan W2 üst döşeme yükü 11,84 kN, ağırlık merkezi x=1,75 veya 6,25 m ve y=2 m. G+Q ve 1.4G+1.6Q, 150 ve 200 cm ağlar. 24 karşılaştırmada en büyük fark 5,513e-10 kN·m altında, sınır 1e-6 kN·m.
3. panel211 yük, tepki, toplam ve tolerans gösterir. Başarısız denge deney karşılaştırmalarını durdurur. Chromium mirror218 panel218 panel217 panel215 cap214 slab213 symmetry212 wall69 ve Node moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım yatay kuvvet artıklarını da denetleyip moment dengesini ikinci bir referans noktasında bağıl 1e-6 ile sınamak. Tekil eleman dağılımı, yakınsama, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v219 · G02 açık · Kat noktasında denge
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–219 yerel, GitHub v209. base68.js → minicad/index.html, balance219-test.js, panel219-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. wallTrial69 → mixed211 → balance219. Üç eksende kuvvet, kat düğüm sınırlarının plan merkezi ve en alt kotta moment. Elle hesap, 2 kN hata, öteleme ve net kuvveti sıfır 4 kN·m hata testi geçti.
2. M(P)=M(O)−OP×F yük ve tepkide ayrı denetlendi. G+Q ve 1.4G+1.6Q W2/W3 altı satırda azami kuvvet artığı <2,15e-9 kN, moment artığı <1,27e-8 kN·m, taşıma farkı <6,37e-12 kN·m. Bağıl 1e-6 ve mutlak taban 1e-6. Aynı çözümün iç kontrolü.
3. panel211 referans, eksen, yük, tepki, toplam, sınır ve moment taşıma farkını gösterir. Başarısız satır karşılaştırmayı engeller. Chromium panel219 mirror218 panel217 panel215 cap214 slab213 symmetry212 wall69 ve Node balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım sentetik yatay yük altında kat kesmesini ve devrilme momentini bağımsız kuvvet ve kol toplamlarıyla bağıl 1e-6 içinde doğrulamak. Deprem ve rüzgâr çözümü, tam model dağılımı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v220 · G02 açık · Yatay birim yük
development 9fd18885b733f4895d86df4608266c2ceeb46c4a · v210–220 yerel, GitHub v209. base68.js → minicad/index.html, unit220-test.js, lateral220-test.py, panel220-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. unit220 ilk katın üzerindeki her katta +X veya +Y yönünde 1 kN yükü kolon üst düğümlerine eşit dağıtır. Eksik kat ve geçersiz yön reddedildi.
2. static181 → lateral220 → contact61rSolve → moment218 ve balance219. Etkin kesit modelinde (G+Q+yatay) − (G+Q) kısıt tepkileri. R2 ve R5, 10 sınır/yön kontrolünde bağımsız toplam kuvvet ve kuvvet kolu hesabına farklar <9e-12 kN ve <7e-11 kN·m. Test sınırı 1e-6.
3. panel220 yön değişimi ve model geçersizleştirmesi. Chromium panel220 lateral220 batch181 stale181 static181 mobile210 report209 panel219 ve Node unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sırada eksantrik yatay yük altında kat burulma momentini kuvvet × dışmerkezlik ile 1e-6 kN·m içinde sınamak var. Bu deney deprem ve rüzgâr hesabı değildir. Perdeli etkin kesit, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.
Kullanıcı onaylı v210–v220 aktarımı · development tabanı 9fd18885b733f4895d86df4608266c2ceeb46c4a · Etkin klasör MiniCad-v220/. Önceki sürüm işaretçileri tarihsel kayıttır.

## v221 · G02 açık · Dışmerkezli birim yük
development ec42e885a2bf110de15cd6d975b747f87ae2c903 · v221 yerel, GitHub v220. base68.js → minicad/index.html, weights221-test.js, torsion221-test.py, panel221-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. weights221 eşit dağılımdan seçilen uç kolon çizgisine yük aktarır. Her üst katta 1 kN korunur. Aritmetik ortalamadan enine kayma ve toplam test farkı <1e-12. Ters yük gerektiren kayma reddedilir.
2. static181 → lateral220 → balance219. R2 ve R5, +X/+Y, −25/0/+25 cm. Simetrik katlarda 30 sınır karşılaştırması. MZ tepki = +V·e (+X) veya −V·e (+Y), V pozitif yük büyüklüğü. En büyük sapma <1,13e-11 kN·m, sınır 1e-6. Kesme ve devrilme denetlendi.
3. panel220 cm girişi ve MZ tepkisi. Chromium panel221 torsion221 panel220 lateral220 batch181 stale181 static181 mobile210 report209 panel219 ve Node weights221 unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım düzensiz planda her katın fiili yük merkezi ve kesit referansı arasındaki kolu gösterip MZ değerini bağımsız toplamla 1e-6 kN·m içinde doğrulamak. Deney yönetmelik dışmerkezliği veya deprem tasarımı değildir. Normatif ve mühendis kabulü açık, kesin tasarım kilitli.

## v222 · G02 açık · Düzensiz planda moment kolu
development ec42e885a2bf110de15cd6d975b747f87ae2c903 · v221–222 yerel, GitHub v220. base68.js → minicad/index.html, center222-test.js, irregular222-test.py, panel222-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. unit220 → center222. Uygulanan yatay kuvvetlerle ağırlıklandırılmış konum, toplam ve kaydırma denetlendi. Kütle veya rijitlik merkezi değildir.
2. lateral220 her kesitte üst katların kuvvet × kol toplamından beklenen MZ tepkisini denetler. İki katlı L plan, 8 kolon, merkez 3,0625 m, referans 3,5 m. İki yönde −25/0/+25 cm altı bağımsız karşılaştırmada sapma <1,28e-12 kN·m. Sınır 1e-6 kN·m.
3. panel220 yük merkezleri, gerçek kollar ve çözüm farkı. Chromium panel222 irregular222 torsion221 lateral220 batch181 stale181 static181 panel219 ve Node center222 weights221 unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım kat planı değişen yapıda farklı yük merkezleriyle birikimli MZ ve kat kesmesini bağımsız toplamla 1e-6 kN·m ve 1e-6 kN içinde sınamak. Yönetmelik deprem hesabı ve mühendis kabulü açık. Kesin tasarım kilitli.

## v223 · G02 açık · Geri çekilen üst katta birikimli tepkiler
development ec42e885a2bf110de15cd6d975b747f87ae2c903 · v221–223 yerel, GitHub v220. base68.js → minicad/index.html, cumulative223-test.js, setback223-test.py, panel223-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. cumulative223 aynı kesit referansıyla çatıdan aşağı kesme ve MZ katkılarını toplar. Ters işaretli moment, değişen referans ve yanlış kat sırası sınandı.
2. lateral220 üç katlı L plan ve tek açıklıklı üst kat. X/Y, −25/0/+25 cm, iki sınır, 12 bağımsız karşılaştırma. En büyük sapma <8,53e-13 kN ve <5,45e-12 kN·m. Her ikisi için mutlak sınır 1e-6.
3. panel220 katkı, birikimli değer ve kesme farkı gösterir. Chromium panel223 setback223 irregular222 panel222 torsion221 lateral220 batch181 stale181 static181 ve Node cumulative223 center222 weights221 unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım değişken kat yüklerini deneysel olarak sınamak. Eşit olmayan kuvvetlerde kesme ve moment sapması 1e-6 kN ve 1e-6 kN·m içinde olmalı. Deprem tasarımı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v224 · G02 açık · Kat bazında yatay kuvvet
development ec42e885a2bf110de15cd6d975b747f87ae2c903 · v221–224 yerel, GitHub v220. base68.js → minicad/index.html, loads224-test.js, profile224-test.py, panel224-test.py, panel221/222-test.py alan seçicileri, AGENTS.md, plan, devir ve SHA256SUMS.
1. unit220 ve cumulative223 kat kuvvetleri kN. Varsayılan 1, tekil sıfır serbest, tümü sıfır, negatif ve eksik girişler reddedilir. Deney değerleri projeye yazılmaz.
2. static181 → lateral220. Geri çekilen üst kat, X ve Y, 25 cm, (2,5), (0,3), (4,0) kN profilleri, 12 kesit. Bağımsız toplamla azami kesme farkı <7,05e-13 kN, MZ <7,76e-12 ve devrilme <2,41e-12 kN·m. Test sınırı 1e-6.
3. panel220 giriş, geçersizleştirme ve düzeltme. Chromium panel224 profile224 panel223 panel222 panel221 panel220 torsion221 setback223 lateral220 batch181 stale181 static181 ve Node loads224 cumulative223 center222 weights221 unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım ters yönlü yatay yüklerde kesme ve moment işaretlerini bağımsız toplamla 1e-6 kN ve 1e-6 kN·m içinde sınamak. Deprem ve rüzgâr tasarımı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v225 · G02 açık · Ters yatay yükler
development ec42e885a2bf110de15cd6d975b747f87ae2c903 · v221–225 yerel, GitHub v220. base68.js → minicad/index.html, sign225-test.js, reverse225-test.py, panel225-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. unit220 ve cumulative223 ortak yön işaretini kuvvete uygular. Dışmerkezlik global eksende sabit. sign225 kuvvet tersleme, merkez ve geçersiz yön geçti.
2. static181 → lateral220 her yönü yeniden çözer. Üst katı daralan üç kat, −X/−Y, 25 cm, (2,5), (0,3), (4,0) kN. 12 karşılaştırmada kesme <3,83e-12 kN, MZ <5,62e-12 ve devrilme <1,19e-11 kN·m sapma. Sınır 1e-6.
3. panel220 yön seçimi ve eski sonuç temizleme. Chromium panel225 reverse225 profile224 panel224 panel223 panel222 panel221 panel220 torsion221 setback223 lateral220 batch181 stale181 static181 ve Node sign225 loads224 cumulative223 center222 weights221 unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım dört yönün tek işlemde çözümü ve kat bazında işaretli uç değerler. Her yönün tekil çözümüyle 1e-6 kN ve 1e-6 kN·m içinde eşleşmeli. Deprem ve rüzgâr tasarımı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v226 · G02 açık · Dört yönü çöz
development ec42e885a2bf110de15cd6d975b747f87ae2c903 · v221–226 yerel, GitHub v220. base68.js → minicad/index.html, envelope226-test.js, batch226-test.py, panel226-test.py, panel220–225 tekil düğme seçicileri, AGENTS.md, plan, devir ve SHA256SUMS.
1. envelope226 VX/VY/MX/MY/MZ işaretli alt ve üst değerler, mutlak tepeye 1e-6 kN veya kN·m yakın yönler. Eksik, dengesiz ve sonlu olmayan veri reddedildi.
2. static181 → solve226 → lateral220. İki sınır × beş bileşen × dört yön, tekil çözümle 40 fark sıfır. Aynı çözücüyle iş akışı kontrolüdür.
3. panel220 → render226. Mobil dokunma, iptal ve boş giriş geçti. Chromium panel226 batch226 panel225 panel224 panel223 panel222 panel221 panel220 reverse225 profile224 batch181 stale181 static181 ve Node envelope226 sign225 loads224 cumulative223 center222 weights221 unit220 balance219 moment218 changes217 flip216 compare215 endpoints214 links213 elements210 crossings209 cuts208 pair207 continuity206 upper205 coverage204 project203 geometry202 joint200 sources199 column198 transfer197 steps182 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım dört yön özetini yükler, dışmerkezlik ve kat referanslarıyla ön inceleme raporuna bağlamak. Ekran ve rapor satırları eşleşmeli, değişen girdide eski özet aktarılmamalı. Deprem ve rüzgâr tasarımı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.
Kullanıcı onaylı v221–v226 aktarımı · development tabanı ec42e885a2bf110de15cd6d975b747f87ae2c903 · Etkin klasör MiniCad-v226/. Önceki sürüm işaretçileri tarihsel kayıttır.

## v227 · G02 açık · Dört yönlü deney raporu
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · v227 yerel, GitHub v226. base68.js → minicad/index.html, report227-test.js, report227-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. solve226 → report227 ile kat yükü, dışmerkezlik, XYZ referansı ve beş bileşende dört işaretli değer ve kritik yönler korunur.
2. show181 → panel220 → review131 ile yalnız tam çözüm eklenir. 2+5 kN için −7 kN, TXT ve ekran aynı.
3. Girdi değişiminde açık rapor kapanır. 3+5 kN için −8 kN, sapma gösterilen hassasiyette sıfır. Boş kayma ve model değişimi geçti. Chromium report227 panel226 batch226 panel225 panel224 batch181 stale181 static181 mobile210 report209 ve 29 Node testi geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım dört yön deneyini toplu ön inceleme formuna seçenek olarak bağlamak. Tek çalıştırmada aynı rapor üretilmeli, eksik yön açıkça belirtilmeli. Deprem ve rüzgâr tasarımı, normatif ve mühendis kabulü açık. Kesin tasarım kilitli.

## v228 · G02 açık · Tek çalıştırmada dört yön
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227 ve v228 bekliyor. base68.js → minicad/index.html, inputs228-test.js, auto228-test.py, AGENTS.md, plan ve devir kayıtları, SHA256SUMS.
1. Giriş kontrolü ve isteğe bağlı geçici deney yükleri. Eski akışı korumak için başlangıçta kapalı.
2. static181 → solve226 → report227 → show181. Başlatma hatası giderildi. 2+5 kN için −7 kN, gösterilen sapma sıfır. Elle ve toplu rapor aynı.
3. Ön kontrol hatalı alana gider. Değişiklik eski raporu kaldırır, sınırı aşan kaymada +X hatası sonucu engeller. 30 Node testi ve Chromium auto228 report227 panel226 batch226 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım dört yönün ilerleme durumlarını ayrı göstermek. Hata halinde tamamlanan, başarısız ve çalıştırılmayan yönler ayrılmalı. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v229 · G02 açık · Yön bazında ilerleme
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–229 bekliyor. base68.js → minicad/index.html, progress229-test.js, auto229-test.py, manual229-test.py, AGENTS.md, plan, devir, SHA256SUMS.
1. solve226 → values229 her yönün kat kapsamı, denge ve sonlu tepkilerini sonraki yöne geçmeden kontrol eder. Dört hata sırası geçti.
2. Toplu akışta status229 ilerleme ve sonucu gösterir. +X sınır hatasında kalan üç yön çalıştırılmadı.
3. panel220 elle çalıştırmada sentetik +Y hatasında iki tamamlandı, bir başarısız, bir çalıştırılmadı. Girdi değişiminde eski durum silindi. 31 Node ve Chromium manual229 auto229 auto228 report227 panel226 batch226 batch181 stale181 static181 geçti. Beklenen durumlarla fark yok. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım uzun çözümlerde yönler arasında durdurma. İptal sonrası kısmi rapor çıkmamalı, yeni çözüm aynı girdilerle tekrar başlatılabilmeli. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v230 · G02 açık · Dört yönü durdurma
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–230 bekliyor. base68.js → minicad/index.html, stop230-test.js, auto230-test.py, manual230-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. solve226 dört yönün her birinden önce durabilir. Sürmekte olan tek yön hesabı kesilmez. Kısmi sonuç aktarılmaz.
2. Toplu run230 aynı girişlerle baştan çalıştı. 2+5 kN için −7 kN, gösterilen sapma sıfır.
3. Elle yeniden başlatma ve değişen girdide temizleme geçti. manual229 ilk denemede geç etkinleşme buldu. Bekleme 180 ms yerine 100 ms yapıldı. 32 Node ve Chromium manual230 auto230 manual229 auto229 auto228 report227 panel226 batch226 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım yatay deney girdilerini isteğe bağlı form taslağına bağlamak. Kat kimliği veya model değişirse eski yükler uygulanmamalı. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v231 · G02 açık · Yatay deney taslağı
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–231 bekliyor. base68.js → minicad/index.html, draft231-test.js, form231-test.py, draft78-test.py (onay alanı etiketi), AGENTS.md, plan, devir, SHA256SUMS.
1. draft78 → trial231 proje, model, kat sırası ve kimliğini kontrol eder. Eski taslakta deney kapalıdır.
2. Seçili toplu deney girdileri tarayıcı taslağına girer. Geçersiz kayıt önceki taslağı korur. Geri alma boş girdiyi de korur.
3. Yenileme → geri yükleme → yeniden onay → static181 → run230 → report227. −2,5 cm ve 2+5 kN için −7 kN, gösterilen sapma sıfır. Kat adı değişince yükleme reddedildi. 33 Node ve Chromium form231 draft78 auto230 manual230 auto229 auto228 report227 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım raporda yatay girdilerin kaynağını göstermek. Taslaktan alınan, elle değiştirilen ve başlangıç değerleri kat bazında ayrılmalı. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v232 · G02 açık · Yatay girdilerin kaynağı
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–232 bekliyor. base68.js → minicad/index.html, sources232-test.js, draft232-test.py, report227-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. report227 başlangıç, elle giriş, taslak ve bilinmeyen kaynağı ayırır. Başlangıç değerleri deney girdileridir.
2. track232 → toplu çözüm → rapor. Taslaktan alınan ilk yükü elle değiştirince yalnız bu alanın etiketi değişti. 3+5 kN için −8 kN, gösterilen sapma sıfır.
3. panel220 yeniden çözümde kat kaynaklarını korudu, düzenlenen dışmerkezlik elle giriş oldu. TXT ekranla aynı. 34 Node ve Chromium draft232 report227 auto229 form231 draft78 auto230 manual230 auto228 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım ön kontrolde kat yükü kaynaklarını ve toplamını göstermek. Rapordaki değerler ve kaynaklarla eşleşmeli, geçersiz girdide toplam gösterilmemeli. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v233 · G02 açık · Yatay yük ön kontrolü
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–233 bekliyor. base68.js → minicad/index.html, summary233-test.js, preview233-test.py, pre77-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. inputs228 → summary233 toplamı her yön için ayrı gösterir. Ondalık değer, sıfır kat yükü ve taşma kontrolü geçti.
2. Ön kontrol ve report227 aynı satırları üretir. 3+5 kN için 8 kN, sapma sıfır.
3. Boş girdide toplam, değişen modelde özet ve onay kaldırıldı. pre77 eski alan sırası nedeniyle ilk çalışmada başarısız oldu, etiketle seçim sonrası geçti. 35 Node ve Chromium preview233 pre77 draft232 report227 auto229 form231 draft78 auto230 auto228 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım dışmerkezlik sınırını ön kontrolde doğrulamak. Her yüklü katta X ve Y doğrultularının izin verdiği aralık çözücüyle eşleşmeli. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v234 · G02 açık · Geometrik dışmerkezlik sınırları
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–234 bekliyor. base68.js → minicad/index.html, limits234-test.js, bounds234-test.py, auto229-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. groups234 → limits234 → weights221. Kolon üst uçlarının enine koordinat uçları ile aritmetik ortalama farkı, oran toleransı 1e-12. Yüksüz kat ortak aralığı daraltmaz. Asimetrik sentetik örnek ±200 cm, sapma sıfır.
2. Onaylı ağ ön kontrolünde her kat ve yük yönü için cm sınırı ve ortak aralık gösterilir. İki katlı örnekte ±175 cm.
3. static181 → modal84 ön yük çözümünden önce sınırı denetler. 175,01 cm girişinde dört yön çalıştırılmadı, 175 cm ile tamamlandı. 36 Node ve Chromium bounds234 preview233 auto229 auto228 pre77 draft232 report227 form231 auto230 batch226 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım sınırları ve belirleyici katı deney raporuna eklemek. Ön kontrol ve TXT aynı aralığı vermeli. Geometrik kontrol deneysel yük dağıtımı içindir. Deprem, rüzgâr, normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v235 · G02 açık · Belirleyici kat ve yönler
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–235 bekliyor. base68.js → minicad/index.html, governing235-test.js, report235-test.py, bounds234-test.py, AGENTS.md, plan, devir ve SHA256SUMS.
1. limits234 alt ve üst sınırı ayrı belirler. Eşitlik toleransı metre cinsinden 1e-12 × max(1, |sınır|). Sentetik −200 cm A ve +200 cm B, sapma sıfır.
2. static181 → bounds235 → report227. Ön kontrol, ekran ve TXT yedi satırda eşleşti.
3. render226 sonuç paneli ve elle çözüm. İkinci yük sıfırlanınca ±175 cm yerini −306,25 … 393,75 cm aralığına bıraktı. 37 Node ve Chromium report235 bounds234 preview233 auto229 auto228 draft232 report227 form231 auto230 manual230 panel226 batch226 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım deneyde katlara verilen yatay yüklerin toplamıyla dört yönün taban kesmesini raporda karşılaştırmak. İşaretli fark ve tolerans görünmeli, dengesiz sonuç aktarılmamalı. Geometrik sınırlar deney yükleri içindir. Normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

## v236 · G02 açık · Dört yön taban kesme dengesi
development 5301acc37a4ce7b3d37f574f9ba84fa299797793 · GitHub v226, yerel v227–236 bekliyor. base68.js → minicad/index.html, shear236-test.js, reject236-test.py, progress229, stop230, report227, sources232 ve report235 testleri, AGENTS.md, plan, devir ve SHA256SUMS.
1. solve226 → shear236 kat yüklerinin işaretli toplamı + ilk kat kesit tepkisi. Mevcut sayısal tolerans 1e-6 kN. Sıfır yüklü kat ve dört işaret kontrolü geçti.
2. report227 → balance236 bozulmuş −Y tepkisini reddetti.
3. render226 ve TXT aynı. 3+5 kN için en büyük mutlak fark 6,154e-12 kN altında. +Y tepkisinde 0,01 kN sentetik hata sonraki yönü durdurdu. 38 Node ve Chromium report235 reject236 bounds234 preview233 auto229 draft232 report227 auto230 manual230 panel226 batch226 batch181 stale181 static181 geçti. Diğer testler ve fiziksel cihaz çalıştırılmadı.
Sonraki adım kat yükü ve düşey kollarından beklenen devrilme momentini her yönde kesit momentiyle karşılaştırmak. İşaret ve referans aynı olmalı. Normatif ve bağımsız mühendis kabulü açık. Kesin tasarım kilitli.

Kullanıcı onaylı v227–v236 aktarımı · development tabanı 5301acc37a4ce7b3d37f574f9ba84fa299797793 · Etkin klasör MiniCad-v236/ · G02 açık. 38 Node testi, derleme ve plan kontrolü tekrar geçti. v236 için önceki 14 Chromium testi geçerli. Kesin tasarım kilitli. Sıradaki iş dört yönde devrilme momenti dengesi.
