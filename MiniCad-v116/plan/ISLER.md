# Betonarme iş listesi ve kabul testleri

[Kanıt ve giriş sırası](README.md) · [Dizin](DIZIN.md) · [Ayarlar](AYARLAR.md)

Bütün maddeler açık. K mevcut parçayı, T ayrı tanı veya araştırma kodunu, A v56 içinde tamamlanmış ürün yolu bulunmayan işi gösterir. Numaralar rapor sırasıdır. Önce P0, sonra P1, P2 ve P3. Her değişiklikte bu listede sorumlu modül, test adı, çalıştırma sonucu, açık kısıt ve commit bağlantısı güncellenir.

## P0 · Aktif proje ve kanıt

- [ ] G01 · Aktif modelden tek komutla düğüm, yerel eksen, rijit uç, serbestlik, kabuk ağı, yük ve mesnet listesi çıkar. Worker sonucunu aynı modele bağla. Sıfır rijitlik, mekanizma, yetim yük, çift öz ağırlık, eksik kütle ve başarısız yakınsama teslimi durdursun. Konsol PL³/3EI, basit kiriş qL²/8, iki açıklık −qL²/8 iç mesnet ve altı bileşenli dengeyi bağımsız karşılaştır.
- [ ] G02 · Her birleşim ve kesitte eşzamanlı işaretli N,V2,V3,T,M2,M3 ve yerel/global dönüşüm sakla. Farklı yüklerden bağımsız en büyükleri birleştirip hayalî kesit üretme. Modal büyüklükten eşzamanlı işaret çıkarma. Ters eleman yönü, kaydırılmış uç ve eksen dönmesiyle global eşdeğerliği sına.
- [ ] G03 · Sürüm, birim ve geçersizleştirme altyapısı. 1 tf = 9,80665 kN. tf/m², tf/m³, kg/m², MPa ve kütle birimleri açık ayrılır. Sayısal test toleransını yöntem ve büyüklüğe göre önceden belirle. Baskı yuvarlaması hesapta kullanılmaz. Bir yük değişince eski PDF ve donatı onayını kaldır.
- [ ] BA01 · s.1–5 K. En üst kattan temele akslı kat planları, açıklık, mahal boşluğu, eleman adı ve yönü. Kat kopyası, eğik aks, çokgen kolon, perde birleşimi ve kademeli bodrumda plan–analiz kimliği bire bir eşleşsin.
- [ ] BA02 · s.6–8 K. Malzeme ve yük sicilini modele bağla. Örnekte çubuk eğilme/kesme çarpanları bağ kirişi 0,15/1, kiriş 0,35/1, kolon 0,70/1. Kabuk düzlem içi eksenel/kayma ve dışı eğilme/kesme sırasıyla perdede 0,50/0,50 ve 0,25/1, bodrum çevre perdesinde 0,80/0,50 ve 0,50/1, döşemede 0,25/0,25 ve 0,25/1. Brüt ve etkin çözüm ayrımını tek eleman deformasyonuyla doğrula. G,Q ile G′,Q′ ayrılır. Ex/Ey ek dışmerkezlikli tam rijit, primli karşılıkları dışmerkezliksiz yarı rijit, B ekli durumlar bodrum içindir. Ez(G) için 4.4.3.2 kapsamını ve özel düşey çözüm gereğini denetle. Yön, ters işaret, 0,3 bileşeni, D ve kullanım hedefi kombinasyon üreticisinde izlenir. Simetrik testte eksen değişimi tutarlı olmalı.
- [ ] BA03 · s.9–12 K. Özet her kontrolü en kritik eleman, kat, birleşim, talep, sınır ve detay bağlantısıyla üretir. Sonuç durumları geçti, kaldı, uygulanmaz, eksik veri, hesaplanmadı, geçersiz. Eksik birleşim varken toplu yeşil sonuç verilemez.
- [ ] BA04 · s.13–15 K. Ayar sayfalarında seçili ve seçilmemiş seçenekleri, bağımlı alanları, birimleri ve kaynağı göster. Sıfır tolerans, adlandırma, pas payı ve çevre sınıfını sakla. Kaydet/aç ve varsayılan değişimi eski projeyi değiştirmesin.

## P1 · Bina analizi

