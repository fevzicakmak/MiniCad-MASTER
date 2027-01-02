# Devir ve kaldığımız nokta — 15.12.2026
**Aktif kaynak:** `v69j-vertical-review/index.html`; modül ve build aynı klasörde. `01_Guncel_Uygulama/index.html` aynı baytlar. Son sürüm kaydı `Son_Teknik_Surum_Kaydi.md`. `v69j` önceki zarf aşaması; `v69j-story` sonraki tam ağırlık aşaması. Geriye giderek önceki adımları tekrarlama. Otomasyonun yeni sürümü varsa doğrulanmış dosya, test ve kaynak karşılaştırması yap; sadece sürüm adına güvenme.

Önceki statik kayıt: altı referans model / 24 statik durum, 52 kat-durum ve 416 uç çifti. 9 olumsuz girdi testi; mobil Chromium panel kaydı. Statik ikinci mertebe göstergeleri deneysel; hiçbiri gerçek projede uygulanmış βII değildir. Önceki 24 arayüz kesme ve 12 yön zarf denetimleri mevcuttur. Test kayıtları `v69j-story/tests.json`, `safety.json`, `live-panel.json` ve `v69j` kayıtlarıdır.

Yeni kayıt: `v69j-modal-story/tests.json` 24 modal durum/52 kat-durum; 9/9 negatif ve panel testi. Dört öteleme ortalaması ayrı, βII uygulanmadı.

Yeni kayıt: `v69j-irregularity/tests.json` 6 model/48 statik çözüm; 22 birim/sınır testi; B3 yalnız geometrik tarama, modal ölçek uygulanmadı.

**Bir sonraki iş:** normatif ortalama ve gerçek kat aidiyeti, mod yeterliliği, B3 topoloji, A2/A3/B1, gerçek periyot ve taban kesmesi. Özel düşey deprem, dayanım fazlalığı/kapasite, işaretli eşzamanlı birleşimler, betonarme tasarımına güvenli aktarım sırasını takip et. Doğrulanmamış sonuçları kilitli tut. Yeni modüle ancak bu aşamanın açık teknik işleri kapanınca geç.

## Yeni sohbette veya geliştiricide kullanılacak devir talimatı
MiniCad MASTER deposunun README, MASTER_PLAN, TALIMATLAR, ACIK_KONULAR ve bu devir dosyasını oku. Aktif kodun SHA-256 değerini ve son commit/testleri doğrula. Geçmiş sürümleri ve kaynakları koru. Yeni bir alt aşama geliştirmek için önce kaynak araştırması, gerçek kod değişikliği, bağımsız hesap/negatif test, mevcut regresyon ve sürüm kaydı yap. Ara onay isteme; eksik kaynak varsa yanlış varsayım oluşturma. Gerçek mühendis onayı ve Apple hukukî onayları kullanıcıya aittir. Başarısız ve yapılmayan testler raporlanmalı. Yeni sürüm tamamlanınca README/plan/devir/manifesto izlenebilirliğini güncelle, sürüm paketi ve Git commit oluştur. Kullanıcıya gerçek test ve depo durumu bildir.

Yeni kayıt: `v69j-period/tests.json`, 12 Rayleigh çözümü; 27 birim testi. A2/A3/B1 beyanlı ön denetim, kütle bandı fiziksel doğrulanmadı; T ve R aktarılmadı. Sonraki adım modal hakim periyot ve model aidiyeti/bağlantı doğrulaması.

## v0.69j-topology
6 model/60 mod, 19 birim testi; fiziksel bant kütle merkezi ve MPC bağlantı tanısı. Gerçek bina tabanı, B3 ve modal ölçek aktarımı açık. Canlı panel süre sınırında kaldı. `python v69j-topology/build.py`, `python v69j-topology/test.py`, `python v69j-topology/live.py`.

Güncel kaynak: v69j-upper-scale/index.html; modül ve testler aynı klasörde. Önce 4/6 X+ testini tamamla, diğer yön/işaretleri ve mod kapsamını kontrol et; gerçek bina tabanı ve tasarım kilitlerini koru. Son_Teknik_Surum_Kaydi.md ve MASTER_PLAN.md yol haritası. Yerel Git nesneleri bu oturumda erişilebilir değildi; bu ZIP'i MASTER üzerine aktar.

## v0.69j-convergence
Aktif kaynak `v69j-convergence/index.html`. 10/16 mod önek tanısı, her bileşen sınıfının tepe değeri ile normalize fark; yakın mod ve sıfır referans uyarıları. Kalan durumlar için `run-matrix.py`. Kesin tasarım kilidini kaldırma. Son_Teknik_Surum_Kaydi.md güncel durum kaydıdır.

## v0.69j-vertical — güncel devir
Aktif uygulama `v69j-vertical/index.html` (aynı dosya `01_Guncel_Uygulama/index.html`). `v69j-vertical/build.py` ve `module.js` ile yeniden üret. 25 birim testi, 7 global düşey çözüm ve 6452 istasyon kontrolü; sonuçlar `v69j-vertical/summary.json`. Önce yerel mod seçimi, 4.4.3.1 otomatik mesnet/eleman kapsamı, yeterlilik ve güvenli birleşimleri tamamla; ardından kapasite tasarımı. Gerçek proje tasarım kilitleri korunacak.

## v0.69j-vertical-local — güncel devir
Aktif kaynak `v69j-vertical-local/index.html` (aynısı `01_Guncel_Uygulama/index.html`). `python v69j-vertical-local/build.py` ve `python v69j-vertical-local/test.py` (NumPy, SciPy, Playwright). 24 birim testi, 12 yerel kiriş senaryosu, 720 istasyon, 2160 bileşen. Yalıtılmış ideal mesnetli tanı; gerçek model eleman/mesnet, kütle, aktarma/eğik kolon, yeterlilik ve yük birleşimi açık. Tasarım kilitlerini koru. Sonraki aşamada bağlı model ve güvenli birleşim aktarımı; ardından kapasite tasarımı. ZIP güncellemesi, Git commit veya uzaktan aktarım değildir.

## v0.69j-vertical-coupled — güncel devir
Aktif kaynak `v69j-vertical-coupled/index.html` (aynısı `01_Guncel_Uygulama/index.html`). `build.py`, `test.py`, `regression.py`, `summary.json`, `previous-local-regression.json`. Önce gerçek 3B analitik ağ ve kütle/mesnet doğrulaması, yerel yeterlilik ve güvenli birleşim kayıtları; ardından kapasite. Tasarım kilitleri korunacak. ZIP güncellemesi, Git commit veya uzaktan aktarım değildir.

## v0.69j-vertical-integration
Aktif proje global Z modal tanı ve fiziksel eleman/ağ/istasyon eşleştirmesi eklendi. 6 referans, 3 sentetik aktif model ve 17 birim/sınıflama testi. Gerçek yerel 3B alt ağ, mesnet empedansı, yerel yeterlilik, tasarım birleşimleri ve RC aktarımı açık; tasarım kilitli. GitHub aktarımı yok. Ayrıntı: v69j-vertical-integration/surum-kaydi.md ve summary.json.

## v0.69j-vertical-substructure
- [x] Aktif ağdan tam fiziksel üyeli alt sistemler, MPC sınırları, örtüşme ve kütle kontrolleri. Sınır yoğunlaştırması yalnız bağımsız küçük deneyde sınandı.
- [ ] Sırada gerçek dış sistemin kütle ve rijitlik paylarını ayırma, MPC dönüşümü, frekansa bağlı empedans ve tam 3B karşılaştırma var. Ardından yerel mod yeterliliği, izlenebilir eşzamanlı birleşimler ve kapasite tasarımı. Üretim aktarımı kapalı.
- [ ] Özgün MASTER bundle zinciri, manifesto, kullanıcı projesi ve özel GitHub erişimi eksik. Ayrıntılar Son_Teknik_Surum_Kaydi.md ve GITHUB_AKTARIM.md içinde.

## v0.69j-vertical-impedance
- [x] MPC sonrası global dinamik yoğunlaştırma, dış denge, tam sistem geri çözümü ve panel deneyi.
- [ ] Sonraki aşamada yerel ve dış eleman K, M ve yük katkılarının aidiyetini ayır. Toplamları global sistemle karşılaştır. Dış yükü ve bağ dönüşümlerini doğrulamadan bağımsız empedans kullanma. Ardından yerel mod yakınsaması ve yeterlilik. Tasarım aktarımı kilitli.

## v0.69j-vertical-partition
- [x] Özel GitHub deposuna development dalı ve sürüm etiketleri aktarıldı. Önceki erişim engeli giderildi. Tam eski MASTER geçmişi ve manifesto hâlâ eksik.
- [x] Fiziksel katkılar MPC öncesinde ayrıldı ve global toplamlarla karşılaştırıldı.
- [ ] Sırada ortak T dönüşümünde dış yük ve dinamik rijitlik yoğunlaştırması, tam sistem karşılaştırması, ardından yerel mod yeterliliği var. Tasarım kilitli.

## v0.69j-vertical-condensation
- [x] Ortak MPC dönüşümü, dış dinamik tepki ve yük yoğunlaştırması, kısıtlı kütle tahmini ve tam sistem denetimleri.
- [ ] Yerel Z uyarısına özel Ritz çözümü ve mod yakınsaması. Ardından istasyon kuvveti ve birleşim denetimleri. Tasarım kilitli.

## v0.69j-vertical-ritz
- [x] Yerel Z Ritz tanısı, kısıtlı referans, 8/16/32 vektör karşılaştırması ve tam spektrum periyot denetimi.
- [ ] 32 vektörlü altı deneyde 116/192 vektörün artığı yüksek. Tam spektrumda eksik kütle ve mod kümelerini incele, hedefli yakınsama ve istasyon duyarlılığını doğrula. Yeterlilik ve tasarım kilitli.
- [x] Altı model için çevrimdışı tam spektrum kütle ve statik esneklik denetimi. R5 ve W2-equal örneklerinde baskın katkılar ilk 32 global modun dışında. Hedefli çözümde bu örnekleri denetle.

## v0.69j-vertical-stations
- [x] Yerel birim Z ivmesiyle statik çubuk uç kuvvetleri, tam çözüm ve 8/10/16/32/64/128 mod duyarlılığı.
- [ ] On global modla en büyük fark %120,95. Düşey mod kümelerinin hedefli çözümü, artık ve istasyon kuvveti yakınsaması, bağımsız spektrum örneği ve normatif kapsam teyidi gerekiyor. Bu sonuçlardan yük birleşimi veya donatı talebi üretme.

## v0.69j-vertical-frequency · çevrimdışı inceleme
- [x] Altı modelde 0,5/1/2 Hz harmonik uç kuvvetleri ve statik artık duyarlılığı. 18 tam spektrum karşılaştırması geçti. Uygulama sürümü vertical-stations.
- [ ] Yakın mod kümeleri, sönümlü tepki, rezonans çevresi, farklı yük biçimleri ve bağımsız eş model teyidi. Statik artık deneyi spektrum veya tasarıma uygulanmayacak.

## v0.69j-vertical-adaptive
- [x] Üç harmonik denemede uyarlamalı uç kuvveti karşılaştırması ve çevrimdışı 48 sönümlü kontrol.
- [ ] Altı durumda sönümsüz pozitif tanımlı çözüm kapsamı aşıldı. Sönümlü çözümün bağımsız mobil doğrulaması, mod kümeleri ve spektrum yeterliliği açık. Yük birleşimi ve betonarme aktarımı kapalı.

## v0.69j-vertical-damped
- [x] Mobil tarayıcıda Rayleigh sönümlü tam sistem ve karmaşık I/J kuvvetleri. 48 SciPy karşılaştırması.
- [ ] Ritz frekans seçiminin tam mod kümelerine göre kontrolü, bağımsız spektrum ve istasyon yakınsaması. Sönümsüz kapsam engelleri, gerçek proje, fiziksel cihaz ve mevzuat kontrolleri açık. Tasarım aktarımı kapalı.

## v0.69j-vertical-clusters
- [x] Global Z frekans kümeleri, çubuk uçlarında CQC gelişimi ve altı modelin tam pozitif spektrum karşılaştırması.
- [ ] W2-equal My için %99,21 ve W2-centered N için %97,53 normalize fark. Otomatik mod genişletme, son kümenin kapanış denetimi ve yerel istasyon yeterliliği gerekiyor. Tasarım kapalı.

## v0.69j-vertical-expand
- [x] İsteğe bağlı 42 modlu ek çözüm, açık son küme dışlanarak çubuk uç farkları ve altı tam spektrum denetimi.
- [ ] W2-equal %7,35, R5 %2,81 fark sürüyor. Daha geniş modal taban, mobil işlem süresi, iptal ve eksik mod etkisi incelenmeli. Tasarım aktarımı kapalı.

## v0.69j-vertical-tail
- [x] 48 modlu ek çözüm, tam referansa göre tüm kapalı grup sonları taraması ve CQC uç kuvveti denetimi. W2-equal %0,104 ve R5 %0,096.
- [ ] Mobil arka plan çözümü, iptal ve bellek bütçesi. Yeni yapılarda eksik modları tam spektruma erişmeden sınırlama, yerel yeterlilik ve bağımsız eş model teyidi. Tasarım izni yok.

## v0.69j-vertical-worker
- [x] Aktif düşey analiz için arka plan işlemi, iptal, aşama gösterimi, özet ve indirme ayrımı, Chromium ve WebKit testleri.
- [ ] Fiziksel iOS bellek ve süre ölçümü, büyük model sınırları, proje değişiminde erken durdurma, eksik mod ve tasarım yeterliliği. Üretim kilitli.

## v0.69j-vertical-budget
- [x] Süre ve çıktı boyutu denetimi, parçalı JSON, erken iptal ve gecikmiş mesajların reddi.
- [ ] Fiziksel iOS üzerinde tepe bellek ve süre kalibrasyonu, büyük projelerde modal kapsam, eksik mod ve istasyon yeterliliği. Tasarım kilitli.

## v0.69j-vertical-review
R5 en büyük geçiş değişimi %2,87. Küçük değişimle yeterlilik kararı verme. Eksik mod sınırını tam spektrum örnekleriyle sına.

## v0.69j-vertical-bound
Çevrimdışı sınır hesabı v69j-vertical-bound altında. Aktif arayüz review sürümünde. Sırada kütlesiz yönler ve yaklaşık özuzay hatası var.

## v0.69j-vertical-projection
Çevrimdışı doğrulama v69j-vertical-projection altında. Sonraki çalışma tam referanstan bağımsız spektral ayrım ve yanıt hatası.

## v0.69j-vertical-inertia
Çevrimdışı doğrulama v69j-vertical-inertia altında. Sonraki adım tutulan modların yanıt farkını tam referans olmadan sınırlamak.

## v0.69j-vertical-response
Çevrimdışı doğrulama v69j-vertical-response altında. Sırada eksik modların frekans aralıklarına göre sınırlanması var.

## v0.69j-vertical-bands
Çevrimdışı doğrulama v69j-vertical-bands altında. Sırada yoğun kaydırılmış matrislerin seyrek çözümle karşılaştırılması var.

## v0.69j-vertical-sparse
Çevrimdışı doğrulama v69j-vertical-sparse altında. Sonraki adım yoğun ve seyrek yöntemlerin toplam bellek ve süre ölçümü.

## v0.69j-vertical-profile
Ölçümler v69j-vertical-profile altında. Otomatik seyrek seçim etkin değil. Sonraki adım tekrarlanan yoğun ayrışımların azaltılması.

## v0.69j-vertical-reuse
Çevrimdışı ölçümler v69j-vertical-reuse altında. Analizler arası önbellek yok. Sırada farklı spektrumların sınanması var.

## v0.69j-vertical-spectra
Çevrimdışı doğrulama v69j-vertical-spectra altında. Sonraki aşamada model, spektrum ve istasyon kimliğini doğrula. CQC genliğinden işaret türetme.

## v0.69j-vertical-match
Çevrimdışı merkezî eşleştirme v69j-vertical-match altında. Sonraki adım farklı modal bazlarda fiziksel istasyon kimliğini korumaktır. CQC genliklerinden işaret üretme.

## v0.69j-vertical-offset
Çevrimdışı eşleştirme v69j-vertical-offset altında. Sırada ayrı G ve Q yük durumlarında temas ve iç kuvvet denetimi var. G+Q çözümünü oranlayarak ayırma.

## v0.69j-vertical-gravity
Özgün statik ağ çözümleri v69j-vertical-gravity altında. Sonraki adım statik yükleri bölünmüş ağ üzerinde doğrulamaktır.

## v0.69j-vertical-remesh-gravity — MiniCad 9 doğrulama adayı
- [ ] Bölünmüş v69c ağ için ayrı G/Q/G+Q temas çözümü, bağımsız indirgenmiş çözüm, imzalı I/J ve MPC ara düğüm dengesi test kodu eklendi. GitHub Actions sonucu doğrulanmadan tamamlanmış sayma.
- [ ] Kabuk iç kuvvetleri, eşzamanlı birleşimler, bağımsız eş model, mevzuat ve fiziksel iOS açık. Üretim ve betonarme aktarımı kilitli; aktif review uygulaması değişmedi.

## v0.69j-vertical-remesh-gravity — doğrulandı
GitHub Actions 49800351686 başarılı (f2e25dab). Altı model, 18 yük durumu; yük durumu başına 288 çubuk parçası ve 144 ara istasyon. En büyük serbestlik farkı 2,009e-11; ara düğüm denge mutlak farkı 1,456e-11 altında (ilgili karma birimler). Tüm 18 durumda düşey yaylar basınçta. Bu sonuçlar çevrimdışı tanıdır.

## v0.69j-vertical-shell-gravity — doğrulama adayı
- [ ] G/Q/G+Q işaretli CST/DKMT kabuk bileşkeleri, sanal iş ve ağ kuvvet montajı; otomatik test eklendi, henüz sonuç teyit edilmedi.
- [ ] Ortak eksen, perde kesit toplamı, ağ yakınsaması, bağımsız DKMT ve eş model, mevzuat ve iOS açık. Kesin tasarım ve birleşim aktarımı kapalı; aktif review değişmedi.

## v0.69j-vertical-shell-gravity — enerji regresyon düzeltmesi adayı
49801108217 başarısız: R1 rijit hareket yamasında Shell energy. Sıfıra yakın xᵀKx ile deformasyon işi karşılaştırmasında iptal etkisi olası; kesin neden yeni testle sınanacak. Pozitif şekil değiştirme işi ayrı hesaplanıyor; matris işine terimlerin mutlak toplamı ve makine hassasiyetiyle ölçeklenen sayısal pay uygulanıyor. Rijit hareket bileşen toleransı ve global denge değişmedi. Yapay iptal ve kasıtlı hatalı enerji negatif testleri eklendi. Yeni regresyon sonucu görülmeden tamamlandı sayma; aktif uygulama ve tasarım kilitleri değişmedi.

## v0.69j-vertical-shell-gravity — doğrulandı
49801657258 (4bd7fbad) başarılı: altı model, 18 G/Q/G+Q çözümü, 1788 kabuk, 16092 Gauss nokta hesabı. En büyük göreli global montaj artığı 2,745e-13, sanal iş artığı 4,109e-12. Enerji negatif kontrolleri geçti. Aktif UI değişmedi; bağımsız DKMT ve gerçek proje tasarım doğrulaması açık.

## v0.69j-vertical-shell-common — doğrulama adayı
Ortak sağ el eksenleri, ters normalde M/Q işareti, fiziksel traksiyon ve dönüşüm gidiş-dönüş kontrolleri. Perde yatay kesitlerinde üçgen kesişimi, Gauss alanının doğrusal interpolasyonu ve iki noktalı integrasyon; bağımsız kapalı integral ve moment referans noktası denetimi. Fiziksel dönme beta=(-theta_v,theta_u) ile eşlenir; moment traksiyonu -n×(M m). Eski c62nWallCut ters işaret kullanıyor; mevcut UI değiştirilmedi, karşılaştırma açık. Yalnız kabuk katkısı; bağ kirişleri, kolon, kesit serbest cisim dengesi, ağ yakınsaması ve tasarım birleşimleri açık. Yeni testler geçmeden doğrulanmış sayma.

## v0.69j-vertical-discrete-freebody — doğrulama adayı
Ortak eksen sonucu beklenirken bağımsız düğümsel üst bölge denetimi eklendi. Her iki komşu kot arasında, kesişen çubuk/kabukların seçili düğümlerdeki elastik kuvvetleri tür ve eleman bazında toplanır. Eşdeğer düğüm yükleri, düşey tek yönlü temas, MPC tepkileri ve yatay yaylar ayrı izlenir; tam içerideki elemanların rijit cisim bileşkesi sıfır olmalıdır. Analitik iki düğüm testi, işaretli kısıt tepkisi ve hatalı denge reddi eklendi. Geometrik kesit integrali değildir; fiziksel kesilmiş yayılı yükler ve kesit iç kuvvetlerinin bağımsız eş modeli açık. GitHub testi geçmeden doğrulanmış sayma. Aktif uygulama değişmedi.

## v0.69j-vertical-shell-common — doğrulandı
49802216515 (0f5c612c) başarılı: 18 yük durumu, 5364 ortak eksen kabuk kaydı, 144 perde kesit hesabı; analitik moment/traksiyon, eksen dönüşümü ve negatif kontroller geçti. Eski UI moment işaretinin karşılaştırması ve fiziksel kesit serbest cisim dengesi açık.

## v0.69j-vertical-physical-cut — doğrulama adayı
Üst bölgenin gerçek geometrik çizgi/yüzey yayılı yükleri kesilerek alan/uzunluk ve ağırlık merkeziyle toplanır. Çubuk üst uç kuvveti ve kesilmiş yük, kabuk Gauss traksiyon integrali ve seçili düğüm tepkileri ayrı izlenir. Fiziksel ve eşdeğer düğüm yükü farkı ile fiziksel ve ayrık kesit farkı ayrıştırılır. Analitik yük kırpma, ters çubuk ekseni ve kabuk kesit testi eklendi. Fiziksel artıklar ölçülür, uygunluk varsayılmaz; MPC fiziksel aktarımı, kabuk ağ yakınsaması ve normatif birleşimler açık. Düğümsel denetim ve yeni regresyonlar henüz bekliyor. Aktif UI değişmedi.

## v0.69j-vertical-cut-topology — regresyon düzeltmesi adayı
49802655411 ve 49803023733 başarısız: No crossing element. R1 özgün ağda -0,125 m aralığında sıfır fiziksel eleman, 20 kesişen kısıt satırı (bölünmüş ağ sayısı yeni testte ölçülecek). KKT çarpanlarından her kısıt satırının -C_i^T lambda_i tepkisi yeniden kurulur. Kesitler fiziksel elemanlı, eleman+kısıtlı, yalnız kısıtlı veya aktarım yolu olmayan olarak ayrılır; tüm düğümsel denge kontrolleri korunur. Fiziksel kesit varlığı gerilme büyüklüğünden değil geometri kimliğinden belirlenir. Fiziksel kesit yoksa gerilme dengesi doğrulanmış sayılmaz. Analitik kısıt-only, boş aktarım ve hatalı çarpan kontrolleri eklendi. Yeni regresyon sonucu bekleniyor; üretim kilitleri ve UI değişmedi.

## v0.69j-vertical-cut-topology — düğümsel doğrulama başarılı, fiziksel açık
49818568413 (e10ca221) başarılı: 189 kot/yük kaydı, en büyük düğümsel ölçekli artık 1,277e-11. R1/L1/R5 fiziksel artık 2,508e-10 altında; W2-equal 0,782304, W2-centered ve W2-offset 1,0. Bu bileşen ölçekli tanı ölçüsüdür, kapasite hatası değildir. Perdeli modellerin fiziksel kesit uygunluğu doğrulanmadı. 49818568665 eski statik raporunda ndarray JSON hatası verdi.

## v0.69j-vertical-cut-budget — doğrulama adayı
Özgün ağ raporunun skaler özetinden KKT çarpan dizisi çıkarıldı (çözücü ve yeni kısıt defteri değişmedi); JSON sonluluk/serileştirme kontrolü eklendi. Fiziksel kesit artığı her elemanda kesilmiş gerçek yük eksi eşdeğer düğüm yükü ve fiziksel gerilme kesiti eksi ayrık kesit olarak ayrıştırılır. Eleman sınıfı ve her kuvvet/moment bileşeni için işaretli bütçe ve en büyük katkılar raporlanır. Global yük defteri ve artık kapanışı bağımsız denetlenir. Yapay denge düzeltmesi yapılmaz; yeni testler bekliyor. Aktif UI, tasarım kilitleri ve normatif kapsam değişmedi.

## v0.69j-vertical-cut-budget — regresyon başarılı
49819719379, 49819719179 ve 49819719421 (d402f77d) başarılı; 29/29 iş akışı başarılı. Fiziksel kesit bütçesi W2 modellerinde farkı perde kabuklarına ayırdı; örneğin W2-centered G+Q z=0,4 m Fz 20,799 kN, My -119,010 kNm; kolon yük/gerilme farkları birbirini dengeliyor. Fiziksel tasarım doğrulaması değil.

## v0.69j-vertical-membrane-affine — doğrulama adayı
Canlı bütünleşik analiz ara hedefi korunuyor. CST sabit membran alanına yerel div N + b = 0 sağlayan sıfır ortalamalı simetrik afin özel çözüm ayrı aday olarak eklenir. Ortalama ve CST sanal işi korunur; eleman kenar integrali ile yerel kuvvet/moment dengesi, analitik kesit ve ortak perde kenarı traksiyon sıçramaları denetlenir. Ham ve aday kesit artıkları yan yana raporlanır; adayın daha iyi olması varsayılmaz. Komşu üçgenler arası denge ve bağımsız ağ yakınsaması açık; sonuçlar tasarıma veya aktif UI'ya aktarılmadı. Yeni CI sonucu bekleniyor.

## v0.69j-vertical-membrane-affine — regresyon başarılı, fiziksel denge açık
49821098507 (c04b4898) başarılı; 29/29 iş akışı geçti. W2-equal G+Q RMS kenar sıçraması 11,67465→10,97284 kN/m, W2-centered 10,76198→9,78260, W2-offset 9,59424→8,35973. W2-equal G+Q ölçekli kesit artığı 0,73801→0,56113; diğer iki modelin tepe ölçüsü 1 kaldı. Aday fiziksel tasarım sonucu değildir.

## v0.69j-vertical-wall-convergence — doğrulama adayı
Bağımsız iki serbestlikli CST membran modeli, nu=0 dikdörtgen perde, üniform yayılı yük ve tepe traksiyonu için kapalı analitik çözümle karşılaştırılır. İki üçgenleme düzeni, dört ağ yoğunluğu (2/4/8/16), iki sabit traksiyon yaması, üç sabit fiziksel kesit, L2 gerilme hatası, deplasman ve taban tepkileri. Ham/afin aday yan yana; ağ yakınsaması analitik modelde ölçülür, gerçek W2 ağının doğrulanması sayılmaz. Komşu kenar sıçraması, MPC ve kabuk eğilme/kesme alanı açık; canlı UI ve tasarım kilitleri korunur. CI sonucu bekleniyor.

## v0.69j-vertical-wall-convergence — analitik doğrulama başarılı
49822796880 (87e303f7), 29/29 iş akışı başarılı. Alternatif üçgenleme 16→1024 üçgen: ham L2 4,1053→0,5089%, afin aday 2,2977→0,2796%; son kesit hatası 0,8578→0,3676% (aynı 1024 ağda ham→aday). İki sabit gerilme yaması geçti. Tam bina ağı doğrulanmış değil.

## v0.69j-vertical-wall-interior-refine — doğrulama adayı
W2-equal/centered/offset özgün gerçek referans paketlerinde, fiziksel sınır kenarlarını ve tüm mevcut MPC, düğüm, çubuk ve yayları değiştirmeden iç ortak kenar ortası ve üçgen merkeziyle yerel kabuk inceltmesi. Yeni düğümün enerjisiz delme dönmesi için ayrı gauge; sınır kenar kimliği ve alan korunumu. Gerçek JS CST/DKMT operatörleri, bağımsız montaj, başlangıç rijitlik/yük eşliği, global yük bileşkesi, G/Q/G+Q yeniden çözümü, aynı kotlarda ham/afin perde kesitleri ve kenar sıçraması. Bu yalnız iç ağ hassasiyetidir, sınır ağı yakınsaması veya tasarım doğrulaması değildir. Yeni CI bekleniyor; canlı UI korunuyor.

## v0.69j-vertical-signed-gravity — doğrulama adayı
İç ağ inceltme CI sonucu beklenirken bağımsız işaretli ağırlıklı gravite tanısı eklendi. G/Q için dört beyanlı katsayı çifti: 1/1, 1,2/0,8, 0,9/0, 1/-0,25; yönetmelik birleşimleri değildir. Her durumda tek yönlü zemin yeniden çözülür, bağımsız null-space çözümü ve gerçek aktif DOF maskesi karşılaştırılır. Yalnız aynı temas maskesinde süperpozisyon denetlenir; farklı temaslı analitik negatif kontrol eklendi. Fiziksel çizgi/yüzey yükleri ve öz ağırlık ayrı ağırlıklandırılarak işaretli çubuk ve kabuk sonuçları yeniden üretilir. Aktif UI ve tasarım kilitleri korunur; normatif yatay/düşey spektrum kombinasyonu ve W2 fiziksel kesit doğrulaması açık. İç ağ koordinatları float olarak zorlanarak tip dönüşüm riski giderildi. Yeni CI bekleniyor.

## v0.69j-vertical-signed-gravity — regresyon başarılı
49838583659 (7249cc57) başarılı: 6 model/24 ağırlıklı doğrudan çözüm, 1152 çubuk kaydı, 7152 kabuk kaydı; bağımsız null-space çözümüne en büyük serbestlik farkı 1,957e-11, tüm 24 durumda zemin yayları basınçta; analitik temas değişimi negatif kontrolü geçti. Yönetmelik birleşimi veya tasarım onayı değildir. Aynı commit 29/30 iş akışı başarılı.

