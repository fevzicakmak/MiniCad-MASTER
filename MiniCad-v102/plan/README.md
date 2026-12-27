# MiniCad • Betonarme proje teslim planı

**Durum — kapsam analizi, uygulama onayı yok.** İncelenen taban development dalı dc84354. Amaç, modeldeki tek bir elemandan hesabına, yöneten birleşimine, paftadaki donatısına ve rapor satırına iki yönlü ulaşmak. ideCAD Statik çıktı kapsamı karşılaştırma ölçütüdür. Sözleşme ve kurallar bağımsız geliştirilir.

- [154 başlık ve 177 sayfanın dizini](DIZIN.md) · 60 ana başlık. Sayfalar referans konumudur, yeni projede dinamik numaralanır.
- [Seçili ayarlar ve 34 birleşim](AYARLAR.md) · 13–15 ve 7–8. sayfalar.
- [İş listesi, yöntem, kanıt ve kabul sınamaları](ISLER.md) · BA01–27 ve teslim işleri.

## Kanıtın sınırları

Üç sayfalık dizin ve 177 sayfanın tamamı metin, sayfa numarası ve PDF nesneleri düzeyinde tarandı. Plan, seçenekler, spektrum, modal sonuç, kiriş, birleşim ve zımbalama için örnek sayfalar görsel incelendi. Her satırın sayısal hesabı yeniden çözülmedi. Programın dosya biçimi, varsayılanları, gerçek tıklama sırası, eleman ağı ve çözücü iç algoritması PDF’den belirlenemez. Referans bir gereksinim kaynağıdır. Testler bağımsız sentetik yapılarda yapılır.

DWG AC1032 yerel LibreDWG dönüşümünde 60 farklı katman adı ve 16.293 üst düzey nesne görüldü. 8.507 çizgi, 4.849 blok yerleşimi, 901 tarama, 606 TEXT, 86 MTEXT ve 29 DIMENSION var. Bunlar taşıyıcı eleman sayısı değildir. Aks, Kolon, Panel, PERDEDELİK, Döşeme, Kiriş, KİRİŞ, KOLON APLİKASYON, ÖLÇÜ DIŞ ve KESİT ayrımı korunmalı. Blok içeriği ve her donatı bire bir denetlenmedi. Lento, hatıl, tipik perde, değişken kolon kesiti, ikinci sıra boyuna donatı, temel yalıtımı ve kuyu detayı metinleri var. Tip detay varlığı modelde uygulandığını göstermez.

**Revizyon uyarısı.** Rapor s.6, 16, 38 ile DWG’de iki kiriş açılımı Ss/S1 0,969/0,230, BYS 7 ve D 2,5 açısından örtüşüyor. DWG R 6,8 gösteriyor, rapor 6,85. Hassasiyet veya revizyon farkı kontrol edilmeli. Tek sayfalık geniş PDF’de Ss/S1 1,029/0,256, BYS 8, R 8 ve D 3 yazıyor. Aynı model kabul edilmedi. Bu pafta yalnız temel aplikasyonu, kolon aplikasyonu, 1/50 kalıp ve donatı planları, kesitler, detay ve antet düzeni için örnek. Birleştirmeden önce proje kimliği, revizyon, birim, ölçek, katlar, akslar, malzeme ve deprem girdileri eşleşmeli. Çelişki çözülene kadar ortak teslim kapalı.

## Kaynakta bulunanlar ve sınırları

| Kanıt | Kullanılabilecek parça | Açık sınır |
|---|---|---|
| axis-rule.js, profile.js, walls.js, beam-physical.js, stations.js | Aks, çokgen kesit, ortak yüz ve fiziksel parça geometrisi | Görsel temas, düğüm bağı ve yük aktarımı ayrı doğrulanmalı |
| worker-panel.js checkNodeTransfer, worker-build.py | Ağ aktarımı ve paketlenen işçi kodu | Tüm yük durumları için geçerli çözüm belgesi gerektirir |
| axial.js solve18/19, axial-panel.js slabLoads29, audit33, report42, beamWeight50 | Düşey dağıtım, örtüşme, öz ağırlık, denge ve yazdırma | Yatay rijitlik, kabuk ve temel etkileşimi yerine kullanılamaz |
| axial-panel.js beamPanel51, beamLoads54, continuous55, sections56 | Basit ve iki açıklıklı elastik örnek, yük ve M/V diyagramı | 3B çerçeve uçları, deprem zarfı, donatı hesabı ve detay yok |
| original.html ve üretilen minicad/index.html içinde seis56Spectrum, seis56Combine, panelModalStory69j | Spektrum, birleştirme ve modal kat çalışmaları | Aktif model, seçimler, yeterlilik ve rapor zinciri doğrulanmalı |
| Depo product-preview içindeki static_form.js, dynamic_form.js, modal_sufficiency.js, story_irregularity.js, drift_limit.js, b3_geometry.js, iterative_geometric.js, static_column_lab_test.mjs | Araştırma ve tanı modülleri, kolon deneyleri | v56 ile aynı dağıtım olduğu varsayılamaz. story_irregularity açıkça tanı ve kilitli sonuç üretir |