- [ ] BA05 · s.16–17 T. TBDY Bölüm 2–4. Konum ve DD’ye göre belgeli Ss,S1,PGA,PGV, zemin ve geçerli enterpolasyondan Fs,F1 → SDS,SD1 → TA,TB,TL. Yatay/düşey ve azaltılmış spektrumları ayır. Örnekte 0,2×0,492/1,078 ≈ 0,091 s ve 0,492/1,078 ≈ 0,4564 s. Basılı TB 0,457 için ham hassasiyet gerekir. Kırılma noktalarının iki yanını, özel zemin ve eksik veri kilidini sına.
- [ ] BA06 · s.18–20 T. Her kat ve ±%5 için ex,ey,Fx,Fy,T, ağırlık, kütle ve rijitlik merkezleri ile deprem ve karşı koyan momentleri yaz. Merkez tanımını diyafram modeline bağla. Simetrik ve eksantrik iki yapıda toplam kuvvet, kol ve taban momenti dengesi.
- [ ] BA07 · s.21–36 T. TBDY 3.3.1.1, 4.7, 4.8 ve Ek 4B. Tüm yapı/üst yapı periyot oranı ve bodrum çevre koşulları, hakim periyot sınırı, eşdeğer taban kesmesi ve modal ölçek kontrolü. Kφ=ω²Mφ, artık, ortogonallik, katılım, etkin/kümülatif kütle, yön ve dönme, sönüm, uygun CQC/SRSS seçimi ve eleman bazlı birleştirme. Örnekte altı mod sonunda X %97,51 ve Y %97,60. Sabit altı mod dayatma. İki serbestlikli analitik örnek, yakın mod, eksik mod, yarı rijit ağ inceltme, ± dışmerkezlik ve üst/alt sistem karşılaştırması zorunlu.
- [ ] BA08 · s.37–38 T. Sistem sınıfı, HN/BYS, süneklik, yöntem ve R/D seçim gerekçesini iki yönde üret. Örnekte A1 ve B1 var, B2 yok. s.42 ve TBDY 3.6.2.3 kapsamında 7×1,25×0,78 = 6,825 çıkar. Basılı 6,85 tam hassasiyette η≈0,782857 ile uyumludur, kaynak ham değer olmadan doğrulanmış sayılmaz. Ham alanlar, eşik altı yasak, katsayı değişimi ve yeniden analiz kaydı sınansın.
- [ ] BA09 · s.39–43 T. 4.9 ve Tablo 3.6. Dolgu bağlantısına bağlı etkin göreli ötelenme, λ, θ ve ikinci mertebe büyütmesi. A1 uç maksimum/ortalama, B1 etkin kesme alanı, B2 komşu normalize ötelenme. A2 boşluk, A3 çıkıntı ve B3 düşey süreksizlik için ayrıca geometrik ve mühendislik incelemesi. Eşik altı/eşit/üstü, sıfır payda, bodrum geçişi ve modal zarfın yanlış kullanılmasına karşı test.
- [ ] BA10 · s.44–45 T. 4.3.2.4, 4.3.4.5, Ek 4B. Tek perde ve perde toplamı devrilme payı, bağ kirişi katkısı, M0 referans kotu ve modal taban etkilerini ayrı raporla. Yön değiştirme, tek baskın perde ve sistem sınıfı değişimini sına.

## P2 · Betonarme ve temel

