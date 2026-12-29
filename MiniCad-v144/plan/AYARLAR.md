# Seçili ayarlar ve yük birleşimleri

Örnek raporda açıkça seçili görünen satırlar. Fabrika ayarı veya otomatik giriş kanıtı değildir. Adres ve kimlik bilgileri dışarıda tutuldu. Yinelenen rüzgâr Y satırları önceki katla okunur.


## Sayfa 13

- TBDY 2018
- Elemana özgü sonuçlardan mod katkılarının birleştirilmesi
- Yarı rijit diyafram (Döşeme birlikte analiz modeli)
- Döşeme dizaynında deprem etkilerini dikkate al
- Döşeme tasarımında düzlem içi kuvvetleri dikkate al (ENV 1992-1-1 1992 Eurocode 2)
- Deprem Yer Hareketi Düzeyi DD-2
- Bina Kullanım Sınıfı (BKS) 3
- Bina önem katsayısı (l) 1.0
- Eksantriste oranı 0.05
- Deprem Tasarım Sınıfı (DTS) 1
- Bina Yükseklik Sınıfı (BYS) 7
- Normal Performans Hedefi Kontrollü Hasar
- Değerlendirme / Tasarım Yaklaşımı Dayanıma Göre Tasarım
- Taşıyıcı sistem davranış katsayısı (R) X 7.00
- Taşıyıcı sistem davranış katsayısı (R) Y 7.00
- Dayanım fazlalığı Katsayısı (D) X 2.50
- Dayanım fazlalığı Katsayısı (D) Y 2.50
- Döşeme Tipi Kirişli ya da Kaset Döşeme
- Süneklik Düzeyi Yüksek
- Betonarme
- Esnek derz veya bağlantı yok, tamamen bitişik (4.9.1.3.a)
- Kolon kiriş kesme güvenliğinde konsol ve basit kirişleri dikkate al
- (TBDY 2018 7.5.2, vb.) sünek yapı maddelerini rijit bodruma uygula
- 4.3.2.4 Maddesini betonarme perde içeren tüm sistemlere uygula

## Sayfa 14

- Kaplamalara etkiyen rüzgar yüklerini hesapla
- Normal tip yapı / 0.8 - 1.2 sin(a) - 0.4
- Zemin kotu 0 [m]
- Rüzgar yüklerini rijit diyaframa uygula
- 2. KAT Rüzgar X 0.00 Birim
- Rüzgar Y 0.00 Birim
- 1. KAT Rüzgar X 0.00 Birim
- Rüzgar Y 0.00 Birim
- ZEMİN KAT Rüzgar X 0.00 Birim
- Rüzgar Y 0.00 Birim
- 1. BODRUM Rüzgar X 0.00 Birim
- Rüzgar Y 0.00 Birim
- Zemin birim ağırlığı 1.85 [tf/m³]
- Yatak katsayısı 2000.00 [tf/m³]
- Zemin taşıma gücü 20.00 [tf/m²]
- Zemin sınıfı ZD
- Temellerin zemin taşıma gücü kontrolünde deprem yüklemelerini kullan
- Kirişsiz radyelerin taşıma gücü kontrolünde deprem yüklemelerini kullan
- Üst yapı etkileşimli çözüm
- Düz bağlantı
- Kolon ve perdenin altında kalan kabuk elemanlar için kalınlık çarpanı 1.00
- Zati yük faktörü 1.40
- Hareketli yük katsayısı 1.60
- Ak hesabı için duvar birim ağırlığı (t / m3) 1.30
- Alt kat Ak değerini üstteki katla aynı kullan
- Hesap donatısı toleransı (%) 0.00 %

## Sayfa 15

- Kesit kontrolü toleransı (%) 0.00 %
- TS500 yeniden dağılım maddesini uygula
- TS498 hareketli yük azaltma maddesini uygula
- Konut, büro ve işhanları
- Rijitlik düzensizliği katsayısı nki > 2 (TBDY2018)
- Rapor alırken projede uygunluk kontrolü yap
- K101
- Döşeme analizi ve betonarme dizaynı
- Temel analizi ve betonarme dizaynı
- Çevresel etki sınıfı XO

## Sayfa 7–8 · Örnek birleşim sırası

PDF sütun koordinatlarıyla sayılan 34 satırın tamamı taban basıncında, G+Q dışındaki 33 satır betonarmede işaretli. Çelik sütunu boş. Her hedef ayrı saklanmalı. Bu liste tüm projelere uygulanamaz.

- `1.4G+1.6Q`
- `G+Q`
- `G'+Q'+Ex-0.3Ey+0.3Ez`
- `G'+Q'+Ex+0.3Ey+0.3Ez`
- `G'+Q'-Ex-0.3Ey+0.3Ez`
- `G'+Q'-Ex+0.3Ey+0.3Ez`
- `G'+Q'+Ey-0.3Ex+0.3Ez`
- `G'+Q'+Ey+0.3Ex+0.3Ez`
- `G'+Q'-Ey-0.3Ex+0.3Ez`
- `G'+Q'-Ey+0.3Ex+0.3Ez`
- `G'+Q'+Ex'-0.3Ey'+0.3Ez`
- `G'+Q'+Ex'+0.3Ey'+0.3Ez`
- `G'+Q'-Ex'-0.3Ey'+0.3Ez`
- `G'+Q'-Ex'+0.3Ey'+0.3Ez`
- `G'+Q'+Ey'-0.3Ex'+0.3Ez`
- `G'+Q'+Ey'+0.3Ex'+0.3Ez`
- `G'+Q'-Ey'-0.3Ex'+0.3Ez`
- `G'+Q'-Ey'+0.3Ex'+0.3Ez`
- `0.9G'+Ex-0.3Ey-0.3Ez`
- `0.9G'+Ex+0.3Ey-0.3Ez`
- `0.9G'-Ex-0.3Ey-0.3Ez`
- `0.9G'-Ex+0.3Ey-0.3Ez`
- `0.9G'+Ey-0.3Ex-0.3Ez`
- `0.9G'+Ey+0.3Ex-0.3Ez`
- `0.9G'-Ey-0.3Ex-0.3Ez`
- `0.9G'-Ey+0.3Ex-0.3Ez`
- `0.9G'+Ex'-0.3Ey'-0.3Ez`
- `0.9G'+Ex'+0.3Ey'-0.3Ez`
- `0.9G'-Ex'-0.3Ey'-0.3Ez`
- `0.9G'-Ex'+0.3Ey'-0.3Ez`
- `0.9G'+Ey'-0.3Ex'-0.3Ez`
- `0.9G'+Ey'+0.3Ex'-0.3Ez`
- `0.9G'-Ey'-0.3Ex'-0.3Ez`
- `0.9G'-Ey'+0.3Ex'-0.3Ez`