## v0.69j-vertical-wall-refine-resultant — regresyon düzeltmesi adayı
49838584371 iç ağ testinde düğüm sözlükleri doğrudan koordinat kabul eden freebody.resultant fonksiyonuna verildi (TypeError). Yeni yük bileşkesi bağdaştırıcısı 1 tabanlı altı DOF'ı düğüm koordinatlarıyla eşler, tüm DOF kapsamını denetler ve remesh.resultant ile bağımsız karşılaştırır. Analitik kuvvet/moment, yanlış DOF ve iki üçgenli sınır koruma regresyonu eklendi. Rijitlik boyutu/sonluluk ve eski düğüm/kısıt korunumu kontrolü eklendi. Fiziksel yakınsama henüz doğrulanmadı; yeni CI sonucu bekleniyor. Aktif UI ve tüm tasarım kilitleri değişmedi.

## v0.69j-vertical-signed-vectors — doğrulama adayı
İç ağ düzeltmesi CI beklerken bağımsız imzalı statik sonuç aktarım defteri eklendi. Her çubuk I/J ve kabuk Gauss istasyonu fiziksel koordinat, yerel eksen, DOF, eleman/ana parça kimliği ve birimlerle bağlanır; dört yük durumu için tam eşzamanlı vektör ayrı saklanır. Bileşen min/max yalnız özgün durum kimliğine işaret eder; sahte zarf vektörü üretilmez. Kaynak/engine/durum SHA256, değişen geometri ve eksik/sonlu olmayan verinin reddi, temas maskeleri ve tasarım kilitleri denetlenir. Tanı statik vektörleridir, CQC işaretli eşzamanlı talep veya normatif birleşim değildir. Gerçek uygulama ve kesin RC aktarımı değişmedi; yeni CI bekleniyor.

## v0.69j-vertical-wall-refine-transport — regresyon düzeltmesi adayı
49841172187 (32410df2): düğüm bileşke ve sınır kontrolleri geçti, W2-equal özgün G/Q/G+Q çözümleri geçti; yeni ağın Playwright aktarımında numpy.int64 DOF serileştirme hatası ([280].dofs[0]). Çocuk DOF'ları yerel Python int olarak üretilir. Tarayıcı sınırında kimlik/DOF kapsamı, geometri sonluluğu ve gerçek JSON roundtrip doğrulanır; NumPy tamsayısı, kesirli, boolean, NaN ve sınır dışı DOF reddi ile gerçek Chromium aktarım testi eklendi. Yeni ağın fiziksel çözümü henüz doğrulanmadı. Eşzamanlı vektör CI sonucu bekleniyor. UI ve tasarım kilitleri korunuyor.

## v0.69j-vertical-signed-vectors — regresyon başarılı
49842506781 (83c2ec15): 6 model, 5940 istasyon, 23760 eşzamanlı statik vektör; negatif ve köken kontrolleri geçti. Normatif veya dinamik birleşim değildir.

## v0.69j-live-reference-gravity — doğrulama adayı
İlk canlı analiz ara hedefi için özgün JavaScript contact61rSolve, response69i.prepare ve sections68tc.ledger üzerinden G/Q ağırlıklı doğrudan tarayıcı çözümü, çubuk uçları ve CST/DKMT kabuk istasyonları eklenir. Altı model/dört durum mevcut bağımsız Python çözümüyle karşılaştırılır; kısıt tepkileri, temas kimliği, kuvvet ve montaj denetimi. Ayrı referans paneli ve JSON tanı çıktısı; hatalı girdide çıktı yok. Aktif HTML ve worker kaynak ofsetleri korunur, ayrı aday HTML CI artefaktı üretilir. Gerçek kullanıcı projesi, fiziksel cihaz ve normatif birleşim henüz açık. Perde ağ testi henüz tamamlanmadı; yeni CI bekleniyor.

## v0.69j-live-reference-gravity / wall interior refine — regresyon başarılı
53cbd5c5: 49843661612 ve 49843661706 başarılı. Canlı JS / Python 24 çözümde en büyük deplasman bileşeni farkı 1,957e-11; iç kuvvet ve temas kontrolleri geçti. W2 üç modelde 1836→2700 DOF; G+Q afin RMS kenar sıçraması 10,973→5,921; 9,783→5,219; 8,360→4,463 kN/m. İç ağ hassasiyeti, tam fiziksel denge veya normatif tasarım doğrulaması değildir. Kontrol sırasında 29/30 tamamlanmış başarılı, bir iş akışı sürüyordu.

## v0.69j-live-active-gravity — doğrulama adayı
Mevcut aktif proje verticalIntegration69j.assemble/prepare altyapısına doğrulanmış tarayıcı statik çözümü bağlandı. Açık G/Q, malzeme, temel ve etkin rijitlik beyanı; mevcut ortak montaj şablonu ayrıca DTS/spektrum ister (statik çözümde kullanılmaz). Üç düzenlenebilir geometri fikstüründe iki katsayı çifti, bağımsız Python KKT ve eleman sonuç karşılaştırması. Proje/girdi parmak izi, geçersizleşme, panel ve JSON indirme kilidi. Ayrı aday HTML oluşturulur, aktif uygulama/worker ofsetleri korunur. Yeni CI bekleniyor; gerçek kullanıcı projesi, fiziksel cihaz, genel ağ ve yönetmelik doğrulaması açık.

## v0.69j-live-active-gravity — regresyon başarılı
be4e6817: 30/30 push iş akışı başarılı. Weighted signed gravity 49844947464, job 153588268085: R1/L1/R5 aktif geometri, 6 doğrudan çözüm; en büyük bağımsız Python deplasman farkı 8,442e-12 m (karma serbestlik bileşenleri için m/rad). Genel proje veya normatif tasarım doğrulaması değildir.

## v0.69j-live-active-case-set — doğrulama adayı
0d10234b–a2557e35: aktif proje ortak montajı ve hazırlığı tek defa, 1–8 açık kimlikli G/Q yük durumu; her biri ayrı tek yönlü temas çözümü. Tam işaretli vektörler özgün durum kimlikleriyle korunur, zarf veya normatif birleşim üretilmez. Proje/girdi/durum sırası parmak izi ve geçersizleşme, aday panelde açık JSON girdisi ve ayrı JSON indirme. R1/L1/R5 için dokuz yeni bağımsız karşılaştırma, geçersiz kimlik/katsayı/sayı, değişen proje ve girdi, gerçek indirme testleri eklendi. Yeni CI sonucu görülmeden doğrulanmış sayma. Aktif review HTML, worker ofsetleri ve tüm tasarım kilitleri korunur. Sonraki öncelik: CI, gerçek kullanıcı geometrisi ve statik şablonu spektrum beyanından güvenle ayırma; model doğrulama, fiziksel iOS, normatif birleşim ve RC aktarımı açık.


## v0.69j-live-shell-external-balance — aday
`v69j-vertical-shell-gravity/active_gravity.js` içindeki shellExternalBalance ve üç ağ kayıtları, özgün kaynak yükleri ile ham/yama sınır bileşkelerini aynı moment merkezinde karşılaştırır. `active_gravity_test.py` analitik ve üç ağ regresyonu eklendi. İzole özgün JS analitik test geçti; browser CI, fiziksel dış kenar koşulları ve sürekli temas açık. Aktif HTML ve tasarım kilitleri değişmedi.


## v0.69j-live-shell-equilibrated-flux — aday
`v69j-vertical-shell-gravity/active_gravity.js`: `equilibratedShearFlux(common,parts,byNode,input)` açık sabit enine yük ve dış kenar akısıyla RT0 tanı alanı döndürür. Üç sentetik ağ özgün JS ile geçti. `active_gravity_test.py` bağımsız NumPy yoğun çözüm karşılaştırması eklendi; CI bekleniyor. Gerçek radye yük/sınır aidiyeti ve moment dengesi sonraki iş, kesin tasarım kilitli.


## v0.69j-live-shell-affine-load-ledger — aday
`v69j-vertical-shell-gravity/active_gravity.js` içindeki `shellAffineLoadLedger` özgün düğüm etkilerini kaynaklarına göre P1 afin yoğunluğa dönüştürür; sabit yük moment kaybı ve negatif temas yoğunluğu görünür. İzole JS 1/2/24/96 üçgen geçti; `active_gravity_test.py` gerçek ağ ve NumPy regresyonu bekliyor. RT0/RC otomatik aktarım kapalı; fiziksel temas ve kolon ayak izi sonraki iş.


## v0.69j-live-raft-contact-front — aday
`v69j-vertical-shell-gravity/active_gravity.js`: `raftContactFront` işaretli oturmadan basınç, açıklık ve temas sınırı çıkarır; özgün yay tepkilerini değiştirmez. 2/8/70 üçgen analitik testleri geçti, gerçek ağ ve CI açık. Sırada kolon ayak izi, moment akısı, sürekli temas çözümünün bağımsız doğrulanması.


## v0.69j-live-column-footprint — aday
`active_gravity.js`: `columnFootprintAudit` özgün beş MPC satırından gelen ağırlık/kuvvetleri bağımsız dikdörtgen P1 integraliyle karşılaştırır; eşit bileşkenin farklı yerel dağılımları gizlemesi önlenir. İzole tam/kısmi/alternatif dağılım ve dış alan reddi geçti. Gerçek üç ağ CI açık; moment akısı ve birleşim fiziksel kapasitesi sonraki iş.


## v0.69j-live-shell-local-balance — aday
`active_gravity.js` içindeki `localShellBalance` yerel çevre için kuvvet ve moment diverjansını, iç kenar sıçramalarını ve moment kolu etkisini ayrı hesaplar. İki analitik JS örneği geçti; gerçek ağ CI ve fiziksel yük/moment akısı doğrulaması açık. Kesin tasarım kapalı.


## v0.69j-live-local-column-source-balance — aday
`active_gravity.js` içindeki `localColumnLoadBalance` dört alternatif kaynak bütçesini iki kabuk kesit alanıyla aynı çevrede karşılaştırır; özgün kolon MPC ayrılır, artık düzeltilmez. İzole analitik test geçti, gerçek üç ağ/CI açık. Sırada birikmiş regresyonları kapatma, moment akısı ve fiziksel temas çözümü; kesin tasarım kapalı.


## v0.69j-live-system-regression
`node v69j-vertical-shell-gravity/headless_local_balance_test.mjs` (Node >=18) özgün worker kaynaklarından 7 FEM çözümü için tekrar kullanılabilir denetimdir. Test gövdesi izole V8 ortamında geçti; Node CLI ve bağımsız Chromium/NumPy CI teyidi yok. Altı yeni tanı üç ağda çalıştı, ters eksantrik yüklerde temas farkı açık. Sırada sürekli temas denge çözümü, moment akısı ve yakınsama; kesin tasarım kapalı.


## v0.69j-live-consistent-contact-operator — aday
`active_gravity.js`: `continuousContactTriangle` ve `continuousRaftContactOperator` pozitif P1 temas enerjisi, tutarlı kuvvet ve teğet matrisini oluşturur. `headless_local_balance_test.mjs` özgün motorla 7 FEM çözümü, analitik ve sonlu fark kontrolü izole ortamda geçti. Sırada ayrık yaylardan ayrı kısıtlı Newton çözümü ve enerji yakınsaması; otomatik aktarım ve tasarım kapalı.


## v0.69j-live-consistent-contact-newton — aday
`active_gravity.js`: `consistentContactSolve(a,F,cells)` ve `solveContinuousRaft(input,G,Q)` ayrı deneysel sürekli temas çözümü. Özgün elastik matris ve MPC korunur, düşey yay çift sayılmaz. İki ters eksantrik R1 kısmi temas dört Newton iterasyonunda yakınsadı; 40.604744 kN önceki integral farkı 2.964e-6 kN yeni düşey denge farkına indi. `headless_local_balance_test.mjs` izole gövdesi geçti; bağımsız KKT, iç kuvvet geri kazanımı ve CI açık. Kesin tasarım kilitli.


## v0.69j-live-continuous-action-recovery — aday
`live_gravity.js` ortak `recoverElasticActions`, ayrı `recoverContinuous`; `solveContinuousRaft` yeni iç kuvvet paketi ve ağ envanteri. MPC satır projeksiyonu net kısıt artığını ayırır. R1 dört durum, L1/R5/W2/W2-offset özgün motor testleri geçti; bağımsız KKT/Gauss ve ağ yakınsaması sonraki iş. Ayrık şema ve kesin tasarım kilidi korunur.


## v0.69j-live-independent-contact-kkt — aday
`node v69j-vertical-shell-gravity/independent_contact_kkt_test.mjs` bağımsız yoğun KKT ve kapalı form temas integrali ile R1 üç yük durumunu karşılaştırır. İzole V8 test gövdesi geçti; aynı elastik operatörler kullanılır. Node CLI ve SciPy/Chromium CI teyidi yok. Sırada sürekli temas ağ yakınsaması ve farklı geometriler; kesin tasarım kapalı.


## v0.69j-live-continuous-mesh-sensitivity — aday
`node v69j-vertical-shell-gravity/continuous_mesh_sensitivity_test.mjs` iki ayrı R1 geometri/yükünde üçer ağ; izole özgün motor geçti, yerel yakınsama testi başarısız (%21.025 ham, %8.158 yama). Kısmi temas global fark %0.163. Sırada yerel moment/kesme akısı ve daha ince kontrollü ağ. CI ve kesin tasarım kapalı.


## v0.69j-live-continuous-local-freebody — aday
Sürekli çözümün sabit kolon çevresinde gerçek basınç ve özgün kaynaklar ile ham/yama iç kuvvet artığı ayrı. Altı FEM tekrar geçti; 60 cm yama Mx artığı .263039 kNm, ham 3.197756 kNm. 60 cm altı mevcut mesh sınırı nedeniyle çalıştırılmadı. Sırada kontrollü yerel inceltme ve dengeli moment akısı; CI/RC kilitleri korunur.


## v0.69j-live-local-refinement — aday
`meshRefinement` açık deney profili ve `local_refinement_test.mjs`: kolon ayak izi uyumlu yerel 0/1 kademe 576/1616 üçgen, max yerel kenar 46.67 cm. İki kademe ön ayrık temas bütçesinde reddedildi; sırada ayrı sürekli montajda gereksiz ön çözümden kaçınma ve kaynak sınırı denetimi. Perdeye özel inceltme, yakınsama ve CI açık; kesin tasarım kapalı.


## v0.69j-live-local-refinement-two-level — aday
`assembleContinuous` ön ayrık çözüm yapmaz, tam temas teğeti yeniden kullanılır. `local_refinement_test.mjs` 0/1/2 kademe ve montaj eşliği: 4320 üçgen/13548 DOF, yerel kenar 23.33 cm, bütçenin %27.6'sı; son çift yerel tarama %2.6553. Bağımsız KKT ve farklı geometri headless regresyonu tekrar geçti. Kısmi temaslı yerel inceltme, perde, fiziksel denge/CI açık; kesin tasarım kapalı.


## v0.69j-live-refinement-diverse-contact — aday
`compareContinuousRefinements`, `local_refinement_sensitivity_test.mjs R1|L1|W2|W2-offset`: 9 FEM ayrı izole V8 çağrılarında geçti. R1 kısmi temasta 2056 üçgen/6900 DOF, 22.5 cm yerel kenar, son çift global %0.050586. Diğer modeller iki ağ, kolon bölgesi. Perde ayak izi özel sıklaştırması, yerel moment ve CI açık; kesin tasarım kapalı.


## v0.69j-live-wall-region-refinement — aday
`COLUMN_WALL_REGION_LOCAL_REFINEMENT_DIAGNOSTIC`, `wall_refinement_test.mjs W2|W2-offset`: gerçek perde kaynak ayak izi yalnız bölge işaretlemesine eklenir, kolon uyumlu grid korunur. 416/1166 üçgen, 90/45 cm yerel kenar, dört özgün FEM geçti. Tam perde uyumlu grid MPC dolgu sınırında reddedildi. İki kademe, perde arayüz kuvvet/moment ayrıştırması ve CI açık; kesin tasarım kapalı.


## v0.69j-live-wall-foundation-transfer — aday
`wallFoundationTransfer`, `wall_refinement_test.mjs W2|W2-offset`: özgün 15+5 MPC satırı/perde, bağımsız taban düğüm dengesi; üç ağ 416/1166/3866 üçgen, iki kademe 22.5 cm. Ofset son çift %2.4025, fiziksel kapasite iddiası yok. Önceki CI 29/30, eski assembly guard güncellendi; yeni CI/Node CLI teyidi yok. Sırada yerel akı ve tam perde kenar uyumu; kesin RC kapalı.


## v0.69j-live-wall-base-section-freebody — aday
`wallBaseSectionAudit` ve `wall_refinement_test.mjs W2|W2-offset`: 37/113 cm yatay tam genişlik kesitlerinde ham/yama akı ve alt bölge dış yük dengesi, altı FEM/24 kesit çiftinin izole V8 test gövdeleri geçti. Yama bazı kuvvetleri kötüleştirir; perde kabuk ağı değişmedi. Sırada ayrı perde ağı inceltmesi ve dengeli akı, bağımsız CI; kesin RC kapalı.


## v0.69j-live-wall-shell-refinement — aday
`wallShellRefinement`, `wall_shell_refinement_test.mjs W2|W2-offset`: iki taban perdesi 64/180/604 üçgen, diğer yüzeyler ve toplam yük sabit; iki tam V8 test gövdesi geçti. Yama ve ham kesit artıkları azalır ancak sıfır değil. Sırada dengeli akı ve fiziksel yakınsama, CI; kesin RC kapalı.


## v0.69j-live-balanced-wall-line — aday
`balancedWallLine`, `wallBaseSectionAudit` çizgi projeksiyonu ve `wall_shell_refinement_test.mjs W2|W2-offset`: 24 çizgi, ham sonuç korunur, altı bileşen hedefe dengelenir. Ağırlıklı düzeltme son ağ %0.151/%0.174, analitik testler geçti. Sırada 2B hücre/ortak kenar akısı ve bağımsız yerel denge. CI ve kesin RC kapalı.


## v0.69j-live-conservative-shell-edge-network — aday
`conservativeShellEdgeNetwork`, `wallEdgeNetworkAudit`, `wall_shell_refinement_test.mjs W2|W2-offset`: 12 perde ağı cebirsel 6 bileşenli hücre dengesi, analitik -2 kNm iç kenar testi. İnce ağ max düzeltme %27.13/%27.83; afin yük yayma ve sıfır dış akı model tercihidir. Sırada fiziksel sınır ayrımı ve simetrik tensör/çift alanı; CI ve kesin RC kapalı.


## v0.69j-live-shell-boundary-load-split — aday
`splitShellBoundaryLoads`, `conservativeShellEdgeNetwork` açık sınır girdisi, `wall_shell_refinement_test.mjs W2|W2-offset`: 12 perde ağı, ince ağ max düzeltme %7.96/%12.01 (önce %27.13/%27.83). P1 sanal iş ve bileşke korunur, analitik sınır testi geçti. Fiziksel sınır gerilmesi ve simetrik tensör, CI açık; kesin RC kapalı.


## v0.69j-live-affine-shell-tensor-compatibility — aday
`affineShellCellFit`, `shellTensorCompatibility`, `wall_shell_refinement_test.mjs W2|W2-offset`: 3392 hücre, rank17; W2 tam kenar uyumu, ofset ince ağ 1150/1208. Yerel PDE ve büyük katsayı düzeltmeleri nedeniyle kesin tasarım kilitli. Sırada uyumluluk kısıtlı kenar çözümü ve diferansiyel denge, bağımsız CI.


## v0.69j-live-polynomial-shell-pde-edge-fit — aday
`polynomialShellCellFit`, `shellTensorCompatibility`, `wall_shell_refinement_test.mjs W2|W2-offset`: P2 N/Q, P3 M, PDE 21 rank ve kenar null uzayı 12 rank; 3392/3392 hücre cebirsel yük ve entegre kenar uyumlu. Analitik ve uyumsuz hedef/drilling örneği geçti. Sırada noktasal ortak kenar sürekliliği, fiziksel sınır ve constitutive uyum, CI; kesin RC kapalı.


## v0.69j-live-polynomial-trace-reduction — aday
`reducePolynomialTraceJumps`, `wall_shell_refinement_test.mjs W2|W2-offset`: PDE ve kenar integral null uzayında 8 adım, 12 perde ağı/4928 iç kenar; ince ağ max iz oranı %3.94 -> %2.02 ve %4.88 -> %2.26. Her iki son izole V8 gövdesi, sabit alan ve tek hücre testi geçti. Dış kenar iz değişimi ölçülür, fiziksel sınır/tam süreklilik ve CI açık; kesin RC kapalı.

## Ürün odaklı devir — 17.12.2026
Yeni aday `product-preview/index.html`; `python product-preview/build.py` ile güncel iki eş ana HTML ve live/active kaynaklardan üret; `node product-preview/form_engine_test.mjs R1` ve `W2-offset`; `python product-preview/browser_test.py` (Playwright/Chromium). `MiniCad product preview acceptance` CI. Form-motor 4 FEM izole V8 geçti, tarayıcı teyidi bekleniyor. Öncelik ürün kabul kapıları; araştırma yalnız zorunlu engel olduğunda. Tasarım kilitleri korunur.


## Ürün önizlemesi 2 — statik sonuç özeti (doğrulama adayı)
Tekil ve ayrı yük durumlarına, mevcut Worker özetinden okunabilir G/Q, çubuk/kabuk sonuç kaydı ve göreli denge artığı görünümü eklendi; tekilde en büyük mutlak düşey deplasman mm. Teknik JSON korunur; tasarım kilidi, eksik/bozuk sonuç ve geçersizleşme kontrolleri var. 2 olumlu ve 6 olumsuz izole JS özet testi geçti; gerçek tarayıcı ve yeni CI teyidi bekleniyor. Ana motor ve kesin tasarım kilitleri değiştirilmedi. Sırada gerçek tarayıcı kabulü ve çoklu durum inceleme akışının testi.


## Ürün önizlemesi 3 — çoklu statik yük durumları (17.12.2026)
- Ürün hazır listesi motorla uyumlu G ve G+Q durumlarına düzeltildi: önceki G=0, Q=1 girdisi motorun pozitif G sınırı nedeniyle tüm çoklu çözümü reddediyordu. Motor sınırı korunur; G+Q eksi G, tek yönlü temas nedeniyle bağımsız Q çözümü değildir.
- Özgün kaynaklarla izole V8 (UTF-8, Blob boyutu ve JSON veri kopyası adaptörleri) R1 ve W2-offset, toplam 4 FEM ve 8 eleman incelemesi geçti. Göreli denge artığı en çok 2.239006e-13; iki modelde Q-only ve değişmiş durum kimliği reddedildi. Kanıt: `product-preview/multi_case_evidence.json`. Bu sayılar fiziksel/normatif doğrulama değildir.
- Chromium testine gerçek çoklu Worker, JSON indirme, durum/eleman seçimi, yalnız ilgili sonuç geçersizleşmesi ve Q-only reddi eklendi. Gerçek Chromium/CI ve Node CLI henüz teyit edilmedi. Sıradaki iş bu kabul sonucunu kapatmak, sonra dinamik/deprem entegrasyonu; kesin tasarım kilitli.


## Ürün önizlemesi 4 — statik panel yaşam döngüsü (17.12.2026, doğrulama adayı)
- Kapatma, yeniden açma ve form yenilemede mevcut statik motor girdisi boşaltılır, input olayıyla tekil/çoklu sonuçlar ve çalışan Worker eşzamanlı geçersizleştirilir; özet MutationObserver kayıtları açıkça kapatılır. Ürün panelinden bağımsız harici girdili zımbalama aday paneli çıkarıldı; motor ve harici aday hesabı değiştirilmedi.
- Gerçek Chromium kabulüne aynı olay turunda hesap başlatıp yenileme/kapatma, Worker terminate çağrısı, eski panelin ayrılması, temiz form ve görünür eski sonuç bulunmaması denetimleri eklendi. Üretilmiş tek dosya HTML güncellendi; JS sözdizimi kontrolü yapıldı. Gerçek tarayıcı/CI sonuçları henüz yok. Sıradaki kapı statik ürün kabulü, ardından dinamik/deprem entegrasyonu; kesin tasarım kapalı.


Ürün önizlemesi 4 yeniden regresyon kaydı: `33a85898` kaynaklarında özgün R1 ve W2-offset form-motor test gövdeleri izole V8'de tekrar geçti (4 FEM, 8 inceleme, 10 negatif form, 2 olumlu/6 olumsuz özet kontrolü, G=0 ve eski kimlik reddi). En büyük göreli denge artığı 2.239006003502197e-13. Üretilmiş HTML kaynaklardan build.py birleştirme mantığıyla bayt içeriği eşleşti. Kanıt `product-preview/lifecycle_evidence.json`. Bu test DOM/Worker yaşam döngüsü kabulü değildir; gerçek Chromium çalışması [50127566331](https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50127566331) sorgu sırasında sırada. Kesin tasarım kilidi korunur.


## Ürün önizlemesi 5 — aktif model dinamik / yatay elastik spektrum tanısı (18.12.2026, kabul adayı)
- Önceki b135a31f development esas alındı. Canlı statik formun aynı doğrulanmış proje, malzeme, G/Q, kütle psi, zemin ve bağlantı girdileri yeniden kullanılır. `product-preview/dynamic_form.js`: gerçek remesh G+Q temas sonucu üzerinden sabit temas teğeti, modal69e.prepare ve sparse68tnSolve (2–16 mod), kaynak beyanlı SDS/SD1 ile mevcut %5 sönümlü azaltılmamış X/Y spektrum ve CQC toplam model atalet tanısı. Yatay elastik spektrum köşe periyotları için TBDY 2018 §2.3.4.1, denk. 2.2–2.3, resmi kaynak https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf ; normatif tasarım doğrulaması değildir.
- Model/form/spektrum kimlikleri, iptal, süre sınırı, Worker, indirme, statik/spektrum değişikliği ve panel kapatma/yenilemede senkron geçersizleştirme eklendi. Ana iki HTML ve önceki motor korunur. Ürün HTML SHA256 d7456c2e9502cc8e324ef22351ceb35d5630773a4a00a61ce20137418a922fe4.
- Yerel Node v24.24.0: R1 ve W2-offset 4'er mod, T1 sırasıyla 0.477533 s ve 0.904968 s; maksimum özvektör artığı 3.925697e-7; 10 negatif spektrum girdi kontrolü, eski model ve değişmiş spektrum kimliği reddi, bağımsız basit elastik atalet aritmetiği geçti. İki özgün statik form-motor regresyonu geçti. Kanıt ve dosya bütünlüğü: `product-preview/dynamic_evidence.json`. Sentetik örnekler; gerçek proje sonucu değildir.
- Chromium yerelde başlatılamadı: sistem launcher var fakat /usr/lib/chromium/chromium binary yok. `python product-preview/dynamic_browser_test.py` ve iki Node testi ürün CI içine eklendi; yeni gerçek tarayıcı kabulü henüz teyit edilmedi. Radye dahil brüt kütle oranı normatif modal yeterlilik değildir; eksik mod, yatay dışmerkezlik, azaltma ve taban kesmesi, düşey yerel deprem, göreli öteleme, işaretli birleşimler, fiziksel temas, bağımsız mühendis ve iOS doğrulaması açık. Kesin tasarım, RC ve yayın kilitli.
- Sıradaki kapı: gerçek Chromium dinamik/önceki statik kabulü ve CI sonucunu kapat; sonra aktif model yatay yön/eksantrisite, üstyapı kütlesi ve modal yeterlilik, kat kesmesi/ötelemeler ve işaretli birleşim aktarımı. Araştırma yeni ürün işlevini engellediğinde yapılır.


## Ürün önizlemesi 5 — dinamik yaşam döngüsü kabul düzeltmesi (18.12.2026)
- 8da92650 CI 30/31 başarılı; ürün kabulü https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50291332784 (job 155121951668). R1/W2-offset statik ve dinamik Node, build ve Chromium statik kabul geçti. Gerçek Chromium dinamik hesap, sonuç/JSON indirme ve spektrum düzenleme denetimleri geçti; yaşam döngüsü testinde `running:true, terminated:0` nedeniyle kabul tamamlanmadı.
- Neden: sentetik, kabarcıklanmayan input olayı formdaki bubble dinleyicisine ulaşmadı. Hem statik hem dinamik formda input/change yakalama evresi kullanılır; mevcut eşzamanlı sonuç temizleme ve Worker sonlandırma mantığı korunur. Gerçek kontrol ve programatik input/change, iptal, yenileme, kapatma için aynı olay turunda Worker terminate denetimleri genişletildi (test gevşetilmedi). Ana FEM motoru, modelleme ve tasarım kilitleri değişmedi.
- Dört yerel Node regresyonu (R1, W2-offset statik/dinamik) yeniden geçti; JS sözdizimi, Python derleme ve HTML build geçti. Ürün HTML SHA256 c79a4e73907c8e50f7781aabc377b2a58c2c0e0a7d11f46bd467a7f9664bf66e. Yerel Chromium binary yok, yeni GitHub gerçek tarayıcı kabulü henüz bekleniyor. Kanıt `product-preview/dynamic_evidence.json`.
- Sıradaki kapı: düzeltilmiş dinamik kabul kaydı; ardından üstyapı kütle/kat aidiyeti, yatay dışmerkezlik, modal yeterlilik, kat kesmesi/göreli öteleme. Kesin RC/tasarım ve iOS yayın kapalı.