- [ ] BA11 · s.46–59 K. Döşeme katmanları γ×t, açıklık ve mesnet sınıfı, TS 500 tek/çift doğrultu kalınlık, kabuk momenti ve membran etkisini donatı doğrultularına aktar. Üst/alt iki yön As, minimum ve aralık, ani ve uzun süreli sehim. Tek açıklık, konsol, delikli plak, ağ yakınsaması ve kirişlere aktarılan yük dengesi.
- [ ] BA12 · s.60–61 A. TBDY 7.11.3 ve 7.11.5 için kirişsiz sistem veya A2/A3 koşulunu değerlendir. Düzlem içi gerilme ve perdeye aktarım için kesit tesirlerini tümle, donatı ve bağlantı ile karşılaştır. Örnekte yalnız kapsam notu var. Bir uygulanmaz ve bir zorunlu durum üret.
- [ ] BA13 · s.62–73 K. Duvar katmanı alan ağırlığı × net yükseklik, öz ağırlık, döşeme reaksiyonu, tekil, kısmi ve trapez yükleri başlangıç/bitişle listele. Bölünmüş ve ters çizilmiş kirişte toplam ve birinci moment değişmemeli.
- [ ] BA14 · s.74–92 K. TS 500 Denk.7.4 ve TBDY 7.4. Sol/açıklık/sağ, üst/alt işaretli zarf, tabla genişliği, gerekli ve seçilen As, dengeli oran, süreklilik, 7.4.3.1 kenetlenme. Negatif moment, konsol, iki sıra sığmama ve kısa mesnette detay reddi.
- [ ] BA15 · s.93–104 A. TBDY 7.4.5.2 ve TS 500 8.5.1.2. Vdy, iki uç Mp ve net açıklıktan iki yön Ve, büyütülmüş durum, Vcr,Vr, üst sınır, Asw/s, sarılma ve orta bölge etriyeleri. Ters deprem ve beton katkısının alınmadığı koşulu sına.
- [ ] BA16 · s.105–114 A. Td,Tcr ve kesme–burulma etkileşimi, kapalı etriye ve boyuna çelik, çatlamış rijitlikle ani/uzun sehim ve çatlak genişliği. Saplanan kiriş tepkisinden askı alanı ve yayılma boyu. Burulmasız, kenar, saplama ve servis sınırını aşan örnekler.
- [ ] BA17 · s.115–120 T. TBDY 7.3, TS 500. N–M2–M3 şekil değiştirme uyumu, beton basınç bölgesi, çubuk koordinatları, iki yönlü kapasite yüzeyi, çekirdek ve enine donatı. Dikdörtgen ve içbükey çokgen için alan, ağırlık merkezi, saf basınç, saf eğilme ve döndürme değişmezliği.
- [ ] BA18 · s.121–124 T. TS 500 yanal ötelenme sınıfı, iki eksen etkin boy, Nk, Cm, β ve minimum dışmerkezlik. Global P–Δ ile yerel büyütme etkisini çift sayma. Euler referansı, narin kolon ve kararsızlık kilidi.
- [ ] BA19 · s.125–137 A. TBDY 7.3.1.2, 7.3.5 ve 7.3.7.5 dahil uygulanabilir maddeler. İki yönde kapasite kesmesi, güçlü kolon, Vis/Vik, α, istisnalar ve eksenel sınır. Üst kat istisnası, zayıf düğüm ve yön tersleme testi.
- [ ] BA20 · s.138–142 K. TBDY 7.6 ve 4.3.4.9. Perde grubu, boşluk ve bağ kirişi, Hw,lw,Hcr, tasarım moment zarfı, eksenel etki, uç/gövde boyuna ve yatay çeliği. L, U ve parçalı perdede ağ sınırından tümleşik N/M/V ile dış dengeyi karşılaştır.
- [ ] BA21 · s.143–146 A. 7.6.6.2–3, Denk.7.16 ve Şekil 7.12 için narinlik, kat yüksekliği, Mp/Md, βv, Ve, Vr, VeMax, güçlü perde ve eksenel sınır. Kısa ve narin perde, kritik bölge sınırı, çatı ve iki yön.
- [ ] BA22 · s.147–151 A. 7.5 birleşim kesmesi. Kuşatılmışlık, etkin bj, h, As1/As2, Vkol, Ve ve sınır. İç/dış/köşe, eksantrik ve eğik kiriş, basit/konsol tercihi, rijit bodrum. Belirsiz geometri otomatik geçmesin.
- [ ] BA23 · s.152–168 K. TBDY Bölüm 16 ve 4.10.1.5. Üst/alt sistem D etkileri, kolon/perde uç kuvvetleri, zemin yayı ve tributary alan, temas kaybı, basınç, kayma, oturma ve etkileşimli kabuk. Örnekte düz bağlantı seçili, çoklu eşlenik Winkler satırı seçili görünmüyor. Merkezî yükte N/A, eksantrikte bileşke, çekmesiz temas ve ağ yakınsaması.
- [ ] BA24 · s.169 A. Radye şerit ve akslarında iki doğrultuda sol/orta/sağ Md, As, mevcut ağ ve ilave bölgeler. Şerit momenti ile alan integrali tutarlı olmalı. Donatı kesimi ve bindirmeyi planda göster.
- [ ] BA25 · s.170–172 A. TBDY 7.11.7 ve TS 500 zımbalama. Etkin d, kritik çevre, delik ve kenar kaybı, çevre içi tepki, dengesiz moment, gerilme dağılımı ve donatı gereği. İç, kenar, köşe, perde ucu ve yakın boşluk için çevre çizimiyle bağımsız karşılaştır.
- [ ] BA26 · s.173–176 T. Kolon etkileri ve oranlarını aynı birleşim, uç ve eksende kapasiteye bağla. Ayrı Md/Mr sütunları iki eksenli yüzey kontrolünü ikame etmez. Eşzamanlı olmayan maksimumları yakalayan test.
- [ ] BA27 · s.177 A. Perde derzinde sürtünme kesmesi için yüzey, μ, Ac, derzi geçen Awf, fyd, Vr ve beton üst sınırı. Farklı yüzey, yetersiz kenetlenme ve ters yükte sonuç gerekçesi.

## P3 · Çizim, rapor ve teslim

