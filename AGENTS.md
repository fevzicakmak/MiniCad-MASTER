# MiniCad-MASTER | Madde 1 — Tek proje, tek geliştirme yönergesi

> **DUR. Hesap, sohbet veya ajan değiştiğinde kod yazmadan önce bu dosyayı ve güncel devri oku.**
> Projenin ortak kuralları [development dalındaki kök AGENTS.md](https://github.com/fevzicakmak/MiniCad-MASTER/blob/development/AGENTS.md) içinde tutulur. Bu madde, aşağıdaki tarihsel kayıtlar arasındaki çelişkileri çözer. Hesap değişikliği çalışma yöntemini, doğrulama ölçütlerini veya yayın iznini değiştirmez.

## 1. Başlangıç ve aynı anda çalışma

- Özel depo `fevzicakmak/MiniCad-MASTER`. Uzak `development` başının tam SHA değerini kaydet. Kök README, MASTER_PLAN.md, MiniCad_MASTER_DEVIR.md, ACIK_KONULAR.md, Son_Teknik_Surum_Kaydi.md, mevcut manifesto ve güncel sürümün test kayıtlarını karşılaştır. Yerel sürüm **MiniCad-v168/**. Etkin GitHub uygulama klasörü **MiniCad-v168/**. Yerel kaynak paketinde sürüm klasörü paket köküdür. Sürüm değiştiğinde bu işaretçiyi ve devir kaydını birlikte güncelle.
- Yerel farkları, kaydedilmemiş işleri ve SHA256SUMS dosyasını kontrol et. Eski sürüm klasörleri, ZIP ve sohbet belleği tek başına güncellik kanıtı sayılmaz. Erişim veya geçmiş eksikse bunu bildir. Ortak taban doğrulanmadan revizyonları birleştirme.
- İlk çalışma mesajında doğrulanan dalı, kısa SHA değerini, aktif klasörü, plan kimliğini, son kanıtı ve sıradaki işi belirt. Örtüşen işleri ayır. Her ajana ayrı dosya kapsamı ver. Başka hesaptaki yerel işler GitHub'a kaydedilene kadar görünmeyebilir.
- Ortak kuralları yalnız proje sahibinin açık kararıyla değiştir. Kararı ve gerekçesini devir kaydına ekle. Alt klasörler yalnız kendi teknik ayrıntılarını ekleyebilir. Çelişki halinde etkilenen işi beklet ve çelişkiyi bildir.

## 2. Mimari ve mühendislik kanıtı

- Mevcut projelerin okunmasını, arayüzü, birimleri ve hesap motorunu koru. Kaynakta değişiklik yap, build.py ile minicad/index.html üret. Aktif model → veri doğrulama → çözüm → sonuç inceleme → rapor zincirini izle. Girdi değişince geçersiz sonuçları tasarıma ve rapora taşıma.
- Aktif sürümün plan/README.md, plan/DIZIN.md, plan/AYARLAR.md ve plan/ISLER.md dosyalarını birlikte oku. ideCAD Statik incelemesindeki 177 sayfa, 154 başlık ve 34 birleşim için ilgili BA/G/Ç/R işini seç. Her rapor satırını girdi kaynağına, birime, eleman ve kat kimliğine, hesap yöntemine, yöneten birleşime ve gerekiyorsa pafta detayına bağla. Sıra, tablo ve grafik kapsamını dizinle denetle.
- Örnekte görülen ayarı, belgelenmiş varsayılanı ve kullanıcı girdisini ayır. PDF'den kapalı çözücü algoritması çıkarma. Farklı revizyonlardaki rapor, DWG ve paftayı otomatik birleştirme. Özel proje dosyalarını ve kişisel verileri depoya ekleme.
- Yöntem ve yönetmelik için birincil kaynak, baskı, madde ve geçerlilik kapsamını kaydet. Farklı sentetik modellerde bağımsız hesap, tolerans ve sapmayı göster. Aynı matrisin ikinci çözücüyle sınanması model doğrulamasının yalnız bir parçasıdır. Eksik, başarısız, uygulanmaz ve çalıştırılmadı durumlarını ayır. Normatif kabul ve bağımsız mühendis onayı olmadan kesin tasarım kilitlerini açma.

## 3. Devir ve yayın

- Geliştirme oturumunda üç anlamlı aşamayı sırayla yürüt. Her aşamada ilgili testi ve kısa kaydı, sonunda ilgili regresyonu, derlemeyi ve bütünlük kontrolünü tamamla. plan/G01.md ve devir belgelerine şu alanları yaz.
  - Başlangıç SHA değeri, sürüm, iş kimliği, değişen dosyalar ve karar gerekçesi
  - Çalıştırılan testler, sonuç ve sapmalar, çalıştırılmayanlar, açık riskler ve kilitler
  - Kalan yerel farklar, sonraki somut adım ve kabul ölçütü
- **Otomatik GitHub aktarımı kaldırılmıştır.** Yerelde çalış. Önceki oturumun iznini kullanma. “GitHub'da güncelleyelim mi?” diye sor. Açık güncel onaydan sonra uzak başı tekrar doğrula. Değişmişse farkları incele ve etkilenen testleri yenile. development dalına tek atomik commit ile aktar, uzak SHA değerini doğrula. Force push yapma, main üzerine anlık görüntü yazma.
- Yeni sürüm oluştururken kök yönergeyi taşınabilir pakete eşleştir. Ajan giriş dosyalarını aynı kaynağa yönlendir. Eski tarihli kayıtlar aşağıda geçmişi korumak için tutulmuştur.

# MiniCad kalıcı geliştirme talimatları
- Ana özel depo fevzicakmak/MiniCad-MASTER. Önce doğrulanmış en yeni MASTER, plan, manifesto, açık konular, devir, sürüm ve test kayıtlarını karşılaştır. Eksik geçmişi saklama. ZIP anlık görüntüsünü özgün geçmiş yerine uzak main üzerine yazma.
- Uygulamayı baştan yazma. Kullanıcı projelerini, arayüzü ve çalışan hesap motorunu koru. Genel geometriler ve farklı taşıyıcı sistemler için geliştir. Bağımsız modüllerde paralel ajanlar kullan.
- MASTER_PLAN.md sırasını izle, yarım işleri tamamla. Rutin işlemleri yeniden onay istemeden sürdür. Zorunlu yetki, hukuki onay veya geri dönüşsüz kritik işlemde kullanıcıya başvur.
- ideCAD Statik teknik belgeleri, yayımlanmış yöntemleri ve doğrulama örneklerinden yararlan. TBDY 2018, TS 500, TS 498, TS 708 ve ilgili standartların geçerli hükümlerini, sürümünü ve kapsamını birincil kaynaktan teyit et.
- Her modülü değişik geometri, yük ve sistemlerle sına. Bağımsız analitik ve sayısal sonuçlarla karşılaştır. Başarısız, eksik ve çalıştırılmayan testleri kaydet. Doğrulanmamış sonuçları kesin tasarıma, donatıya ve uygunluk raporuna aktarma.
- Her aşamada kaynak ve ilgili testleri güncelle; yerel aşama kayıtlarını tut. Kaynak, güncel uygulama, plan, sürüm, devir, açık konular ve bütünlük kayıtlarının GitHub aktarımını aşağıdaki toplu kayıt kuralına göre yap.
- Hedef iPhone ve iPad üzerinde geometri, statik ve dinamik analiz, betonarme, donatı, pafta, metraj ve raporlar ile App Store yayınıdır. Mobil tarayıcı testi fiziksel cihaz doğrulamasını karşılamaz.

## Ürün tamamlama önceliği — 17.12.2026
Kullanıcının onayıyla araştırma alt sürümleri ürün kabul kapılarının önüne geçmez. Önce `product-preview` içinde aktif modelden normal formla gerçek statik çözüm, inceleme, sonuç ve geçersizleştirme; sonra dinamik/deprem, işaretli birleşim, betonarme, çizim/metraj/rapor, mobil yayın. Her aşamada kullanıcıya yeni çalışır işlev ve gerçek kabul testi bildir. Teknik ayrıntıyı yalnız bu işlevi veya güvenliği engelliyorsa geliştir. Mevcut güvenlik kilitleri, normatif ve bağımsız mühendis onayı aynen korunur. Eski C bölümünün tüm deneysel alt işlerini bitirmeden yeni ürüne geçmeme kuralı, kullanıcı önceliğiyle değiştirilmiştir; zorunlu teknik engeller ve tasarım kilitleri kaldırılmaz.

## Kullanım kredisi ekonomisi ve toplu GitHub kaydı — 20.12.2026
Kullanıcının talimatıyla bir çalışma oturumunda sırayla **tam üç anlamlı geliştirme aşaması** gerçekleştir; her aşamada etkilenen testleri çalıştır ve kısa yerel aşama kaydını tut. Her mikro aşamada GitHub dosya aktarımı, büyük kanıt dosyası yüklemesi veya ayrı CI tetiklemesi yapma. Üçüncü aşama tamamlandığında tam ilgili regresyonu ve dağıtım derlemesini doğrula; kaynak, test, uygulama, plan, sürüm/devir, açık konular ve bütünlük kayıtlarını tek atomic commit ile development dalına aktar. Önce uzak başı yeniden kontrol et ve başka çalışmaların değişikliklerini koru; force push yapma. Oturum/çalışma alanı kalıcılığı garanti değilse veya kritik bir doğrulanmış düzeltmenin kaybolma riski varsa, güvenli ara kayıt yap ve gerekçesini bildir. Hatalı, eksik veya doğrulanmamış işi başarılı gösterme; güvenlik ve normatif kilitler ile bağımsız testler korunur. Aynı sonuçları gereksiz tekrar etme ve rutin aşama aralarında kullanıcı onayı bekleme. Bu kural, manuel ve zamanlanmış geliştirme çalışmaları için de geçerlidir.

## Yerel çalışma ve yalnız kullanıcı onaylı GitHub aktarımı — 23.12.2026
Kullanıcının daha yeni talimatı: önceki üç aşamada bir otomatik GitHub aktarım kuralının yerine yerel kaynak klasöründe çalış. Bu çalışma kuralının başladığı doğrulanmış development temeli 877ab52b833ddf7c6480d34a37d0a3db6e29d4b5. Sonraki kullanıcı onaylı aktarımın doğrulanmış commitini esas al. Mevcut yerel değişiklikleri, çalışma ve test kayıtlarını koru; gereksiz yeniden depo indirme ya da dosya aktarma yapma. Anlamlı ve testli aşamalar birikince kullanıcıya “GitHub'da güncelleyelim mi?” diye sor. Açık ve güncel kullanıcı onayı olmaksızın uzak depoya commit/push, PR, dosya aktarımı veya başka uzak yazma yapma. Onay gelirse uzak başı kontrol ederek eşzamanlı değişiklikleri koru, topluca aktar, force push yapma. Kalıcı yerel kaynak yoksa eski uzak kopyanın yeni yerel çalışma olduğuna dair varsayım yapma; son yedeği ve durumu doğrula. Kesin mühendislik ve tasarım kilitleri, gerçek test ve açık eksik bildirimi aynen korunur. Telefonun yerel Dosyalar klasörüne doğrudan erişim olmadığı için çalışma alanındaki yerel kaynak ve kullanıcının telefonuna indirdiği yedek ayrı kopyalardır.


## v56 · Betonarme rapor ve proje teslimi

Her betonarme işinde planın ilgili BA/G/Ç/R kimliğini seç. Aktif modelden rapora çağrı yolunu ve bağımsız testi kaydet. Örnek proje değerlerini varsayılan yapma, özel dosyaları depoya koyma. Uygulanmaz, eksik ve başarısız kontrolleri ayır. Standart baskısı ve kapsamı doğrulanmadan, çözüm ve detay kabulü sağlanmadan tasarım kilidini açma. Farklı revizyonları otomatik birleştirme.

[İnceleme](MiniCad-v168/plan/README.md) · [Yapılacaklar](MiniCad-v168/plan/ISLER.md) · [Rapor dizini](MiniCad-v168/plan/DIZIN.md)