## Ürün önizlemesi 5 — gerçek dinamik Chromium kabulü (18.12.2026)
- e0110775 GitHub Actions https://github.com/fevzicakmak/MiniCad-MASTER/actions/runs/50292837978 / job 155127061008 başarılı. İki statik, iki dinamik Node, HTML build, önceki Chromium statik ve yeni Chromium dinamik hesap/JSON/iptal, sentetik input/change ve yenileme/kapatma eşzamanlı Worker temizliği testi geçti. Önceki tarayıcı yaşam döngüsü kapısı kapatıldı. Bu committe sorgu sırasında tüm 31 workflow'un 30'u başarılı, 1'i çalışıyordu. Kesin tasarım ve fiziksel iOS doğrulaması ayrı kapıdır.

## Ürün önizlemesi 6 — kaynak elemanına göre radye/üstyapı kütle ayrımı (18.12.2026, kabul adayı)
- Mevcut remesh G/Q eşdeğer yük defteri üzerinden açık psi ile her kaynak elemanın sahibi kata ait kütle/ağırlık/merkez ve ayrı radye kütlesi hesaplanır. Düğüm bazında mevcut tam kütle köşegeniyle ve toplam yönsel kütleyle denge denetlenir. Kat sahipliği fiziksel diyafram veya normatif bina tabanı değildir; kütle yer değiştirmez. Belirsiz sahiplik ya da defter hatasında ayrım BLOCKED, önceki kilitli doğal titreşim sonucu korunur.
- X/Y azaltılmamış yatay spektrum için her modun işaretli kaynak kütle katkısı, toplam modal katılım ve mevcut Sa üzerinden atalet kuvveti ayrımı. Üstyapı/radye/kat sahipliği CQC ayrı işaretli vektörlerden elde edilir; CQC büyüklükleri birbirinden çıkarılmaz veya toplanmaz. Ürün özeti/JSON dökümü eklendi. Tasarım taban kesmesi, fiziksel kat kesmesi, R/D/I, modal yeterlilik, dışmerkezlik ve işaretli birleşim aktarımı değildir.
- 3 yerel Node dinamik regresyonu: R1 psi=.3 radye 35.944997 t, üstyapı 18.481490 t; W2-offset psi=.3 radye 64.700994 t, üstyapı 106.369249 t (2 ayrı kat); R1 psi=.6 radye 37.474571 t, üstyapı 19.319084 t. Max düğüm kütle hatası 4.45e-16 t, max modal atalet farkı 2.28e-13 kN. Bağımsız dikdörtgen radye 5×5 ve 9×5 m, 50 cm kalınlık, açık yükler/katsayı ile G/Q/kütle el hesabı ve ayrı CQC matris çarpımı geçti. R1/W2-offset statik regresyonları yeniden geçti. Sentetik örnekler gerçek proje doğrulaması değildir.
- Ürün HTML SHA256 adb81d418bc8fcdbfe5d93b37c706ea2ec46e161ae09be5a0c686d519cd3ff41. `product-preview/dynamic_evidence.json` güncellendi. R1 farklı psi Node CI ve yeni kütle dökümü Chromium kabulü eklendi; yeni CI henüz bekleniyor. Ana iki HTML ve FEM motoru değişmedi, kesin tasarım/RC/yayın kilitli. Sıradaki aşama: ürün kabulü, fiziksel üstyapı taban ve kat aidiyeti/±%5 dışmerkezlik, modal yeterlilik, kat kesmesi/ötelemeler ve işaretli birleşim aktarımı.


## Aktif proje ürün aşaması — modal kapsam ve kısmi ±%5 dışmerkezlik (2026-12-18)

- Kaynak development `c1c745eb`; önceki 31/31 push iş akışı başarılı, gerçek Chromium ürün kabulü run 50293870106 başarılı. Ana iki HTML ve FEM motoru korunmuştur.
- Modal tarama: brüt toplam model ve ayrıca doğrulanmış üstyapı kaynak-etki vektörü için ayrı paylar. Fiziksel köşegen kütle metriğinde üstyapı etkisinin normu Σ(m_üst²/m_toplam); modal projeksiyonların kareleri/normu; kalan ortogonal pay (sayısal tolerans dahil) herhangi bir atlanan tek mod için teorik üst sınır. %95 ve %3 eşikleri TBDY 2018 §4.8.1.2 referanslı sayısal taramadır, bina tabanı/kütlesi ve yakın özdeğer grubu/eksik mod etkisi doğrulanmadığından normatif onay DEĞİL. AFAD kaynak: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf .
- İsteğe bağlı ayrı deneysel rijit döşeme modeli: her katta tek kenar-bağlı eş düzlemli döşeme, tam remesh G+Q sabit temas ve rijitlik, açık ψ. Orijinal fiziksel kısıtlar korunur; yeni diyafram kısıtları ve rotasyonları, doğrudan kinematik aidiyet denetimi; yalnız saf üstyapı kütlesi yatay kütle hareketinde kaydırılır, fiziksel K ve T / düşey hareket / radye değişmez. Rijit sıfır ve EX+/EX−/EY+/EY− özçözümleri; gerçek dış sınır değil döşeme ağ izdüşümü boyutu kullanılır. Bu nedenle tam §4.5.10 dışmerkezliği, tasarım taban kesmesi veya A1 sonucu değildir. Birden fazla döşemeli/bağlantısız/belirsiz kat BLOCKED; yarı rijit asıl sonuç korunur. Ürün formu, JSON, hash ve iptal yaşam döngüsü korunur.
- Yerel 3 dinamik + 2 statik Node regresyonu, HTML build ve Python test sözdizimi geçti. R1 ψ=.3: brüt X/Y %99.998/%99.841, üstyapı kaynak-etki %79.454/%37.259; 3.7×3.7 m ağ, ±0.185 m; kaydırılan 7.468555 t, kalan 46.957932 t; rijit sıfır T1 .477531 s, dört işaretli T1 .478704 s, maks özçözüm kalanı 7.45e-7. R1 ψ=.6 kütle değişimi ve simetrik ± durumları doğrulandı. W2-offset üstyapı kaynak-etki %65.301/%79.921; çoklu döşeme nedeniyle dışmerkezlik engellendi (beklenen). El hesabı ofset, kütle korunumu, simetrik işaret sonuçları, sıfıra göre fark, negatif eşik ve giriş kimliği testleri geçti.
- `product-preview/dynamic_evidence.json` güncellendi; ürün HTML SHA256 5b94021ba8a83fc9b47c7d79b04e8df4ff49a2dbd6b9c703b5f7e5f474c7c0a5. Yeni gerçek Chromium kabulü CI'da çalışacaktır (yerelde tarayıcı ikilisi bulunamadı). Tüm tasarım, tam kaydırma, normatif yeterlilik, RC ve yayın kilitleri kapalı. Sıradaki: gerçek diyafram sınırları/çok döşemeli kat ve bina tabanı, tam üstyapı kat kütle yerleşimi, yakın mod grubu/artan mod sayısı ve eksik-mod etkisi; ardından fiziksel kat kesmesi, kat ötelemesi ve kuvvet aktarımı.


## Aktif proje ürün aşaması — çok döşemeli kat diyafram bağlantısı (2026-12-18)

- Kaynak development `58fb721`; önceki 31/31 push iş akışı başarılı, gerçek Chromium ürün kabulü 50296508900 başarılı. Ana iki HTML / FEM motoru korunmuştur.
- Önce her döşeme kaynak ağının tek kenar-bağlı, eş düzlemli, çakışmayan kenarlı bileşen olduğu denetlenir. Aynı kattaki döşemeler yalnız fiziksel ortak FE kenarı veya iki kaynak sınırında aynı kiriş ve gerçek ortak kiriş istasyonuna X/Y monolitik ofset MPC denklemlerinin doğrulanması, kirişin karşılıklı yüzlerindeki ağ kenarlarının pozitif izdüşüm ortaklığıyla bağlanır. Yalnız kat adı, yakın koordinat veya tek köşe yeterli DEĞİL. Her aktif katta tek doğrulanmış bağlı grup gerekli; ayrı/kot farklı/kanıtsız diyafram BLOCKED. Bu topolojik adaylık, TBDY §4.5.6.4 rijitlik uygunluğu veya §4.5.10.2 tam dışmerkezlik onayı değildir (AFAD birincil kaynak https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf).
- Fiziksel nullspace mevcut modal montajdan alınır: ek diyafram denklemleri daha küçük indirgenmiş uzayda çözüldü; bileşik dönüşümde tüm orijinal MPC satırları ve diyafram kinematiği tekrar denetlendi. K ve temas sabit, ayrı rijit sıfır ve dört işaretli kaydırma özçözümleri. Mesh izdüşüm boyutu kullanılır, tam bina dış sınırı değildir. Sadece saf üstyapı ve tek doğrudan kinematik eşleşen kütle aktarılır. Yeni JSON/ürün özeti bağlı döşemeler, bağlantı tanığı, kat boyutu, kalan üstyapı kütlesi, karma/radye düğümü/belirsiz/eşleşmeyen nedenleri, kapsam oranı ve fiziksel kısıt kalanı içerir.
- W2-offset ψ=.3 iki kat × iki döşeme: iki ortak kiriş MPC tanığı, 7.7×3.7 m birleşik ağ, EX± 0.185 m / EY± 0.385 m; 106.369249 t üstyapı kaynak kütlesi, her katta 14.937109 t doğrudan eşleşen, toplam 29.874218 t (%28.0854), kalan üstyapı 76.495031 t. Radye 64.700994 t yerinde. Rijit sıfır/EX+/EX−/EY+/EY− T1: .90491754/.90289529/.90756237/.91195448/.90067384 s. Fiziksel MPC kalanı 3.13e-17; en büyük modal kalan 9.94e-7 (<1e-6 test sınırı). R1 ψ=.3 ve .6 önceki periyotları ve ofsetler korunmuştur. Ortak sınır silme, X/Y MPC kaldırma ve MPC katsayısı bozma negatif testleri üçü de reddedildi. 3 dinamik + 2 statik yerel Node regresyonu, HTML build ve Python sözdizimi başarılı.
- `product-preview/dynamic_evidence.json` güncellendi, SHA256 ürün HTML dd8d1f5188ab89930c70d409292b2479e67dc402d1ab37744f1b99c85a1a8de6. Yeni W2-offset gerçek Chromium Worker/form/JSON kabul testi eklendi; yeni R1/W2 kabulü CI'da bekleniyor (yerelde Chromium ikilisi bulunamadı). Tüm kesin tasarım, tam kaydırma, normatif yeterlilik, RC ve yayın kilitleri kapalı. Sıradaki: bina tabanı, ara kot ve kiriş/perde/kolon fiziksel üstyapı kat kütlesi yerleşimi; artan mod sayısı/yakın mod grubu ve eksik-mod etkisi; fiziksel kat kesmesi/öteleme ve işaretli kuvvet aktarımı.


## Aktif proje ürün aşaması — fiziksel kat seviyesi kütle envanteri (2026-12-18)

- Kaynak development `da3a9ec`; önceki 31/31 push iş akışı ve R1/W2-offset gerçek Chromium ürün kabulü 50300008781 başarılı. Ana iki HTML / FEM motoru korunmuştur.
- Remesh G+ψQ kaynak yük defterindeki her eleman-düğüm G,Q kütle katkısı korunur. Radye gerçek orta düzlemi ve üst kotu, her kat gerçek döşeme üst kotu ve kat yüksekliği, yatay kiriş/döşeme orta düzlem-kesit üst kotu, kolon/perde uçları/ara kotları ve fiziksel ağ koordinatları birlikte doğrulanır. Bodrum veya belirsiz taban, farklı kat düzlemi, eğik kolon/karma sınıf vb. kapsam dışı BLOCKED; radye üstü geometrik taban yönetmelik bina tabanı DEĞİL.
- Yatay eleman kütlesi doğrulanmış üst kat seviyesine muhasebe olarak yazılır; düşey eleman her nodal payı iki komşu arayüze (1-t,t) ile böler, t=(z-z_alt)/(z_üst-z_alt). Radye yerinde ayrı satırdır. G ve Q ayrı kapanış, sınıf/eleman/seviye payları, gerçek ağırlık merkezi, fiziksel düğüm kütlesi ve üç yönde ilk moment kapanışı; düşey eleman z-kütle ilk momenti korunur, yatay elemanın gerçek merkezinden üst seviyeye muhasebe projeksiyon moment farkı açıkça ayrı raporlanır. Bu, fiziksel özmodal M/T hareketinin değiştirilmesi veya §4.5.9.3 tamamlanması DEĞİL (AFAD TBDY §4.5.9.2–3 https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf).
- Orijinal fiziksel özvektörlerden işaretli kat-seviye elastik atalet kaynak dökümü ve CQC; toplamları mod bazında ve matris çarpımı ile kontrol. Taban üzeri pay için ayrı etki vektörü (fiziksel düğümdeki kesirli payın kare / toplam kütle metriği) ve modal %95/%3 taraması eklendi; normatif modal yeterlilik, eksik-mod spektrum etkisi, yakın grup, kat kesmesi ve tasarım kapalı. Ürün özeti/JSON/kimlik/iptal işlevi korunur. Önceki kısmi ±%5 kütle hareketi değişmedi.
- R1 ψ=.3: radye 35.944997 t; geometrik taban üstyapı payı 2.447319 t; z=3 m kat 16.034171 t (kolon 2.447319, kiriş 6.118297, döşeme 7.468555 t); yeni dört mod kat-seviye kaynak-etki X/Y %87.314/%33.322. W2-offset ψ=.3: radye 64.700994 t; z=0 geometrik taban 15.793365 t; z=3.2 m 53.184625 t; z=6.2 m 37.391260 t. Üstyapı kapanışı 106.369249 t; yeni dört mod X/Y %59.147/%83.838 (yetersiz sayısal tarama). R1 ψ=.6 değişen hareketli yük payı doğrulandı. El hesabı kolon/perde yarım kat payları, kiriş ve döşeme G+ψQ, yatay muhasebe projeksiyon momenti, bağımsız nodal ağırlıklı etki normu ve CQC denetimleri geçti. Max düğüm kütle kalanı 4.45e-16 t, max modal atalet kalanı 2.28e-13 kN, max düşey moment farkı 1.43e-14 t·m. Beş olumsuz senaryo (taban, yükseklik, kiriş üst kotu, kolon alt kotu ve perde ağı) reddedildi; önceki üç diyafram negatif testi korundu.
- 3 dinamik + 2 statik yerel Node regresyonu, HTML build, Python sözdizimi başarılı. `product-preview/dynamic_evidence.json` güncellendi; ürün HTML SHA256 e507baa8e6e22bacc94d6e98353bb6d1c0b09145aff993daa1703521ad62ee0d. Yeni R1/W2 gerçek Chromium kabulü CI'da bekleniyor (yerelde Chromium ikilisi bulunamadı). Tüm kesin tasarım, full shift, normatif yeterlilik, RC ve yayın kilitleri kapalı. Sıradaki: artan mod sayısı, yakın özdeğer grubu ve eksik-mod etkisi, normatif bina tabanı/gerçek diyafram hareketi ayrımı; fiziksel kat kesmesi/öteleme ve işaretli kuvvet aktarımı.

## 18.12.2026 — Aktif projede otomatik mod sayısı ve eksik elastik atalet tanısı
- Önceki f36f5047 commitinin 31/31 GitHub Actions iş akışı başarılı; ürün gerçek Chromium kabulü dahil (50302334599). Ana hesap motoru ve önceki doğrulanmış kaynaklar değiştirilmedi.
- Ürün formunda isteğe bağlı otomatik tarama: başlangıç 2–16, üst sınır varsayılan 16, kullanıcı en çok 32 seçebilir. Dörtlü artış, her adayın bitiminde +1 kontrol modu, 1e-5 göreli komşu özdeğer aralığı ve özçözüm/ortogonallik denetimi. Açık yakın grup yeterlilik olarak raporlanmaz; çözüm veya kütle kapsamı engellenirse son doğrulanmış kapalı ön ek, yoksa açık ön ek veya komşu kontrolsüz sabit geri dönüş açık durum koduyla gösterilir. Bu tam özdeğer sayımı değildir. Ayrı kısmi rijit dışmerkezlik vakaları başlangıçtaki sabit mod sayısında kalır.
- X/Y brüt, üstyapı kaynak ve fiziksel kat seviyesi etki vektörleri için %95 katılım ve atlanan tek modun %3'ü aşamayacağı sayısal ölçütleri birlikte taranır (TBDY 2018 §4.8.1.2: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf). Bu etki vektörleri normatif bina kütlesi olarak doğrulanmadı. Doğrulanmış ideal tam M-ortonormal açılım ve Sa≤SDS altında atlanan mutlak elastik atalet toplamına Bessel/Cauchy–Schwarz üst sınırı g*SDS*sqrt(Rg*Rs), her kalan kütle normuna +1e-6 göreli sayısal pay. CQC tasarım hatası, eleman kuvveti, öteleme veya eksik-mod tasarım düzeltmesi değildir.
- R1 4→16: ilk kesim yakın mod grubunu böldü (göreli boşluk sıfır); fiziksel kat-seviye X/Y %87.178/%33.458 → %99.878/%99.878, üstyapı kaynak %88.744/%88.744; eksik fiziksel atalet sınırı 0.526/9.359 → yaklaşık 0.010/0.010 kN. R1 24 ve 32 de çözüldü; 32'de fiziksel kat-seviye X/Y %99.908/%99.908, üstyapı kaynak %88.751/%88.751, dolayısıyla tüm kapsam eşikleri hâlâ sağlanmadı. W2-offset 4→16: fiziksel kat-seviye %59.147/%83.838 → %85.809/%89.394, üstyapı kaynak %80.600/%83.687; eksik fiziksel atalet sınırı 25.315/5.037 → 1.030/0.885 kN. Her gerçek tarama mod sınırına ulaştı; yeterlilik onayı yok. Sentetik yakın grup, başarılı eşik, açık sınır, çözücü hatası, geri dönüş, kütle kapsamı ve bağımsız sınır aritmetiği testleri başarılı.
- 3 mevcut dinamik, 2 statik, 4 gerçek otomatik regresyon (R1 16/24/32, W2-offset 16); ürün HTML yeniden üretildi, Python sözdizimi geçti. Yeni gerçek Chromium kabulü CI'ya eklendi (yerelde Chromium çalıştırılabilir dosyası bulunamadı); mobil fiziksel cihaz testi yapılmadı. JSON ve kanıt özeti product-preview/dynamic_evidence.json. Tüm kesin tasarım, tam dışmerkezlik, normatif yeterlilik, betonarme ve yayın kilitleri kapalı.
- Sıradaki ürün adımı: fiziksel kat kesmesi ve göreli kat ötelemesi (işaretli modal değerler ve bağımsız referans), sonra işaretli kombinasyon aktarımı. Normatif bina tabanı, eksik mod düzeltmesi, tam diyafram kütle hareketi, ikinci mertebe ve bağımsız normatif tasarım doğrulaması açık kalır.

## 18.12.2026 — Canlı fiziksel kat kesiti ve elastik göreli uç ötelemesi
- Önceki fda7f525 commitinin tüm 31 GitHub Actions iş akışı başarılı; gerçek Chromium ürün kabulü (50316093974) dahil. Önceki mod taraması, kaynak kütlesi, kısmi dışmerkezlik, statik çözüm ve kullanıcı arayüzü korundu; ana motor değiştirilmedi.
- Güncel normal proje formundan çıkan aynı G+Q temaslı fiziksel FE modelinin seçilmiş modal ön eki kullanılır. Her geometrik kat için orta yüksekliğe yakın, ağ düğümü içermeyen ve yatay elemanların altında kalan açık bir kat-içi kesit seçilir; gerçek kolon/perde parçalarının her birinin kesiti geçtiği kanıtlanır. Üst düğümlere birim yatay sanal öteleme vektörü w atanır ve tüm homojen MPC satırlarında uyum denetlenir. Kesit uyumsuzsa başka açık aralık aranır; hiçbiri uygun değilse kesit sonucu engellenir. Her mod ve X/Y için işaretli atalet w^T M φ Γ Sa*g, bağımsız rijitlik işi w^T K φ Γ Sa*g/λ ile karşılaştırılır; göreli kalan <2e-5 ve ayrıca CQC kapanışı gerekir. Sabit düşey temas yayları yatay sanal iş yapmaz. Kesit kotu raporlanır. Bu ayrık düğüm-kütle FE iç kesiti normatif kat/taban kesmesi değildir; herhangi bir eleman istasyonunun dağılımlı gerilme integrali olarak da sunulmaz.
- Her düşey kaynağın bağlı ağında alt/üst kotta aynı x,y istasyonları bire bir eşlenir; kinematik uç farkı her modda işaretli (u_üst-u_alt) olarak bulunur, farkın CQC büyüklüğü ve Δ/h, tüm doğrulanmış çiftlerin en büyüğü raporlanır. Modların ayrı maksimumları birbirinden çıkarılmaz. Bağlantısız ağ, eksik/eşsiz olmayan uç ve uyumsuz kesit kısıtı güvenli biçimde bloklanır. Gerçek elastik hareket (radye hareketi dahil), etkin yönetmelik göreli ötelemesi/limit kararı değildir. AFAD TBDY 2018 4B.2 ve 4.9.1: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf; bu aşamada azaltma, etkin öteleme katsayıları, yönetmelik bina tabanı, ±%5 vaka zarfı ve tasarım limit kontrolü uygulanmadı.
- 8 mod, sentetik spektrum SDS=1 SD1=.4: R1 X/Y z=1.375m kesit 143.532/143.532 kN, en büyük göreli uç 3.966/3.966 mm (4 kolon çifti); W2-offset kat 1 z=1.200m X/Y 422.919/427.029 kN ve 4.556/8.868 mm; kat 2 z=4.325m X/Y 184.087/190.829 kN ve 3.805/8.040 mm (her katta 12 kolon/perde çifti). Maksimum normalize modal denge kalanı 5.06e-7. Gerçek yeniden montaj/özvektör üzerinden bağımsız işaretli kesit ve fark hesabı, bağımsız kapalı biçim iki serbestlik dereceli 1t/1 kN/m iki katlı sistem, işaretli CQC ve en kritik çift denetimleri geçti. Olumsuz MPC, uyumsuz uç, bozuk K reddedildi.
- Yeni iki kat cevabı Node testi, 3 mevcut dinamik, 4 otomatik (R1 16/24/32, W2-offset 16) ve 2 statik Node regresyonu başarılı; ürün HTML yeniden üretildi, Python sözdizimi başarılı. R1 ve W2 gerçek Chromium testine ürün özeti/JSON doğrulaması eklendi, yeni CI sonucu beklenir (yerel Chromium çalıştırılabilir eksik). Kaynak/kanıt kayıtları product-preview/dynamic_evidence.json; tasarım, normatif yeterlilik, birleşim, betonarme ve yayın kilitleri kapalı.
- Sıradaki: fiziksel modal hareketlerden eleman bazında işaretli iç kuvvet/istasyon sonuçlarının çıkarılması, aynı mod CQC kovaryansları ve güvenli yük birleşimi aktarımına hazırlık. Daha sonra normatif ölçekleme, tam dışmerkezlik ve ikinci mertebe doğrulanmadan kesin tasarıma/RC'ye geçilmez.

## 18.12.2026 — Canlı işaretli modal eleman kuvvetleri ve CQC kovaryansı
- Önceki e1b811a commitinin 31/31 GitHub Actions iş akışı başarılı, gerçek Chromium ürün kabulü 50318111245 dahil. Ana hesap motoru ve önceki ürün işlevleri korunur.
- Aktif proje formundan aynı remeshed G+Q sabit temaslı, kaydırılmamış fiziksel FE modelindeki seçilmiş modlar kullanılır. Her X/Y yönü için u_n=φ_n Γ_n Sa_n*g/λ_n; gerçek çubuk parçası Klocal/Kglobal, CST membran ve DKMT kabuk operatörleriyle işaretli modal sonuçlar. Çubuk I/J -I,+J konvansiyonu ve N,Vy,Vz,T,My,Mz (kN/kNm); perde, döşeme ve radye üç yerel Gauss noktasında Nxx,Nyy,Nxy,Mxx,Myy,Mxy,Qx,Qy (kN/m ve kNm/m). Kaynak eleman, parça, fiziksel DOF, yerel eksen, istasyon koordinatı ve kabuk barycentric kimliği tutulur. Çubuk elastik uç denge ve yerel/global dönüşüm kontrolü vardır. Kabuk Gauss bileşkesi tüm perde kesitinin entegre kuvveti değildir; dağıtılmış modal ataletli sürekli kesit diyagramı hesaplanmadı.
- Aynı CQC korelasyon matrisi ile her istasyonda işaretli modal bileşen vektörleri, CQC ve SRSS büyüklükleri ve tam çapraz bileşen kovaryansı. X/Y ayrı, azaltılmamış elastik ve ölçek uygulanmadı. CQC maksimumları eşzamanlı işaretli tasarım vektörü değildir. TBDY 2018 4B.2 (https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf) azaltılmış tasarım spektrumu ve doğrultu birleştirmesini gerektiren kapsamdan ayrıdır. Modal fiziksel K_e φ montajı + yatay yaylar, m.upper ile bağımsız karşılaştırılır; sabit aktif düşey yaylar eklenip T^T K φ, indirgenmiş Kq ve λT^T M φ ile denetlenir. Montaj/teğet <1e-7, modal denge <2e-5. Eksik/tekrar parça veya hatalı dönüşüm bloklanır; kaynak bütçesi (1 milyon sayısal çıktı ve 350 milyon CQC çarpım adayı) aşılırsa yalnız eleman tanısı bloklanır, sessiz kırpma yok.
- Ürün ekranında eleman, ağ parçası, yön, istasyon, mod seçicileri; seçilen modun işaretli değeri, CQC/SRSS ve açılır yerel kovaryans matrisi. Seçim çözümü geçersizleştirmez; gerçek hesap girdileri değiştiğinde sonuç ve JSON iptal olur. JSON tüm modal istasyonları içerir.
- 8 modlu sentetik R1: 10 kaynak eleman/176 parça, 64.512 bağımsız işaretli bileşen denetimi; ilk kolon X-I CQC N=21.344 kN, Vy=35.883 kN, Mz=59.765 kNm. W2-offset: 35 kaynak eleman/396 parça, 142.080 bağımsız bileşen; ilk perde X Gauss 1 CQC Nxx=94.959 kN/m, Nxy=57.275 kN/m, Myy=4.573 kNm/m. Maksimum bağımsız bileşen bağıl farkı 1.83e-9, elastik montaj 2.61e-11, teğet 1.73e-10, modal denge 1.54e-6. 16 modda 176/396 parça tam çıktı; R1 24/32 modda da önceki kabul geçti. Birinci bağımsız testte W2 kaynak eleman sayısının yanlış 34 beklentisi düzeltildi: 12 kolon +14 kiriş +4 perde +4 döşeme +1 radye =35. Analitik EA/L çubuk, Euler eğilme, sabit CST membran, DKMT saf eğrilik ve tüm kovaryansların bağımsız matris çarpımı denetimi geçti. Eksik statik parça, yinelenen parça ve bozuk lokal/global K reddedildi.
- İki yeni modal eleman, iki kat cevabı, üç mevcut dinamik, dört otomatik (R1 16/24/32, W2-offset 16) ve iki statik olmak üzere 13 yerel Node regresyonu başarılı; ürün HTML yeniden üretildi, Python sözdizimi başarılı. İki yeni gerçek Chromium seçici/JSON kabulü CI'ya eklendi; yerelde Chromium çalıştırılabilir dosyası eksik, yeni CI bekleniyor. Kanıt: product-preview/dynamic_evidence.json; seçili örnekler, tüm parçalardaki denetim sayıları ve karşılaştırma kalıntıları tutulur. Kesin tasarım, normatif yeterlilik, birleşim aktarımı, RC ve yayın kilitleri kapalı.
- Sıradaki: aynı fiziksel parça, istasyon, eksen ve birim kimliğinde işaretli statik yük durumları ile modal sonuçların eşleştirme/uyum denetimi; yalnız doğrulanmış bileşen bazlı birleşim adayları (tasarım vektörü değil). Normatif spektrum azaltması/taban ölçeklemesi, tam ±%5 dışmerkezlik ve düşey deprem, ikinci mertebe ve betonarme doğrulaması açık.