Kapsam statik kaynak incelemesine dayanır. “Açık” uçtan uca kabul kanıtı bulunmadığını belirtir. Başka bir dalda prototip bulunabilir. Önce aynı işin mevcut testini ve çağrı yolunu bul, tekrar yazmadan uygun modülü bağla.

## Veri girişi ve otomasyon sözleşmesi

Önerilen sıra bağımlılık sırasıdır. Her değerde kaynak türü (mühendis, belge, sürümlü şablon, türetilmiş, elle geçersiz kılınmış), özgün birim, iç SI değeri, hassasiyet, belge sürümü, onay, eski/yeni değer ve gerekçe saklanır. Boş, sıfır, seçilmemiş, uygulanmaz ve çözülmemiş ayrı durumlar.

1. **Kimlik ve kapsam.** Mühendis proje, revizyon, kullanım, konum, geçerli standart seti, performans hedefi ve deprem düzeyini onaylar. Koordinat ve tehlike verisi için kaynak, tarih ve rapor eklenir. Şablon başka bir projenin koordinatını taşımaz.
2. **Zemin ve malzeme.** Geoteknik belgeden sınıf, yatak katsayısı, taşıma gücü türü, kot, su ve birim ağırlık. Eleman ailesine göre beton, boyuna/enine çelik, çevre, örtü ve çap havuzu. Katalogdan E, G, ν, γ, fck, fctk, fyk, k1 ve güvenlik katsayıları önerilir. Dayanımlar seçili standarda göre türetilir. Örnekte C30/B420C, γc 1,5 ve γs 1,15 var. S235 kaydı çelik tasarım yapıldığını kanıtlamaz.
3. **Model.** Kat ve bodrumlar, akslar, kolon/perde, kiriş, döşeme, boşluk, merdiven ve temel ilişkileri. Otomatik adlar, kotlar, net açıklık, kütle merkezi, alan, hacim ve bağlantı adayları önizlenir. Aks üretimi veya kesit değişimi sessiz yapılamaz. Rijit bodrum ile diyafram tipi ayrı alanlardır. s.6’daki diyafram sayısından s.13’teki yarı rijit seçim çıkarılamaz.
4. **Yük.** Malzeme ve net hacimden öz ağırlık, katmanlardan alan yükü, duvarlardan çizgi yükü öner. Kullanım yükü, azaltma, kütle katılımı, yük konumu ve yönü ayrı onaylanır. TS 498 azaltması kütle katsayısıyla karıştırılmaz. Rüzgâr seçili ve kat değeri sıfırsa uyar. Kar, toprak, su, sıcaklık ve özel etkilerin gerekliliğini sorgula.
5. **Analiz tercihi.** Sistem ve süneklik X/Y, DD, BKS, I, DTS, BYS, R/D, bodrum, cephe bağlantısı, çatlama, diyafram, dışmerkezlik, ağ, sönüm, mod yöntemi, zemin bağlantısı. Sınıfları yeniden türetip seçimle karşılaştır. Örnekte DD-2, BKS 3, I 1, DTS 1, BYS 7, kontrollü hasar, DGT, yüksek süneklik, A15 ve ±%5 var. Bunlar genel başlangıç değeri olamaz.
6. **Çözüm ve teslim.** Topoloji, yük, kütle ve birim denetimi → çözüm → yeterlilik → düzensizlik ve R yinelemesi → birleşim ve zarf → kesit ve kapasite tasarımı → birleşimler → temel → donatı uygulanabilirliği → metraj, çizim ve rapor. Etkileşimli temel modelin ilk çözümüne girer. Kesit, donatı, temel veya R değişirse bağımlı aşamalar yeniden çalışır. Her sonuç model, kural seti ve çözüm kimliği taşır.

## Standart sicili

- Rapor s.7 açıkça TS 500 Şubat 2000 ve TBDY 2018 diyor. TS 500 malzeme, dayanım, kesit, burkulma, servis ve detay için, TBDY sistem, deprem, kapasite, süneklik, birleşim ve temel için birlikte izlenir.
- TS 498 s.15’te hareketli yük azaltması için geçiyor. Baskı doğrulanmalı. TS 708 donatı sertifikası ve sınıf kontrolü için hedef gereksinimdir, raporda açık baskı tespit edilmedi. ENV 1992-1-1:1992 s.13 ve 51’de düzlem içi döşeme seçeneğidir. Güncel ulusal zorunluluk olarak işaretlenemez.
- Yeni projede yürürlük, tadiller, kullanım alanı ve geçiş hükümleri resmi AFAD, Resmî Gazete ve TSE kaynaklarından uzman tarafından doğrulanmadan kural yayımlanmaz. Bu çalışma güncel mevzuat tasdiki değildir. Her kuralın belge/baskı, madde, kapsam, istisna, birim, denklem, bağımlılık, sınır eşitliği, test ve onay kaydı olmalı.