- [ ] Ç01 · Analizden bağımsız çizim kopyası üretmeden, donatı kimliğinden plan, kesit, açılım, poz, büküm boyu, adet ve ağırlığa git. Çakışma, örtü, net aralık, kanca, bindirme, filiz, çiroz ve ikinci sıra kontrolleri. Değişen çapın metraj ve bütün görünüşlere yansımasını sına.
- [ ] Ç02 · DWG/DXF blok dönüşümü, katman eşlemesi, birim ve aks önizlemesi. Kopya blok, ayna, dönme, yazı kodlaması ve bilinmeyen nesneyi raporla. 1/50 plan, 1/25 detay, antet ve revizyon tablosu. Yazdırılmış ölçü ve yeniden okunan koordinat hatasını sınırla.
- [ ] R01 · Özgün dizgiyle kapak, bağlantılı dizin ve BA01–27 sırası. Her sayfada proje/revizyon, hazırlayan, tarih, standart sürümü, sayfa ve durum. Tablo başlıklarını tekrarla, birimleri sütuna koy, birleşimi bölme. s.16 spektrum kırılmaları, s.36 deforme mod şekilleri ve ölçeği, s.74 donatı kafesi, s.147 düğüm boyutları, s.170 kritik çevre çizimleri. Grafik yanında sayısal tablo ve renk dışı durum simgesi. PDF metin araması, Türkçe karakter, taşma, iç bağlantı ve basılı sayfa testi.
- [ ] R02 · Ek ürün kapsamı olarak raporda kanıtlanmayan merdiven, tekil/sürekli temel, istinat, özel sistem ve diğer malzeme türleri için ayrı kapsam kararı al. Desteklenmeyen sistemi açıkça engelle. Bağımsız uzman incelemesi, karşılaştırmalı örnekler, sürüm arşivi ve gerçek iPhone/iPad testi tamamlanana kadar ön hesap filigranı ve tasarım kilidi kalsın.

## v57 · G01 kısmi kabul

[Aks bağlantıları ve kayıtlı düşey yük denetimi](G01.md) yerelde eklendi. G01 açık. Sonraki iş aktif modelin 3B serbestlik ve mesnet kısıtlarını izlemek.

## v58 · G01 açık

[3B düğüm ve mesnet taslağı](G01.md) yerel sürümde denetlendi. Sırada etkin rijitlik, mekanizma ve altı bileşenli denge kontrolleri var. Mühendislik onayı kapalı.

## v59 · G01 açık

[Rijitlik taraması ve konsol deneyi](G01.md) yerelde sınandı. Sırada gerçek proje yükleriyle kısıt ve yay tepkilerinin ayrıştırılması, bina dengesi ve büyük sistemlerin doğrulanması var.

## v60 · G01 açık

[G, Q ve G+Q düşey taban dengesi](G01.md) yerelde eklendi. Gerçek 3B kısıt ve yay tepkileri, Fx, Fy, Mz ile büyük sistem doğrulaması açık.

## v61 · G01 açık

[Rijit temel deneyi](G01.md) seçili temel için elle girilen etkilerle sınırlı. Üstyapı yük aktarımı, esnek temel ve tek yönlü temas henüz doğrulanmadı.

## v62 · G01 ve BA23 açık

[Tek radye yük aktarımı ve ayrık düşey temas](G01.md) yerelde eklendi. Yatay bağların ayrılmada değişmesi, çoklu temeller, ağ yakınsaması, esnek radye ve etkileşimli üstyapı çözümü açık.

## v63 · BA23 açık

[Rijit temel düğüm basıncı ve sınır karşılaştırması](G01.md) yerel ön hesapta mevcut. Ağ yakınsaması, esnek temel, geoteknik ve normatif doğrulama açık.

## v64 · BA23 açık

[Esnek radye ve iki ağ karşılaştırması](G01.md) yerelde eklendi. Esnek plakta tek yönlü temas, yayılı kesit aktarımı, bağımsız eğilme doğrulaması ve etkileşimli çözüm açık.

## v65 · BA23 açık

[Esnek radyede tek yönlü yay ve ağ karşılaştırması](G01.md) yerelde eklendi. Sırada kesit alanından yayılı yük aktarımı, bağımsız plak eğilmesi ve üstyapı etkileşimi var.

## v66 · BA23 açık

[Net kesit alanından eksenel yük aktarımı](G01.md) yerelde eklendi. Uç momentleri, bağımsız eğilme doğrulaması ve üstyapı etkileşimi açık.

## v67 · BA23 açık

[Elle girilen Mx ve My etkilerinin alan üzerinden aktarımı](G01.md) yerelde eklendi. Otomatik eşzamanlı 3B uç etkileri, bağımsız plak eğilmesi ve üstyapı etkileşimi açık.

## v68 · G01 ve BA23 açık

[3B düşey deneyden radyeye kesit etkileri](G01.md) tek radyeli R1 için yerelde sınandı. W2 tekil. Perde bağlantısı, diğer yük panellerinin eşlenmesi ve tasarım doğrulaması açık.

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