## 18.12.2026 — Aynı istasyonda statik/modal bileşen eşleştirme ve eksik yatay birleşim adayları
- Önceki 20963272 commitinin tüm 31 GitHub Actions iş akışı başarılı; ürün gerçek Chromium kabulü 50319744275 dahil. Ana motor ve önceki ürün işlevleri değişmedi.
- Tek normal proje formu, aynı remeshed fiziksel ağ, aynı kaynak parça/DOF, yerel eksen, bileşen, birim, çubuk I/J veya kabuk Gauss koordinatı ve barycentric kimliği, proje/girdi/modal seçenek hash'leri ve geometri hash'i doğrulanır. G+Q ile 0,9G birbirinden bağımsız gerçek ayrık temas çözümüdür; sadece Q sonucu türetilmez, G+Q ölçeklenmez. Modal G+Q teğetindeki DOF, yay rijitliği ve açık/basınç durum dizisi hash'iyle her statik durum eşleştirilir. Belirsiz temas, değiştirilmiş maskenin veya eksik/stale statik parça kaydının sonucu güvenli biçimde engellenir; diğer uyumlu durum korunur. Aynı maskenin birleşik elastik tepe yükleri altında değişmediği kanıtlanmadı.
- Her tek bileşen için, ayrı X/Y azaltılmamış CQC büyüklükleri ve gerçek işaretli statik değer ile iki ana yön × dört bağımsız işaret (±1 X ±0,3 Y; ±0,3 X ±1 Y) olmak üzere sekiz aday hesaplanır; min/max ve kimliği, eksik etkiler ve ortak vaka anahtarı saklanır. Bağımsız kapalı biçim zarfı statik ± max(EX+0,3EY; 0,3EX+EY) kontrolü. TBDY 2018 §4.4.1, §4.4.2 Denk.(4.9), §4.4.3 ve §4.4.4 Denk.(4.11–12) doğrulandı (https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf); bu ürün tanısı azaltılmış tasarım spektrumu değildir. G+Q durumunda 0.2S ve +0.3E_Z, 0,9G durumunda H ve -0.3E_Z eksik olarak yazılır; sıfır varsayılmaz. Tüm bileşenler aynı anda oluşmuş bir işaretli N/V/M tasarım vektörü değildir. Tam dışmerkezlik, normatif taban ölçeklemesi, birleşik temas ve betonarme aktarımı doğrulanmadı. Kaynak sınırı 300.000 aday değeri; aşılırsa tüm birleşim tanısı engellenir.
- Ürün eleman inceleyicisi aynı seçili istasyon için statik temel durum ve bileşeni seçtirir; işaretli statik, X/Y CQC, sekiz yönsel aday ve alt/üst aday değerleri gösterir. Eksik veya engellenmiş durum gerekçesi görünür. Bu inceleme seçicileri mevcut çözümün kimliğini değiştirmez; gerçek model/girdi değişimi JSON'u geçersizleştirir. Tüm adaylar ve gerekli kilitler JSON'da saklanır.
- 8 modlu sentetik R1: 176 parça, 4032 farklı istasyon bileşeni, 64.512 aday; her iki durumda 85 aktif temas. İlk kolon I-N G+Q statik -50.102 kN, aday aralığı -77.849/-22.354 kN; 0,9G statik -38.931 kN, aday -66.679/-11.184 kN. W2-offset: 396 parça, 8880 bileşen, 142.080 aday; iki durumda 124 aktif temas. İlk perde Gauss 1 Nxx G+Q statik -20.800 kN/m, aday -126.482/+84.882 kN/m; 0,9G statik -12.646 kN/m, aday -118.329/+93.036 kN/m. 104.832 + 230.880 bağımsız karşılaştırma (yeniden çözülen gerçek statik değer, iki CQC, sekiz aday, iki uç) sıfır sayısal farkla geçti. Sentetik negatif/pozitif/ sıfır spektrum zarf aritmetiği, eski kimlik, hatalı eksen/birim, kaymış istasyon, negatif CQC, eksik statik parça/girdi ve değiştirilmiş temas testleri geçti (uyumsuz 0,9G reddedilirken G+Q korunur). Bunlar tasarım sonuçları değildir.
- İki yeni birleşim, iki modal eleman, iki kat cevabı, üç dinamik, dört otomatik (R1 16/24/32, W2-offset 16), iki statik Node regresyonu başarılı; ürün HTML yeniden üretildi, Python sözdizimi başarılı. Yeni gerçek Chromium seçici/sayısal JSON denetimi CI'ya eklendi; yerelde Chromium çalıştırılabilir yok. Kanıt: product-preview/dynamic_evidence.json. Kesin normatif tasarım, birleşim aktarımı, betonarme ve yayın kilitleri kapalı.
- Sıradaki: açık ve kaynaklı deprem tasarım parametreleriyle periyoda bağlı spektrum azaltma ve normatif ölçek denetimi (bina tabanı, R,D,I ve eşdeğer taban kesmesi doğrulanmadan kesin aktarım yok), düşey deprem/kar/yatay zemin etkilerinin kapsamı ve tam dışmerkezlik. Sonrasında doğrulanmış statik ve modal bileşenlerde tasarım birleşimi ve RC bağlantısı.

## Ürün önizlemesi — 18.12.2026 · beyanlı azaltılmış yatay spektrum ve koşullu taban ölçeği
- Kaynak başlangıç commit'i: `5a269be821456dc719931ab9c3c4455f2fcfd9d4`. Kullanıcı etkin R, D (X/Y ayrı), I ve kaynak beyan eder; sınıflandırma, DTS/BYS sistem uygunluğu, R düzeltmesi ve saha değerleri otomatik varsayılmaz. Eksik/geçersiz beyan reddedilir. TBDY 2018 4.2.1.2, 4.7.1.1, 4.7.3.2 ve 4.8.4 aritmetiği için birincil kaynak: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf ; bu tanı yönetmelik uygunluk beyanı değildir.
- Aynı işaretli modal çözümde her T için Ra ve SaR=Sae/Ra; işaretli atalet, geometrik seviyeye ait atalet, FE kesit ve gerçek uç farkları ile tüm eleman istasyon CQC/SRSS/kovaryansı per moda ayrı azaltılarak hesaplanır. Brüt elastik CQC'yi tek R'ye bölmez. Elastik sonuç ve önceki kısmi birleşim kayıtları değişmez; JSON'da kaynak kimliği ve mod çarpanı saklanır. Ürün mod/eleman inceleyicisinde azaltılmış sonuçlar ayrı görüntülenir.
- İsteğe bağlı Tp/TpA ve düzensizlik beyanıyla Tp ≤ 1,4 TpA sınırı, 0,04 m g I SDS alt sınırı ve β=max(1,γE V_eş/V_modal) adayları. Yalnız radye ve geometrik tabana ait üstyapı payı dışındaki aynı kat-seviye kütle/işaretli atalet kapsamından sayısal tanı hesaplanır. Kapsam gerçek yönetmelik bina tabanı, eşdeğer deprem yükü veya normatif kat kesmesi olarak onaylanmadı. Tablo 3.6 düzensizliği bulunmadığı beyanında γE=0,8; A1/B2/B3 var beyanında 0,9; belirsizse iki koşullu aday; tek değer seçilmez. β uygulanmaz, tasarım/RC/birleşim aktarımı, tam dışmerkezlik ve normatif yeterlilik kilitleri kapalı.
- R1 176 ve W2-offset 396 ağ parçası, 8 mod; sırasıyla 79.872 ve 175.104 bağımsız kovaryans/CQC/SRSS karşılaştırması geçti. T=0, TA, TB, TL ve uzun T analitik kontrolü, periyot sınırı, minimum kesme, iki γ koşulu, β≥1, kat kesiti/uç farkı, eski elastik ve statik+elastik adayların birebir korunması, veri eksikliği ve değişen seçenek kimlikleri regresyon kontrolleri geçti. 17 Node çalıştırması (önceki 15 + yeni 2) başarılı; ürün HTML yeniden üretildi. Kanıt: `product-preview/dynamic_evidence.json`. 
- Önceki commit CI: 29/31 başarılı; ürün Chromium'da birleşim metni büyük/küçük harf beklentisi hatalıydı (sayısal kontrol geçmişti); beklenti ekrandaki metne uyarlandı. Eski WebKit iptal testinde iki canlı tick ile Python'un sonraki iptal çağrısı arasında yarış riski vardı; iptal aynı JS tick içinde alınacak şekilde test değiştirildi. Yeni gerçek Chromium/WebKit çalıştırması CI bekliyor, yerelde tarayıcı ikilisi yok. Fiziksel iPhone/iPad testi yapılmadı.
- Sıradaki ürün kapısı: gerçek bina tabanı/üst yapı kütle kapsamı ve sistem parametreleri doğrulaması; azaltılmış/ölçeklenmiş yatay aday kuvvetlerinin güvenli aktarım kontrolü; düşey deprem, kar ve yatay zemin etkilerinin açık kapsamı ve tam dışmerkezlik. Sonrasında tam tasarım birleşimi ve RC bağlantısı.

## Ürün önizlemesi — 18.12.2026 · beyanlı bodrumsuz bina tabanı ve koşullu ölçekli birleşim
- Başlangıç commit'i `8ea3db4624c008e180fa5bdfa372e8edc24a58d0` için **31/31 GitHub iş akışı başarılı** (ürün Chromium 50324709397, düşey modal WebKit 50324709124 dahil). Önceki iki tarayıcı regresyonunun kabulü doğrulandı. Fiziksel cihaz testi değildir.
- TBDY 2018 3.3.1.1–3.3.1.3 ve 4.8.4 için birincil kaynak: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf . Yalnız kullanıcı kaynaklı bodrumsuz beyanı, modelde ilk zemin kat, ortak radye üst kotu ve beyan kotunun eşleşmesi kabul edilir. Bodrumlu/rijit bodrum kapsamı otomatik varsayılmaz. Gerçek saha/zemin kotları, sistem ve normatif kütle onayı değildir.
- Temel üst kotunun hemen üstündeki açık ağ kesiti; tüm zemin kat düşey elemanlarının geçişi, üstyapı parça kapsamı, taban altında radye, üst bölgede zemin yayı yokluğu, homojen kinematik kısıtların sanal öteleme kapanışı, düğüm G+ψQ kütle defteri ve her işaretli azaltılmış modda K u / M a dengesi doğrulanır. Kütle ve atalet aynı fiziksel üst düğüm kümesinden gelir; önceki geometrik kat-seviye projeksiyonunun β'si kullanılmaz. Taban üstünde kalan fiziksel kütle, tabandaki üstyapı payı ve radye ayrı raporlanır. Beyanlı Tp/TpA ve γ koşulları korunur; retained dominant mod ve fiziksel modal kapsam ayrıca raporlanır.
- Yeni ayrı koşullu adaylarda X/Y β yalnız üstyapıdaki azaltılmış CQC büyüklüklerine uygulanır, statik işaretli değerler değişmez. Aynı γ koşulunda iki doğrultu, kabul edilmiş G+Q/0,9G temas ve model/istasyon kimliğinde 100/30 tek bileşen adayları üretilir. Belirsiz düzensizlikte 0,8 ve 0,9 iki ayrı koşul olup tek tasarım değeri seçilmez; radye dışarıda kalır. Her β için azaltılmış kat kesit ve göreli uç farklarının koşullu ölçekli değerleri de ayrı gösterilir. Mevcut elastik ve azaltılmış kayıtlar korunur; öğe istasyon inceleyicisinde elastik/koşullu aday seçilir.
- R1: 16,23811 t fiziksel üst düğüm kütlesi, X/Y azaltılmış kesit 21,59085/24,68106 kN, 32 üstyapı ağ parçası ve 18.432 aday. W2-offset: 98,80024 t, X/Y kesit 66,59420/76,80552 kN, 180 üstyapı ağ parçası ve 118.272 aday. Toplam 85.440 bağımsız bileşen karşılaştırması, 136.704 aday. İki modelde ayrı doğrudan K u ve işaretli kütle atalet hesabı, eşdeğer kesme/β aritmetiği, kat kesit/uç farkı, eski seçenek kimlik değişimi ve 11'er negatif kontrol başarılı. W2 gerçek model yüksekliği 6,2 m; ilk testteki hatalı 6 m beklentisi düzeltilip test tekrar çalıştırıldı.
- 19 yerel Node regresyon senaryosu başarılı (17 önceki + 2 yeni; son koşullu kat cevabı eklendikten sonra iki yeni test tekrar başarılı); HTML üretimi ve Python/JS sözdizimi doğrulandı. Yeni gerçek Chromium kabul senaryosu fiziksel taban girişlerini, JSON'u, ölçekli istasyon seçimini, radye engelini ve kot değiştirme geçersizleştirmesini sınar; yerelde Chromium ikilisi yok, yeni CI bekleniyor. Kanıt `product-preview/dynamic_evidence.json`.
- Sınır: R1 ve W2 fiziksel düğüm modal kapsamı %95'e ulaşmadığından kesin yeterlilik yok; tüm düzensizlikler, gerçek bina tabanı/kütle kod eşdeğeri, rijit bodrum, sistem doğrulaması, birleşik temas, tam dışmerkezlik, S/H/E_Z ve 2. mertebe açık. Normatif tasarım, RC ve birleşim aktarım kilitleri kapalı. Sıradaki ürün kapısı düşey deprem etkisinin ve S/H yük kapsamının açık girdiyle gerçek modelde çözülüp aynı istasyonlara bağlanması; ardından tam ±%5 dışmerkezlik, yeterlilik ve güvenli RC bağlantısı.

## Ürün önizlemesi — 18.12.2026 · beyanlı kar, yatay zemin itkisi ve yaklaşık düşey deprem
- Başlangıç commit'i `3794bd06f90543fe17d225f8dc98a212f647279c`: **31/31 GitHub iş akışı başarılı**, ürün gerçek Chromium kabulü 50326739864. Yeni işlev için CI henüz bekliyor.
- Birincil kaynak TBDY 2018 4.4.3.1–2, 4.4.4.1, 4.5.9.2: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf . DTS ve kaynak açıkça beyan edilir. DTS 1/1a/2/2a için özel düşey modal eleman olmadığına dair beyan ve var olan geometrik envanter denetimi zorunlu; uzun açıklık/konsol/aktarma/eğim özel adayında yaklaşık yöntem engellenir; yerel düşey modal çözüm bu adımda tasarıma bağlanmadı. Saha DTS, sistem ve özel mesnet koşulları bağımsız mühendis onayı değildir.
- Her döşeme için üniform aşağı yönlü S ve her perde için işaretli global yatay normal H (kN/m²), sıfır dahil, açık kaynakla girilir; G/Q içinde bu yüklerin tekrar bulunmadığı beyanı gerekir. Kar ve geoteknik zemin basıncı otomatik hesaplanmaz; değişken/üçgensel H ve eğimli yüzey desteklenmiyor. Eşdeğer düğüm kuvveti, yüzey alanı, kaynak kuvvet/moment kapanışı özgün remesh üzerinde doğrulanır.
- Beyanlı kar yüzeylerinin %30'u aynı üç öteleme DOF'undaki yığılmış modal kütleye eklenir; ayrı S defteri, G+ψQ+0,3S toplamı, kaynak/perde-döşeme kat-seviye payları ve fiziksel taban kütlesi korunur. G/Q yük vektörü ve mevcut sabit G+Q temas tabanı değiştirilmez. Kütle yeni özdeğer çözümüne girer; S ayrıca 0,2 statik katsayı ile uygulanır. Modal kütle çarpanı ve statik S yükü birbirinden ayrıdır.
- 4.4.3.2 kapsamında EZ=2 SDS G/3; 4.11 statik G*(1+0,2 SDS)+Q+0,2S, 4.12 statik G*(0,9−0,2 SDS)+H. Her statik durum özgün fiziksel ağda ve tek yönlü radye temasında ayrı çözülür; nodal/global kuvvet ve moment dengesi, statik kaynak ağı ve temas kimliği kontrol edilir. Modal G+Q temasına uymayan statik çözüm raporlanır ancak yatay CQC ile birleşimi engellenir. Aynı statik ağ, istasyon ve bileşene önceki koşullu X/Y fiziksel β ve 100/30 adayları bağlanır. Tam yatay/düşey temas eşzamanlılığı, kapasite tasarımı, modal yeterlilik ve kesin tasarım onayı yoktur; radye koşullu yatay aktarım dışındadır.
- R1 ve W2-offset: sırasıyla 8,214 / 16,428 kN kar yükü ve 0,251278 / 0,502557 t ek modal kar kütlesi. W2 testinde işaretli −0,640 kN global Y zemin itkisi ve kaynak momentleri bağımsız alan entegrasyonuyla eşleşti. Her iki 4.11/4.12 statik durum iki modelde de modal temasla eşleşti. Doğrudan bağımsız tek yönlü temas çözümünde en büyük düğüm yer değiştirme farkları R1 1,69e−18 m, W2 9,11e−18 m; bağımsız nodal kar kütlesi ve 8 modal periyot eşleşti. 14.448 + 81.264 bağımsız karşılaştırma, 18.432 + 118.272 koşullu bileşen adayı; 9/11 negatif kontrol ve sentetik 25 m kirişte özel düşey modal zorunluluğu engeli başarılı.
- 21 yerel Node kabul/regresyonu başarılı (19 önceki, 2 yeni; kar kütlesi dahil son hesap sürümüyle çalıştırıldı); JS/Python sözdizimi ve ürün HTML üretimi başarılı. Yeni gerçek Chromium senaryosu ek yük ve kar kütlesi JSON'u, 4.11/4.12 ve yalnız statik seçim, radye engeli ve S girdi değişiminde geçersizleştirmeyi sınar. Yerelde tarayıcı ve fiziksel iPhone/iPad yok; CI bekliyor. W2 kapsamlı deneysel JSON yaklaşık 23,6 MB olduğundan mobil kaynak/çıktı sıkıştırma denetimi açık. Kanıt `product-preview/dynamic_evidence.json`.
- Sonraki ürün kapısı: tam ±%5 dışmerkezliği azaltılmış ve ölçekli gerçek yatay istasyon kuvvetlerine, yeni 4.11/4.12 statik bileşenlere güvenli şekilde bağlamak; yerel düşey modal zorunluluğu, mod yeterliliği, normatif bina tabanı ve sistem uygunluğunu doğrulamadan RC aktarım kilitlerini kaldırmamak. Daha sonra kapasite tasarımı, ikinci mertebe, çizim/metraj/rapor ve mobil kabul.

## Ürün önizlemesi — 18.12.2026 · tüm geometrik kat kütlesiyle ±%5 ek dışmerkezlik
- Başlangıç commit'i `89a3e3d6e6161c3fcc627cf3b4d11237cd1bb6a2`: **31/31 GitHub Actions başarılı**, gerçek Chromium ürün kabulü 50329808700. Yeni CI henüz çalışmadı.
- Birincil kaynak TBDY 2018 4.5.9.3, 4.5.10.2–4: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf . Esnek sonlu eleman modeli korunur; bağlı eş düzlemli döşeme ağı için ayrı rijit diyafram alternatifi. Eski kısmi dışmerkezlik ayrı seçenek olarak korunur; tüm kat payları için açık kapsam/plan boyutu beyanı ve bodrumsuz fiziksel taban ölçek girdisi gereklidir.
- Doğrulanmış G+ψQ+0,3S kaynak düğüm defterindeki tüm geometrik kat payları, ayrı rijit modelde yatay iki COM ötelemesi ve Jz polar kütle eylemsizliği ile temsil edilir; her düğümde katlara aktarılan ve taban/radye kalan kütle kapanışı ve birinci/ikinci momentler doğrulanır. Düşey kütle orijinal fiziksel düğümlerde kalır. Taban/radye yatay payları da orijinal düğümlerde kalır. Kat plan boyutları yalnız net döşeme ağından değil, taşıyıcı elemanların özgün plan sınırlarından üretilir; kat sınırı dışında ya da kanıtlanmamış topolojide aktarım engellenir. Bu geometrik pay yöntemi kesin yönetmelik kütle envanteri onayı değildir.
- Rijit sıfır ve X±/Y± için beş ayrı M özçözümü (altı yön kaydı); K ve fiziksel T sabittir, sadece sanal yatay COM satırları kaydırılır. Her çözümde komşu özdeğer kontrolü, kütle/rijitlik ortogonalliği, fiziksel kesit sanal ötelemesi, işaretli modal atalet/geri çağırıcı kesme eşleşmesi, ayrı SaR ve koşullu β hesaplanır. Aynı statik parça/istasyon, model, seçenek, temas kimliklerinde kolon/perde bileşenleri fiziksel T üzerinden elde edilir; kaydırılmış sanal kütle satırları eleman şekil değiştirmesine aktarılmaz. Eksenlerin dört ayrı büyüklük kökeni (esnek merkez, rijit merkez ve ±) aynı γ dalında 100/30 tek bileşen zarfında değerlendirilir. Yönlerde kritik kaynak etiketi raporlanır; eşzamanlı kuvvet vektörü değildir. 4.11/4.12 talebi varsa yalnız eşleşen ek statik çözüm kabul edilir; eksik etkili adayla sessiz ikame yok. Döşeme/kiriş özgün esnek sonuçta kalır, radye dışarıda.
- R1: 4,4×4,4 m plan, 16,285449 t tüm kat kütlesi; 8 kolon parçası/96 bileşen. W2-offset: iki katın 8,4×4,4 m planı; 53,184625 ve 37,893817 t kat kütlesi; 88 kolon/perde parçası/1.824 bileşen. R1/W2 toplam 71.074 bağımsız sayısal karşılaştırma ve 983.040 temsil edilen Kartezyen tek bileşen adayı (61.440 kritik çift adayı kayıtlı); 6.816 bileşen/γ/statik kaydında en az bir rijit durum belirleyici. Noktasal kütlelerden bağımsız M montajı, R1 ayrı özçözümünde en büyük periyot farkı 3,59e−12 s, W2 bağımsız özdeğer kalanı 8,95e−7, iki modelde doğrudan işaretli istasyon/CQC ve β aritmetiği başarılı. Birim zarf testi 560 bağımsız karşılaştırma, 10.240 temsil edilen aday ve 25 olumsuz vaka; model seçenekleri için 4'er olumsuz vaka.
- 24 yerel Node regresyonu başarılı (23 iş akışı Node çağrısı + yerel R1 24 mod ek regresyonu); JS/Python sözdizimi ve ürün HTML üretimi başarılı. Yeni Chromium kabulü gerçek Worker, beyan, altı yön, 4.11/4.12 kolon/perde zarfı, kiriş engeli ve beyan değişiminde geçersizleştirmeyi sınar; yerel Chromium başlatılamadı (/usr/lib/chromium/chromium yok), CI bekleniyor. W2 ayrıntılı deneysel JSON 25.581.458 karakter; mobil bellek/çıktı sınamaları ve fiziksel iPhone/iPad doğrulaması açık.
- Sınır: bodrum, farklı düzlem/bağlantısız diyafram, normatif bina/kat kütlesi ve plan boyutu onayı, A1/B2/B3 gerçek denetimi, mod yeterliliği, dışmerkezlikli kat göreli öteleme zarfları, özel yerel düşey modlar, birleşik temas, kapasite ve ikinci mertebe açık. Tüm kesin tasarım/RC/aktarım kilitleri korunuyor. Sonraki kapı: dışmerkezlikli kat kesiti/öteleme ile düzensizlik ve modal kapsam denetimlerini gerçek modele bağlamak; özel düşey modal gerekliliği ve güvenli betonarme bağlantısı sonrasında çizim/metraj/rapor ve mobil kabul. Kanıt: `product-preview/dynamic_evidence.json`.

## Ürün önizlemesi — 19.12.2026 · dışmerkezlikli kat kesiti, etkin öteleme ve modal kapsam
- Başlangıç commit'i `f6f309be8678142bc07d3e896aeaadfe63142545`: **31/31 GitHub Actions başarılı**, gerçek Chromium ürün kabulü 50374312270. Yeni CI henüz çalışmadı.
- Birincil kaynak: TBDY 2018 Tablo 3.6, 4.7, 4.8.1.2 ve 4.9.1.1 (https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf). Esnek özgün merkez ve rijit merkez/±%5 alternatiflerinde aynı fiziksel kat kesiti ve aynı eşleşmiş düşey uçlar kullanılır. Rijit alternatifin modal kat kesit atalet/geri çağırıcı eşitliği ve işaretli uç farklarından CQC kontrol edilir; fiziksel T korunur. Etkin göreli öteleme için ayrı β (ampirik periyot kırpması ve minimum eşdeğer yük hariç) ve R/I uygulanır. Her γ dalında kat kesmesi ve uç farkı kritik alternatifleri ayrı gösterilir; eşzamanlı kuvvet/deplasman vektörü değildir.
- A1/B2 yalnız ayrı koşullu doğrusal eşdeğer deprem yükü başlangıç taramasında: kat payı ve nominal kat kotu ile 4.7 dağılımı, çatı ek kuvveti 0,0075 NV, kaydırılmış COM yük satırı, bağımsız kesit/düğüm dengesi, işaretli uçlar ve komşu kat oranları. Sabit G+Q rijitlik teğetinde ± yük temas değişimi sınanır, olası değişim raporlanır. CQC'den normatif A1/B2 kararı çıkarılmaz. Geometrik eşleşmiş uçlar tam plan çevresi değildir; büyütülmüş dışmerkezlik yeniden çözümü ve B3 açık. DD-3/bağlantı beyanı olmadan etkin öteleme sınırı kilitli.
- Sekiz yön (FLEX_X/Y ve altı rijit yön): fiziksel taban kütlesi izdüşümü, %95 birikim, atlanan tek mod için %3 üst sınır ve komşu Ritz özdeğer aralığı ayrı kaydedilir; sekiz modla R1 %90,48–90,57, W2-offset %81,69–84,01: ikisinde de sayısal kapsam eksik. Bu tanı normatif bina kütlesi ya da tam özdeğer kapsamını onaylamaz. Mod yeterliliği ve kesin tasarım/RC/aktarım kilitleri korunur.
- R1 ve W2-offset 6.004 + 65.768 bağımsız sayısal karşılaştırma; bunların 84 + 372 tanesi doğrudan ek kat kesit/uç/EQL kontrolleri (ayrıca β ve genel zarf kontrolleri). Bağımsız fiziksel K kuvvetleri, noktasal COM yük satırı, işaretli statik uç farkları, A1/B2 ve CQC karşılaştırmaları başarılı. Birim testleri: 4 olumlu + 10 olumsuz + 2 tam eşik; 38 modal senaryo (24 olumsuz). 26 Node regresyon kabulü (25 CI + R1 24); JS/Python sözdizimi ve HTML üretimi başarılı. W2 testinde nominal kat kotu ile döşeme sonlu eleman kotunun ayrımı düzeltilerek tekrar doğrulandı. Chromium kabul senaryosu eklendi; yerel başlatma başarısız, yeni uzak CI bekleniyor. W2 ayrıntılı JSON 25.703.551 karakter; mobil bellek/cihaz doğrulaması açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: açık DD-3 spektrumu, dolgu/cephe bağlantı ve κ girdileri ile güvenlik kilitli etkin öteleme sınırı; normatif A1/B2/B3 kapsamı ve dışmerkezlik büyütmesi, özel düşey modal gerekliliği, ikinci mertebe ve kapasite. Ardından güvenli betonarme aktarımı, çizim, metraj, rapor, mobil kabul.

## Ürün önizlemesi — 19.12.2026 · DD-3 ve etkin göreli öteleme sınırı
- Başlangıç commit'i `0c9e847870243b8d1a85cd4f1583159ac84ccc42`: **31/31 GitHub Actions başarılı**, gerçek Chromium ürün kabulü 50448644351. Yeni commit için CI henüz çalışmadı.
- Birincil kaynak TBDY 2018 2.3.4.1 ve 4.9.1.1–4, Denk. 2.2, 4.32–4.34a/b: https://www.afad.gov.tr/kurumlar/afad.gov.tr/2309/files/TBDY_2018.pdf#page=77. Kullanıcı aktif spektrumun DD-2 olduğunu ve ayrı DD-3 SDS/SD1 değerlerinin aynı saha ve zemin sınıfına ait olduğunu kaynakla beyan eder. Pozitif spektrum köşe periyotları doğrulanır, DD-3 değerinin DD-2'yi aşması yeniden denetim uyarısıdır. Zorunlu girdi/kaynak eksikse işlem engellenir; otomatik AFAD verisi veya varsayılan DD-3 yok. Yalnız betonarme κ=1; tüm katlar/yönler için bitişik gevrek dolgu/cephe (0,008κ) veya deneysel kapasite belgesi beyanlı esnek/bağımsız bağlantı (0,016κ). Belgeyi bağımsız doğrulama, karma detay/çelik istisnası kapsam dışı. Daha yüksek sınır kendiliğinden uygulanmaz.
- λ = Sae,DD3(Tp) / Sae,DD2(Tp) her doğrultunun beyanlı kırpılmamış hâkim periyodunda ve ayrı elastik spektrumla; azaltılmış SaR ile değil. Ayrık fiziksel taban kütle izdüşümünün en büyük katılım paylı tutulan modu bağımsız tekrar belirlenir, λ ve kullanım oranı bu periyotta ayrıca hesaplanır. Brüt model hâkim modu korunur. Beyanlı ve tutulan periyot farkı uyarı üretir; modal kapsam ve normatif bina periyodu onaylanmadı. Aynı fiziksel uç, kat, γ, R/I, proje/girdi/seçenek kimliği ve zarf maksimumu denetlenir. γ=0,8/0,9 dalları için λδ/h, izinli sınır, kullanım ve kritik eleman/konum/dışmerkezlik kökeni ayrı raporlanır. Her iki periyotla sınır aşımı ayrı gösterilir; yeterlilik/tasarım kararı yok. Girdi değişince JSON ve sonuç geçersizleşir.
- R1 bitişik, W2-offset belgeli esnek (sentetik örnek veriler): DD-2 SDS=1, SD1=0,4; DD-3 SDS=0,5, SD1=0,1; X/Y beyanlı Tp=0,9/0,12 s, λ=0,25/0,50. Gerçek modelin aynı fiziksel kat zarflarından 32+56 bağımsız ek aritmetik karşılaştırma (toplam 6.036+65.824); beyanlı Tp ile en büyük kullanım R1 %14.36, W2 %29.17, bunlar uygunluk onayı değildir. Birim testleri 8 olumlu (eşik eşitliği, çok küçük sınır aşımı, aşan sentetik durum, farklı spektral bölgeler dahil), 27 olumsuz ve 1 istenmeyen durum. 27 Node regresyon (26 CI çağrısı + R1 24), JS/Python sözdizimi ve HTML üretimi başarılı. Yeni gerçek Chromium senaryosu DD-3 ve esnek bağlantı belge engeli, oranlar, görünür özet, DD-3 değişiminde geçersizleştirme; yerel Chromium başlatılamadı (127), uzak CI bekleniyor. W2 ayrıntılı JSON 25.712.128 karakter; fiziksel mobil cihaz doğrulaması açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: normatif A1/B2/B3 ve dışmerkezlik büyütmesi (uygun eşdeğer yük yöntemi ve tam plan kapsamı); ikinci mertebe göstergesi için eşleşmiş azaltılmış ortalama kat ötelemesi/kat kesiti/düşey ağırlık ve özel düşey modal gerekliliği. Sonrasında güvenli kapasite/RC aktarımı, donatı çizimi/metraj/rapor, fiziksel mobil kabul. Kesin tasarım kilitleri kaldırılmadı.

## 19.12.2026 — A1 eşdeğer statik dışmerkezlik büyütme ve B3 geometri ön kontrolü
- Dayanak: `1738bc1a4a43f6ab2ff749186c0c5294e56e4104` (31/31 başarılı GitHub iş akışı, gerçek Chromium ürün testi #50449177519). TBDY 2018 Tablo 3.6, Şekil 3.1, 4.7.4 ve 3.6.2.4; bu adım **tanı**, normatif uygunluk/mühendislik onayı değildir.
- A1: aynı model/girdi/temas/geometri kimliğiyle dört işaretli başlangıç EQL çözümünün kat bazlı uç öteleme örneklerinden en büyük η; η>1,2 olduğunda Dbi=(η/1,2)². Her katın ±%5 yük merkezi ayrı büyütülerek dört yeni sabit-teğet statik yük vektörü, düğüm çözümü, kesit dengesi ve temas kontrolü üretilir. Modal kütle/CQC değişmez. Karşıt işaretli uçlar, eksik eşleşme veya geçersiz geometri engellenir; tam plan çevresi ve normatif eşdeğer yük yöntemi uygunluğu açık. B2: aynı başlangıç yük durumunda bitişik kat ortalama öteleme oranlarından ayrı koşullu zarf.
- B3: model kaynak izleri, analitik kolon/perde kontak geometrisi ve kat sürekliliğiyle 3.6.2.4(a–d) transfer adayları veya belirsizlikler; doğrudan geometrik örtüşme gerçek yük aktarımı/mesnet veya B3 uygunluk kanıtı değildir. Kullanıcı arayüzünde bağımsız ön kontrol ve dinamik JSON kaydı; girdi değişince eski sonuçlar geçersizleşir.
- R1/W2-offset: bağımsız 6.090/65.994 karşılaştırma, ilave A1 sayısal kontrolleri 54/170. R1 Dbi=1; W2 kat Dbi=1,255441/1,285648. W2 başlangıç ve büyütülmüş yüklerde sabit teğet temas uyumsuzluğu var; sonuç yalnız koşullu aritmetik, gerçek doğrusal olmayan çözüm değil. B3 R1: 4 temel temas adayı; W2: 8 temel ve 8 doğrudan düşey temas adayı; transfer/belirsiz aday bulunmaması normatif uygunluk sayılmaz. Yapay a–d örnekleri ayrıca sınandı.
- 29/29 yerel Node çalıştırması (A1 3 olumlu, 13 olumsuz ve 3 eşik; B3 6 olumlu/6 olumsuz senaryo dahil); JS/Python sözdizimi ve ürün derleme başarılı. Yeni Chromium kabul senaryosu eklendi; yerelde Chromium ikilisi eksik (127), yeni CI sonucu bekleniyor. W2 ayrıntılı JSON 25.774.413 karakter; fiziksel mobil kabul açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: eşleşmiş azaltılmış kat ötelemesi, kesme ve düşey ağırlıkla ikinci mertebe göstergesi; özel düşey modal gerekliliği; tam plan çevresi, kütle, normatif yöntem ve B3 yük aktarımı kanıtı. Kesin tasarım, donatı ve kapasite aktarım kilitleri korunur.

## 19.12.2026 — Eşleşmiş ikinci mertebe göstergesi / özel düşey modal kapsam engeli
- Dayanak: `59c898fcb341ed838b9a719839aea47506972372`; 30/31 GitHub iş akışı başarılı, ürün Chromium testi #50451550600 gerçek tarayıcıda A1 büyütülmüş durumlarının adını (AEX±/AEY±) EX±/EY± bekleyen test satırında başarısız oldu. Kayıt incelendi, kabul testi özgün A1 kimliğine göre düzeltildi; yeni CI henüz sonucu vermedi.
- Resmî Gazete 18.03.2018, 30364 (mükerrer), TBDY ekinin 4.9.2.1–4 (4.35–4.37) ve 4.4.3.1(a–d) bölümleri: https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf . Yeni koşullu ikinci mertebe tanısı esnek merkez ve altı rijit modal durumun her yön/γ dalında aynı kat kesitini ve azaltılmış uç ötelemesini eşleştirir. WΣ, özgün geometrik G+ψQ+kar kat kütlesi × g, radye ve taban seviyesindeki pay hariç; bir eleman içindeki eşleşmiş örneklerin ortalaması, ardından eşit eleman ağırlıklı ortalama. Bu CQC örnekleme ortalaması normatif eşzamanlı öteleme değildir. Kırpılmamış öteleme β (R/I etkin çarpanı hariç) ve kuvvet β ayrı, çapraz zarf bölümü yok. θII=Δort·WΣ/(V·h), RC koşullu Ch=0,5, θ_limit=0,12D/(ChR), βII=max(1;0,88+ChRθmax/D); aday βII kuvvetlere uygulanmadı, geometrik ikinci mertebe/nonlineer P–Δ çözümü ve gerçek stabilite onayı yok.
- Fiziksel kat kütle raporunda model/girdi/opsiyon kimliği eklenmiş; farklı opsiyon halinde sayısal içeriğin değişmediği test edilir. R1 ve W2-offset kapsamlı bağımsız hesap: 6.216 ve 66.232 karşılaştırma; yeni gösterge için 126 + 238 kontrol. R1 en yüksek θ≈0,00148225, W2 θ≈0,00431209; dört γ/yön dalında βII=1, ancak W2 temas uyumsuzluğu, eksik mod ve normatif uygunluk açık. Yapay sınır aşımı θ=0,0921875 > 0,09, aday βII=1,00291667. Ayrı birim testinde 200 sayısal kontrol, 27 engellenen olumsuz senaryo.
- 4.4.3.1: yüksek DTS için kaynak kiriş eksen uzunluğu ≥20 m, konsol benzeri tek uç ≥5 m, kiriş üzerine kolon transferi ve eğimli kolon geometrisi aday taraması; gerçek açıklık/mesnet, döşeme konsolu, yük yolu ve bağımsız DTS sınıflandırması doğrulanmadı. Yüksek DTS kullanıcıdan negatif beyan istemeden ön kontrol çalışır; böyle bir beyan da tek başına tüm yapıya yaklaşık düşey etki izni vermez. DTS1 gerçek R1/W2 geometrilerinde aday 0, üç kapsam belirsizliği, tüm model yaklaşık düşey etki engelli; DTS3 beyanlı örnekler mevcut koşullu yaklaşık yöntemde kalır. Yerel yapay test: a–d dört aday, 5 belirsiz, 10 olumsuz, eşik/DTS varyantları. Bu adım özel yerel düşey modal hesap DEĞİLDİR.
- 31/31 yerel Node çağrısı (30 CI çağrısı + adaptif R1 24; fiziksel kat raporunun yalnız yeni optionHash alanı nedeniyle ilk iki regresyon başarısız oldu, yeni kimliği ayrıca doğrulayan testlerle ikisi yeniden başarılı; ek yük ve tam R1/W2 son düzenleme sonrası tekrar başarılı). Ürün derleme, JS/Python sözdizimi başarılı. Yerel Chromium ikilisi eksik (127), yeni gerçek Chromium kabul testi CI'a eklendi. W2 JSON 25.827.051 karakter; fiziksel mobil doğrulama açık. Kanıt: `product-preview/dynamic_evidence.json`.
- Sonraki kapı: mevcut doğrulanmış deneysel düşey modal motoru aktif proje formuna bağlayıp özel elemanların yerel modal spektrum (2.3.5, R/I=1, D=1) ve aynı istasyon/temas kimliğiyle birleşim adaylarını üretmek; global P–Δ/geometrik rijitlik ve yerel stabilite, normatif kat/kütle ve sistem uygunluğunu ayrıca tamamlamak. Kesin tasarım/donatı/kapasite aktarım kilitleri korunur.

## 20.12.2026 — Aktif formda özel düşey spektrum ve aynı istasyon kısmi adayları
- Başlangıç `8733ca593233b914e0b43eedfc03522935a521d5`: 31/31 tamamlanmış GitHub Actions başarılı; gerçek Chromium ürün kabulü #50452355116. Resmî Gazete 18.03.2018, 30364 (mükerrer), TBDY 2018 §2.3.5 (2.5), §4.4.3.1–2 ve §4.4.4.1 (4.11–4.12): https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf. Özel elemanlar için gerçek yerel modlar şartı sürüyor; aşağıdaki adım **kısmi sayısal tanı**, yönetmelik yeterlilik onayı değil.
- `product-preview`: yüksek DTS beyanında özgün geometri ön kontrolünün ve eski `verticalIntegration69j.inventory` adaylarının birleşimi; `verticalSubstructure69j.extract` ile bir komşuluk halkası. Aktif proje formunun aynı remesh ağı, G+Q temas, gerçek yakınsamış global modları ve %30 açık kar kütlesi dahil kaynak eleman defteri kullanılır. Her düğümde kaynak kütle kapanışı, model/girdi/seçenek, temas/parça/eksen/istasyon ve işaretli statik uç kimlikleri zorunlu. En fazla dört kaynak aday; atlananlar açıkça listelenir, çözüm yoksa engel. DTS1/2'de aday bulunmaması yaklaşık yönteme izin vermez; DTS3/4 beyanlı davranış korunur.
- Mevcut `vertical69j.parameters/ordinate` ile düşey elastik ivme, R/I=1, D=1, %5 sönüm, 0–3 s spektrum kapsamı. Aynı tutulan modda bütün kütlenin Z katılımı = yerel komşuluk kaynak kütlesi katılımı + dış kaynak kütlesi katılımı (işaretli); kaydırılmış yatay kütle kullanılmaz. CQC tam kütle uyarısı ve yalnız yerel uyarı payı ayrı hesaplanır, birbirine eklenmez. Yerel kısıtlı kütle tahmini, tutulan mod payı ve mevcut Ritz arama vektörlerinin artık denetimi kaydedilir; Ritz vektörleri spektruma sokulmaz. Bunlar yerel zorunlu modların tam çözümü değildir.
- Aday çubuk parça I/J uçlarında aynı G+Q işaretli statik değer ile yalnız tutulan global modlardaki tüm kütle uyarısı Z CQC büyüklüğü için ±0,3 bileşen adayları; tüm altı bileşen, birim, konum ve işaretli modal katkılar JSON'da. Özet panel My'ı gösterir. 0,2S, yatay deprem, ayrı 4.12 tabanı, kalan modlar ve birleşik temas açıkça eksik: **tam 4.11/4.12 birleşimi, normatif yerel modal talep, eşzamanlı kuvvet vektörü veya RC aktarımı değildir.** Spektrum/aktif proje değiştiğinde mevcut indirme iptal edilir.
- Long (mevcut R1 kaynak testinde yalnız 20 m sentetik açıklık) DTS1: iki kiriş adayı, her birinde 4 kaynak komşuluğu ve 10 fiziksel çubuk parçası; 1,337888 t ek kar kütlesi. Bağımsız ikinci model montajı, düğüm G/Q ve üçgen alanından kar kütlesi, özçözüm, global→yerel çubuk uç kuvveti ve CQC ile 5.263 sayısal karşılaştırma; en büyük normalize fark 8,72e−12. Dört olumsuz kimlik/kütle vakası reddedildi. R1 DTS1 aday yok/kapsam engelli, R1 DTS3 koşullu yaklaşık çözüm korunuyor. Sentetik örnekler gerçek yapı veya uygunluk belgesi değildir.
- 34/34 yerel Node çağrısı başarılı (önceki 30 CI çağrısı, ek R1 24 mod ve üç yeni özel düşey senaryo). Son düzenlemeden sonra üç yeni senaryo tekrar başarılı. JS/Python sözdizimi, ürün derleme ve birebir HTML doğrulaması başarılı. Ürün yeni gerçek Chromium form/Worker/JSON ve geçersizleştirme kabulü CI'a eklendi. Yerelde Chromium ikilisi bulunamadı (127); yeni uzak kabul sonucu bekleniyor. Fiziksel iPhone/iPad, ideCAD eş model ve bağımsız mühendis onayı açık. Kanıt: `product-preview/dynamic_evidence.json` ve `product-preview/special_vertical_engine_test.mjs`.
- Sonraki kapı: yüksek frekans/yerel uyarıya uygun gerçek mod kapsamını ve sınır rijitliğini bağımsız doğrula; doğrulanmış gerçek yerel talebi aynı temas durumundaki ayrı G+Q+0,2S ve 0,9G+H çözüm ve yatay koşullu adaylarıyla eşleştir. Sonra geometrik ikinci mertebe/P–Δ, stabilite, normatif kat ve sistem uygunluğu, kapasite ve betonarme tasarıma güvenli aktarım. Tüm tasarım, donatı, uygunluk ve App Store kilitleri korunuyor.

## 20.12.2026 — Yerel uyarıya özgü eşleşmiş Ritz özmodları ve işaretli spektrum tanısı
- Başlangıç `42841f7c39c8a7a0075aed69d01cebc0e835ed75`: **31/31 GitHub Actions başarılı**, gerçek form/Worker kabulü #50619293640. TBDY 2018 §2.3.5, §4.4.3.1–2, §4.4.4.1 (Resmî Gazete 18.03.2018, 30364 mükerrer; https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf); özel elemanın yerel titreşim modları şartı ve tasarım kilitleri sürüyor.
- `product-preview/special_vertical_modes.js`: önceki aktif aday analizi korunur. Aynı G+Q temas teğeti ve gerçek MPC dönüşümünde yerel komşuluğun kar dahil Z kütle uyarısına yönelik iki mevcut Ritz araması (32/40 vektör). Fiziksel kütle M=Tᵀdiag(m)T yeniden kurulur; f_local ve f_full ayrı oluşturulur. Bağımsız önkoşullu kütle çözümüyle f_localᵀM⁺f_local katılım kütlesi tahmini, mevcut `verticalMassBound69j` ve fiziksel üst sınırla karşılaştırılır. Sıfır kütleli dönmelere yapay kütle verilmez; boyut/işlem sınırları ve girdi/temas/istasyon kimlikleri korunur.
- İki aramadaki özdeğer, kütle normu, katılım, özçift artığı ve M-diklik yeniden hesaplanır; artık <1e−6, bağıl özdeğer değişimi ≤1e−5, kütle-MAC ≥0,999, tekil eşleşme. %1 bağıl özdeğer aralığında yakın/tekrarlı özuzaylar ayrı bırakılır (bu sayısal araştırma eşiği yönetmelik kıstası değildir). Yakınsamayan, kararsız, spektrum dışı ve eşleşmeyen modlar nedenleriyle dışlanır. Eksik kütle tahmini gösterilir fakat eksik modların kuvvet üst sınırı, gerçek yerel özuzay veya saha/mesnet rijitliği uygunluğu kanıtlanmış değildir.
- Yalnız iki aramada eşleşmiş, yeniden denetlenmiş tekil **global** özçiftler için R/I=1, D=1, %5 sönümlü düşey elastik spektrum, aynı fiziksel I/J istasyonlarında altı işaretli kuvvet bileşeni; tüm kütle uyarısı ve yerel komşuluk uyarısı CQC ayrı. Bunlar önceki düşük modlu sonuçlara eklenmez; aynı modlar iki kez sayılmaz. JSON ve panelde ayrı mod/kütle kapsamı, dışlanan mod ve My tanısı sunulur. Kesin yerel yeterlilik, gerçek yerel talep, 4.11/4.12, ikinci mertebe ve RC aktarımı kapalı.
- Long 20 m sentetik form modeli, 2 aday kiriş: 32/40 karşılaştırmasında her adayda 13 eşleşmiş ve 27 dışlanmış mod; kısıtlı yerel uyarı kütle payı %91,7747 ve %91,8427 (ön araştırmadaki 24/32 arama %83,4847). En küçük tutulan periyot 0,0706313 s. Ayrı 40 modlu global seyrek özçözüm, aynı fiziksel Kglobal ve yön dönüşümü, bağımsız spektrum ve CQC üzerinden her adayda 3.501, toplam 7.002 yeni sayısal karşılaştırma; önceki 5.263 ile toplam 12.265, en büyük normalize fark 2,1435e−10. Bu pay normatif mod yeterliliği değildir. R1 DTS1 ve DTS3 kapsam davranışı korunur.
- Bağımsız analitik birim testi: diyagonal, kısıtlı diyagonal olmayan kütle, gerçek Ritz çözümü, tekrarlı özdeğer, eksik baz, yakınsamayan mod ve spektrum dışı dönem. 383 karşılaştırma (en büyük normalize fark 7,4557e−15) ve 13 bozulmuş girdi/kimlik/istasyon olumsuz testi. Gerçek Chromium testi yeni panel ve JSON kimlikleri/iptal için genişletildi; yerel Chromium ikilisi yok (127), yeni uzak CI bekleniyor. Son kaynakla 35/35 yerel Node çağrısı başarılı; JS/Python sözdizimi, dağıtım derlemesi ve HTML eşitliği başarılı. Fiziksel cihaz ve bağımsız mühendis doğrulaması açık.
- Sıradaki kapı: yakın/tekrarlı özuzayları bütün halinde (özuzay MAC/izdüşüm), yüksek frekans ve kalan kuvvet sınırlarını bağımsız doğrulayıp aday bazında tam yerel talep kapsamını kur. Eşleşmiş G+Q+0,2S ve 0,9G+H statik durumlarıyla yatay ve düşey tek bileşen birleşimlerini ancak doğru talep/temas kimliğiyle üret; ardından P–Δ ve kapasite/RC. Güvenlik kilitleri asla yeterlilik kanıtı olmadan kaldırılmaz.

## 20.12.2026 — Özel düşey gözlenen özuzaylar ve koşullu fiziksel kuvvet sınırı
- Başlangıç `cfe8f7be49251dc746ef7ab11041984b0c3ea537`: **31/31 tamamlanmış GitHub Actions başarılı**, gerçek form/Worker kabulü #50620438439. Düşey elastik spektrum TBDY 2018 §2.3.5/denk. (2.5), özel düşey yöntem §4.4.3.1–2, birleşim §4.4.4.1 (Resmî Gazete 18.03.2018, 30364 mükerrer, https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf). Bu aşama sayısal tanıdır; belirtilen hükümler için tam yerel çözüm ve tasarım onayı değildir.
- `product-preview/special_vertical_modes.js`: aynı G+Q temas teğeti ve 32/40 yerel Z uyarısı aramalarında önceki tüm K/M, özçift artığı, katılım ve M-diklik denetimleri korunur. Ardışık bağıl özdeğer aralığı ≤%1 olan gözlenen kümeler bütün olarak ele alınır. İki küme eşit boyutlu, tüm üyeler yakınsamış (artık <1e−6), sıralı özdeğer farkı ≤1e−5; komşu yakınsamış ayırıcı modlar ve arama içinde son sınır gerekir. M-ağırlıklı çapraz Gram B=Q_lowᵀ M Q_high; BᵀB ve BBᵀ Gershgorin alt tahminlerinden küçük olan ≥0,999; her iki yönde yerel/tüm uyarı izdüşüm farkı fiziksel kütle üst sınırı ve sayısal payla denetlenir. Eşleşme tekil ve tekrar kullanılmaz. Yakın ama ayrı özdeğerlere ait özvektörler döndürülmez; gerçek yüksek arama özçiftleri ve kendi spektral ordinatları işaretli CQC'ye girer. Grup bütünlüğü, gerçek özdeğer çokluğu ve görünmeyen eş modlar **kanıtlanmış değildir** (inertia/sertifikalı sayım yok).
- Yeni koşullu fiziksel sınır: d_j = fiziksel K_local[j,j], m_phys = Σ_Z b_i²/a_i (yerel), Σ_Z a_i (tüm). Tam K SPD, M PSD, yük M aralığında, yerel fiziksel K_e PSD ve K_total ≥ Tᵀ K_e T (uygun global/yerel dönüşümle) şartları altında, modal katılım toplamı ≤m_phys ve station enerji esnekliği toplamı ≤d_j. |ρ|≤1 ve Cauchy ile 0<T≤3 s içindeki herhangi bir modal altkümenin mutlak toplamı/CQC'si ≤ g·(0,8·SD1/(6π))·√(m_phys·d_j). Spektrum boyunca T·Sa/(2π) maksimumu TBD köşesinden gelir. Bu **geniş toplam/altküme koşullu sınırı**, eksik mod tahminine özel sıkı hata üst sınırı değildir; yaklaşık modların enerjisi çıkarılmaz. K_local boyut/simetri, ölçekli Schur PSD sayısal denetimi ve 12 fiziksel DOF ile operatör işareti kontrol edilir; global PSD/rijitlik üstünlüğü ve tüm periyotların kapsamı bağımsız kesin doğrulanmadı. Uygunluk yoksa sınır null; kalan kuvvet ve kesin tasarım bayrakları false. T>3 s dahil değildir; yerel/tüm üst sınırlar toplanmaz.
- Long 20 m sentetik aktif form: iki kirişin her birinde 13→15 eşleşmiş mod, 27→25 dışlanan mod, gözlenen ikili küme (mod 2,3), en küçük Gram alt tahmini 0,9999999999999971; yerel kütle payı %91,7746867/%91,8427051. Her kiriş 10 fiziksel parça × 2 uç × 6 bileşen=120 (toplam 240) koşullu sınır; tüm kütle uyarısında en büyük My koşullu üst sınırı 615,978 kNm (sentetik değer, tasarım sonucu değil). Bağımsız 40 modlu global çözümün alan içi mutlak modal kuvvet toplamlarının en büyük sınır oranı %23,1925; bu tüm mod yeterliliğini göstermez. 14.213 sayısal karşılaştırma (önceki 12.265 +1.948), en büyük normalize hata 2,1435e−10. R1 DTS1 kapsam kilidi, DTS3 beyana bağlı önceki yaklaşık yöntem korunur.
- Ayrı bağımsız testler: 411 bütünleşik modal karşılaştırma ve 13 olumsuz kimlik/girdi, 126 küme karşılaştırma (74 ek bütünleşik döndürülmüş özuzay testi; en büyük fark 2,22e−16); gizli tekrarlı mod, boyut/kayıp yön/son sınır/işaret/dönüş ve eş frekanslı CQC değişmezliği. Fiziksel kütlesiz dönme, üç spektrum bölgesi, TLD dışı mod, tüm altkümeler ve tek DOF sıkı örnek: 109 sayısal karşılaştırma, 9.235 eşitsizlik kontrolü, 23 geçersiz girdi reddi, en büyük fark 3,795e−16. 36/36 toplu Node regresyon çağrısı + ayrı kuvvet sınırı testi = 37 başarılı; son güçlendirmeden sonra ilgili dört yeni/özel test ve R1 DTS1/3 tekrar başarılı. JS/Python sözdizimi, derleme ve HTML eşitliği başarılı. Yeni Chromium kabulü CI'a eklendi; yerel /usr/bin/chromium sarmalayıcısının gerçek ikilisi eksik (127), yeni uzak sonuç bekleniyor. Fiziksel iPhone/iPad ve bağımsız mühendis onayı açık.
- Sonraki kapı: K−λM inertia/sertifikalı aralık sayımı ile gerçek özuzay çokluğu, global enerji/temas üstünlüğü ve eksik mod kuvvet sınırını doğrula; aynı fiziksel I/J istasyonlarında G+Q+0,2S ile 0,9G+H, yatay ve düşey aday birleşimlerini doğru kimlikte geliştir. P–Δ ve stabilite, normatif kat/sistem, betonarme/donatı/çizim/metraj/rapor/yayın kilitleri korunur. Kanıt: `product-preview/dynamic_evidence.json`.

## 20.12.2026 — Temsil edilen global özdeğer aralıklarının aralıklı inertia sayımı
- Başlangıç `e48eca73ceab5a440ebab1dff8a52f900c956193`: **31/31 tamamlanmış GitHub Actions başarılı**, gerçek form/Worker kabulü #50622056474. TBDY 2018 §2.3.5, §4.4.3.1–2, §4.4.4.1 (Resmî Gazete 18.03.2018, 30364 mükerrer; https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf). Özel yerel titreşim modları ve tam birleşim/tasarım şartları sürer.
- `product-preview/special_vertical_modes.js`: aynı G+Q temasındaki MPC indirgenmiş K,M için bağımsız seyrek simetrik K−sM 1×1 Schur/LDL işaret sayımı. IEEE-754 binary64 girdileri temsil edilen kesin sayılar olarak ele alınır; her işlem komşu temsil edilebilir sayılarla aşağı/yukarı genişletilir (işaretli sıfır, subnormal ve taşma denetimi). Pozitif temsil edilen √Kii ile kongruens; pivot aralığı sıfırı dışlıyorsa işareti geçerlidir. Sayım toplamı n olmadan hiçbir pozitif/negatif sayı verilmez. Simetri/boyut/sonluluk, 2.400 DOF, 600.000 girdi/dolgu, çarpan/büyüme ve 60 milyon paylaşılan işlem bütçesi; 2×2 pivot yok, belirsizlikte güvenli durma. Kütlesiz DOF'a kütle eklenmez; özdeğer aralığı veya rijitlik fiziksel modelin gerçek/ölçüm belirsizliği değil, **temsil edilen simetrik pencil** içindir.
- K(s=0) bütün pozitif olursa s>0 için negatif inertia, pozitif sonlu genelleştirilmiş özdeğerlerin s altındaki sayısıdır. M tekil olabilir; fiziksel M PSD olduğu ayrı kesin aritmetik ile kanıtlanmış sayılmaz. T=3 s matematiksel sınırını kapsayan iki yuvarlatılmış yakın kaydırmada sayımlar eşitse uzun periyot sayısı kaydedilir; sınır çakışması belirsiz. Gözlenen ayrık kümelerin/tekil modların çevresinde sırasıyla ±%0,01/±%0,2 ve dışa doğru ondalık adım ile ayrık aralıklar; öncelik en büyük üst uç ve küme uçları. Uç N farkı aralıktaki gerçek özdeğer çokluğu, gözlenen boyutla karşılaştırılır. Uyuşmayan ve sayılmayan aralıklar açık. Eşleşme yalnız aralık kardinalitesidir, özvektörün o aralıkta kesin yerelleştirilmesi/bağımsızlığı, tüm spektrum, eksik kuvvet veya normatif yeterlilik sertifikası değildir. En yüksek sınır sayılabilir ise gözlenen mod adediyle kapasite farkı ayrı alt tahmin; tüm aralıklar eşleşirse aralıklar dışında kalan sonlu pozitif özdeğer sayısı. Çakışan veya tekrarlı kimlikte sonuç kilitli. Kalıcı önbellek yok.
- Long 20 m sentetik gerçek form: 1.282 bağımsız DOF, s=0 tam 1.282 pozitif pivot, en küçük ölçekli pivot işaret aralığı marjı 2,54104e−5; T>3 s iki sınırda 0 pozitif sonlu özdeğer. İki kaynak adayın her birinde 15 gözlenen mod, 14 ayrık aralık; 4 aralık eşleşti (mod 2–3: 2, mod 4/5/6: birer özdeğer, toplam 5), kalan 10 aralık belirsiz. Her adayın 11 (toplam 22) kaydırmasına bağımsız 40 modlu global özçözümde aynı tamsayı sayımı; 14.235 model karşılaştırması, max normalize fark 2,1435e−10. En yüksek aralık üst sınırı ve tam eksik mod sayısı belirsiz; önceki kuvvet tanıları/kütle payı korunur, kesme kuvvet hatası veya P–Δ/RC kilidi açılmaz. R1 DTS1 kapsam kilidi ve DTS3 önceki yaklaşık koşullu sonuç değişmedi.
- Bağımsız `special_vertical_inertia_test.mjs`: 120 senaryo; 88 tam uyumlu doğrulanmış sayı, 32 belirsiz durumda sayı yok. Analitik kongruens, tekil M, karışık ölçekler/dyadik 2^1800 köşegen oranı, subnormal ve tridiagonal, gizli eş özdeğer, sıfır köşegenli tersinir 2×2, 23 BigInt tam binary64 dyadik determinant/iz referans vakası. `special_vertical_inertia_coverage_test.mjs`: 8 kapsam senaryosu, 33 bağımsız uç/kardinalite karşılaştırması ve 13 geçersiz/kaynak sınırı reddi. Gizli eş kök, aralık dışı eksik kök, 3 s çakışması, kısmi bütçe, tekrar/çakışma ve tekil M. 39/39 Node regresyon çağrısı başarılı. Son JS/Python sözdizimi, derleme, dağıtım HTML eşitliği doğrulandı. Yerel Chromium sarmalayıcısının asıl ikilisi yok (127), yeni gerçek ürün kabulü CI'a ekli; uzak sonuç bekleniyor. Fiziksel iOS ve bağımsız mühendis onayı açık.
- Sonraki kapı: belirsiz kaydırmalar için aralıklı güvenilir 2×2 pivot / daha dar Schur hata aralıkları ve iş bütçesi iyileştirmesi; bütün özdeğer aralığı ile gerçek özuzay yerelleştirmesi ve kalan modal kuvvet güvenli doğrulaması. Aynı fiziksel uçlarda G+Q+0,2S, 0,9G+H ve yatay/düşey işaretli birleşimler; P–Δ, kapasite/RC, donatı, çizim/metraj/rapor, mobil yayın. Tasarım bayrakları false. Kanıt: `product-preview/dynamic_evidence.json`.

## 20.12.2026 — Aralıklı çift pivot ve doğrulanan modal boşluk sayıları
- Başlangıç `5d385d81b693cb688449485d4998da20f4e20702`: **31/31 tamamlanmış GitHub Actions başarılı**, gerçek form/Worker kabulü #50623864776. TBDY 2018 §2.3.5, §4.4.3.1–2, §4.4.4.1 (Resmî Gazete 18.03.2018, 30364 mükerrer; https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf). Simetrik belirsiz ayrışımda 1×1 ve 2×2 blok yaklaşımı için LAPACK DSYTRF_RK açıklaması: https://www.netlib.org/lapack/explore-html/d2/d52/group__hetrf__rk_gab3aedd111192d9647604702181bd3771.html; MiniCad ayrı, dışa yuvarlanan aralıklı uygulamadır, LAPACK çağrısı değildir.
- `product-preview/special_vertical_modes.js`: 1×1 güvenilir pivotlarda seçim çarpan oranı varsayılan 2, seyrek dolgu önceliği; elverişli tekli yoksa gerçek seyrek komşu 2×2 blok adayında aralıklı det=ac−b² üst ucu kesin negatif olmalı (bir pozitif ve bir negatif yön). Aralıklı tersi ve iki yönlü simetrik Schur düzeltmelerinin kesişimi; diagonal kare hesabı ile daha dar güvenli aralık. Blok determinant marjı pozitif, mutlak küçük özdeğer alt marjı |det|/dışa genişletilmiş blok sonsuz normu; tüm işaretler ancak 1×tekli+2×çiftli=n ise yayınlanır. Blok bulunamazsa önceki güvenli tekli oran sınırı ≤10⁴ denenir, aksi halde sonuç belirsiz. Pozitif kongruens ölçeği max(√Kii,√s√|Mii|) (sonlu değilse √Kii), temsil edilen ölçekle tüm aralık işlemleri dışa yuvarlatılır. Tekli/çiftli pivot sayıları, negatif determinant marjı ve iş yükü kayıtlı. Düşük oran ve ölçek yalnız seçim/kararlılık amaçlı, işaretin ispatı aralık aritmetiğidir. 2.400 DOF, 600.000 dolgu, büyüme ve kaynak sınırları sürer; aktifte aday başına varsayılan bütçe 60→90 milyon iş birimine yükseltildi, fiziksel mobil performansı henüz doğrulanmadı.
- Önceki ayrık gözlenen özdeğer aralıklarının arasındaki tamamen 3 s içi doğrulanan boşluklarda N(üst)−N(alt) gerçek temsil edilen pozitif sonlu özdeğerlerin tam sayısıdır. Ayrık boşlukların toplamı kalan spektrumun tamamı değil, gözlenen aralıklar dışında kalan özdeğerler için doğrulanmış **alt sınır**. En yüksek başarılı sayım kaydırması ayrı raporlanır; en yüksek gözlenen aralık üst ucu belirsiz kaldığında tam eksik sayısı null. Doğrulanan tüm uçların N sırası monoton denetlenir. Bu sonuç özvektör yerelleştirmesi veya gerçek yerel mod/eksik kuvvet ispatı değildir; mevcut kısmi kuvvetler ve kilitler değişmez.
- Long 20 m sentetik gerçek form, her aday 1.282 bağımsız DOF, s=0 1.282 pozitif tekli pivot, min ölçekli marj 2,541681e−5; T>3 s count=0. Önceki 4/14 aralık (5 gözlenen mod) → ilk aday 11/14 aralık (12 mod), ikinci 10/14 (11 mod). Her aday 10 doğrulanan kaydırmada toplam 12 çift pivot; ilk aday 25, ikinci 23 (48) uç sayımı bağımsız 40 modlu global çözümle tamsayı olarak aynı. En yüksek başarılı kaydırma λ=5.231 s⁻², 13 pozitif sonlu özdeğer. İlk aday 11 ve 12. sayım sınırları arasındaki boşlukta 1, ikinci aday 10 ve 12 arası boşlukta 2 özdeğer; bunlar ayrı aday kapsamlarıdır, toplanmaz. En yüksek gözlenen aralık üst ucu hâlâ belirsiz, tüm eksik modların sayısı yok. 14.286 bütünleşik sayısal karşılaştırma, en büyük normalize fark 2,1435e−10; aynı modal CQC/koşullu kuvvetler, R1 DTS1 kapsam ve DTS3 koşullu yaklaşık davranış korunur.
- `special_vertical_inertia_test.mjs`: 146 senaryo, 108 bağımsız tam uyumlu sayım, 38 güvenli belirsiz ret; 25 başarılı senaryoda çift pivot. Birden çok blok, interleaved/işaret/dyadik ölçekli grafik, blok Schur etkileşimi, tekli-only ret, tekil tek/çift blok, BigInt temsil edilen kesin 2×2 determinant/iz. `special_vertical_inertia_coverage_test.mjs`: 10 kapsam senaryosu, 35 uç karşılaştırması, 13 bozuk/kaynak ret; SPD 3×3 K ve gerçek alt uçta sıfır köşegenli K−sM, iki negatif/bir pozitif, bir çiftli + bir tekli pivot, tam özdeğerde güvenli ret, boşluk sayısı ve sınırları. 39/39 Node regresyon çağrısı başarılı. JS/Python sözdizimi, dağıtım derlemesi ve HTML eşitliği başarılı. Yerel Chromium gerçek ikili eksik (127); yeni uzak kabul bekleniyor. Fiziksel iOS ve bağımsız mühendis onayı açık.
- Sonraki ürün kapısı: doğrulanan aralık boşluklarını kullanarak eksik/düşük katılımlı modları hedefli genişlet, gerçek özuzay yerelleştirmesi ve kalan kuvvet sınırını doğrula; **doğrulanmamış** özel düşey sonuçları normatif birleşim olarak sunmadan aynı fiziksel I/J, aynı temas ve doğru kaynak yük kimliğinde G+Q+0,2S ve 0,9G+H ile yatay/düşey işaretli tek bileşen aday köprüsünü geliştir. P–Δ/stabilite, RC/donatı/çizim/metraj/rapor/yayın kilitleri korunur. Kanıt: `product-preview/dynamic_evidence.json`.

## 20.12.2026 — Üç aşamalı toplu kayıt: özel düşey statik taban, kısmi X/Y/Z ve ürün önizlemesi
- Başlangıç `9a6bd0db128907dcb2e71eb61cc4f623e04b5c4e`; önceki hesap commit'i `7a6b1683e48af81801dcf5be0b8411ac6fb18cac` için 31/31 GitHub Actions başarılı, ürün kabulü #50625649793. Kullanım kredisi kuralı gereği üç işlev tek toplu commit; önceki sonuçlar ve ana motor korunur.
- **1 — Statik taban:** Özel aday tanısında 4.11'in G+Q+0,2S ve 4.12'nin 0,9G+H terimleri aynı ağda, farklı tek yönlü temas çözümleriyle hesaplanır; 2SDS/3 yaklaşık düşey katsayısı eklenmez. Kar ve normal yatay perde itkisi kaynakları, sıfır değer dahil, ayrı beyan; bağımsız üçgen integrasyonu, düğüm yükü ve kuvvet/moment kapanışı, %30 kar kütlesi, özgün G/Q vektörü, parça ve DOF kimliği ve statik denge yeniden denetlenir. ±0,3 katsayısı sadece sonraki düşey aday metadata'sıdır. İki statik durumda aynı G+Q teğeti sağlanmazsa o vaka sonraki adaylara aktarılmaz; statik çözüm görünür kalır.
- **2 — Ayrı işaretli kısmi bileşen:** Her özel kaynak kiriş/kolon sistemi ve eşleşmiş I/J çubuk kesiti için X/Y azaltılmamış kaydırılmamış CQC ve hedefli, iki aramada doğrulanmış global Ritz modlarının **tüm kütle uyarılı Z** genliği, ayrı yeniden hesaplanan korelasyonlarla birleştirilir. G+Q temas kimliği, gerçek statik uç vektörü, fiziksel parça, eksen/istasyon/ölçü, mod periyodu ve ağırlıklar korunur. Her bileşen/vaka için 8 yatay 100/30 işareti × 2 düşey işaret olasılığı = 16 sayısal aday; diğer yerel uyarı payı, alçak mod grubu veya çakışan sistemin genlikleri eklenmez. Kısmi adaylar eksik modlar nedeniyle kesin/tutucu tasarım zarfı veya eşzamanlı N/V/M vektörü değildir. Azaltma, ölçek, tam dışmerkezlik ve birleşik temas uygulanmaz. 300.000 aday kaynak sınırı; yanlış/eksik istek veya temas kilitli.
- **3 — Ürün ve regresyon:** Normal formdan canlı çözüm, ayrı S/H ve X/Y/Z bölümünde temas ve My kısmi uç min/max; JSON'da bütün bileşen değerleri ve işaret kimlikleri, kilitler. Girdi değişince eski sonuç/indirme geçersiz. Long 20 m sentetik gerçek ağda 2 kaynak aday, her birinde 10 fiziksel çubuk, her iki statik temas eşleşti, 7.680 aday (her sistemde 3.840; sistemlerin genlikleri toplanmaz), 25.623 bağımsız model karşılaştırması, max normalize fark 2,1435e−10. Ayrı statik test Long: 7.550 karşılaştırma, 14 ret, S=−43,734 kN; W2-offset: gerçek S=−16,428 kN ve H_y=−0,640 kN, 8.606 karşılaştırma, 15 ret, özel kapsamın sadece test girdisinde yapay adayla etkinleştirildiği açık; R1 DTS1 aday yok, özel statik işlem yok. Max statik normalize fark 1,4552e−11. Bağımsız birleşim testi 1.224 karşılaştırma/768 aday, max 1,0658e−14, 32 tamper/durum senaryosu. R1 DTS3 yaklaşık dalı ve diğer analizler değişmedi. 43/43 Node çağrısı başarılı (38 önceki diğer çağrı + Long bütünleşik + üç statik + bir birleşim); JS/Python sözdizimi, dağıtım derlemesi ve HTML eşitliği başarılı. Gerçek yerel Chromium başlatılamadı (asıl ikili yok, exit 127); yeni form/Worker/JSON kabulü CI'a eklendi ve bu commit için henüz çalışmadı. Fiziksel iOS cihaz ve bağımsız mühendis onayı açık.
- Normatif kaynak: TBDY 2018 §4.4.2, §4.4.3.1–2 ve §4.4.4.1, Resmî Gazete 18.03.2018, 30364 mükerrer, https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf#page=62. Yerel düşey titreşim modları, eksiksiz mod seti/özuzay yerelleştirmesi ve eksik kuvvet hatası, gerçek düşey tasarım yeterliliği henüz doğrulanmadı. Sonraki kapı: kanıtlanmış aralık boşluklarını hedefli mod genişletmeye bağla, ardından doğrulanan yatay azaltma/ölçek ve dışmerkezlik dalları ile düşey özel kapsamı ayrı biçimde ele al; birleşik temas, P–Δ/stabilite, betonarme/donatı, çizim/metraj/rapor, mobil yayın kilitleri korunur. Kanıt `product-preview/dynamic_evidence.json`.

## 20.12.2026 — Üç aşamalı toplu kayıt: sayılmış spektral boşluklar, iki global arama, ayrı kesit tanısı
- Başlangıç `6a92f2a0d9526442bfa2c87cc7ff94df185e9046`, önceki kabul #50627297172: 31/31 GitHub Actions başarılı, ürün kabulü başarılı. Üç işlev, tek toplu development commit. TBDY 2018 §2.3.5, §4.4.3.1–2, §4.4.4.1; 18.03.2018 tarihli 30364 mükerrer Resmî Gazete, https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf#page=62. Özel yerel düşey mod hesabı normatif şartı sürer.
- **1 — Boşluk arama planı:** Temsil edilen K−λM aralıklı inertia raporundaki sayımlar ve 3 s kesim bandı bağımsız doğrulanır: boyut, pivot marjı/çokluğu, doğrulanmış uçların monotonluğu, ayrık gözlenen aralık ve boşlukların özgün uçarası kimliği, sayılmış fark. Yalnız spektrum içindeki pozitif çokluklu doğrulanmış boşluklar hedeflenir. Sıra sayısı üst rütbesi üzerinden iki ayrı global arama modu sınırı ve boşluğun üstünde koruma modu (≤40) belirlenir; geçersiz/kapsam dışı/kaynak sınırı açıkça engellenir veya ertelenir. Kısıtlı kütle rankı yetersizse gerçek arama engellenir; tam mod kapsamı iddiası yok.
- **2 — Sayısal boşluk özmodları/ayrı kuvvet:** Aynı donmuş G+Q teğetinde mevcut seyrek global blok ters iterasyon ile iki farklı boyutlu önek; her özvektör için özgün K,M üzerinden yeniden norm, artık, sıralama, M/K dikliği, fiziksel T dönüşümü ve tam düşey katılım kütlesi. Her hedef boşlukta iki aramada da alt/üst sıra sayısı, açık aralıkta tam beklenen çokluk ve üstte koruma modu, λ göreli değişim ≤1e−5, iki yönlü kütle-Gram alt MAC ≥0,999, katılım izdüşüm kapanışı. Önceki hedefli Ritz özdeğeriyle çakışan aralık reddedilir. Kendi işaretli I/J N/V/T/M vektörlerinden yalnız boşluk modlarının CQC genliği, yerel ve tüm kütle uyarısı ayrı; başka boşluk/sistem/önceki kısmi genlikle toplanmaz. Sayısal eşleşme kesin özvektör yerelleştirmesi veya kalan kuvvet hata sertifikası değildir. Tek oturumda aynı donmuş modele ait en fazla 4 farklı global çözüm önbelleği; 100.000 istasyon-mod bileşeni çıktı sınırı, oturumlar arasında yeniden kullanım yok.
- **3 — Ürün:** Aktif formda doğrulanmış boşlukların arama boyutları, bulunan modlar, o aralığın My Z CQC ve engellenen/ertelenen boşluklar; tüm işaretli bileşenler/özçift özetleri JSON'da. Girdi değişiminde mevcut geçersizleştirme, önceki S/H ve X/Y/Z adayları değişmedi. Long 20 m sentetik ağda her iki aday için aynı 14/20 global aramaları ortak kullanıldı. İlk aday: λ=4574,445535 s⁻² (T=0,092898914 s), 1 eşleşme; ikinci λ=2629,282161 ve 4574,445535 s⁻² (T=0,122535315 ve 0,092898914 s), 2 eşleşme; aynı 4574 özmodu iki adayda geçtiği için iki farklı global özdeğer vardır, sistem sonuçları toplanmaz. Her aday 240 bağımsız kesit CQC karşılaştırması, 26.113 toplam model kontrolü, en büyük normalize fark 2,9862e−10. Bu simetrik örnekte boşluk modlarının tüm model Z katılımı ve My CQC değerleri sayısal sıfıra yakın (en büyük My yaklaşık 8,82e−11 kNm); genel gerçek projelerde ihmal edilebilirlik sonucu çıkarılmaz. Önceki 7.680 X/Y/Z adayı korunur.
- Bağımsız plan testi 7 kapsam senaryosu, 84 analitik karşılaştırma, 24 bozuk/olumsuz senaryo (tekrarlı kök, tekil M, aralık çokluk uyuşmazlığı, 3 s sınırı, bütçe/ertelenen rank). Bağımsız boşluk özmod teste: 600 analitik karşılaştırma, 3 mod (2 boşluk), max normalize fark 3,5527e−15, 27 bozuk veri senaryosu; analitik tekrarlı özuzayın döndürülmesi ve gerçek seyrek önek çözücüsü karşılaştırıldı. 45/45 Node çağrısı (42 diğer, Long, plan ve recovery), JS/Python sözdizimi, HTML derlemesi ve birebir dağıtım eşitliği doğrulandı. Yerel Chromium asıl ikilisi yok (exit 127), yeni gerçek form/Worker/JSON kabulü CI'a eklendi, bu commit'in sonucu henüz yok. Fiziksel iOS ve bağımsız mühendis onayı açık.
- Sonraki ürün kapısı: farklı geometrilerde anlamlı düşey katılımlı eksik modlar, ortak **tek tutarlı** özmod setinin yeterli kapsamı ve eksik kuvvet güvenli sınırı; aynı temas ve kaynakta azaltılmış yatay ölçek ve dışmerkezlik dallarının kontrollü birleştirilmesi; ardından P–Δ/stabilite, RC/donatı, çizim/metraj/rapor, mobil yayın. Tam spektrum/yerel mod yeterliliği, normatif tasarım aktarımı ve birleşik temas kilitleri false. Kanıt: `product-preview/dynamic_evidence.json`.

## 20.12.2026 — Üç aşamalı toplu kayıt: özel düşey birleşimlerde yatay azaltma/ölçek ve ek dışmerkezlik
- Başlangıç `ed771a441ad167b7eb2eb48fa299478cd90060f3`; önceki kabul #50628117988, 31/31 Actions başarılı. Kullanıcı kredi ekonomisi kuralıyla üç işlev, tek development commit.
- **1 — Ölçekli yatay adaylar:** Aynı donmuş G+Q teğeti, model/temas kimliği, işaretli X/Y fiziksel çubuk uç vektörleri, mod bazlı 1/Ra, CQC ve fiziksel taban arayüzü β hesabı yeniden denetlenir. γE=0,8/0,9 koşullu dalları ayrı; 16 bileşen adayı/dal/statik durum. G/Q/S/H ve hedefli elastik özel Z CQC korunur; yatay azaltma ve β düşey genliğe uygulanmaz. Bağımsız test: 768 aday, 300 karşılaştırma, 23 olumsuz/kötü veri denetimi; en büyük normalize fark 3,17e-16.
- **2 — Ek dışmerkezlik:** Esnek sıfır ve rijit 0/+/−%5 X/Y kaynakları, altı özgün rijit durumun fiziksel çubuk kuvvetleri ve her durumun kendi modal azaltma, korelasyon ve fiziksel β bilgisiyle eşleştirilir. Ortak koşullu γ dalında ayrı işaretli 100/30 ve ±Z seçenekleri, 256 temsil edilen bileşen adayı/dal/statik durum; en küçük/en büyük değer ve kaynak durum kimlikleri. Z yalnız kaydırılmamış hedefli modal sonuçtan gelir; kaydırılmış Z veya eşzamanlı vektör iddiası yok. Bağımsız test: 24.576 Kartezyen temsil, 1.536 kritik aday, 960 karşılaştırma, 34 olumsuz senaryo; en büyük normalize fark 2,04e-16.
- **3 — Ürün:** Aktif formda koşullu ölçekli ve dışmerkezlik adayları, sistem ve γ dalları, My alt/üst değerleri ve kritik kaynaklar ile kilitler; JSON dışa aktarımına ayrıntılı kaynak ve bileşen verisi. 20 m Long yapay modelde iki sistem/20 fiziksel çubuk, 15.360 ölçekli ve 245.760 temsil edilen dışmerkezlik bileşen adayı; 11.520 rijit işaretli uç kontrolü dahil 48.673 sayısal karşılaştırma, en büyük normalize fark 6,15e-7. 47/47 yerel Node komutu geçti, HTML birebir yeniden üretildi. Chromium sistem yürütülebilir dosyası eksik (127); güncellenen canlı form testi CI'a dahil, yeni uzak kabul henüz bekleniyor.
- TBDY 2018 §4.4.2, §4.4.3.1, §4.5.10.2 ve §4.8.4.1: https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf . Bu kayıt koşullu sayısal tanıdır; tam yerel düşey mod kapsamı, atlanan kuvvet sınırı, gerçek γ/sistem/mass beyanları, kaydırılmış Z ve birleşik temas/yük durumu doğrulaması açık. Önceki ayrı boşluk arama sonuçları ortak Z CQC'ye veya bu adaylara aktarılmadı. Normatif tasarım, betonarme, birleşim aktarımı ve App Store kilitli.
- Sonraki ürün kapısı: farklı geometrilerde bulunan ayrı eksik modları aynı fiziksel problemde tek tutarlı ve bağımsız denetlenen Z özmod kümesine almak; eksik mod ve kesit kuvveti kapsamını ölçmek. Ardından bütünleşik mühendislik kabulü, ikinci mertebe/işaretli betonarme kuvvet aktarımı; kesin tasarım yalnız zorunlu kanıtlarla açılır.

## 20.12.2026 — Üç aşamalı toplu kayıt: ortak kısmi düşey özmod kümesi
- Başlangıç `ce521cb6ac853f886046c618eb48bf369321824b`; önceki GitHub Actions 31/31 başarılı, ürün kabulü #50629294714. Kullanıcının 2–3 aşama/tek commit kuralı uygulandı.
- **1 — Ortak özmod kümesi:** Aynı donmuş G+Q teğetinin hedefli Ritz ve sayılmış boşluk global aramalarının işaretli özvektörleri yalnız tek tanı çağrısı içinde ortak bir kümeye alınır. Kütle/rijitlik dikliği, özçift artığı, katılım, aralık kimliği ve mod sayımı yeniden denetlenir. Aramalar arası yakın/çakışan kök veya yanlış veri ortak sonucu engeller; özgün ayrı tanılar ve birleşim adayları korunur. Farklı kaynak sistemlerinin kümeleri toplanmaz; tam çokluk/yeterlilik iddiası yok.
- **2 — Ortak kesit kuvveti ve kapsam:** Fiziksel I/J N/V/T/M işaretli modal vektörlerinin tüm çapraz CQC korelasyonları yeniden hesaplanır; ayrı CQC genlikleri toplanmaz. Yerel kısıtlı kütle ve fiziksel toplam Z kütlesi üst sınırına oranlar ayrı raporlanır. Analitik tekrar kökü döndürülmüş ve döndürülmemiş örneklerde 6 ortak mod, 796 karşılaştırma (önceki 600 dahil), 12 yeni olumsuz senaryo, maksimum fark 3,553e−15. 20 m Long yapay model: aday 1=15 Ritz+1 boşluk=16 mod, aday 2=15+2=17 mod; yerel katılım %91,7747 ve %91,8427, fiziksel tam Z kütlesi üst sınırına oran her ikisinde %34,5089. 960 yeni istasyon CQC eşleştirmesi ve toplam 49.670 bağımsız sayısal karşılaştırma, maksimum normalize fark 6,15e−7. Kalan kuvvet için sertifikalı hata veya tüm modların sayımı henüz yok; simetrik uzun açıklık dışında gerçek özel kapsam örnekleri açık.
- **3 — Ürün:** Aktif düşey spektrum bölümünde ortak mod sayısı, iki kütle kapsam oranı, ortak ve yalnız Ritz My genlikleri; JSON'da tüm işaretli bileşenler. 46/46 workflow Node komutu, JS/Python sözdizimi, birebir dağıtım derlemesi başarılı. Yerel gerçek Chromium eksik (asıl ikili bulunamadı, exit 127); güncel mobil viewport/Worker/JSON kabulü uzak CI'a eklendi, bu commit için henüz sonuç yok. Özel web önizlemesi üretildi; fiziksel iPhone/iPad doğrulaması yapılmadı.
- Sonraki ürün kapısı: asimetrik/başka özel geometride anlamlı Z katılımlı eksik modları ve ortak CQC kapsamını doğrula; tam mod yeterliliği ve kalan kuvvet hata sınırını güvenle kapatmadan ortak genliği önceki işaretli birleşimlere verme. Ardından ikinci mertebe/stabilite, betonarme/donatı ve pafta/metraj/raporlama. Normatif tasarım, eşzamanlı N/V/M, birleşik temas, RC ve App Store kilitleri false. Kanıt: `product-preview/unified_vertical_evidence.json`.

## 20.12.2026 — Üç aşamalı toplu kayıt: asimetrik düşey modlar ve temsil edilen kök kapsamı
- Başlangıç `df9e4b59862c5b04687b86dc2004247e766b6ef6`; önceki uzak kabul 31/31 başarılı. Kullanıcı kredi ekonomisi kuralıyla 3 işlev/tek development commit.
- **1 — Farklı aktif modeller:** 20 m sentetik R1'in bir kiriş derinliği 60 cm olan asimetrik geometri ve bir kiriş ek G=1 kN/m olan asimetrik yük örneği normal model/form/motor akışından çözüldü. Sırasıyla 1.294/1.282 kısıtlı DOF, 34/32 çubuk parçası, bağımsız 40 modlu global çözümle 785+801=1.586 karşılaştırma, 480 kesit bileşeni ve 960 yüksek frekans altküme karşılaştırması; max normalize fark 6,39e−11. İlk örnekte sayılmış geri kazanılacak boşluk yok: iki sistem 15/16 Ritz modunu ortak tanıya aldı (0 boşluk); tam fiziksel Z kütlesine oran %35,889, 40 modlu önek %99,951. İkinci örnekte her iki sistemin aynı iki global boşluk özmodu ayrı ele alındı (sistemler toplanmaz); 15 Ritz+2 boşluk=17; gözlenen tam Z kütlesi payı %35,082, 40 modlu önek %99,951. Bağımsız boşluk My en büyük 0,388307 kNm, tam Z kütle payı 3,6606e−5; ortak kısmi/40 modlu referans My farkı 0,545443 kNm'ye ulaştı (ilk örnekte 0,592037 kNm). Bu farklar tüm spektrum hata sınırı değildir.
- **2 — Kök ve kuvvet kapsamı:** Pozitif temsil edilen K, kesin sıfır kütle satırları ve aralık pozitif etkin M bloğu varsa kütle rankı sonlu pozitif özdeğer sayısını verir. Etkin blok tekil/belirsizse rank yalnız üst sınır olarak tutulur. Doğrulanmış 3 s kesimi, en uzak gerçekten sayılmış aralık ucu ve özgün Ritz/boşluk çoklukları ile eşleşen aralıkların dışında kalan kökler sayılır. Son uç belirsizse yalnız rank/kesim gösterilir, uydurma önek yok. Uç üzerindeki yüksek frekans kökleri için mevcut düşey elastik spektrumun Sa(T)·T üst çarpanı, fiziksel kütle ve eleman enerji koşuluyla ayrı kesit bazlı koşullu sınır; yaklaşık mod kütlesi/enerjisi çıkarılmaz. Önceki Long modelde iki sistem için son doğrulanmış uca kadar 13 kök/13 eşleşen aralık kökü, üstte en çok 805 olası kök; etkin M rankı kesinleşmedi, T≤0,086874 s koşullu yüksek frekans sınırı 480 bağımsız 40-mod altküme kontrolünde aşılmadı. Bu, tüm atlanan kuvveti veya kesin özvektör yerelleştirmesini kanıtlamaz. Analitik rank/çokluk/bütçe ve koşullu sınır testleri 131 karşılaştırma, 3.003 eşitsizlik kontrolü, 7 bozuk envanter senaryosu.
- **3 — Ürün:** Aktif formda ortak mod kümesi, temsil edilen kök sayısı/üst sınırı, gerçekten sayılmış son uçta eşleşmeyen kökler, üst bölgede gözlenen modlar ve My koşullu yüksek frekans sınırı; JSON'da kesit bileşenleri. 48/48 Node workflow komutu başarılı, JS/Python sözdizimi ve birebir HTML üretimi başarılı; yerel Chromium asıl ikili yok (exit 127), yeni mobil viewport kabulü CI'a eklendi, fiziksel iOS açık. Kanıt: `product-preview/vertical_coverage_evidence.json`.
- Matematiksel dayanak: K pozitif, M yarı pozitif iken K^(-1/2) M K^(-1/2) özdeğerlerinin pozitif kısmı sonlu λ köklerinin karşılıklısıdır; kaynak https://ntrs.nasa.gov/api/citations/19900002877/downloads/19900002877.pdf (genelleştirilmiş özdeğer problemi). Mevcut spektrum kapsamı TBDY 2018 §2.3.5, 18.03.2018 30364 mükerrer Resmî Gazete: https://www.resmigazete.gov.tr/eskiler/2018/03/20180318M1-2-1.pdf. Yeni normatif tasarım kuralı veya yeterlilik kabulü yok.
- **Sonraki ürün kapısı:** Temsil edilen etkin kütle bloğunda kesin rank veya sınırlı güvenli ek önek ve sonlu spektrumun kuvvet katkısı; farklı gerçek geometrilerde tüm mod ve hata kapsamı doğrulanmadan birleşim aktarılmaz. İkinci mertebe/stabilite ve işaretli RC kuvvetleri sırada; şu an özel düşey kesin yeterlilik, birleşik temas, betonarme, donatı, uygunluk raporu/App Store kilitleri kapalı.

## 20.12.2026 — Aktif geometrik çözüm ve genişletilmiş düşey önek (toplu geliştirme)
- Başlangıç: `9de8fc63b66d172c321089827d7dcfc369359739`. 2 işlev ve ürün arayüzü tek kayıt; eski kullanıcı modeli ve kilitler korunur.
- **G+Q öngerilmeli ikinci mertebe:** mevcut remesh G+Q çubuk I/J eksenel kuvvetleri ve kabuk Gauss membran bileşkeleriyle geometrik rijitlik monte edilir; T ile indirgenir. Aynı işaretli X/Y baskın tutulan tek mod elastik atalet artımında K ve K+Kg çözülür. Elastik özvektör, bağımsız eleman+yatay zemin+aktif düşey temas kuvvet dengesi ve işaretli kesit artımı yeniden doğrulanır. Temas durumu değişen/belirsiz durumlarda artım sonuçları verilmez. Pozitif LDL pivot sayısal kontrolü stabilite/burkulma onayı değildir. Sabit G+Q öngerilmesi; tam doğrusal olmayan/iteratif/stabilite/tasarım çözümü değil.
- **40 modlu global Z öneki:** aynı G+Q ağında aday çubuk birleşimi üzerinde 40'a kadar global mod; fiziksel tam kütle uyarısı, işaretli I/J vektörleri, spektrum içi CQC ve gözlenen kütle payı ayrı. Ortak Ritz/boşluk kümesine eklenmez, birleşim aktarılmaz. Asimetrik 1.282 DOF örneğinde %99,9513 gözlenen Z kütlesi; 6.522 karşılaştırma, 25 negatif senaryo, en büyük normalize hata 1,22e−11. Bu oran tüm sonlu mod veya eksik kuvvet hata kapsamı değildir.
- **Kabul:** 51/51 Node workflow komutu geçti; R1 ve W2-offset aktif modellerinde 16/52 çubuk ve 160/344 kabuk, sekiz işaretli küçük artım, en büyük denge kalanı 2,82e−10; büyütülmüş spektrumda sekiz temas değişimi güvenle reddedildi. Son eksenel öngerilme doğrulaması iki modelde yeniden çalıştırıldı; asimetrik aktif global önek testi geçti. Ürün JSON ve yeni P–Δ/önek bölümünün Chromium kabulü uzak workflow'a eklendi; yerel Chromium ikilisi çıkış 127 (üç tarayıcı testi çalışmadı). HTML SHA256 `b62d1a886bfcf5d2d79c2610ecd544560854852463fae7b8fc1e290110c452f5`. Kanıt: `product-preview/geometric_prefix_evidence.json`.
- **Sıradaki:** değişen öngerilme ve temasla ardışık dengeli artımlı çözüm, seçilen yük durumlarında bağımsız global/yerel stabilite kontrolü, ardından tam işaretli birleşim/RC hesapları. Özel düşey tam mod/kuvvet kapsamı, normatif birleşim, betonarme/donatı ve uygunluk raporu kilitli.

## 20.12.2026 — Adımlı P–Δ ve aralık stabilite tanısı (toplu geliştirme)
- Başlangıç `5b5de557c9e5bed6e6e2f342f3c9b6055233da91`. Kullanıcı modeli ve önceki kilitler korunur; 2 modül ve ürün entegrasyonu tek kayıt.
- **Adımlı artım:** aktif G+Q doğrusal tabanı ve aynı işaretli tutulan X/Y tek mod atalet artımından, Kmat·q + Kg(N0+ΔN(q))·q + ΔRtemas(q)=f. Dört başlangıç yük adımı, başarısız adımda bölme ve kalan azaltan sönümleme; her iterasyonda çubuk I/J eksenel kuvvetleri, kabuk membran bileşkesi ve sıkışma-açılma tek yönlü yaylar yeniden hesaplanır. Bağımsız fiziksel eleman/yatay zemin/temas kuvvet dengesi; her kabul adımında pozitif sekant pivotu ve belirgin başarısızlık halinde sonuç kilidi. Referans geometri, doğrusal elastik malzeme, sabit yatay yaylar; tutarlı büyük deformasyon teğeti veya tam G+Q+deprem yük birleşimi değildir.
- **Sayısal stabilite:** K+sKg temsil edilen indirgenmiş simetrik kalem için dışa yuvarlanmış aralık inertia sayımı. 22 analitik örnek; R1 546 DOF s=256'ya kadar pozitif; W2-offset 1192 DOF pozitif/negatif uç 128,5–256, daha dar aralık işlem bütçesiyle sınırlandı. Bu ölçekler fiziksel yük çarpanı veya burkulma güvenliği değildir; sabit temas ve öngerilme dağılımı sınanır, yerel/global normatif stabilite onayı kapalı.
- **Kabul:** 57/57 Node workflow komutu; 20 aktif işaretli model/yük artımı: 15 tamamlandı, 5 yakınsamadığı için bloke edildi. R1 SDS=2,4 örneğinde dört işaretin her birinde 46 yay durum değiştirdi; W2-offset SDS=3 örneğinde üç tamamlanan işarette 41/47/77 yay değişti, dördüncü güvenle bloke. 16.692 bağımsız temas/öngerilme karşılaştırması; kabul edilen adımların en büyük fiziksel denge kalanı 4,70e−8'in altında. Yerel Chromium ikilisi yok (çıkış 127); yeni işaret kutusu, Worker JSON ve panel kabulü CI'a eklendi. Derleme SHA256 `b327501c218f3a4c2dc9c09f59f13651ffe2827c0e58219be8f9e27f7028fdf3`. Kanıt `product-preview/iterative_stability_evidence.json`.
- **Sonraki ürün kapısı:** gerçek yük durumu bazında işaretli kesit vektörleri ve geçerli birleşim kökeni; temasa bağlı yük yolları ve çubuk/kabuk tam teğet/yerel stabilite bağımsız doğrulanmadan kesin statik–betonarme aktarımı açılmaz. Normatif birleşim/RC ve donatı uygunluk kilitleri aynen korunur.

## 20.12.2026 — İşaretli eşzamanlı malzeme kesit kaydı (toplu geliştirme)
- Başlangıç: `e6a79b8103b79b025425698badb46265f28f0e99`. Kullanıcı modeli ve kesin tasarım kilitleri korunur; yeni normatif birleşim/kapasite kuralı yok.
- **1 — Veri:** Her tam yakınsayan tek işaretli X/Y modal atalet artımına ait G+Q tabanı, üstüne gelen malzeme kesit artımı ve eşzamanlı malzeme toplamı; model/girdi/seçenek, mod, periyot, Sa, işaretli indirgenmiş yük ve temas kimliği korunur. Çubuklarda I/J, çeyrek istasyonlar ve toplam bileşenlerin analitik iç ekstremum noktaları; kabukta Gauss istasyonları. Çubuk N,Vy,Vz,T,My,Mz ve kabuk yerel membran/eğilme/kesme bileşkeleri açık birimlerle. Geometrik global düğüm kuvvetleri ayrı; bunlar fiziksel ikinci mertebe kesit kuvveti veya sahte CQC eşzamanlı vektörü değildir. Bileşenler farklı yük durumlarından birleştirilmez. Tam olmayan artım veya bozuk kaynak/eksen/istasyon/temas durumu kesit kaydını bloke eder.
- **2 — Ürün:** Canlı dinamik panelde yük durumu, fiziksel eleman parçası ve kesit istasyonu seçimi; G+Q, artım, malzeme toplamı tablosu ve açık tasarım kilidi. JSON içinde tam işaretli vektörler ve ayrı geometrik global düğüm kuvveti. Seçim girdi değişikliği değildir; kaynak değişimi mevcut iş/sonuç geçersizleştirmesiyle korunur.
- **3 — Kabul:** 57/57 önceki Node workflow komutu başarılı; son kaynakta 5 iteratif komut tekrar + iki katlı W2-offset SDS=1 ek komutu başarılı, workflow'a eklendi. 24 işaretli artımın 19'u kabul, 5'i yakınsamadığı için kesit kaydı yok. 18.778 kesit istasyonu, 649.350 bileşen/denge/temas karşılaştırması, 45 negatif giriş reddi (5 kabul edilen model-yük grubu × 9), en büyük göreli malzeme kapanışı 6,87e−9. W2-offset SDS=1 dört durumda 5.203 istasyon, 178.911 karşılaştırma. Üç yerel Chromium testi başlatılamadı (asıl ikili yok, 127); yeni Worker/arayüz kabul senaryosu CI içinde, fiziksel cihaz testi açık. Kanıt: `product-preview/signed_material_receipt_evidence.json`; derleme SHA256 `fbd34c3fa1442b2768fe4a4576cabb84e1c0efa96a4544ca2c9482a99cc20a7c`.
- **Sıradaki kapı:** geçerli eşzamanlı birleşim kökeni, referans geometri dışındaki fiziksel kesit kuvveti/yerel stabilite ve eksik düşey mod kapsamı; sonra mevcut betonarme modüllerine izlenebilir kontrollü ön denetim. Normatif yük birleşimi, nihai RC kapasite, donatı ve uygunluk raporu kilitli. Bağımsız mühendis/ideCAD eş model ve fiziksel iOS yapılmadı.


## 20.12.2026 — Onaylı UI devri
Güncel layout kaynağı `v69j-vertical-review/ui_layout.py`; derleme `python v69j-vertical-review/build.py`, eş HTML'yi `01_Guncel_Uygulama/index.html` ile eşleştir ve `python product-preview/build.py`. Worker dilimleri UI dönüşümünden sonra hesaplanır; eski Worker değişmemiştir. Ürün kabulü `product-preview/ui_layout_browser_test.py`, kanıt `ui_layout_evidence.json`. Kullanıcının onayladığı Kat Yönetimi/Modelleme/Analiz düzenini sonraki aşamalarda koru.


## 20.12.2026 — İşaretli eleman istemi ve mobil özellik paneli (3 aşama, tek kayıt)
- Başlangıç `e2ceb89961fa1acd804421643f3284d079d23124`; önceki uzak CI 31/31 başarılı, ürün kabulü #50660514719 (dört tarayıcı sınaması dahil). Kullanıcının toplu GitHub kaydı ve arayüz hizalama isteği uygulandı.
- **1 — Köken denetimi ve istem:** Yalnız dört ayrı X−/X+/Y−/Y+ tutulmuş tek mod G+Q artımı; özgün model/girdi/seçenek ve modal yük vektörü, tam yakınsama, çözüme özgü temas, fiziksel parça/eksen/birim/istasyon kimliği tekrar doğrulanır. Özgün G+Q ve kabul edilmiş yer değiştirmeden her malzeme bileşeni yeniden hesaplanır; analitik çubuk iç ekstremum kapsamı kontrol edilir. Her fiziksel çubuk elemanı için ortak yerel eksenli parçalardaki bileşen min/max yalnız kendi gerçek istasyonuna işaret eder; bağımsız N/V/M uçları birleştirilmez. Kabukların farklı yerel eksenleri nedeniyle eleman geneli bileşen uçları üretilmez; özgün Gauss kayıtları korunur. Geçerli normatif birleşim veya fiziksel tam ikinci mertebe kesit sonucu değildir.
- **2 — Ürün:** Dinamik P–Δ panelinde 4 durumdan izlenebilir olanlar, seçili çubuk elemanın en küçük/en büyük malzeme bileşenleri; düğmeye dokunarak ilgili gerçek parça/istasyonun tam eşzamanlı vektörüne geçiş. JSON köken kaydı ve tasarım kilitleri tutulur. Kabuk Gauss değerlerinin ayrı olduğu açıkça bildirilir.
- **3 — Kullanıcı arayüzü:** Alt özellik kutuları ve düğmeler 44 px yüksekliğe, mobil sayısal kutular 68 px genişliğe getirildi; alt kenarlar hizalandı. Geniş yatay mobil ekranda modelleme araçları tek sıra; diğer araç sırası ve davranışlar korunur. Oluşturucu kaynak ve iki motor HTML aynı; motor JavaScript baytları önceki sürümle aynı. 7 viewport için hizalama, erişilebilir kaydırma ve taşma kabulü eklendi.
- **Kabul:** 58/58 Node workflow komutu başarılı; son istem kodu ile altı iteratif senaryo tekrar başarılı (R1 ve W2-offset, 24 işaretli durumdan 19 izlenebilir, 5 yakınsamadığı için bloke; 18.778 kaynak istasyonu, 16.800 kritik işaretçi karşılaştırması, 60 olumsuz kabul denemesi reddi). Dağıtım HTML SHA256 `e26af99dbff3990035c682a470393b6a869359071f78c519213ff1d33c191826`; JS/Python sözdizimi, motor güvenlik kontrolü ve statik arayüz sözleşmesi başarılı. Yerel gerçek UI ve dinamik tarayıcı kabulü başlatılamadı (Chromium asıl ikilisi yok, çıkış 127); genişletilmiş kontroller uzak CI içinde. Fiziksel iPhone/iPad ve bağımsız mühendis/ideCAD karşılaştırması açık. Kanıt: `product-preview/signed_demand_ui_evidence.json`.
- **Sonraki kapı:** bağımsız doğrulanmış gerçek eşzamanlı yük birleşimi kökeni ve tam fiziksel ikinci mertebe kesit kuvvetleri, yerel/global stabilite ve eksik düşey mod kapsamı; ardından mevcut betonarme modüllerine kontrollü aktarım. Kesin normatif birleşim, kapasite/donatı ve uygunluk raporu/App Store kilitleri aynen kapalı. Önceki arayüzdeki gerçek uzak tarayıcı kabulü tamamlandı, bu revizyonun uzak ve fiziksel kabulü ayrı izlenecek.

## 21.12.2026 — Düzenlenebilir statik yük durumları ve izlenebilir kolon kesit laboratuvarı (3 aşama, tek kayıt)
- Başlangıç `591e81d66159fe82d952e9ce4833667d0bce0f2c`; önceki uzak CI 31/31 başarılı, ürün kabulü #50670557426. Kullanıcının kesin üç aşamada bir GitHub güncellemesi kuralı AGENTS.md içinde kaydedildi.
- **1 — Yük durumları:** Normal statik formda 1–8 satırlı kimlik/G/Q düzenleyicisi, ekle/sil/boş değer, açık G/G+Q deney ön ayarı, teknik JSON geri dönüşü. Katsayılar kullanıcı tarafından girilir; boş değer sıfır değildir. Tekil sonuç korunurken sadece çoklu durum düzenlemesi çoklu sonucu ve bağlı incelemeyi geçersizleştirir. G>0 motor kapsamı korunur; normatif birleşim açılmaz.
- **2 — Köken:** Güncel model/girdi/durum/analitik parça ve tam ağ/yük kimliği doğrulanan seçili gerçek birinci mertebe statik G/Q durumu yeniden monte ve çözülür. Deplasmanlar, ağırlıklı yük, kısıt tepkisi, temas maskesi, fiziksel kolon I/J vektörleri ve yayılı yük kayıtları karşılaştırılır. Seçilen tek kesitin altı eşzamanlı işaretli bileşeni denge denklemiyle elde edilir; farklı durum/istasyon uçları birleştirilmez. Aynı motor yeniden çözümüdür; ideCAD/bağımsız çözücü veya fiziksel ikinci mertebe doğrulaması değildir.
- **3 — Kontrollü kesit laboratuvarı:** Mevcut rc64s işaret/geometri haritası ve rc57b teorik etkileşim modeli. Yalnız kare, dönmemiş, düşey kolon; fiziksel kesit modelden alınır. Tüm dayanım, gerinim, beton basınç bloğu, donatı sayısı/çapı/örtü ve kaynak kullanıcı beyanı zorunlu (varsayılan malzeme yok). Aynı N için 24/48 açılı örnek tutarlılığı, işaretli Mx–My talebi/eğrisi ve JSON; eksenel sınır dışı eğri verilmez. Kesme/burulma, stabilite, donatı seçimi ve normatif kapasite/uygunluk sonucu üretilmez. Kaynak, istasyon, girdi veya model değişiminde iş/sonuç geçersizleşir.
- **Kabul:** 60/60 Node workflow komutu geçti; son iki kolon testi gerçek serileştirilmiş paket ve Worker iletişim yolu ile yeniden başarılı. R1 ve W2-offset, iki ayrı ağırlıklı durum ve bir tekil durum/model; dört 48 noktalı eğri, 16 hatalı girdi/kayıt reddi, iki eksenel sınır dışı güvenli blok. En büyük aynı motor tekrar çözüm normalize farkı 5.33e-15; 24/48 ortak açılarda moment farkı 0. JS/Python sözdizimi, güvenlik kontrolü ve deterministik HTML başarılı, SHA256 `b43cf734edd848b43ec418475ed6d3d7d27ef4b03f05cf879d809ee791d7ee63`. Yerel gerçek tarayıcı kabulü Chromium asıl ikili yok (127) nedeniyle başlatılamadı, genişletilmiş mobil test uzak CI'a eklendi; fiziksel iOS ve bağımsız mühendis/ideCAD kabulü açık. Kanıt: `product-preview/static_column_lab_evidence.json`.
- **Sonraki kapı:** İkinci mertebe ve deprem birleşimlerinde doğrulanmış fiziksel eşzamanlı kesit kuvveti, yerel/global stabilite ve düşey modal kapsamı; kontrollü aktarımı diğer kesit/geometri ve eleman türlerine genişlet. Gerçek proje normatif tasarım/donatı/uygunluk raporu ve yayın kilitleri kapalı.

## 21.12.2026 — Geometrik düğüm eylem denetimi ve dikdörtgen kolon laboratuvarı (3 aşama, tek kayıt)
- Başlangıç `a7f298810770c2e61bd78820fe395c1d857eb568`. Önceki uzak CI 31/31 başarılı, ürün kabulü #50744727100 (dört tarayıcı sınaması dahil).
- **1 — Bağımsız geometrik eylem denetimi:** Kabul edilmiş her işaretli tek modal artımda çubuk öngerilmesi ile şekil fonksiyonu türevlerinin analitik polinom integrali (Gauss matrisinden ayrı), kabukta doğrudan üçgen metrik gradyanı (memTri / Kg dışında), global düğüm eylemi ve δuᵀKgδu iş denetimi, rijit öteleme bileşkesi. Güncel özgün parça/yer değiştirme/öngerilme yeniden hesabıyla istem kaydı doğrulanır; bozuk/geçersiz kayıt bloke. Çubuk uçları yerel düğüm eylemidir, fiziksel ikinci mertebe kesit kuvveti değildir. Altı R1/W2-offset yük senaryosu: 19/24 yakınsayan durum, 5 bloke; 5,764 parça, 131,008 eylem/iş/denge karşılaştırması, max normalize fark 2.03e-14; son her senaryoda 279 bağımsız analitik karşılaştırma.
- **2 — Dikdörtgen kolon:** Birinci mertebe statik G/Q + aynı-motor tekrar çözüm kökeni korunur. Düşey kare/dikdörtgen, 90° katlı dönüş; model dikdörtgeni, merkez, kat/istasyon, gerçek analitik eksen, kesit boyutu ve bağıl atalet momenti doğrulanır. Laboratuvar düzlemi frame yerel y/z, basınç-pozitif işaret haritası. Dikdörtgende ayrı x/y çevre sıra sayısı 2–8 zorunlu; karede eski eşit sıra seçeneği korunur. 400×550 mm R1 0° ve 350×600 mm W2-offset 90° gerçek çözüm, nx=3/ny=4, 10 çubuk, iki 48 açılı eğri; bağımsız ana eksen beton şeridi/çelik daire parçası integrali farkı en çok 7.53e-13, 48 karşıt açı çifti, 14 negatif durum reddi, gerçek serileştirilmiş Worker iletişimi. 30° R1 mevcut eksiksiz ağ kapısında bloke; eğik kolonlar ve keyfi açı kapsamı doğrulanmadı.
- **3 — Ürün/izlenebilir rapor:** Dinamik imzalı kesit seçimiyle aynı gerçek yük durumunun geometrik global düğüm eylemleri fiziksel çubuk boyunca ortak 6 DOF kimliği üzerinden birleştirilir. Uç/ara düğüm zinciri ve ortak konum, iş kapanışı, rijit öteleme bileşkesi; kabuklarda yalnız tek üçgen ve gerçek düğüm DOF. Seçili malzeme kesiti ve ayrı geometrik düğüm kayıtları, yük/temas/girdi kimliği ve tasarım kilitli JSON. İki modelde 144 eleman/durum incelemesi, 2736 bağımsız karşılaştırma, 16 negatif kabul reddi; en büyük iş/öteleme normalize artığı 3.47e-17. Malzeme tablosuna geometrik eylem eklenmez; birleşik fiziksel kesit kuvveti değildir.
- **Kabul:** 62/62 Node workflow komutu; son dikdörtgen testleri iki modelde yeniden geçti. JS/Python, güvenlik ve deterministik HTML başarılı, SHA256 `e8ed004f56b36440ae9d816cbad3ca410ee3311334a2b33c4a21f33d8a3285bb`. Yerel Chromium ikilisi yok (127); iki genişletilmiş tarayıcı kabulü uzak CI'a eklendi, fiziksel iOS ve bağımsız mühendis/ideCAD kabulü açık. Kanıt `product-preview/geometric_member_rectangular_evidence.json`.
- **Sonraki kapı:** Gerçek ikinci mertebe fiziksel kesit kuvveti/dengesi ve yerel/global stabiliteyi bağımsız doğrula; gerçek çok modlu/yük birleşimli eşzamanlı talep ve eksik düşey mod kapsamını geliştir. Kontrollü statik laboratuvarı kiriş/perde/döşeme/temel işlevlerine genişlet. Normatif kapasite, kesin donatı, uygunluk raporu ve yayın kilitleri korunur.

## 21.12.2026 — Düzenlenebilir kitle/radye ve aktif kat görünümü (3 aşama, tek kayıt)
- Başlangıç `0d89b27c2a1b16b6107f18aaf1a9da7791146afc`. Kullanıcı önceliği: mevcut proje elemanlarını silmeden temel/kitle yan çıkmalarını düzenleme ve yalnız aktif katı gösterme.
- **1 — Kitle:** Aks → Kitleyi düzenle. Numaralı kenarlara cm cinsinden pozitif dışa/negatif içe ofset, tüm kenarlara değer yazma, canlı eski/yeni sınır ve alan önizlemesi. Aynı eski sınırla eşleşen radyeler isteğe bağlı birlikte güncellenir; birebir bağlı döşeme sınır başvuruları taşınır. Bağımsız eleman kimliği, koordinatı, açıklığı ve aks başvurusu korunur.
- **2 — Radye:** Temel/Radye → Radye temeli düzenle ve Radye temeli sil (mevcut bağımlılık/onay kilidi). Seçili bütün radye kenarları ayrı ayrı düzenlenebilir; kalınlık ve kimlik korunur. İşlem mevcut doğrulama, tek Undo, kayıt ve analiz geçersizleştirme yolunu kullanır. Geçersiz sınır, taşıyıcı izini dışarıda bırakan daraltma ve eksik bağımlılık eşleştirmesi reddedilir.
- **3 — Aktif kat:** Plan/Kalıp için yerel aks üyeliği, çizgi ve kesişimlerin kapsamı, aktif kat sığdırma, seçim/yakalama; kat geçişi bekleyen hareketi temizler. 3B/genel analitik sınır değişmez. Worker ve ana model kat üyeliği aynı. Önceden açıkça ortak kayıtlı akslar korunur, yeni kitle aksları ilgisiz katlara otomatik eklenmez.
- **Kabul:** 66/66 Node ürün komutu; R1/W2-offset 12 gerçek imzalı G/Q statik çözümünde toplam 4220 kontrol; radye/mesh alanları 25→27,5 ve 45→47,5 m², denge hatası üst sınırı 2.07e-13; eski hesap kökeni reddedilir, tasarım kilitleri korunur. Aktif kat yerel kapsamı 630/645 cm ve global kapsam 12600 cm. Temel JS/Python, legacy safety ve UI statik sözleşmesi geçti. Yerel gerçek Chromium eksikliği nedeniyle iki yeni mobil tarayıcı kabulü çalıştırılamadı; CI'ya eklendi. Fiziksel iPhone/iPad ve yönetmelik uygunluğu doğrulanmadı.
- **Sınır ve devam:** Tam kenar paralel ofseti; keyfi yeni basamak/kısmi kenar çizimi henüz yok; aynı doğrultudaki bitişik kenarlar farklı ofsette reddedilir. Farklı sınırlı radyeler bağımsız düzenlenir. Kullanıcıdaki eski ortak akslar otomatik silinmez. Sonraki ürün kapısı mevcut gerçek ikinci mertebe/deprem ve fiziksel kesit kuvveti, yerel/global stabilite ve betonarme kabulü. Güncel özel önizleme dağıtımı başarılı: https://minicad-fevzi-preview.candyflea25.chatgpt.site.

## 23.12.2026 — Kiriş hattı, güvenli geometri ve bağımlı veri girişi (3 aşama, tek kayıt)
- Başlangıç `70d88df4dcf32f2df9f36b32955a011085bbad4d`. Önceki uzak CI 30/31 başarılı; ürün aktif kat tarayıcı sınamasında üst kat Kalıp kiriş seçiminde hata. Tarayıcı sınaması gerçek kiriş izi merkezi ve yerleşim bekleme ile güncellendi; sonucu uzak CI doğrulayacak. Kullanıcı bildiriminin kesin sebebi kanıtlanmadı; özel hata kütüğü ve proje geometrileri depoya aktarılmadı.
- **1 — Kiriş ve proje kapsamı:** İki uçtan çizimde yalnız gerçek taşıyıcı kesişimlerinde ayrı açıklık, aradaki boş akslarda bölünmeme. Mevcut kiriş/perde kimlik ve bağlantıları korunur; gerekli yeni akslar yalnız ilgili kata eklenir, bağlı indeksler eşlenir. Taşıyıcı uçlarından çiz seçeneği; çakışma veya belirsiz birleşimde işlem reddi, tek geri alma. Sekme bazında proje/kat/görünüm bağlama, başka projedeki kaydı ezmeme, eski oturum/yükleme el değiştirme engeli, yedek ve kurtarma uyarısı. Yerel depolama eşzamanlı erişimin tam atomik garantisi değildir.
- **2 — Geometri:** Aktif/tüm kat kapsamı; mevcut analitik ağ denetimi, tekrarlanan kimlik/ad/geometri, mesnet ve bağlantı, aks, net döşeme, konsol ve taşıyıcı kesişim kontrolleri. Sorunlu elemanı seç ve 3B incele. Boş veya mükerrer adlar için önizlemeli onay, değişmiş/tahrif edilmiş düzeltme planı reddi, tek geri alma; boyut, konum, kesit, kimlik, referans veya taşıyıcı eleman silme otomatik değildir. Yeni döşeme gözü aynı kotta içinden geçen tam veya kısmi kiriş/perde sınırını atlayamaz; güvenli göz bulunmazsa işlem durur. Eski döşemeler otomatik değiştirilmez, tam/kısmi sınırlar incelemeye gelir.
- **3 — Mühendislik girdisi:** Kimlik/rapor → zemin → deprem/konum → bina → malzeme → katlar/yükler → sistem → mesnet/diyafram. Gerekli/koşullu girişler ve ayrı gözden geçirme imzası; önceki bağımlı girdiler/geometri değişirse tekrar inceleme, mevcut değerler korunur. Analitik ve canlı statik tanılama yolu korunur, kesin analiz/normatif tasarım ve bağımsız mühendis kabulü kilitleri kaldırılmaz. ideCAD resmi geometri denetimi ve analiz ayar sihirbazı belgelerinin işlevsel ilkeleriyle uyum hedefi, tam eşdeğerlik doğrulanmadı.
- **Kabul:** 14/14 seçili yerel Node regresyon komutu (R1 ve W2-offset gerçek statik, R1 dinamik ve kolon laboratuvarı, sınır/kat, 5 yeni model/oturum/girdi testi ve sentetik DOM kontrolü); tam 66 önceki komut bu turda baştan çalıştırılmadı. JavaScript/Python sözdizimi, eski safety ve derleme başarılı; analitik Worker bayt düzeyi değişmedi. Chromium gerçek ikilisi eksik (127), yeni mobil sınamalar ve tam regresyon CI'ya bağlandı. Fiziksel iOS testi ve bağımsız mühendislik doğrulaması açık. Kanıt `product-preview/beam_geometry_sequence_evidence.json`. Derleme SHA256 `5fd880f99f8d053825eb37a1cd721adf17c3ed6697f8afa6486c5ff67bbebb76`.
- **Yayın ve devam:** Mevcut yalnız sahip erişimli özel önizleme başarılı: https://minicad-fevzi-preview.candyflea25.chatgpt.site. Sıradaki kapı gerçek kat/proje mobil kabulü ve kullanıcı örneğiyle döşeme/kiriş regresyonu, güvenli ek geometri onarım seçenekleri; önceki gerçek ikinci mertebe, fiziksel kesit kuvveti, birleşim kökeni, stabilite ve betonarme kabulü açık.

## 23.12.2026 — Aksa göre trim, birleşim çizgileri ve seçim/etiket (yerel 3 aşama)
- Yerel temel `877ab52b833ddf7c6480d34a37d0a3db6e29d4b5`. Yeni kullanıcı talimatı: GitHub'a açık onay gelmeden aktarım yok. Kaynak ve kanıt yerelde.
- **1 — Trim:** Seçili eleman → Aksa göre trimle → aktif kat aksı, korunacak taraf, kırmızı/yeşil geometrik önizleme, boy/kesit/alan karşılaştırması ve açık onay. Dikdörtgen kolon/tekil temel, kiriş/perde uç veya paralel kenar ve bağımsız dışbükey radye kesimi; kesin düğüm için gerektiğinde yerel aks eklenir, diğer katların mevcut referansları aynı dünya koordinatında kalır. Bağlı kitle-radye, içbükey radye, keyfi yamuk kesit, döşeme, parapet bu araçla kesilmez; ayrı sınır araçları veya elle düzenleme. Bağlı döşeme değişimi, kopan temas/destek, eski proje/kat/önizleme engellenir. Tek geri alma; kesit/bağlantı değişiminde statik analiz yeniden doğrulanmalı.
- **2 — Birleşim:** Aynı kotta kesin ortak düğüm ve T bağlantılarında 2B çizim izi otomatik kontur farkı; kolon ve perde önceliği. Ham çizim seçeneği Geometri kontrolünde. Kopya, farklı kot, döngü, belirsiz ve çok parçalı kesişimler elle inceleme. Bağlantı rijitliği, kesit, 3B, metraj ve analitik model değiştirilmez. Bu çizim düzeltmesi tek başına statik uygunluk değil; normatif birleşim, dayanım ve donatı kabulü açık.
- **3 — Seçim/etiket:** Plan/Kalıp seçili eleman kalın çift hat ve özellik başlığı, boş alanda seçim kaldırılır, kat/görünümde görünmeyen eleman temizlenir. Döşeme/radye adı ve h bilgisi net alan içinde, boşluk/taşıyıcı/diğer yazılardan kaçınır; küçük gözlerde yalnız ad, yer yoksa yakınlaştırma gerekir.
- **Kabul:** 17/17 ilgili yerel Node komutu; 98 trim kontrolü, 13 birleşim senaryosu, sentetik seçim ve canvas kaydı; Worker byte özdeşliği, legacy safety ve JS/Python sözdizimi geçti. Tüm eski workflow tekrar çalıştırılmadı. İki yeni gerçek tarayıcı kabulü yerel workflow'a kaydedildi; Chromium ikilisi yok, fiziksel cihaz testi açık. Kanıt `product-preview/trim_join_selection_evidence.json`. Derleme SHA256 `94f6217fa71f6c12d9bc140daefdd2e4ec575618fd80aaba47d495d2e2245a6b`. Önceki statik ve dinamik tasarım kilitleri korunur.

- Kullanıcının 23.12.2026 tarihli açık onayıyla yerel üç aşama tek GitHub aktarımı için hazırlandı. Güncel özel önizleme dağıtımı başarılı: https://minicad-fevzi-preview.candyflea25.chatgpt.site. Girdi ve geometrik ön denetim modüllerinin aynı son derlemede tekrar sınaması geçti. Bundan sonraki GitHub yazmaları için yeniden açık onay gerekir.


## v56 · Betonarme rapor ve proje teslimi

dc84354 tabanında belge incelemesi yapıldı. Uygulama ve mühendislik kilitleri değişmedi. Yeni oturum G01 ile başlar. Kaynak belgeler özel kalır. Aşağıdaki plan dizin, risk ve testleri içerir.

[İnceleme](plan/README.md) · [Yapılacaklar](plan/ISLER.md) · [Rapor dizini](plan/DIZIN.md)

## v57 · G01 kısmi kabul

[Aks bağlantıları ve kayıtlı düşey yük denetimi](plan/G01.md) yerelde eklendi. G01 açık. Sonraki iş aktif modelin 3B serbestlik ve mesnet kısıtlarını izlemek.

## v58 · G01 açık

[3B düğüm ve mesnet taslağı](plan/G01.md) yerel sürümde denetlendi. Sırada etkin rijitlik, mekanizma ve altı bileşenli denge kontrolleri var. Mühendislik onayı kapalı.

## v59 · G01 açık

[Rijitlik taraması ve konsol deneyi](plan/G01.md) yerelde sınandı. Sırada gerçek proje yükleriyle kısıt ve yay tepkilerinin ayrıştırılması, bina dengesi ve büyük sistemlerin doğrulanması var.

## v60 · G01 açık

[G, Q ve G+Q düşey taban dengesi](plan/G01.md) yerelde eklendi. Gerçek 3B kısıt ve yay tepkileri, Fx, Fy, Mz ile büyük sistem doğrulaması açık.

## v61 · G01 açık

[Rijit temel deneyi](plan/G01.md) seçili temel için elle girilen etkilerle sınırlı. Üstyapı yük aktarımı, esnek temel ve tek yönlü temas henüz doğrulanmadı.

## v62 · G01 ve BA23 açık

[Tek radye yük aktarımı ve ayrık düşey temas](plan/G01.md) yerelde eklendi. Yatay bağların ayrılmada değişmesi, çoklu temeller, ağ yakınsaması, esnek radye ve etkileşimli üstyapı çözümü açık.

## v63 · BA23 açık

[Rijit temel düğüm basıncı ve sınır karşılaştırması](plan/G01.md) yerel ön hesapta mevcut. Ağ yakınsaması, esnek temel, geoteknik ve normatif doğrulama açık.

## v64 · BA23 açık

[Esnek radye ve iki ağ karşılaştırması](plan/G01.md) yerelde eklendi. Esnek plakta tek yönlü temas, yayılı kesit aktarımı, bağımsız eğilme doğrulaması ve etkileşimli çözüm açık.

## v65 · BA23 açık

[Esnek radyede tek yönlü yay ve ağ karşılaştırması](plan/G01.md) yerelde eklendi. Sırada kesit alanından yayılı yük aktarımı, bağımsız plak eğilmesi ve üstyapı etkileşimi var.

## v66 · BA23 açık

[Net kesit alanından eksenel yük aktarımı](plan/G01.md) yerelde eklendi. Uç momentleri, bağımsız eğilme doğrulaması ve üstyapı etkileşimi açık.

## v67 · BA23 açık

[Elle girilen Mx ve My etkilerinin alan üzerinden aktarımı](plan/G01.md) yerelde eklendi. Otomatik eşzamanlı 3B uç etkileri, bağımsız plak eğilmesi ve üstyapı etkileşimi açık.

## v68 · G01 ve BA23 açık

[3B düşey deneyden radyeye kesit etkileri](plan/G01.md) tek radyeli R1 için yerelde sınandı. W2 tekil. Perde bağlantısı, diğer yük panellerinin eşlenmesi ve tasarım doğrulaması açık.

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

v102 dağıtım düzeltmesi · İlk worker testi sözdizimi hatası verdi. Yatay Ritz eklemesi UTF-16 konumları hesaplanmadan önceye alındı. Derleme artık dağıtım HTML içinden yeniden kurulan arka plan motorunu kaynakla karşılaştırıyor. Düğüm aktarımı tekrar geçti.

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

## Hesaplar arası devir · Madde 1
Kullanıcı kararıyla hesaplar arasında yöntem farkını önlemek için ortak yönerge kök AGENTS.md içinde toplandı. Taban c44cc23817b2ab2aaa700fd9d20d1fb6de5a3cf3. Uygulama v116. BA07 açık. Son kanıt effective116-test.py ile R1 ve R2 için aynı matrislerde bağımsız özdeğer çözümü. Sıradaki iş etkin rijitlikle eleman kuvvetlerinin geri hesabı. Bağımsız örnekte uç kuvvetlerini ve kesit dengesini önceden belirlenen toleransla doğrula. Brüt ve etkin sonuçları karıştırma. Tasarım kilidi sürüyor.

## v117 · BA07 açık · Etkin kesitte yatay uç kuvvetleri

Analiz → aktif model formu → Brüt ve etkin kesitleri karşılaştır → Yatay elastik spektrum → Azaltılmış spektrum. Ss, S1 ve zemini, ardından yön ile R, D, I değerlerini girin. Kiriş ve kolon uç kuvvetlerinde başlangıç ve bitişi, yerel eksenleri, işaretli modları ve CQC genliklerini inceleyin.

Perdesiz çerçevelerde etkin çözümün eleman matrisleri aynen kullanılır. Her modda taban ve kat dengesi aranır. Kesme farkı sınırı 1e−5 × max(1 kN, mutlak talep), eleman uç dengesi sayısal sınırı 1e−7 × max(1, en büyük mutlak bileşen). Bunlar sayısal test toleranslarıdır. CQC genlikleri eşzamanlı değildir. Ek dışmerkezlik, ölçek, düşey yük birleşimi ve kesin rapor kapalıdır. Tasarım onayı ve ideCAD eşdeğerliği verilmedi.

Sonraki iş, etkin rijitlikte düşey yük uç kuvvetlerini eleman yüklerinin ankastrelik kuvvetleriyle birlikte doğrulamak. İlk kabul örneğinde düzgün yayılı yük altında ankastre kirişin uç kesme büyüklüğü qL/2, uç momenti büyüklüğü qL²/12 olmalı. Temas durumu değişen çözümleri otomatik birleştirme.

v117.3 · BA07 · Taban ad98bc39f95e464ac04a70925140e3a41673f212. Yerel farklar build.py, base68.js, minicad/index.html, forces117-test.py, independent117.py, plan/G01.md, plan/ISLER.md, AGENTS.md sürüm işaretçisi, README, ana plan, açık konular, devir, sürüm ve SHA256SUMS. Uzak aktarım yapılmadı. Ayrı manifesto ve yerel Git geçmişi yok.
Aktif model → modal84 → effective63mBuild → search85 → horizontal86 → reduce87 → balance89/107 → frames108 → panel108. R1/R2 brüt ve etkin konsol çözümünde 48 durum, mutlak hata <2,85e−14. Mobil Chromium 390×699 X/Y, denge hatasında kilit ve girdi değişiminde temizleme geçti. 22 *-test.py ve independent117.py geçti. Fiziksel cihaz, normatif kabul ve kesin rapor açık. Sonraki ölçüt etkin ankastre kirişte qL/2 ve qL²/12.
Çalıştırılmayan *-test.py dosyaları — axial-test.py, base-test.py, beams73-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, extended99-test.py, flex-test.py, floor75-test.py, frames80-test.py, gesture-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modes98-test.py, moment-test.py, multi-test.py, peaks103-test.py, points74-test.py, pre77-test.py, pressure-test.py, projection97-test.py, raft-test.py, reaction-test.py, ritz100-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, spectrum101-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, zones71-test.py

## v118 · G02 ve BA07 açık

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri. Perdesiz çerçevede G veya G+Q seçin. Etkin rijitlikle çözülen düğüm hareketlerinden düzgün yayılı yüklerin eşdeğer düğüm yüklerini çıkararak başlangıç ve bitişte işaretli yerel kesit kuvvetlerini inceleyin. Başlangıçta düğüm kuvvetinin tersi, bitişte aynı işaret kullanılır.

Yatay elastik spektrum → Azaltılmış spektrum → G + Q ve yatay deprem. Her bileşenin G+Q değerine X ve Y CQC genliklerinin büyüğü ile küçüğünün %30'u toplamını ayrı ayrı ekleyip çıkarır. İki yönün taban ve kat dengeleri, modal ön yük ile temas durumu ve yay rijitliği eşleşmesi, temas değişimi riski ve eleman uçları denetlenir. Temas taraması doğrusal olmayan dinamik çözüm yerine kullanılamaz. Ek dışmerkezlik, ölçek ve düşey spektrum kapsam dışı. Uç aralıkları eşzamanlı kuvvet takımı oluşturmaz. Yönetmelik ve ideCAD eşdeğerliği doğrulanmadı. Kesin tasarım ve rapor kilitli.

Sıradaki iş etkin kesitte açıklık içi kritik kesitlerin konumlarını ve aynı konumdaki altı işaretli düşey bileşeni göstermek. İki ucu ankastre düzgün yayılı yükte açıklık ortası moment büyüklüğü qL²/24 ve sıfır kesme ile doğrula.

v118.3 · G02 / BA07 · ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v117 korundu. base68.js, fixed118-test.py, gravity118-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yok. Yerel Git geçmişi ve bağımsız manifesto bulunmadı.
Aktif model → modal84 → gravity118 → recovery62mFrame → panel118. combined110 yalnız temas ve denge taramasından sonra bileşen aralıklarını gösterir. Global kuvvet ve moment dengesi için bağıl tolerans 1e-6, alt ölçek 1. 6 analitik örnekte en büyük uç hatası 8,53e-14 altında. İlk boş temas testi beklenen iletiyle eşleşmedi. Ayrı durum kontrolü ve rijitliği değiştirilmiş temasla birleşim reddi geçti. R1/R2, mobil Chromium 390×699 ve ilgili regresyon toplam 15 test dosyası geçti. Fiziksel cihaz, bağımsız mühendis onayı ve kesin rapor açık. Sonraki adım açıklık ortasında qL²/24 ve sıfır kesme kontrolü.
Çalıştırılmayan *-test.py dosyaları — auto85-test.py, axial-test.py, balance89-test.py, base-test.py, beams73-test.py, compare105-test.py, compare79-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, cut88-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, extended99-test.py, flex-test.py, floor75-test.py, gesture-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v119 · G02 açık · Kiriş kritik kesitleri

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş → Kritik kesitler ve diyagram. My, Mz, Vy veya Vz seçin. En küçük ve en büyük düğmeleriyle kesite gidin ya da diyagramda bir konuma dokunun. Altı yerel bileşen aynı x konumuna ve aynı yük durumuna aittir. Global kuvvet ve moment bileşenleri aynı kesit merkezinde ve aynı kesit yüzünde gösterilir.

Düzgün yayılı yükte kesme doğrusal, moment ikinci derecedendir. Uçlara ek olarak My için Vz, Mz için Vy sıfır noktası parça içindeyse hesaba girer. Konum analiz parçasının başlangıcından metre olarak ölçülür. Ara düğümlerde komşu parçalar ayrı incelenir. Eşit uç değerlerinde bir konum seçilir. Modal işaretli birleşim, yönetmelik kabulü, kesin tasarım ve rapor kapalıdır.

Sonraki iş aynı kirişin ardışık parçalarını ortak mesafede göstermek. Ara düğümdeki tekil yükte kesme sıçramasını ve tekil moment yoksa moment sürekliliğini bağımsız örnekle kontrol et.

v119.3 · G02 · ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v118 korundu. base68.js, analytic119-test.py, section119-test.py, diagram119-test.py, gravity118-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yok. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → gravity118 → recovery62mFrame → critical119 → chart80 → section119. Ankastre 4 m örneğinde 2 m ve 8 kN·m, asimetrik 5,7 m örneğinde 2,0691 m doğrulandı. Mutlak tolerans 1e-8, bağıl 1e-9. İlk mobil denemede panel açılmadan okuma başarısız oldu. Görünürlük bekleme düzeltmesi sonrası Chromium 390×699 ve ilgili regresyon toplam 9 test dosyası geçti. Fiziksel cihaz ve kesin tasarım kabulü açık. Sonraki ölçüt tekil yükte parça sınırlarında kesme sıçraması.
Çalıştırılmayan *-test.py dosyaları — auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, flex-test.py, floor112-test.py, floor75-test.py, gesture-test.py, gravity110-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, points74-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v120 · G02 açık · Bütün kiriş

Analiz → gerekiyorsa Tekil kiriş yükleri seçimini etkinleştir → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Bütün kiriş. Aynı kirişin birden fazla analiz parçası varsa My, Mz, Vy ve Vz diyagramlarında x ilk istasyondan ölçülür. En küçük ve en büyük düğmeleri parça içlerini ve ara düğümün iki yüzünü tarar. Kesin tasarım ve yük birleşimi kabulü kapalıdır.

Aynı eleman kimliği, tek yönlü kesintisiz istasyon sırası ve aynı yerel eksenler aranır. Ayrı çizilmiş kirişler birleştirilmez. Ara düğüm tablosunda global sağ eksi sol kesit etkisine kısıt tepkisi eklenir. Beklenen düşey değer aşağı yönlü tekil P, kalan beş bileşen sıfırdır. Mutlak fark 1e-6 × max(1, fark büyüklüğü, tepki büyüklüğü) sınırını aşarsa bütün diyagram gösterilmez. Bu sayısal kontrol yönetmelik kabulü değildir.

Sonraki iş, birden fazla elemanın bağlandığı gerçek ara mesnetlerde tüm uçları ve mesnet tepkilerini birlikte doğrulamak. İki açıklıklı bağımsız örnekte düğümün altı denge denklemini kontrol et.

v120.3 · G02 · ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v119 korundu. base68.js, jump120-test.py, span120-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yok. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → points74 → gravity118 → chain120 → joint120 / range120 → panel120. İlk bağlı düğümde yalnız P kontrolü başarısız oldu. Tepki eklenince R1/R2 global dengesi 1e-6 mutlak ve 1e-7 bağıl toleransta geçti. Analitik uç kuvvetleri verilmiş 5 m basit kirişte 2 m noktasında 10 kN sıçrama, sürekli moment, 12 kN·m büyüklük ve dengesiz girdi reddi geçti. Bu örnek çözücüyü bağımsız doğrulamaz. Chromium 390×699 ve ilgili regresyon toplam 9 test dosyası geçti. Fiziksel cihaz ve kesin tasarım kabulü açık. Sonraki ölçüt iki açıklıkta ara mesnet düğümü dengesi.
Çalıştırılmayan *-test.py dosyaları — auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, effective116-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, flex-test.py, floor112-test.py, floor75-test.py, forces117-test.py, gesture-test.py, gravity110-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v121 · G02 açık · Kiriş mesnetleri ve düğüm dengesi

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi. Perdesiz etkin modelde doğrudan kolon kısıtı bulunan kiriş düğümleri listelenir. Aynı geometrik düğümde ters doğrultulu kiriş kolları ara mesnet olarak işaretlenir. Bu sınıflandırma kesit sürekliliğini veya mesnet idealizasyonunu onaylamaz.

Kiriş eksenindeki düğüme etkiyen global uç kuvvetlerine kolon bağlantısı, diğer kısıtlar ve nokta yükleri eklenir. Altı bileşen ayrı ayrı denetlenir. Sayısal sınır 1e−6 × max(1, ilgili bileşenin en büyük mutlak katkısı). Fz yukarı pozitif, momentler aynı düğümde değerlendirilir. Kolon tarafındaki farklı kota taşınmış uç tesiri ve temel tepkisi ayrı büyüklüklerdir. Birleşim dayanımı, kesin tasarım ve rapor kabulü kapalıdır.

Sıradaki iş, kolonun iki istasyonuna dağıtılan etkileri kiriş eksenindeki bağlantı noktasına moment kollarıyla taşımak. Bağımsız eksantrik bağlantı örneğinde karşılıklı kuvvet ve moment toplamlarının sıfır olduğunu denetle.

v121.3 · G02 · development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v120 korundu. base68.js, two121-test.py, support121-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yapılmadı. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → gravity118 → supports121 → panel121. Üç moment formülü ile üç düzen (1e-8 mutlak, 1e-9 bağıl), perdesiz iki açıklıklı çerçevede iki ara mesnet ve 1 kN hatanın reddi doğrulandı. İlk elle genişletilen örnek model doğrulamasını geçmedi. İlk mobil seçim sayaç metnine denk geldi, başlık seçicisi düzeltildi. Mobil Chromium 390×699 ve ilgili regresyon toplam 10 test dosyası geçti. Fiziksel cihaz, birleşim dayanımı, kesin tasarım ve normatif kabul açık. Sıradaki ölçüt kolon etkilerini moment koluyla kiriş kotuna taşıyıp eksantrik birleşimde altı karşılıklı bileşeni doğrulamak.
Çalıştırılmayan *-test.py dosyaları — analytic119-test.py, auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, effective116-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, fixed118-test.py, flex-test.py, floor112-test.py, floor75-test.py, forces117-test.py, gesture-test.py, gravity110-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v122 · G02 açık · Kolon bağlantısında moment aktarımı

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi → Bağlantı veya Ara mesnet → Moment aktarımı.

Doğrudan tek kolona bağlanan kiriş düğümünde her kolon istasyonunun bağlantı kuvveti F ve momenti M, kiriş düğümünden istasyona uzanan r koluyla aynı noktaya taşınır. Global eksenlerde M + r × F toplanır. Kiriş tarafındaki karşı etkiyle birlikte altı kalanın her biri için sayısal sınır 1e−6 × max(1, iki karşılıklı bileşenin mutlak değerleri). Aktarım hatasında dengede etiketi ve mesnet özeti Fz değeri verilmez. Ayrıştırılamayan bağlantılar için sonuç üretilmez. Bu kontrol bağlantının yük aktarımıyla sınırlıdır. Kolonun toplam iç kuvveti, donatı, birleşim dayanımı ve yönetmelik kabulü kapsam dışıdır.

Sonraki iş aynı fiziksel birleşime farklı kotlardan bağlanan kirişleri kolon üzerinde ortak referansa taşımak. İki farklı kiriş yüksekliğinde ortak noktadaki toplamın seçilen ara taşıma noktasından bağımsız olduğunu sınamak.

v122.3 · G02 · development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v121 korundu. base68.js, arm122-test.py, link122-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yapılmadı. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → gravity118 → supports121 → transfer122 → panel122. Eksen farkından gelen momentleri hesaba katmak için kısıt etkileri aynı noktaya taşındı. NumPy eğik ve ters yönler 1e-9 mutlak, 1e-10 bağıl toleransta geçti. 10 cm yanlış kol reddedildi. 12 bağlantıda 1e-7 mutlak tolerans, iki açıklıklı aktif form G ve G+Q, Chromium 390×699 ve ilgili regresyon toplam 9 test dosyası geçti. Fiziksel cihaz, birleşim dayanımı ve kesin tasarım açık. Sonraki ölçüt farklı kotlardan ortak kolon referansına doğrudan ve ara noktayla taşınan momentlerin eşleşmesi.
Çalıştırılmayan *-test.py dosyaları — analytic119-test.py, auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, diagram119-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, effective116-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, fixed118-test.py, flex-test.py, floor112-test.py, floor75-test.py, forces117-test.py, gesture-test.py, gravity110-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, points74-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v123 · G02 açık · Farklı kotlardan kolon aktarımı

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi → Farklı kotlardan kolon aktarımı. Son bölüm aynı kolon elemanına birden fazla kotta doğrudan kiriş bağlantısı varsa görünür.

Her yük durumu ayrı işlenir. Kolonun en yüksek eksen ucu ortak referanstır. Kolon istasyonlarındaki kuvvet ve momentler r × F eklenerek doğrudan ve kiriş düğümleri üzerinden taşınır. Her bağlantıda ve toplamda doğrudan ve dolaylı aktarımlar ile karşılıklı etkiler denetlenir. Bileşen başına sınır 1e−6 × max(1, iki büyüklüğün mutlak değerleri). Tek düğüm birden fazla kolona bağlıysa veya denge doğrulanmazsa ilgili toplam gizlenir. Bu bileşke yalnız bağlantı etkilerini kapsar. Kolon tasarımı, donatı ve yönetmelik kabulü kapalıdır.

Sonraki iş ortak referansta hangi bağlantının momenti yönettiğini ve her kuvvetin moment kolu katkısını göstermek. Ters işaretli iki katkıda toplam ve tekil yatay momentlerin ayrı kaldığını denetle.

v123.3 · G02 · development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v122 korundu. base68.js, path123-test.py, levels123-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yapılmadı. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → gravity118 → supports121 → levels123 → common123 → panel123. NumPy iki farklı kot 1e-9 mutlak ve 1e-10 bağıl toleransta geçti. 10 cm yanlış kol reddedildi. R1/R2 G ve G+Q denge kalanı en çok 3,20e-14 altında, Chromium 390×699 ve ilgili regresyon 8 test dosyası geçti. Fiziksel cihaz, birleşim dayanımı ve kesin tasarım açık. Sonraki ölçüt ters moment katkılarının ayrı gösterimi ve cebirsel toplamı.
Çalıştırılmayan *-test.py dosyaları — analytic119-test.py, auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, diagram119-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, effective116-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, fixed118-test.py, flex-test.py, floor112-test.py, floor75-test.py, forces117-test.py, frames80-test.py, gesture-test.py, gravity110-test.py, jump120-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, points74-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, span120-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v124 · G02 açık · Kirişlerin moment katkıları

Analiz → Brüt ve etkin kesitleri karşılaştır → Etkin kesit · Düşey yük uç kuvvetleri → G veya G+Q → Düşey kuvvetleri hesapla → Kiriş mesnetleri ve düğüm dengesi → Kirişlerin moment katkıları. Kolonu açın ve global Mx, My veya Mz seçin.

Her kirişin aynı kolondaki uç etkileri eleman kimliğiyle toplanır. Kolon üst eksen ucuna göre uç momenti ve r × F ayrı gösterilir. En büyük mutlak katkı belirlenirken işaretler korunur. 1e-9 × max(1, tepe büyüklüğü) içindeki eşitler birlikte gösterilir. Sayısal sıfırda lider seçilmez. Kirişlerin netine diğer bağlantılar ve nokta yükleri eklenir. Kolon tarafıyla bileşen başına 1e-6 × max(1, iki mutlak büyüklük) içinde uyuşmayan veya ayrılamayan bağlantılar sıralanmaz. Bu ayrım yalnız düğüm dengesini açıklar. Tasarım birleşimi veya toplam kolon kesit kapasitesi değildir.

Sıradaki iş kolon ve kirişlerin ortak referansını plan üzerinde işaretlemek. Aynı adı kullanan farklı katlarda kimlik eşlemesini ve geometri değişikliğinde eski vurgunun temizlenmesini sınamak.

v124.3 · G02 · development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v123 korundu. base68.js, rank124-test.py, contributions124-test.py, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerelde güncellendi. GitHub aktarımı yapılmadı. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → gravity118 → supports121 → contributions124 → rank124 → panel124. NumPy ters işaret ve eşitlik sınamaları 1e-9 mutlak ve 1e-10 bağıl toleransta geçti. R1/R2 G ve G+Q moment ayrımı, yapay 1 kN·m farkta ret, Chromium 390×699 ve ilgili regresyon 9 test dosyası geçti. Fiziksel cihaz, birleşim dayanımı ve kesin tasarım açık. Sonraki ölçüt kat ve eleman kimliği ile plan vurgusu ve geçersizleştirme.
Çalıştırılmayan *-test.py dosyaları — analytic119-test.py, auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, diagram119-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, effective116-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, fixed118-test.py, flex-test.py, floor112-test.py, floor75-test.py, forces117-test.py, frames80-test.py, gesture-test.py, gravity110-test.py, jump120-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, points74-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, section119-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, span120-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

## v125 · G02 açık · Kat kopyalama ve moment katkılarının planda incelenmesi

Kat yönetimi → Kat kopyala → Akslar. Hedef kattaki eski akslara ek olarak yalnız açıkça aktarılan kaynağın işlem öncesi aksları kolon doğrulamasında kullanılabilir. İki aks kesişimi zorunlu. Kopya başarısız olursa işlem geri alınır. Boş hedefte silme seçeneği gereksizdir.
Etkin düşey yük uç kuvvetleri → moment katkısı → Kalıp planında göster. Sarı kolon ve turkuaz kirişleri inceleyip Sonuca dön ile analize geçin. Yeni hesap yöntemi eklenmedi. Sıradaki kabul testi çok katlı modelde farklı yük ve eksen seçimleri arasında doğru kat ve vurgunun korunması, model değişince eski sonuçtan geçişin engellenmesi.

v125.3 · G02 · development ad98bc39f95e464ac04a70925140e3a41673f212 tabanlı yerel v124 korundu. base68.js, build.py, identity125/preview125/focus125/copy125 testleri, minicad/index.html, AGENTS sürüm işaretçisi, README, ana plan, devir, sürüm, açık konular, plan/ISLER.md, plan/G01.md ve SHA256SUMS yerel. GitHub aktarımı yapılmadı. Yerel Git geçmişi ve ayrı manifesto bulunmadı.
Aktif model → gravity118 → supports121 → contributions124 → panel124 → preview125 → focus125. Kat ve kimlik, eşit katkı, plan geçişi, geri dönüş ve model değişiminde temizleme geçti. Kopyada eski hedef akslarıyla sınırlı kontrol düzeltildi. 3B aktif hedefte 41 eleman ve 5 aks, sentetik modelde 9 eleman ve 8 aks, eksik aks reddi, bağımsızlık ve geri alma geçti. Adet sapması sıfır. Özel veri pakete alınmadı.
Chromium ve ilgili regresyon geçti (yukarıdaki dört test, rank124, contributions124, levels123, path123, link122, support121, gravity118, frames80). Derleme tekrarlanabilir. Fiziksel cihaz ve normatif doğrulama yapılmadı. Tasarım ve rapor kilitleri korunuyor. Sonraki test R2 yük/eksen geçişinde doğru katın vurgulanması.
Çalıştırılmayan *-test.py dosyaları — analytic119-test.py, arm122-test.py, auto85-test.py, axial-test.py, balance107-test.py, balance89-test.py, base-test.py, beams73-test.py, cases113-test.py, compare105-test.py, compare79-test.py, contact-test.py, continuous-test.py, contour83-test.py, coverage96-test.py, critical111-test.py, cut88-test.py, diagram119-test.py, direction104-test.py, dof-test.py, draft78-test.py, drift91-test.py, ecc94-test.py, effective116-test.py, ends108-test.py, envelope109-test.py, extended99-test.py, fixed118-test.py, flex-test.py, floor112-test.py, floor75-test.py, forces117-test.py, gesture-test.py, gravity110-test.py, jump120-test.py, ledger76-test.py, local71-test.py, mass95-test.py, mixed76-test.py, modal114-test.py, modal84-test.py, modes98-test.py, moment-test.py, mpc90-test.py, multi-test.py, peaks103-test.py, points74-test.py, pre77-test.py, pressure-test.py, profile106-test.py, projection97-test.py, raft-test.py, reaction-test.py, reduce87-test.py, ritz100-test.py, scope115-test.py, section119-test.py, shared70-test.py, shell82-test.py, slabs72-test.py, span120-test.py, spectrum101-test.py, spectrum86-test.py, splash-test.py, spread-test.py, stiffness-test.py, story102-test.py, torsion93-test.py, trace-test.py, two121-test.py, view81-test.py, wall69-test.py, wall92-test.py, worker-test.py, zones71-test.py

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

## v144 · Onaylı development aktarımı
Önceki yerel çalışma kayıtlarından sonra kullanıcı aktarımı onayladı. Taban ad98bc39f95e464ac04a70925140e3a41673f212. Etkin klasör MiniCad-v144/. G02 açık. Sonraki oturumda uzak SHA yeniden kontrol edilmeli.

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

## v146 · Onaylı development aktarımı
Kullanıcı v146 aktarımını onayladı. Taban 104c491fad942aa3bea185d5482678217cb295b6. Etkin klasör MiniCad-v146/. G02 açık. Sonraki oturumda uzak SHA yeniden kontrol edilmeli.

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

Güncel kullanıcı onayıyla v159 aktarım tabanı bb3ca271abb5673588794c89895dfab794d922f6. v146 korunarak etkin klasör MiniCad-v159 olarak seçildi.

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
Kullanıcı onayıyla v168 aktarım tabanı 3af89d609c9c974a23b4d6756b1be7d47bfcb8c4. Etkin klasör MiniCad-v168.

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

Kullanıcı onaylı v180 aktarımı · development tabanı e8359662771fe71701922ce855545d6a1af87364. Etkin klasör MiniCad-v180. G02 ve BA07 açık. Sonraki ürün önceliği tek işlemle statik ön inceleme.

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

Kullanıcı onaylı v184 aktarımı · development tabanı 7accc2ce642c13088d2a7ba492153b5d781776f2. Etkin klasör MiniCad-v184. G02 açık, kesin tasarım kilitli. Derleme ve bütünlük yeniden doğrulandı.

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
