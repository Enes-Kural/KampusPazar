// Kampüs Pazar 45-dosya serisini iki yeni sistem için yeniden üretir:
//  A) Bilet Otomasyonu (şehirlerarası otobüs bilet sistemi + salon etkinlik biletleri)
//  B) Otopark Yönetim Sistemi (araç giriş/çıkış, park yeri, süre, ücret)
// Kaynak: kampus_pazar/kp45/seri/*.txt (isimleri birebir korunur, içerik sisteme göre yazılır)
const fs = require('fs');
const path = require('path');

const SRC = 'C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/kp45/seri';
const OUT = 'C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/bilet_otopark';
const SYSTEMS = ['bilet', 'otopark'];

const D = {
  bilet: {
    ad: 'Bilet Otomasyonu',
    sistemAdi: 'Bilet Otomasyon Sistemi (Şehirlerarası Otobüs + Salon Etkinliği)',
    kisa: 'Bilet Otomasyon Sistemi',
    urun: 'bilet',
    birim: 'bilet',
    urunCesit: 'otobüs seferi ve salon etkinliği',
    alici: 'yolcu',
    alici2: 'katılımcı',
    aliciCogul: 'yolcular',
    satici: 'firma',
    satici2: 'organizatör',
    aramaKriter: 'sefer ve etkinlik arama kriterleri (nereden, nereye, tarih, etkinlik türü)',
    arama1: 'nereden, nereye ve seyahat tarihi',
    arama2: 'etkinlik türü ve tarih',
    stokKontrol: 'koltuk ve kontenjan kontrolü',
    stokDegen: 'koltukSayisi / kontenjan',
    stokVar: 'koltukVar', stokDurumu: 'boş koltuk / boş kontenjan',
    tükenmisUyari: '"Seçilen seferde/etkinlikte boş koltuk kalmamıştır"',
    stoktaOlan: 'boş koltuk bulunan sefer/etkinlik',
    stokCheckDegisken: 'koltukVar', stokCheckDegisken2: 'koltukBos',
    satisTukenmis: 'koltukların tükenmesi',
    satildi: 'doldu', satildi2: 'koltuk dolu',
    secimDegisken: 'seferNo / etkinlikNo',
    siparisAdi: 'rezervasyon', siparisPlur: 'rezervasyonlar',
    siparisNo: 'rezervasyonNo',
    siparisKes: 'rezervasyonu oluştur', siparisKesme: 'rezervasyonu oluşturma',
    kayitKapat: 'rezervasyon kaydını kapatır',
    siparisKayitOlustur: 'rezervasyon kaydı oluşturulur',
    tuar: 'bilet ücreti',
    fiyat: 'biletFiyati',
    fiyatPara: 'bilet fiyatı',
    indirimOrani: 'indirimOrani', indirimTur: 'öğrenci, gidiş-dönüş, erken rezervasyon indirimi',
    teslimatUcreti: 'hizmet ücreti', teslimatKural: 'hizmet ücreti kuralı',
    sinir: 'sinir', ucretsiz: 'hizmet ücreti limiti',
    ekUcret: 'bagaj ücreti / ek hizmet ücreti',
    ekUcretHesap: 'bagaj ve ek hizmet',
    komisyon: 'komisyon/hizmet ücreti',
    aramaDeg1: 'nereden', aramaDeg2: 'nereye', aramaDeg3: 'seyahatTarihi',
    aramaDeg4: 'etkinlikTuru', aramaDeg5: 'etkinlikTarihi',
    onemliDatalog: 'Koltuk ve kontenjan durumu',
    ikinciKayit: 'Aynı yolcu için tek aktif rezervasyon',
  },
  otopark: {
    ad: 'Otopark',
    sistemAdi: 'Otopark Yönetim Sistemi',
    kisa: 'Otopark Yönetim Sistemi',
    urun: 'park yeri', birim: 'araç',
    urunCesit: 'park yeri (araç giriş/çıkış)',
    alici: 'sürücü', alici2: 'sürücü', aliciCogul: 'sürücüler',
    satici: 'işletme', satici2: 'işletme',
    aramaKriter: 'boş park yeri arama (kapasite kontrolü)',
    arama1: 'otopark kapasitesi ve boş yer sayısı',
    arama2: 'boş yer olup olmadığı',
    stokKontrol: 'boş park yeri kontrolü',
    stokDegen: 'bosYerSayisi',
    stokVar: 'bosYerVar', stokDurumu: 'boş park yeri',
    tükenmisUyari: '"Otopark doludur"',
    stoktaOlan: 'boş park yeri bulunan otopark',
    stokCheckDegisken: 'bosYerVar', stokCheckDegisken2: 'bosYerSayisi > 0',
    satisTukenmis: 'kapasitenin dolması',
    satildi: 'dolu', satildi2: 'park yeri dolu',
    secimDegisken: 'parkYeriNo / plaka',
    siparisAdi: 'giriş kaydı', siparisPlur: 'giriş kayıtları',
    siparisNo: 'girisNo',
    siparisKes: 'giriş kaydını oluştur', siparisKesme: 'giriş kaydını oluşturma',
    kayitKapat: 'aktif giriş kaydını kapatır',
    siparisKayitOlustur: 'giriş kaydı oluşturulur',
    tuar: 'otopark ücreti', fiyat: 'otoparkUcreti',
    fiyatPara: 'otopark ücreti',
    indirimOrani: 'indirimOrani', indirimTur: 'abone, erken çıkış indirimi',
    teslimatUcreti: 'ek ücret', teslimatKural: 'ek ücret kuralı',
    sinir: 'sınır', ucretsiz: 'süre sınırı',
    ekUcret: 'ek saat ücreti', ekUcretHesap: 'ek saat',
    komisyon: 'hizmet ücreti',
    aramaDeg1: 'plaka', aramaDeg2: 'girisZamani', aramaDeg3: 'cikisZamani',
    aramaDeg4: 'parkYeriNo', aramaDeg5: 'bosYerSayisi',
    onemliDatalog: 'Giriş/çıkış kayıtları ve boş yer sayısı',
    ikinciKayit: 'Aynı plaka için tek aktif giriş kaydı',
  },
};

const ORIG = { // orig dosyadan (kp45 serisinden) gelen başlık bilgisi — artık içerik template'ten üretiliyor
};

const T = {}; // template'ler aşağıda

// ---------- içerik üretici: her dosya adı -> [(h|H|A|Q|L|P), metin] ----------
function contentFor(sys, fname) {
  const d = D[sys];
  const lines = [];
  const h1 = (t) => lines.push('H1|' + t);
  const h2 = (t) => lines.push('H2|' + t);
  const h3 = (t) => lines.push('H3|' + t);
  const p = (t) => lines.push('P|' + t);
  const q = (t) => lines.push('Q|' + t);
  const a = (t) => lines.push('A|' + t);
  const lead = (t) => lines.push('LEAD|' + t);

  if (fname === '1. aa Soru.txt') {
    h1(`Uygulama: ${d.kisa} — Ana Soru Seti`);
    h2(`${d.sistemAdi} — Soru Seti`);
    p(`${d.satici2 === 'organizatör' ? 'Bir ulaşım firması ve etkinlik organizatörü' : 'Bir işletme'}, ${d.aliciCogul} için ${d.urunCesit} içeren bir ${d.kisa} geliştirmek istiyor.`);
    p(`${d.alici2} sisteme girdiğinde ${d.aramaKriter} ile arama yapar. Sistem uygun seferi/etkinliği bulur; ${d.stokKontrol} yapılır; ücret ${d.indirimTur} ve ${d.teslimatKural} dikkate alınarak hesaplanır; ödeme alındıktan sonra ${d.siparisAdi} oluşturulur ve ${d.stokDegen} güncellenir.`);
    h3('Sistemin Dikkat Etmesi Gereken Kurallar');
    p(`Sistem, aynı ${d.urun}in iki kez satılmasını önlemelidir; ${d.stokDurumu} olmayan ${d.urun} satılmamalıdır. Aranan kriterlere uygun sefer/etkinlik yoksa ${d.alici} bilgilendirilmeli ve işlem güvenle sonlandırılmalıdır. ${d.indirimTur} doğrulanmalı, ${d.teslimatKural} kontrol edilmeli ve ödeme başarısız olduğunda ${d.siparisAdi} oluşturulmamalı, ${d.stokDegen} düşülmemelidir.`);
    h3('Bizden İstenenler');
    a(`1. Bölüm — Problemi Tanı: Bu sistem hangi gerçek hayat problemini çözmeye çalışıyor? Neden böyle bir sisteme ihtiyaç var? Sistemin temel amacı nedir? Başarılı sonuç nedir? Genel çözüm fikrimiz nedir?`);
    a(`2. Bölüm — Problemi Parçala ve Algoritmayı Oluştur: Büyük problemi hangi parçalara ayırabiliriz? Sistemin gerçekleştirmesi gereken işlemler nelerdir? İşlemler hangi sırayla yapılmalıdır? Başlangıçtan sona adımlar nelerdir? Hangi durumlarda farklı bir yol izlenmelidir?`);
    a(`3. Bölüm — Veri ve Değişkenleri Keşfet: Hangi bilgilere ihtiyacımız var? Nasıl gruplandırırız? Hangi değişken adlarını kullanırız? Sayı, metin veya doğru/yanlış türleri nelerdir? Eksik veri var mı?`);
    a(`4. Bölüm — İşlemler, Karşılaştırmalar ve Kararlar: Hangi matematiksel işlemler yapılmalıdır? Hangi durumlar karşılaştırılmalıdır? Hangi koşullarda farklı yollara ayrılmalıdır? Her kararın sonucunda ne yapılmalıdır? Başarılı ${d.siparisAdi} şartları nelerdir? Hangi durumlarda ${d.siparisAdi} oluşturulmamalıdır?`);
    a('5. Bölüm — Son Olarak (Senaryolar):');
    a('1. Uygun sefer/etkinlik vardır ve alıcı satın alma talebinde bulunur.');
    a('2. Aranan kriterlere uygun sefer/etkinlik bulunmamaktadır.');
    a(`3. Seçilen seferin/etkinliğin ${d.stokDurumu} yoktur (${d.stokCheckDegisken} == false).`);
    a('4. Alıcının indirim hakkı vardır ve sipariş ücretsiz teslimat/hizmet limitinin altındadır.');
    a('5. Ödeme başarısız olur (odemeBasarili == false).');
    a('6. Ödeme başarılı olur (odemeBasarili == true).');
    a(`7. İşlem tamamlandıktan sonra ${d.stokDegen} ve satış durumu güncellenir.`);
    a('8. Beklenmeyen bir hata (bağlantı kopması, geçersiz girdi) oluşur.');
    p('Amacımız henüz kod yazmak değil. Önce gerçek hayattaki bu sistemi bilgisayarın anlayabileceği şekilde düşünmek, parçalamak ve çözümünü oluşturmaktır.');
  } else if (fname === '1. ABCDE soru seti.txt') {
    h1(`Uygulama: ${d.kisa} — Bölüm: Problemi Tanı (ABCDE Soru Seti)`);
    h2('1. Bölüm — Problemi Tanı: Ayrıntılı Soru Seti');
    lead('Bu bölümde henüz algoritma oluşturmuyoruz; değişkenleri, işlemleri ve kararları düşünmüyoruz. Önce problemi tanıyoruz.');
    h3('A. Gerçek Hayattaki Problemi Anlayalım');
    q(`1. ${d.aliciCogul} açısından günlük hayatta hangi sorunlarla karşılaşılabilir?`);
    q(`2. ${d.siparisAdi} ve ${d.stokDurumu} takibi neden önemlidir?`);
    q(`3. ${d.stokDegen} bilinmemesi veya yanlış takip edilmesi ne gibi sorunlara yol açabilir?`);
    q(`4. ${d.arama1} bilgilerinin kaydedilmemesi hangi problemlere neden olabilir?`);
    q(`5. Ücretin elle hesaplanması veya yanlış hesaplanması ne gibi sonuçlar doğurabilir?`);
    h3('B. Sisteme Neden İhtiyaç Duyulduğunu Anlayalım');
    q(`6. Bu işlemleri yalnızca insan gücüyle yürütmek hangi zorlukları ortaya çıkarabilir?`);
    q(`7. ${d.stokDurumu} sürekli takip edilmesi neden gereklidir?`);
    q(`8. Her ${d.urun}in ${d.stokDurumu} ve satış bilgilerinin kaydedilmesi neden önemlidir?`);
    q(`9. Ücret hesaplama ve ödeme takibinin sistem tarafından yapılması hangi hataları azaltabilir?`);
    h3('C. Sistemin Amacını Belirleyelim');
    q('10. Geliştireceğimiz sistem hangi temel görevleri yerine getirmelidir?');
    q(`11. Sistem arama yaparken hangi bilgileri veya koşulları kontrol etmelidir?`);
    q(`12. Sistem satın alma işleminde hangi işlemleri gerçekleştirmelidir?`);
    q(`13. Sistem toplam tutarı belirlerken nelere dikkat etmelidir?`);
    q('14. Sistemin doğru çalıştığını söyleyebilmemiz için hangi özelliklere sahip olması gerekir?');
    h3('D. Başarılı Sonucu Tanımlayalım');
    q(`15. Bir ${d.urun}in başarılı satın alınmış sayılması için hangi koşullar sağlanmalıdır?`);
    q(`16. Bir ${d.siparisAdi}nın başarılı oluşturulmuş sayılması için hangi işlemler tamamlanmalıdır?`);
    q('17. İşlemden sonra sistemde hangi bilgiler güncellenmelidir?');
    q(`18. Aynı ${d.urun}in birden fazla ${d.alici}ya satılmasını önlemek neden önemlidir?`);
    q('19. Sistem hatalı veya eksik bilgilerle karşılaştığında doğru davranış nasıl olmalıdır?');
    h3('E. Genel Çözüm Fikrimizi Oluşturalım');
    q('20. Bu problemi çözmek için genel olarak nasıl bir sistem tasarlayabiliriz?');
    q(`21. ${d.alici2}nin ${d.urun} aramasından ${d.siparisAdi} tamamlanmasına kadar hangi ana aşamaları takip etmeliyiz?`);
    q('22. Sistem hangi durumlarda bir işlemi kabul etmeli, hangi durumlarda reddetmelidir?');
    q(`23. Arama, ${d.stokKontrol}, ücret hesaplama, ödeme ve ${d.siparisAdi} oluşturma işlemlerini nasıl bir bütün hâline getirebiliriz?`);
    q('24. Henüz kod yazmadan, bu sistemin çalışma mantığını birkaç cümleyle nasıl açıklayabiliriz?');
    h3('Bu Bölümün Sonunda');
    p('Bu beş bölümün cevapları bize problemin ne olduğunu, neden gerekli olduğunu, amacını, başarılı sonucu ve genel çözüm fikrini verir.');
  } else if (fname === '1. Ax.txt') {
    h1(`Uygulama: ${d.kisa} — 1. Bölüm: Problemi Tanı (A) Cevapları`);
    h2('A. Gerçek Hayattaki Problemi Anlayalım — Cevaplar');
    lead(`Kampüs olmayan: ${d.sistemAdi}` );
    p(`1. ${d.aliciCogul} açısından karşılaşılabilecek temel sorunlar şunlardır: ${d.stokDurumu} olup olmadığının bilinmemesi; uygun ${d.urun}in bulunamaması; fiyat, ${d.siparisAdi} ve ödeme bilgilerinin dağınık olması; aynı ${d.urun}in iki kez satılması; ücretin yanlış hesaplanması; ${d.alici} ve ${d.satici} arasında güven sorunu.`);
    p(`2. ${d.siparisAdi} ve ${d.stokDurumu} takibi önemlidir: sistem gerçek dünyadaki durumu doğru temsil etmelidir. Örneğin ${d.stokDegen} 100 ise her satışta bir azalır; kayıtlar gerçek durumdan farklıysa sistem yanlış kararlar verir.`);
    p(`3. ${d.stokDegen} yanlış takip edilirse: satılmış ${d.urun} hâlâ satılabilir görünebilir, aynı ${d.urun} iki kez satılabilir, ${d.stokDurumu} bilgisi güvenilirliğini kaybeder.`);
    p(`4. ${d.arama1} bilgileri kaydedilmezse ücret ve ${d.siparisAdi} doğru hesaplanamaz; indirimler doğrulanamaz; anlaşmazlıklar çıkabilir.`);
    p(`5. Elle hesaplama hata ihtimalini artırır: eksik/fazla ücret alınabilir, indirimler unutulabilir, aynı kurallar farklı uygulanabilir, ödeme kayıtları uyuşmayabilir.`);
    h3('A Bölümünün Genel Değerlendirmesi');
    p(`Problemi dört başlıkta toplayabiliriz: (1) ${d.aramaKriter} yönetimi, (2) ${d.stokDurumu} yönetimi, (3) ücret hesaplama, (4) ödeme ve ${d.siparisAdi} işlemleri. Bu bir çerçevedir, henüz algoritma değildir.`);
  } else if (fname === '1. Bx.txt') {
    h1(`Uygulama: ${d.kisa} — 1. Bölüm: Problemi Tanı (B) Cevapları`);
    h2('B. Sisteme Neden İhtiyaç Duyulduğunu Anlayalım — Cevaplar');
    lead(`İşlemleri insan gücüyle yürütmenin zorluklarını ve sistemin sağladığı düzeni inceliyoruz.`);
    p('6. İnsan gücüyle yürütülen işlemlerde kayıtlar unutulabilir, ücret hesabında hata yapılabilir, aynı anda birden fazla talepte karışıklık yaşanabilir. Sistem, kayıtları kurallara göre tutar ve hesaplamaları tutarlı yapar. Amaç insanları devre dışı bırakmak değil; tekrarlanan işlemleri düzenli yapmaktır.');
    p(`7. ${d.stokDurumu} sürekli takip edilmeli: kapasite/${d.stokDegen} aşılmasın diye her talepte kontrol yapılır. Güncel olmayan bilgi yanlış kararlara yol açar.`);
    p(`8. Her ${d.urun}in kaydı tutulmalı: böylece ${d.urun}in durumu bilinir, ücret doğru hesaplanır, ${d.siparisAdi} doğru oluşturulur ve aynı ${d.urun} iki kez satılmaz.`);
    p('9. Sistemin hesaplaması hataları azaltır: yanlış ücret, yanlış indirim, karışan ödeme kayıtları ve başarısız ödemede işlem oluşturma gibi hatalar önlenir.');
    h3('B Bölümünün Genel Değerlendirmesi');
    p(`Sisteme ihtiyaç duymamızın temel nedeni; ${d.aramaKriter}, ${d.stokDurumu}, ücret, ödeme ve ${d.siparisAdi} işlemlerini belirli kurallara göre yönetmektir.`);
  } else if (fname === '1. Cx.txt') {
    h1(`Uygulama: ${d.kisa} — 1. Bölüm: Problemi Tanı (C) Cevapları`);
    h2('C. Sistemin Amacını Belirleyelim — Cevaplar');
    p(`10. Sistemin temel görevleri: ${d.alici2}nin aramasını almak, uygun ${d.urun}i listelemek, ${d.stokKontrol} yapmak, ${d.fiyatPara} ve kurallarıyla toplam tutarı hesaplamak, ödemeyi almak, ödeme başarılıysa ${d.siparisAdi} oluşturmak ve ${d.stokDegen} güncellemek.`);
    p(`11. Arama sırasında: ${d.arama1} bilgileri alınır ve uygun ${d.urun} olup olmadığı kontrol edilir. Uygun ${d.urun} yoksa uyarı verilir ve işlem sonlandırılır.`);
    p(`12. Satın alma işleminde: ${d.secimDegisken} seçilir, ${d.stokKontrol} yapılır, indirim ve ${d.teslimatKural} uygulanır, toplam tutar hesaplanır, ödeme alınır ve başarılıysa ${d.siparisAdi} oluşturulup ${d.stokDegen} azaltılır.`);
    p(`13. Toplam tutar için: ${d.fiyat}, ${d.indirimOrani}, ${d.teslimatUcreti} ve ${d.sinir} bilinmelidir; kurallar açıkça tanımlanmalıdır.`);
    p('14. Sistemin doğru çalışması için: kayıtlar tutarlı olmalı, aynı ürün iki kez satılmamalı, ödeme başarısızsa işlem oluşmamalı ve her işlem sonunda stok güncellenmelidir.');
    h3('C Bölümünün Genel Değerlendirmesi');
    p(`Sistemin üç temel sorumluluğu: durumu takip etmek (aramalar, ${d.stokDurumu}, satışlar), kuralları uygulamak (arama, ücret, ödeme) ve işlemleri tutarlı tamamlamak.`);
  } else if (fname === '1. Dx.txt') {
    h1(`Uygulama: ${d.kisa} — 1. Bölüm: Problemi Tanı (D) Cevapları`);
    h2('D. Başarılı Sonucu Tanımlayalım — Cevaplar');
    p(`15. Bir ${d.urun} başarılı satın alınmış sayılır: uygun ${d.urun} bulunmuş, ${d.stokDurumu} doğrulanmış (${d.stokCheckDegisken} == true), tutar doğru hesaplanmış, ödeme başarılı (odemeBasarili == true) ve ${d.siparisAdi} oluşturulup ${d.stokDegen} azaltılmış ise.`);
    p(`16. Bir ${d.siparisAdi} başarılı oluşturulmuş sayılır: stok doğrulanmış, tutar hesaplanmış, ödeme geçmiş ve ${d.siparisKayitOlustur}muş ise.`);
    p(`17. İşlemden sonra: ${d.stokDegen} azaltılır, ${d.urun}in durumu güncellenir, ${d.siparisNo} ve ödeme kaydı oluşturulur, ${d.alici} bilgilendirilir.`);
    p(`18. Aynı ${d.urun} iki kez satılırsa güven kaybolur; sistem her talepte ${d.stokKontrol} yapmalı ve stok güncel tutulmalıdır.`);
    p(`19. Hatalı/eksik bilgilerde: işlem başarılı sayılmamalı, kullanıcıya anlaşılır uyarı verilmeli, ${d.siparisAdi} oluşturulmamalı, kayıtlar tutarlı kalmalı ve durum loglanmalıdır.`);
    h3('D Bölümünün Genel Değerlendirmesi');
    p(`Başarılı sonuç; arama, stok, ücret, ödeme ve ${d.siparisAdi} adımlarının tamamının doğru ve tutarlı tamamlanmasıdır.`);
  } else if (fname === '1. Ex.txt') {
    h1(`Uygulama: ${d.kisa} — 1. Bölüm: Problemi Tanı (E) Cevapları`);
    h2('E. Genel Çözüm Fikrimizi Oluşturalım — Cevaplar');
    p(`20. Genel çözüm fikri: ${d.alici2} ${d.aramaKriter} ile arama yapar; sistem uygun ${d.urun}i listeler; ${d.stokKontrol} yapılır; ücret hesaplanır; ödeme alınır; başarılıysa ${d.siparisAdi} oluşturulur ve ${d.stokDegen} güncellenir.`);
    p(`21. Ana aşamalar: arama kriterlerini al → ${d.urun} ara → listele → seç → ${d.stokKontrol} → ücret hesapla → öde → ${d.siparisAdi} oluştur → stok güncelle → tamamla.`);
    p(`22. Kabul: uygun ${d.urun} var, ${d.stokDurumu} var, ödeme başarılı. Red: ${d.urun} yok, ${d.stokDurumu} yok veya ödeme başarısız. Reddedilen işlemlerde kayıt değişmez.`);
    p(`23. İşlemler bağımlılık sırasına göre birleştirilir; her adım bir öncekinin sonucunu kullanır, böylece tek tutarlı algoritma oluşur.`);
    p(`24. Kısa özet: ${d.alici2} arar, bulur, seçer; sistem stoku doğrular, ücreti hesaplar, ödemeyi alır ve başarılıysa ${d.siparisAdi} kurar; aksi durumlarda güvenle sonlandırır.`);
    h3('E Bölümünün Genel Değerlendirmesi');
    p('Problemi tanıdık, gereksinimi anladık, amacı ve başarılı sonucu belirledik, genel çözüm fikrini oluşturduk.');
  } else if (fname === '1.dersin ozu.txt') {
    h1(`1. Dersin Özü — ${d.sistemAdi} Perspektifiyle`);
    h2('Programlama Nedir? Önce Problemi Çöz, Sonra Kod Yaz');
    p(`Örnek: "${d.alici2} ${d.satici2}den ${d.urun} almak istiyorum." Bu henüz bir program değildir. Önce çözüm adımlarını düşünürüz: arama başlat → ${d.aramaKriter} belirle → uygun ${d.urun}i listele → seç → ${d.stokKontrol} → ücret hesapla → öde → ${d.siparisAdi} oluştur → bitir.`);
    p('Kod yazmak ≠ programlama. Programlama, kod yazmadan önce başlayan düşünme sürecidir. Programlama dili çözümün kendisi değil, ifade aracıdır.');
    h3('Büyük Resim: Haftanın Yol Haritası');
    p('Gerçek dünya → Problem → Çözüm → Algoritma → Veri → İşlemler → Kararlar → Programlama dili → Program → Sonuç.');
    h3('Bu Dersin Anlamı');
    p(`${d.sistemAdi} boyunca bu haritayı adım adım yürüyeceğiz: problemi tanıyacağız, parçalayacağız, verileri belirleyeceğiz, işlemleri ve kararları kuracağız ve algoritmayı senaryolarla sınayacağız.`);
  } else if (fname === '2. ABCDE Soru seti.txt') {
    h1(`Uygulama: ${d.kisa} — 2. Bölüm: Problemi Parçala ve Algoritmayı Oluştur (ABCDE Soru Seti)`);
    h2('2. Bölüm — Problemi Parçala ve Algoritmayı Oluştur: Ayrıntılı Soru Seti');
    lead('Bu bölümün amacı: büyük problemi ayrı ayrı ele alabileceğimiz daha küçük problemlere dönüştürmek ve çözümü adım adım algoritmaya çevirmek.');
    h3('A. Problemi Parçalara Ayıralım');
    q(`1. ${d.kisa} çözmesi gereken temel problemler nelerdir?`);
    q(`2. ${d.aramaKriter} yönetimi, ${d.stokKontrol}, ücret hesaplama, ödeme ve ${d.siparisAdi} neden ayrı alt problemler olarak ele alınabilir?`);
    q('3. Bu alt problemler birbirinden tamamen bağımsız mıdır, yoksa bazıları diğerlerinin sonuçlarına ihtiyaç duyar mı?');
    q('4. Sistemi parçalamadan doğrudan çözmeye çalışırsak ne gibi zorluklarla karşılaşabiliriz?');
    q('5. Alt problemleri hangi ölçütlere göre gruplandırabiliriz?');
    h3('B. Sistemin Gerçekleştireceği İşlemleri Belirleyelim');
    q(`6. Bir ${d.alici2} arama yaptığında sistemin gerçekleştirmesi gereken işlemler nelerdir?`);
    q(`7. ${d.urun} seçildiğinde hangi bilgiler alınmalı, hangi kontroller yapılmalıdır?`);
    q(`8. Sistemin ${d.stokDurumu} takip edebilmesi için hangi işlemleri gerçekleştirmesi gerekir?`);
    q(`9. Bir ${d.alici2} satın alma yapmak istediğinde sistem hangi işlemleri yapmalıdır?`);
    q(`10. İndirim ve ${d.teslimatKural} ücretini belirlemek için hangi işlemler gereklidir?`);
    q(`11. Ödeme işleminin başarılı/başarısız olmasını yönetmek için hangi işlemler gereklidir?`);
    q(`12. İşlem tamamlandığında hangi kayıtlar ve bilgiler güncellenmelidir?`);
    q('13. Sistem hatalı, eksik veya beklenmeyen bilgilerle karşılaştığında hangi işlemleri yapabilmelidir?');
    h3('C. İşlemlerin Sırasını Belirleyelim');
    q('14. Bir işlemin diğerinden önce yapılması gerektiğine nasıl karar verebiliriz?');
    q(`15. Arama, ${d.stokKontrol} ve ${d.siparisAdi} oluşturma hangi sırayla yapılmalıdır? Neden?`);
    q(`16. ${d.stokKontrol} yapılmadan önce hangi işlemler tamamlanmış olmalıdır?`);
    q(`17. Ödeme sonucu kesinleşmeden ${d.siparisAdi}nın oluşturulması veya ${d.stokDegen} düşülmesi hangi sorunlara yol açar?`);
    q('18. Bir işlemin sonucunu bilmeden sonraki işleme geçmek hangi durumlarda hataya neden olur?');
    q('19. Bazı işlemlerin sırası değiştirilebilir mi? Örnek verelim.');
    h3('D. Algoritmanın Adımlarını Oluşturalım');
    q('20. Bir algoritmanın başlangıç noktası, girdileri, işlemleri ve bitiş koşulu ne anlama gelir?');
    q(`21. Arama algoritmasını başlangıçtan sona hangi adımlarla ifade edebiliriz?`);
    q(`22. Satın alma algoritmasını başlangıçtan sona hangi adımlarla ifade edebiliriz?`);
    q('23. Algoritmada her adımın açık ve anlaşılır olması neden önemlidir?');
    q(`24. Arama ve satın alma algoritmalarını tek bir sistemin parçaları hâline nasıl getirebiliriz?`);
    q('25. Algoritmanın gereksinimlerin tamamını karşıladığını nasıl kontrol edebiliriz?');
    h3('E. Alternatif Yolları ve Hata Durumlarını Belirleyelim');
    q(`26. Arama akışından ayrılmaya neden olabilecek durumlar nelerdir?`);
    q(`27. Uygun ${d.urun} yoksa hangi adımlar atlanmalı ve işlem nasıl sonuçlanmalıdır?`);
    q(`28. ${d.stokDurumu} yoksa sistem nasıl davranmalıdır?`);
    q(`29. Ödeme başarısız olduğunda normal akış nasıl değişmeli, hangi işlemler yapılmamalıdır?`);
    q('30. Sistem hata bildirmek, yeniden denemek ve sonlandırmak arasında nasıl karar vermelidir?');
    q('31. Beklenmeyen hatalarda kayıtları tutarlı tutmak için hangi önlemler alınmalıdır?');
    q('32. Normal ve alternatif yolları birlikte ele aldığımızda algoritmanın güvenilirliğini nasıl sınarız?');
    h3('Bu Bölümün Sonunda Ulaşmak İstediğimiz Sonuç');
    p('A: alt problemler; B: işlemler; C: işlem sırası; D: izlenebilir algoritma; E: hata yolları belirlenmiş olur.');
  } else if (fname === '2. Ax.txt') {
    h1(`Uygulama: ${d.kisa} — 2. Bölüm (A) Cevapları`);
    h2('A. Problemi Parçalara Ayıralım — Cevaplar');
    p(`1. Temel problemler: ${d.aramaKriter} yönetimi, ${d.stokKontrol}, ${d.fiyatPara} hesaplama, ödeme yönetimi ve ${d.siparisAdi} yönetimi.`);
    p(`2. Alt problemler farklı amaçlara sahiptir ve ayrı ayrı incelenebilir.`);
    p(`3. Tamamen bağımsız değildir: ${d.siparisAdi} için ödemenin, ödeme için fiyatın, fiyat için ${d.stokKontrol}ün sonucu gerekir.`);
    p('4. Parçalamadan çözmek: nereden başlayacağımız belirsiz olur, bağımlılıklar gözden kaçar, hata durumları unutulur, algoritma kontrol edilemez hâle gelir.');
    p('5. Gruplandırma ölçütleri: süreç türü, veri türü, karar türü, bağımlılık. Bu sayede alt problemler ayrı incelenip tek algoritmada birleştirilir.');
  } else if (fname === '2. Bx.txt') {
    h1(`Uygulama: ${d.kisa} — 2. Bölüm (B) Cevapları`);
    h2('B. Sistemin Gerçekleştireceği İşlemleri Belirleyelim — Cevaplar');
    p(`6. Arama işlemleri: ${d.alici2}den ${d.arama1} bilgilerini al, veritabanında uygun ${d.urun}i ara, sonuç yoksa uyarı, varsa listele.`);
    p(`7. ${d.urun} seçilince: ${d.secimDegisken} alınır, ${d.stokKontrol} yapılır, ${d.stokDurumu} yoksa uyarı verilir ve başka ${d.urun} istenir.`);
    p(`8. Stok takibi: her satışta ${d.stokDegen} bir azaltılır; ${d.stokDurumu} kalmadıysa ${d.urun} ${d.satildi} olarak işaretlenir; iptalde geri yüklenir.`);
    p(`9. Satın alma işlemleri: stok kontrol, indirim kontrol, limit kontrol, tutar hesabı, ödeme, başarılıysa ${d.siparisAdi} oluşturma ve stoku güncelleme.`);
    p(`10. İndirim: indirimHakki kontrolü, indirimTutari = ${d.fiyat} * indirimOrani. Teslimat/ek ücret: ${d.sinir} karşılaştırması ve ekleme.`);
    p(`11. Ödeme yönetimi: talebi başlat, sonucu bekle, odemeBasarili değerlendir, başarılıysa kayıt oluştur; değilse işlemi kesme.`);
    p(`12. İşlem bittikten sonra: ${d.siparisKayitOlustur}, ${d.stokDegen} azaltılır, ${d.urun} durumu güncellenir, ödeme kaydı tutulur, ${d.alici} bilgilendirilir.`);
    p(`13. Hatalarda: işlem durdurulur, açıklayıcı uyarı verilir, geçersiz kayıt reddedilir, başarısız ödemede kayıt değişmez, durum loglanır.`);
  } else if (fname === '2. Cx.txt') {
    h1(`Uygulama: ${d.kisa} — 2. Bölüm (C) Cevapları`);
    h2('C. İşlemlerin Sırasını Belirleyelim — Cevaplar');
    p('14. Bir işlemin sırası, sonraki işlemin sonucuna duyduğu ihtiyaçla belirlenir: hangi bilgileri hangi işlem üretiyor diye sorarız.');
    p(`15. Sıralama: arama kriterleri → ${d.urun} ara → seç → ${d.stokKontrol} → ücret hesapla → öde → ${d.siparisAdi} oluştur → stok güncelle.`);
    p(`16. ${d.stokKontrol} öncesinde ${d.urun} seçimi ve geçerli olup olmadığı doğrulanmış olmalıdır.`);
    p(`17. Ödeme kesinleşmeden ${d.siparisAdi} oluşturulur veya stok düşülürse başarısız ödemede de işlem oluşur; kayıtlar tutarsız olur.`);
    p('18. İşlem sonucu bilinmeden sonraki adıma geçmek; tükenmiş ürün için hesap, başarısız ödemede sipariş gibi hatalar doğurur.');
    p('19. Sırası değişebilenler: bağımsız girdiler (ör. kategori ve fiyat aralığı). Değişmeyenler: stok kontrolü→ücret, ödeme→sipariş, sipariş→stok.');
    h3('C Bölümünün Genel Değerlendirmesi');
    p('İşlem sırası bağımlılıklara göre belirlenir; böylece sistem her adımda doğru ve tutarlı çalışır.');
  } else if (fname === '2. Dx.txt') {
    h1(`Uygulama: ${d.kisa} — 2. Bölüm (D) Cevapları`);
    h2('D. Algoritmanın Adımlarını Oluşturalım — Cevaplar');
    p('20. Başlangıç noktası, girdiler, işlemler ve bitiş koşulu algoritmanın dört temel unsurudur.');
    p(`21. Arama algoritması: Başla → ${d.arama1} al → uygun ${d.urun}i ara → ilan/sefer var mı? yoksa uyarı ve bitir → varsa listele → seç → Bitir.`);
    p(`22. Satın alma algoritması: Başla → stok var mı? yoksa uyarı + döngü → indirim kontrolü → limit kontrolü → toplamTutar hesapla → öde → başarılı mı? hayırsa bitir → ${d.siparisAdi} oluştur → stok azalt → bilgilendir → Bitir.`);
    p('23. Açık adımlar olmadan bilgisayar ne yapacağını bilemez; belirsiz ifadeler kaçınılmalıdır.');
    p(`24. İki algoritma ortak değişkenlerle birleştirilir (ör. ${d.secimDegisken}, ${d.stokCheckDegisken}); tek başlangıç noktası olan bütünleşik sistem oluşur.`);
    p('25. Kontrol listesi: bütün işlemler var mı, kararlar ele alındı mı, başarılı sonuca ulaşılıyor mu, hata durumları doğru mu, kayıt güncellemeleri tanımlı mı.');
    h3('D Bölümünün Genel Değerlendirmesi');
    p('Algoritma; başlangıç, girdi, işlem ve bitiş unsurlarıyla net tanımlanır ve kontrol listesiyle eksiksizliği doğrulanır.');
  } else if (fname === '2. Ex.txt') {
    h1(`Uygulama: ${d.kisa} — 2. Bölüm (E) Cevapları`);
    h2('E. Alternatif Yolları ve Hata Durumlarını Belirleyelim — Cevaplar');
    p(`26. Normal akıştan ayrılma nedenleri: uygun ${d.urun} bulunmaması, ${d.stokDurumu} olmaması, indirim hakkının doğrulanamaması, ödemenin başarısız olması, geçersiz girdi, sistem/veritabanı hatası.`);
    p(`27. Uygun ${d.urun} yoksa tüm sonraki adımlar atlanır; uyarı gösterilir; işlem güvenle sonlandırılır; kayıt açılmaz.`);
    p(`28. ${d.stokDurumu} yoksa uyarı verilir, stokta olan ${d.urun} seçilene kadar yeni seçim istenir (döngü); stok düşülmez.`);
    p(`29. Ödeme başarısızsa ${d.siparisAdi} oluşturulmaz, ${d.stokDegen} düşülmez, ödeme kaydı tutulur, kullanıcıya hata gösterilir.`);
    p('30. Düzeltilebilir hatalarda yeniden denenir; geçersiz durumlarda sonlandırılır; beklenmeyen hatalarda güvenle sonlandırılıp loglanır.');
    p('31. Önlemler: yarıda kalan işlemde kayıt değişmez, ödeme kontrol noktaları tutulur, hata loglanır, kullanıcıya açıklayıcı mesaj verilir.');
    p('32. Senaryolarla sınarız: her senaryoda başlangıç durumu, kontroller, beklenen sonuç ve kayıt değişimlerini kontrol ederiz.');
    h3('E Bölümünün Genel Değerlendirmesi');
    p(`Alternatif yollar: ${d.urun} yoksa dur, ${d.stokDurumu} yoksa başka ${d.urun} iste, ödeme başarısızsa işlemi kesme. Bu yollar algoritmayı her durumda güvenilir yapar.`);
  } else if (fname === '2. ders ozeti.txt') {
    h1(`2. Ders — Algoritmik Düşünme (${d.sistemAdi} Perspektifiyle)`);
    h2('Bir Problemi Nasıl Sistematik Olarak Çözeriz?');
    p(`1. Problemi doğrudan çözmek yerine parçalayalım: "${d.alici2} ${d.urun} almak istiyor" tek işlem değildir; içinde arama, ${d.stokKontrol}, ücret, ödeme ve ${d.siparisAdi} adımları vardır.`);
    p('2. Sadece adımları bilmek yetmez, sıra önemlidir: seç → kontrol et → hesapla → öde → sipariş oluştur → stok güncelle.');
    p(`3. Her adım açık olmalı: "${d.stokKontrol}" yerine "${d.stokVar} == true ise devam et" gibi açık ifadeler kullanılır.`);
    h3('4. Algoritmik düşünmenin temel süreci');
    p('PROBLEMİ ANLA → PARÇALA → VERİLERİ BELİRLE → İŞLEMLERİ BELİRLE → KARAR NOKTALARINI BELİRLE → ADIMLARI SIRALA → ALGORİTMAYI OLUŞTUR → KODLA → TEST ET → SONUCU DEĞERLENDİR');
    h3('5. Girdi → İşlem → Karar → Çıktı');
    p(`${d.urun} otomasyonunda: GİRDİ (${d.aramaDeg1}, ${d.aramaDeg2}...), İŞLEM (filtrele, toplamTutar hesapla), KARAR (${d.stokCheckDegisken} == true?), ÇIKTI (liste, ${d.siparisNo}, hata mesajı).`);
    h3('6. Bu dersin anlamı');
    p('Problemi parçalıyor, işlemleri sıralıyor ve ilk algoritmanın temelini atıyoruz; 3. derste hangi verilere ihtiyaç duyduğunu keşfedeceğiz.');
  } else if (fname === '3. ABCDE Soru seti.txt') {
    h1(`Uygulama: ${d.kisa} — 3. Bölüm: Veriyi ve Değişkenleri Keşfedelim (ABCDE Soru Seti)`);
    h2('3. Bölüm — Veriyi ve Değişkenleri Keşfedelim: Ayrıntılı Soru Seti');
    lead('Bu bölümün amacı: sistemin çalışabilmesi için ihtiyaç duyduğu bilgileri belirlemek, gruplandırmak, değişken adları seçmek ve veri türlerini anlamak.');
    h3('A. İhtiyaç Duyduğumuz Verileri Belirleyelim');
    q(`1. Sistemin arama işlemini gerçekleştirebilmesi için hangi bilgilere ihtiyacımız vardır?`);
    q(`2. Satın alma işlemini ve ücret hesaplamayı yapabilmek için hangi ek bilgilere ihtiyaç duyarız?`);
    q(`3. ${d.stokDurumu} ve satış durumunu takip edebilmek için hangi bilgilere ihtiyaç vardır?`);
    q('4. Bir işlemi doğru takip etmek için hangi bilgilerin kayıt altında tutulması gerekir?');
    h3('B. Verileri Gruplandıralım');
    q('5. Verileri amaçlarına göre hangi gruplara ayırabiliriz?');
    q(`6. ${d.alici} bilgileri, ${d.urun} bilgileri, stok bilgileri, ücret bilgileri ve ödeme bilgileri birbirinden neden ayrılmalıdır?`);
    q('7. Bazı bilgileri tek kayıt altında ilişkilendirmek, bazılarını ayrı tutmak neden önemlidir?');
    q(`8. ${d.alici} bilgileri ile satın aldığı ${d.urun} bilgileri arasındaki ilişkiyi nasıl kurarız?`);
    h3('C. Değişken Adlarını Belirleyelim');
    q('9. Her veri için hangi değişken adlarını kullanabiliriz?');
    q(`10. ${d.secimDegisken}, ${d.stokCheckDegisken}, ${d.fiyat} ve odemeBasarili hangi bilgileri ifade eder?`);
    q('11. Değişken adlarının açık, anlaşılır ve tutarlı olması neden önemlidir?');
    q('12. Birden fazla kaydı saklamak için tek değişken yeterli olur mu? Neden?');
    h3('D. Veri Türlerini Belirleyelim');
    q('13. Hangi bilgiler metin, hangileri sayısal türde tutulabilir?');
    q('14. Kimlik, fiyat, adet ve ücret aynı türde mi tutulmalıdır? Neden?');
    q(`15. ${d.stokDurumu} veya ödemenin başarılı olup olmadığı hangi türle ifade edilir?`);
    q('16. Görünüşüne bakarak veri türü belirlemek neden yanıltıcı olabilir?');
    h3('E. Eksik Verileri ve Değişkenleri Kontrol Edelim');
    q('17. Algoritmayı yeniden incelediğimizde eksik veri var mı?');
    q('18. Toplam tutarı hesaplamak için hangi değişkenlere ihtiyaç duyarız?');
    q('19. Ödeme sonucu, satış durumu ve stok ayrı bilgiler olarak neden tutulmalıdır?');
    q('20. Stok adedini ayrı değişkende saklamak mı, hesaplamak mı daha uygundur?');
    q('21. Çok sayıda kayıt için liste/tablo/veritabanı yapılarına neden ihtiyaç vardır?');
    q('22. Verileri algoritmanın bütün adımlarını karşılayacak şekilde nasıl kontrol ederiz?');
    h3('Bölümün Sonunda Ulaşmak İstediğimiz Sonuç');
    p('Sistemin hangi bilgilere ihtiyaç duyduğunu, nasıl gruplandığına, hangi değişken adları ve veri türleriyle ifade edildiğine ve veri yapıları arasındaki farka hâkim olmak.');
  } else if (fname === '3. Ax.txt') {
    h1(`Uygulama: ${d.kisa} — 3. Bölüm (A) Cevapları`);
    h2('A. İhtiyaç Duyduğumuz Verileri Belirleyelim — Cevaplar');
    p(`1. Arama için: ${d.arama1} bilgileri (${d.aramaDeg1}, ${d.aramaDeg2}, ${d.aramaDeg3}).`);
    p(`2. Satın alma için: ${d.secimDegisken}, ${d.fiyat}, ${d.stokCheckDegisken}, indirimHakki, indirimOrani, ${d.sinir} (${d.ucretsiz}), teslimatUcreti/${d.ekUcret}, toplamTutar, odemeBasarili.`);
    p(`3. Stok/satış takibi için: ${d.stokVar} veya ${d.stokDegen}, satıldı bilgisi, ${d.siparisNo}, işlem tarihi.`);
    p(`4. İşlem takibi için: ${d.alici} bilgisi, ${d.secimDegisken}, fiyat ve indirim bilgileri, toplamTutar, odemeBasarili, ${d.siparisNo}, işlem tarihi.`);
    h3('A Bölümünün Genel Değerlendirmesi');
    p(`Bilgiler: arama kriterleri, ${d.urun} bilgileri, ${d.alici} bilgileri, ücret bilgileri ve ödeme/${d.siparisAdi} bilgileri. Bazıları kullanıcıdan alınır, bazıları hesaplanır, bazıları kayıtlardan elde edilir.`);
  } else if (fname === '3. Bx.txt') {
    h1(`Uygulama: ${d.kisa} — 3. Bölüm (B) Cevapları`);
    h2('B. Verileri Gruplandıralım — Cevaplar');
    p(`5. Gruplar: ${d.alici} bilgileri, ${d.urun} bilgileri, stok bilgileri, ücret bilgileri, ödeme/${d.siparisAdi} bilgileri.`);
    p('6. Her grup farklı amaca hizmet eder; ayrı tutulunca hangi bilginin nerede kullanıldığı açık olur, karışıklık azalır.');
    p('7. Bir ürünün bilgileri tek kayıtta toplanır; alıcı ve ödeme bilgileri ayrı tutulur (bir alıcı birçok işlem yapabilir). İlişki kayıt numarasıyla kurulur.');
    p(`8. İlişki ${d.siparisNo} üzerinden kurulur: kayıtta hem ${d.alici}No hem ${d.secimDegisken} bulunur.`);
    h3('B Bölümünün Genel Değerlendirmesi');
    p('Veriler gruplandırılır, ilişkiler net kurulur; bu doğru çalışmayı sağlar.');
  } else if (fname === '3. Cx.txt') {
    h1(`Uygulama: ${d.kisa} — 3. Bölüm (C) Cevapları`);
    h2('C. Değişken Adlarını Belirleyelim — Cevaplar');
    p(`9. Değişkenler: ${d.alici}Adi, ${d.alici}No, ${d.aramaDeg1}, ${d.aramaDeg2}, ${d.aramaDeg3}, ${d.secimDegisken}, ${d.fiyat}, ${d.stokVar}/${d.stokDegen}, indirimHakki, indirimOrani, indirimTutari, ${d.sinir}, teslimatUcreti, toplamTutar, odemeBasarili, ${d.siparisNo}.`);
    p(`10. ${d.secimDegisken} işlem yapılan ${d.urun}i tanımlar; ${d.stokCheckDegisken} ${d.stokDurumu} belirtir; ${d.fiyat} baz ücreti gösterir; odemeBasarili ödeme sonucunu gösterir.`);
    p('11. İyi ve tutarlı adlar okunabilirliği artırır; anlamsız adlar (x) anlaşılmayı zorlaştırır.');
    p('12. Tek değişken tek değer saklar; çok sayıda kayıt için liste/tablo/veritabanı gerekir.');
  } else if (fname === '3. Dx.txt') {
    h1(`Uygulama: ${d.kisa} — 3. Bölüm (D) Cevapları`);
    h2('D. Veri Türlerini Belirleyelim — Cevaplar');
    p(`13. Metin: isim, ${d.aramaDeg1}, ${d.aramaDeg2}, ${d.aramaDeg3} gibi. Sayı: fiyat, adet, süre gibi.`);
    p('14. Kimlik değerleri (numara) ve para değerleri farklı değerlendirilir: toplama yapılacaklar sayı, kimlikler özel anlamlı değerlerdir.');
    p(`15. ${d.stokVar} (${d.stokDurumu}) ve odemeBasarili doğru/yanlış (Boolean) türündedir.`);
    p('16. Görünüş yanıltıcıdır; tür, değerin anlamına ve yapılacak işleme göre belirlenir.');
    h3('D Bölümünün Genel Değerlendirmesi');
    p('Metin, Sayı ve Doğru/Yanlış türleri kullanılır; tür seçiminde bilginin anlamı belirleyicidir.');
  } else if (fname === '3. Ex.txt') {
    h1(`Uygulama: ${d.kisa} — 3. Bölüm (E) Cevapları`);
    h2('E. Eksik Verileri ve Değişkenleri Kontrol Edelim — Cevaplar');
    p(`17. Eksik veriler: ${d.siparisNo} (işlem sırasında atanır), işlem tarihi, ${d.alici} iletişim bilgisi gibi.`);
    p(`18. Toplam tutar için: ${d.fiyat}, indirimOrani/indirimTutari, ${d.sinir}, teslimatUcreti/${d.ekUcret} gerekir.`);
    p('19. Ödeme sonucu, satış durumu ve stok farklı durumları gösterir; ayrı tutulmazsa başarısız ödemede stok yanlış düşülür.');
    p(`20. ${d.stokDegen} ayrı tutulup her işlemde güncellemek hızlı ve güvenilirdir; hesaplamak ek işlem gerektirir.`);
    p('21. Yüzlerce kayıt için tek değişken yetmez; liste/tablo/veritabanı gerekir.');
    p('22. Algoritmanın her adımında hangi verinin kullanıldığını sorarak kontrol ederiz; böylece eksiksiz liste elde ederiz.');
  } else if (fname === '3. Sonuc.txt') {
    h1(`3. Bölüm Sonucu — ${d.kisa}: Hedeflerimize Ne Ölçüde Ulaştık?`);
    h2('Hedef Değerlendirmesi');
    a('Sistemin ihtiyaç duyduğu bilgileri belirlemek → Ulaştık: Arama kriterleri, ürün/stok, ücret ve ödeme bilgilerini belirledik.');
    a('Bilgileri gruplandırmak → Ulaştık: Alıcı, ürün, stok, ücret, ödeme gruplarını ayırdık.');
    a('Değişken adlarını belirlemek → Ulaştık: Anlamlı adlar oluşturduk.');
    a('Veri türlerini belirlemek → Büyük ölçüde ulaştık: Metin, sayı ve doğru/yanlış türlerini inceledik.');
    a('Tek değişken ile çok kayıt farkını kavramak → Büyük ölçüde ulaştık: Liste/tablo/veritabanı ihtiyacını örnekledik.');
    h3('Peki, eksik kalan bir şey var mı?');
    p('Anlatım açısından hedefe ulaştık; öğrenmenin gerçekleşip gerçekleşmediğini sınamadık. Öğrenci bu kavramları kendi cümleleriyle açıklayabiliyor ve yeni bir örnekte gösterebiliyorsa mantığı kavramış demektir.');
    h3('Kontrol Soruları');
    p('Bilgileri doğru belirleyip gruplandırabiliyor muyuz? Değişken adlarını ve türlerini nedenleriyle seçebiliyor muyuz? Tekil değişken ile veri yapıları arasındaki farkı açıklayabiliyor muyuz?');
  } else if (fname === '3. dersin ozu.txt') {
    h1(`3. Ders — Veri Nedir? Değişkenler Neden Gereklidir? (${d.kisa})`);
    h2('Gerçek Dünyadaki Bilgileri Verilere Dönüştürmek');
    p(`1. Gerçek dünyada bilgi: bir ${d.urun}in fiyatı, ${d.stokDurumu}, ${d.alici} bilgileri. Bilgisayar için bunlar veri hâline getirilir (ör. ${d.fiyat} = 850).`);
    p('2. Değişken, bilgiyi saklayan isimli kaptır: değeri zamanla değişebilir.');
    p('3. Değişken olmadan bilgisayar bilgiyi tutamaz; algoritmadaki her adım bir değişken kullanır.');
    p(`4. Türler: Metin (isim, ${d.aramaDeg1}), Sayı (fiyat, adet), Doğru/Yanlış (${d.stokVar}, odemeBasarili).`);
    p('5. Tek değişken tek değer; çoklu kayıt için liste/tablo/veritabanı gerekir.');
  } else if (fname === '3. kontrol testi.txt') {
    h1(`3. Bölüm Değerlendirme Testi — ${d.kisa}`);
    h2('Soru Sayısı: 10 • Her Soru: 5 Seçenek • Yalnızca 1 Doğru Cevap');
    h3('Soru 1');
    q(`Arama işlemini gerçekleştirmek için en uygun bilgiler hangisidir? A) ${d.aramaDeg1} ve ${d.aramaDeg2} B) Yalnızca ücret C) Adres ve gelir D) Yalnızca isim E) Geçmiş raporlar`);
    h3('Soru 2');
    q(`${d.stokDurumu} yanlış takip edilirse ne olur? A) Hiçbir şey B) Aynı ürün iki kez satılabilir C) Yalnızca tema değişir D) Ödeme geçersiz olur E) İsim değişir`);
    h3('Soru 3');
    q('Verileri düzenli tutmanın en uygun yolu nedir? A) Tek değişken B) Hiç kaydetmemek C) Gruplamak D) Her seferinde yeniden yazmak E) Yalnızca ekranda göstermek');
    h3('Soru 4');
    q(`${d.stokVar} hangi tür bilgi taşır? A) Metin B) Sayı C) Ondalık D) Doğru/Yanlış E) Tarih`);
    h3('Soru 5');
    q('Nihai ödenecek tutarı en iyi hangi ad ifade eder? A) x B) sayi1 C) toplamTutar D) alan E) deger');
    h3('Soru 6');
    q(`Fiyat 400, indirim %10, ek ücret 25 ve indirim hakkı vardır. Toplam tutar? A) 400 B) 425 C) 385 D) 360 E) 365`);
    h3('Soru 7');
    q(`Ücretsiz teslimat/hizmet limiti 200, sipariş 150 ise ne yapılır? A) Ücretsiz B) Ek ücret eklenir C) İptal D) Yayından kaldırılır E) Satıcıya yansıtılır`);
    h3('Soru 8');
    q('Aynı ürün iki kez satılması nasıl önlenir? A) Fiyatı artırarak B) Farklı indirim uygulayarak C) Satışta stok kontrolü yapıp stok azaltarak D) Hafta sonu yayınlayarak E) Alıcıyı sınırlayarak');
    h3('Soru 9');
    q('Ödeme başarısız olursa ne yapılmalı? A) Sipariş oluşturulmalı B) Sipariş oluşturulmamalı ve stok düşülmemeli C) Stok ikiye katlanmalı D) Kayıt silinmeli E) Satıcı değişmeli');
    h3('Soru 10');
    q('Yüzlerce kayıt için hangi yapı kullanılmalı? A) Tek sabit B) Liste/tablo/veritabanı C) Tek metin D) Gerek yok E) Tek doğru/yanlış');
    h3('Cevaplar');
    p('1-A, 2-B, 3-C, 4-D, 5-C, 6-C, 7-B, 8-C, 9-B, 10-B.');
  } else if (fname === '4. ABCDE Soru seti.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölüm: İşlemler, Karşılaştırmalar ve Kararlar (ABCDE Soru Seti)`);
    h2('4. Bölüm — İşlemler, Karşılaştırmalar ve Kararlar: Ayrıntılı Soru Seti');
    lead('Bu bölümde hangi işlemlerin yapılacağını, hangi değerlerin karşılaştırılacağını ve kararların akışı nasıl değiştireceğini belirleyeceğiz.');
    h3('A. Matematiksel İşlemleri Belirleyelim');
    q('1. Hangi bilgileri hesaplamak zorundayız?');
    q(`2. İndirimli ${d.fiyatPara} nasıl hesaplanır?`);
    q('3. Toplam tutar için hangi işlemlere ihtiyaç duyarız?');
    q('4. İndirim hakkı ve limit biliniyorsa toplam tutar nasıl hesaplanır?');
    q('5. İşlemlerin doğru sonuç vermesi için hangi veriler doğru olmalıdır?');
    h3('B. Karşılaştırmaları Belirleyelim');
    q(`6. Uygun ${d.urun} olup olmadığını belirlemek için hangi değerleri karşılaştırırız?`);
    q(`7. ${d.stokDurumu} olup olmadığını nasıl kontrol ederiz?`);
    q('8. İndirim hakkını nasıl değerlendiririz?');
    q(`9. Sipariş tutarını ${d.sinir} ile hangi amaçla karşılaştırırız?`);
    q('10. Karşılaştırmanın doğru sonuç vermesi için değerler hangi özelliklere sahip olmalı?');
    h3('C. Karar Noktalarını Belirleyelim');
    q('11. Hangi işlemler koşula bağlıdır?');
    q(`12. Uygun ${d.urun} bulunması/bulunmaması akışı nasıl değiştirir?`);
    q(`13. ${d.stokDurumu} yoksa sistem nasıl karar vermelidir?`);
    q('14. Ödeme başarılı/başarısız olduğunda hangi adımlar değişir?');
    q('15. Karar sonuçlarını önceden belirlemek neden önemlidir?');
    h3('D. Başarılı Satın Alma Koşullarını Belirleyelim');
    q('16. Başarılı satın alma için hangi koşullar sağlanmalıdır?');
    q('17. Sipariş kabul edilince hangi kayıtlar oluşturulur/güncellenir?');
    q('18. Koşulları ayrı ayrı tanımlamak neden önemlidir?');
    h3('E. İşlemin Tamamlanmaması Gereken Durumları Belirleyelim');
    q('19. Hangi durumlarda işlem tamamlanmamalıdır?');
    q('20. Ödeme başarısızsa stok ve kayıtlar nasıl korunmalıdır?');
    q('21. Kullanıcıyı bilgilendirmek ve kayıtları tutarlı tutmak neden önemlidir?');
    q('22. Algoritmanın doğru çalıştığını nasıl sınarız?');
    h3('Bölümün Sonunda Ulaşmak İstediğimiz Sonuç');
    p('İşlemleri, karşılaştırmaları, kararları ve başarılı/başarısız durumları açıklayabilmek.');
  } else if (fname === '4. Ax.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölüm (A) Cevapları`);
    h2('A. Matematiksel İşlemleri Belirleyelim — Cevaplar');
    p(`1. Hesaplananlar: indirimTutari = ${d.fiyat} * indirimOrani, indirimli fiyat = ${d.fiyat} - indirimTutari, ${d.sinir} farkı, toplamTutar = ${d.fiyat} - indirimTutari + teslimatUcreti/${d.ekUcret}.`);
    p(`2. Örnek: ${d.fiyat} = 400, indirimOrani = 0.10 → indirimTutari = 40, indirimli fiyat = 360. İşlemler: çarpma, çıkarma.`);
    p('3. Toplam tutar: çarpma (indirim), çıkarma (indirimli fiyat), toplama (ek ücret).');
    p(`4. Örnek: 400, %10, araToplam 150 limit 200, teslimatUcreti 25 → 400 - 40 + 25 = 385. Limit aşılırsa 360.`);
    p(`5. Doğru sonuç için ${d.fiyat}, indirimOrani, indirimHakki, ${d.sinir}, teslimatUcreti güncel ve doğru olmalıdır.`);
    h3('A Bölümünün Genel Değerlendirmesi');
    p('Temel hesaplamalar: çarpma (indirim), çıkarma/toplama (toplam tutar), çıkarma (limit farkı). Doğru girdi, doğru sonuç.');
  } else if (fname === '4. Bx.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölüm (B) Cevapları`);
    h2('B. Karşılaştırmaları Belirleyelim — Cevaplar');
    p(`6. Uygun ${d.urun} kontrolü: ${d.aramaDeg1} == seçilen, ${d.aramaDeg2} == seçilen, fiyat aralığı karşılaştırması; sonuç ilan/sefer var mı.`);
    p(`7. ${d.stokControl}: ${d.stokCheckDegisken} == true → devam; false → uyarı + döngü.`);
    p('8. indirimHakki == true → indirim uygula; false → 0.');
    p(`9. araToplam < ${d.ucretsiz} → teslimat/ek ücret ekle; >= → 0.`);
    p('10. Değerler doğru, güncel, aynı türde ve anlamlı birimde olmalıdır.');
    h3('B Bölümünün Genel Değerlendirmesi');
    p(`Karşılaştırmalar: uygun ${d.urun}, ${d.stokDurumu}, indirim, ${d.sinir} ve ödeme. Veriler güncel ve tutarlı olmalı.`);
  } else if (fname === '4. Cx.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölüm (C) Cevapları`);
    h2('C. Karar Noktalarını Belirleyelim — Cevaplar');
    p(`11. Koşula bağlı işlemler: ${d.urun} varsa seçime geç; stok varsa ücrete geç; indirim varsa uygula; ödeme başarılıysa ${d.siparisAdi} oluştur.`);
    p(`12. Uygun ${d.urun} varsa devam; yoksa uyarı ve bitir (ilk karar noktası).`);
    p(`13. ${d.stokDurumu} yoksa uyarı + döngü; stok olan ${d.urun} seçilene kadar; stok düşülmez.`);
    p('14. Ödeme başarılıysa sipariş + stok güncelleme; başarısızsa siparişi kesme ve stok koruma.');
    p('15. Kararlar önceden belirlenmeli; aksi hâlde tutarsız kayıtlar oluşur.');
    h3('C Bölümünün Genel Değerlendirmesi');
    p(`Karar noktaları: ${d.urun} var mı, stokta mı, indirim hakkı var mı, limit aşıldı mı, ödeme başarılı mı. Her birinin iki yolu tanımlanır.`);
  } else if (fname === '4. Dx.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölüm (D) Cevapları`);
    h2('D. Başarılı Satın Alma Koşullarını Belirleyelim — Cevaplar');
    p(`16. Başarılı koşullar: uygun ${d.urun} (ilanMevcut == true), ${d.stokDurumu} (${d.stokCheckDegisken} == true), doğru tutar, ödeme başarılı (odemeBasarili == true), ${d.siparisAdi} oluşturulmuş.`);
    p(`17. Kabul sonrası: ${d.siparisNo} atanır, ödeme kaydı oluşur, stok azalır, ${d.urun} durumu güncellenir, ${d.alici} bilgilendirilir.`);
    p('18. Koşullar ayrı tanımlanmazsa "başarılı işlem" belirsiz kalır; test de zorlaşır.');
    h3('D Bölümünün Genel Değerlendirmesi');
    p('Başarılı satın alma: uygun ürün + stok + doğru tutar + başarılı ödeme + oluşturulan sipariş.');
  } else if (fname === '4. Ex.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölüm (E) Cevapları`);
    h2('E. İşlemin Tamamlanmaması Gereken Durumları Belirleyelim — Cevaplar');
    p(`19. Tamamlanmamalı: uygun ${d.urun} yok, ${d.stokDurumu} yok, geçersiz kayıt, ödeme başarısız, kayıt oluşturulamıyor.`);
    p(`20. Ödeme başarısızsa: ${d.siparisAdi} oluşmaz, stok değişmez, ${d.urun} satılmış sayılmaz; ödeme durumu kaydedilir.`);
    p('21. Kullanıcı bilgilendirilmezse doğru adımı atamaz; kayıtlar tutarsız kalırsa sistem gerçeği yanlış yansıtır.');
    p('22. Senaryolarla sınamak: her senaryoda başlangıç, kontroller, beklenen sonuç ve kayıt değişimleri kontrol edilir.');
    h3('E Bölümünün Genel Değerlendirmesi');
    p(`İşlem; ${d.urun} yoksa, stok yoksa veya ödeme başarısızsa tamamlanmamalı; kayıtlar korunmalı, kullanıcıya bilgi verilmeli.`);
  } else if (fname === '4. dersin ozeti.txt') {
    h1(`4. Ders — İşlemler, Karşılaştırmalar ve Kararlar (${d.kisa})`);
    h2('Bilgisayar Nasıl Karar Verir?');
    p(`1. Veriler: ${d.fiyat} = 400, indirimOrani = 0.10, araToplam = 150, ${d.ucretsiz} = 200. İşlem örneği: indirimTutari = 400 * 0.10 = 40.`);
    p('2. Karşılaştırma: 150 < 200 → DOĞRU → teslimat/ek ücret eklenir; 250 < 200 → YANLIŞ → ücretsiz.');
    p('3. Karar noktaları: stokta mı, indirim hakkı var mı, limitin altında mı, ödeme başarılı mı.');
    p('4. Yol haritası: PROBLEM → PARÇALA → VERİLER → DEĞİŞKENLER → İŞLEM → KARŞILAŞTIR → DOĞRU/YANLIŞ → KARAR → ALGORİTMA → PROGRAM.');
  } else if (fname === '5. Bolum.txt') {
    h1(`Uygulama: ${d.kisa} — 5. Bölüm: Son Olarak (Senaryo Analizi)`);
    h2('Verileri, İşlemleri, Karşılaştırmaları ve Kararları Kullanarak Senaryoları Çözelim');
    p(`1. Uygun ${d.urun} vardır ve ${d.alici} satın alma talebinde bulunur. Sistem ${d.arama1} alır, uygun ${d.urun}i bulur (ilanMevcut == true), stok kontrolü yapar, indirim ve limit kurallarıyla tutarı hesaplar, ödeme alır; başarılıysa ${d.siparisAdi} oluşturur ve ${d.stokDegen} azaltır.`);
    p(`2. Uygun ${d.urun} bulunamaz (ilanMevcut == false): tüm sonraki adımlar atlanır, "Uygun ${d.urun} bulunamamıştır" uyarısı verilir, işlem güvenle sonlandırılır, kayıt açılmaz.`);
    p(`3. ${d.stokDurumu} yoktur (${d.stokCheckDegisken} == false): uyarı verilir ve stokta olan ${d.urun} seçilene kadar döngü çalışır; stok düşülmez.`);
    p(`4. Stokta olan ${d.urun} seçilir; indirim hakkı vardır; sipariş limitin altındadır. indirimTutari = ${d.fiyat} * indirimOrani (400 * 0.10 = 40); teslimat/ek ücret eklenir (25); toplamTutar = 400 - 40 + 25 = 385.`);
    p('5. Ödeme başarısız (odemeBasarili == false): sipariş oluşmaz, stok düşmez, ürün satılmış sayılmaz, kullanıcıya hata gösterilir.');
    p('6. Ödeme başarılı (odemeBasarili == true): sipariş oluşturulur, stok azaltılır, ilan/sefer durumu güncellenir, alıcı bilgilendirilir.');
    p(`7. Beklenmeyen hata: sipariş oluşmaz, stok düşmez, hata loglanır, kayıt tutarlılığı korunur, kullanıcıya açıklayıcı mesaj verilir.`);
    p(`8. Satış sonrası: ${d.stokDegen} azaltılır; ${d.satildi} durumu işaretlenir; iptal/iadede stok geri yüklenir.`);
    h3('Genel Değerlendirme');
    p('Her durumda: hangi bilgiler, hangi hesaplamalar, hangi karşılaştırmalar, hangi kararlar, hangi kayıt güncellemeleri ve işlem tamamlanamazsa hangi bilgiler korunmalı soruları sorulur.');
  } else if (fname === '6. 1. kisim soru.txt') {
    h1(`Uygulama: ${d.kisa} — 6. Bölüm, 1. Kısım: Problemi Tanı (Soru Seti)`);
    h2('1. Bölüm — Problemi Tanı: Sorular');
    lead(`Bir ${d.urun} sistemi geliştirmek istiyoruz: ${d.alici2} sisteme girer, ${d.aramaKriter} ile arama yapar, uygun ${d.urun}i seçer; ${d.stokKontrol} yapılır; ücret hesaplanır; ödeme alınır ve ${d.siparisAdi} oluşturulur.`);
    h3('1. Problem Nedir?');
    q(`Sistemin çözmeye çalıştığı temel problem nedir? Kendi cümlelerimizle açıklayalım.`);
    h3('2. Neden Böyle Bir Sisteme İhtiyaç Var?');
    q(`Neden ${d.aliciCogul} için böyle bir sisteme ihtiyaç duyuyoruz? Bu sistem olmasaydı hangi zorluklar yaşanırdı?`);
    h3('3. Sistemin Amacı Nedir?');
    q('Sistemin gerçekleştirmesini istediğimiz temel amaç nedir? Sistem genel olarak ne yapmalıdır?');
    h3('4. Başarılı Sonuç Nedir?');
    q(`Bir ${d.urun} satın alma işlemi başarıyla tamamlandığında ne gerçekleşmiş olmalıdır?`);
    h3('5. Genel Çözüm Fikrimiz Nedir?');
    q('Bu problemi genel olarak nasıl çözeriz? Kısa bir genel çözüm fikri yazalım.');
    h3('Bu Bölümün Amacı');
    p('Henüz "nasıl kodlarız?" demiyoruz. Problemi tanıyoruz, gereksinimi anlıyoruz, amacı ve başarılı sonucu belirliyoruz, genel çözüm fikrini oluşturuyoruz.');
  } else if (fname === '6. 1Bütün bilgileri tek bir algoritmada birleştirmek.txt') {
    h1(`Uygulama: ${d.kisa} — Bütün Bilgileri Tek Bir Algoritmada Birleştirmek`);
    h2('Kavramları Bir Araya Getiriyoruz');
    lead('Buraya kadar her kavramı ayrı ayrı inceledik. Şimdi bunları bir araya getireceğiz; ancak doğrudan kod yazmaya geçmeyeceğiz; önce sistemin çalışma mantığını bütün olarak kuracağız.');
    a('1. Sistemin genel akışını kurmak: Arama ve satın alma taleplerinin ortak başlangıç noktalarını ve ayrılan yolları belirleyeceğiz.');
    a('2. Değişkenleri, işlemleri ve kararları birleştirmek: Verileri ve hesaplamaları doğru adımlarda kullanacağız; her kararın sonucunu göstereceğiz.');
    a('3. Algoritmayı farklı senaryolarla sınamak: Sekiz durumla algoritmanın doğru kararlar verip vermediğini ve kayıtları doğru güncellediğini kontrol edeceğiz.');
  } else if (fname === '6. 1x.txt') {
    h1(`Uygulama: ${d.kisa} — Önce Sistemin Büyük Resmini Kuralım`);
    h2('Sistemin İki Ana Yolu: Arama ve Satın Alma');
    p('Sistemin iki temel görevi var: (1) arama: alıcının kriterlerine uygun ürünlerin listelenmesi; (2) satın alma: stok kontrolü, ücret hesabı, ödeme ve sipariş oluşturma. İki işlem farklı amaçlara sahip; ortak başlangıç noktaları, kriterlerin alınmasıdır.');
    p('Arama yolu: kriterleri al → ürün ara → var mı? yoksa uyarı + bitir; varsa listele → seç.');
    p(`Satın alma yolu: seç → ${d.stokKontrol} → yoksa döngü → indirim kontrolü → limit kontrolü → toplam tutar → ödeme → başarılıysa ${d.siparisAdi} oluştur + stok düş; değilse kesme.`);
    h3('Birleşik Sözde Kod (Genel Algoritma)');
    p(`1. Başla. 2. ${d.arama1} al. 3. Veritabanında uygun ${d.urun}i ara. 4. ilanMevcut == false ise uyarı ve bitir. 5. Listele. 6. Seç. 7. ${d.stokCheckDegisken} == false iken: uyarı + yeni seçim. 8. stok true olunca çık. 9. indirimHakki == true ise indirimTutari = ${d.fiyat} * indirimOrani. 10. araToplam < ${d.ucretsiz} ise ek ücret; değilse 0. 11. toplamTutar hesapla. 12. Öde. 13. odemeBasarili == false ise uyarı ve bitir. 14. ${d.siparisAdi} oluştur. 15. Stok azalt; durumu güncelle. 16. Bilgilendir. 17. Bitir.`);
    h3('Bu Yaklaşımın Kazandırdıkları');
    p('Arama ve satın alma yolları tek algoritmada birleşir; sistem ürün yoksa durur, stok yoksa başka ürün ister, ödeme başarısızsa işlemi keser.');
  } else if (fname === '6. 2. kisim soru.txt') {
    h1(`Uygulama: ${d.kisa} — 6. Bölüm, 2. Kısım: Problemi Parçala ve Algoritmayı Oluştur (Soru Seti)`);
    h2('2. Bölüm — Problemi Parçala ve Algoritma: Sorular');
    h3('1. Problemi Hangi Küçük Parçalara Ayırabiliriz?');
    q(`Büyük problemi hangi temel bölümlere ayırabiliriz? Her bölümün ne yaptığını açıklayalım.`);
    h3('2. Temel İşlemleri Belirleyelim');
    q('Sistemin gerçekleştirmesi gereken işlemleri listeleyelim.');
    h3('3. İşlemlerin Sırasını Belirleyelim');
    q('İşlemleri mantıklı sıraya koyun: bir işlem başka bir işlemin sonucunu mu gerektiriyor?');
    h3('4. Nerede Farklı Bir Yola İhtiyaç Olabilir?');
    q('Hangi noktalarda işlem farklı bir yola geçmelidir?');
    h3('5. Başlangıç ve Bitiş Noktalarını Belirleyelim');
    q('Sistem hangi olayla başlar, hangi noktada sona erer?');
    h3('6. Algoritmamızı Oluşturalım');
    q('Adımları numaralandırarak genel algoritmayı yazın; başlangıçtan sona, mantıklı sırayla, gerekli dallanmalarla.');
    h3('Son Olarak');
    q('Algoritma, bir alıcının ürün bulup satın alma işlemini gerçekleştirebilir mi? Bu aşamada amaç kusursuz değil, anlaşılabilir ve uygulanabilir adımlardır.');
  } else if (fname === '6. 2. kisim soru cvb.txt') {
    h1(`Uygulama: ${d.kisa} — 6. Bölüm, 2. Kısım Çözüm: Problemi Parçala ve Algoritma`);
    h2('İkinci Kısım Cevap Seti');
    p('1. Parçalar: arama, uygun ürünün belirlenmesi, seçim ve stok kontrolü, ücret hesaplama, ödeme, sipariş oluşturma ve stok güncelleme, işlemin tamamlanması.');
    p('2. İşlemler: kriterleri al, ürün ara, stoku kontrol et, indirim/ek ücret ile toplamı hesapla, öde, başarılıysa sipariş oluştur + stok güncelle, bilgilendir.');
    p('3. Sıra: ara → belirle → seç + stok kontrol → hesapla → öde → sipariş + stok → tamamla. Sıra, bağımlılıklara göre belirlenir.');
    p('4. Farklı yollar: ürün yoksa sonlandır; stok yoksa döngü; ödeme başarısızsa işlemi kes. Koşullar ilerleyen bölümde ayrıntılanır.');
    p('5. Başlangıç: alıcının arama başlatması. Bitiş: siparişin oluşturulması ve işlemin tamamlanması.');
    p('6. Genel algoritma: 1. Başla. 2. Kriterleri al. 3. Ürünü ara. 4. İlan/sefer var mı? 5. Seç; stokta mı? 6. Ücreti hesapla. 7. Öde; başarılı mı? 8. Siparişi oluştur; stoğu düş. 9. Bilgilendir. 10. Bitir.');
    p('Son değerlendirme: Adımlar arayıp satın alma işlemini genel olarak gerçekleştirebilir; koşullar ilerleyen bölümlerde kesinleştirilir.');
    h3('Bu Aşamada');
    p('GERÇEK HAYAT PROBLEMİ → GENEL ÇÖZÜM FİKRİ → PROBLEMİ PARÇALAMA → İŞLEMLERİ SIRALAMA → ALGORİTMA.');
  } else if (fname === '6. 2x.txt') {
    h1(`Uygulama: ${d.kisa} — Değişkenleri, İşlemleri ve Kararları Birleştirelim`);
    h2('Üç Kavram Arasındaki İlişki');
    p(`Örnek: fiyat 400, indirimOrani 0.10, araToplam 150, limit 200. Hesaplamak işlem, 150 < 200 kontrolü karşılaştırma, ek ücret eklemek karardır.`);
    h3('Değişken Tablosu');
    a(`${d.secimDegisken} → İşlem yapılan ${d.urun}i tanımlar.`);
    a(`${d.stokCheckDegisken} → ${d.stokDurumu} olup olmadığını belirtir.`);
    a(`${d.fiyat} → Baz ücreti saklar.`);
    a('indirimHakki / indirimOrani / indirimTutari → İndirim bilgileri.');
    a(`teslimatUcreti / ${d.sinir} → Ek ücret bilgileri (${d.ucretsiz}).`);
    a('toplamTutar → Nihai ödenecek tutar.');
    a('odemeBasarili → Ödeme sonucu.');
    a(`${d.siparisNo} → Oluşturulan ${d.siparisAdi} tanımlar.`);
    p('Değişkenler; alınan, hesaplanan veya kayıtlardan belirlenen bilgiler olarak farklı görevler taşır.');
    h3('Birleşik Akış');
    p('Seç → stok kontrolü → stok yoksa döngü → indirim kontrolü → limit kontrolü → toplamTutar → ödeme → başarılıysa sipariş + stok; değilse kesme.');
    h3('Bu Birleştirmenin Anlamı');
    p('Değişkenler, işlemler ve kararlar tek tutarlı algoritmada akar; senaryolarla sınanır.');
  } else if (fname === '6. 3. kisim soru.txt') {
    h1(`Uygulama: ${d.kisa} — 6. Bölüm, 3. Kısım: Verileri ve Değişkenleri Keşfedelim (Soru Seti)`);
    h2('3. Bölüm — Veriler ve Değişkenler: Sorular');
    h3('1. Sistemin İhtiyaç Duyduğu Bilgileri Belirleyelim');
    q(`Sistemin hangi bilgilere ihtiyacı var? ${d.alici}, ${d.urun}, stok, ücret, ödeme bilgilerini listeleyelim.`);
    h3('2. Bu Bilgileri Gruplandıralım');
    q('Alıcı, ürün, stok, ücret, ödeme grupları hangi bilgileri içermelidir?');
    h3('3. Her Bilgi İçin Anlamlı Bir Değişken Oluşturalım');
    q('Her bilgi için hangi değişken adını kullanabiliriz? Anlamlı adlar neden önemlidir?');
    h3('4. Değişkenlerin Taşıdığı Bilgi Türünü Belirleyelim');
    q('Metin, Sayı ve Doğru/Yanlış türleri hangi değişkenlere karşılık gelir? Örnek değerler veriniz.');
    h3('5. Algoritmamızı Tekrar İnceleyelim');
    q('Her algoritma adımı hangi değişkenlere ihtiyaç duyar?');
    h3('6. Son Kontrol');
    q('Eksik gördüğümüz bir veri var mı? Algoritmayı düşündükçe listeyi geliştirebilir miyiz?');
    h3('Bu Bölümün Sonunda');
    p('Elimizde algoritma, veriler ve değişkenler var; işlemler ve kararlar bir sonraki kısımda.');
  } else if (fname === '6. 3. kisim soru cvb.txt') {
    h1(`Uygulama: ${d.kisa} — 6. Bölüm, 3. Kısım Çözüm: Veriler ve Değişkenler`);
    h2('Üçüncü Kısım Cevap Seti');
    p(`1. Bilgiler: ${d.alici} bilgisi, ${d.arama1}, ${d.secimDegisken}, ${d.fiyat}, ${d.stokCheckDegisken}, indirimHakki, indirimOrani, ${d.sinir}, teslimat/ek ücret, odemeBasarili, ${d.siparisNo}.`);
    p(`2. Gruplar: ${d.alici} (ad, no, indirim hakkı), ${d.urun} (no, başlık, kategori), stok (adet, durum), ücret (fiyat, indirim, ek ücret, toplamTutar), ödeme (odemeBasarili, ${d.siparisNo}).`);
    p('3. Değişkenler: aliciAdi, aliciNo, kriterler, secimNo, fiyat, stokVar, indirimHakki, indirimOrani, indirimTutari, sinir, teslimat/ek ücret, toplamTutar, odemeBasarili, siparisNo. Anlamlı adlar okunabilirliği artırır.');
    p(`4. Türler: Metin (isim, ${d.aramaDeg1}), Sayı (fiyat, adet), Doğru/Yanlış (${d.stokVar}, odemeBasarili).`);
    p('5. Adım-değişken eşlemesi: arama → kriterler; seçim → secimNo, stokVar; ücret → fiyat, indirimOrani, sinir, toplamTutar; ödeme → odemeBasarili; sipariş → siparisNo.');
    p('6. Son kontrol: algoritmayı düşündükçe (ör. siparisNo) fark edilen ek veriler listeye eklenir; ilk liste kusursuz olmak zorunda değildir.');
    h3('Bu Bölümün Sonunda');
    p('Algoritma, veriler ve değişkenler hazır; toplam tutar hesaplaması 4. kısımda ayrıntılanır.');
  } else if (fname === '6. 3x.txt') {
    h1(`Uygulama: ${d.kisa} — Algoritmayı Farklı Senaryolarla Sınayalım`);
    h2('Algoritmamız Gerçekten Doğru Çalışıyor mu?');
    p('Bir algoritmanın kâğıt üzerinde mantıklı görünmesi yeterli değildir. Sekiz senaryoyu tek tek çalıştırarak sınarız. Her senaryoda: başlangıç durumu, kontroller, beklenen sonuç ve kayıt değişimleri sorulur. Ekran mesajı tek başına kanıt değildir.');
    p(`Senaryo 1: Uygun ${d.urun} + stok + ödeme başarılı → sipariş oluşur, stok 1 azalır.`);
    p(`Senaryo 2: Uygun ${d.urun} yok → uyarı, işlem durur, kayıt açılmaz.`);
    p(`Senaryo 3: ${d.stokDurumu} yok → uyarı + döngü; stok düşülmez.`);
    p(`Senaryo 4: İndirim hakkı + limit altı → indirimTutari 40, ek ücret 25, toplamTutar 385.`);
    p('Senaryo 5: Ödeme başarısız → sipariş oluşmaz, stok değişmez.');
    p('Senaryo 6: Ödeme başarılı → sipariş oluşur, stok 1 azalır, durum güncellenir.');
    p(`Senaryo 7: Satış sonrası stok ve durum güncellenir (${d.satildi} işaretlenir).`);
    p('Senaryo 8: Beklenmeyen hata → güvenle sonlandırılır, hata loglanır, tutarlılık korunur.');
    h3('Genel Değerlendirme');
    p('Sistem; ürün yoksa durur, stok yoksa döngüyle başka ürün ister, ödeme başarısızsa işlemi korur, başarılıysa siparişi keser.');
  } else if (fname === '6. 4. kisim soru.txt') {
    h1(`Uygulama: ${d.kisa} — 6. Bölüm, 4. Kısım: İşlemleri, Karşılaştırmaları ve Kararları Belirleyelim (Soru Seti)`);
    h2('4. Bölüm — İşlemler, Karşılaştırmalar ve Kararlar: Sorular');
    h3('1. Hangi Matematiksel İşlemler Yapılmalı?');
    q(`Fiyat, indirim, ek ücret ve toplam tutar için hangi hesaplamalar gerekir?`);
    h3('2. Hangi Durumları Karşılaştırmamız Gerekiyor?');
    q(`Uygun ${d.urun} var mı, stok var mı, indirim hakkı var mı, limit aşıldı mı, ödeme başarılı mı?`);
    h3('3. Karşılaştırmaların Sonucu Ne Olabilir?');
    q('Her karşılaştırmanın Doğru/Yanlış sonucu ne anlama gelir?');
    h3('4. Karar Noktalarını Belirleyelim');
    q('Her karar noktasında doğru ve yanlış durumlarında hangi işlemler yapılır?');
    h3('5. Başarılı ve Başarısız Durumları Belirleyelim');
    q('Hangi şartlarda sipariş oluşturulur, hangi durumlarda oluşturulmaz?');
    h3('6. Algoritmamızı Yeniden Düzenleyelim');
    q('Basit algoritmaya işlemleri, karşılaştırmaları ve kararları ekleyip yeniden yazın.');
    h3('7. Farklı Senaryolarla Algoritmamızı Test Edelim');
    q('İlan var/stok var/ödeme başarılı; stok yok; indirim hakkı; limit altı; ödeme başarısız senaryolarını test edin.');
    h3('Bu Bölümün Sonunda');
    p('VERİLER → İŞLEMLER → KARŞILAŞTIRMALAR → DOĞRU/YANLIŞ → KARARLAR → SONUÇ modeli oluşur.');
  } else if (fname === '6. 4. kisim soru cvb 1.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölümün Çözümü (Cevap 1): Matematiksel İşlemler`);
    h2('İşlemler ve Yeni Değişkenler');
    p(`1. Hesaplamalar: indirimTutari = ${d.fiyat} * indirimOrani; indirimli fiyat = ${d.fiyat} - indirimTutari; limit farkı; toplamTutar = ${d.fiyat} - indirimTutari + teslimat/ek ücret.`);
    p(`2. Örnek: ${d.fiyat} = 400, indirimOrani = 0.10 → indirimTutari = 40, indirimli fiyat = 360.`);
    h3('Yeni Değişkenler');
    a('indirimOrani → Sayı → Uygulanacak indirim oranı');
    a('indirimTutari → Sayı → Hesaplanan indirim');
    a('indirimliFiyat → Sayı → İndirimli ücret');
    a(`${d.sinir} → Sayı → ${d.ucretsiz}`);
    a('teslimatUcreti / ek ücret → Sayı → Eklenen ücret');
    a('toplamTutar → Sayı → Nihai ödenecek tutar');
    p('3. Toplam tutar: ara toplam limitin altındaysa ek ücret eklenir; değilse 0. Örnek: 400 - 40 + 25 = 385; limit aşılırsa 360.');
    p('Devam: Cevap 2 dosyasinda karsilastirmalar ve karar dallari; Cevap 3 dosyasinda dongu ve ayrintili algoritma.');
  } else if (fname === '6. 4. kisim soru cvb 2.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölümün Çözümü (Cevap 2): Karşılaştırmalar ve Kararlar`);
    h2('Karşılaştırmalar ve Karar Dalları');
    p(`1. İşlemler: indirim 400 * 0.10 = 40; 150 < 200 → ek ücret 25; toplam 400 - 40 + 25 = 385.`);
    p(`2. Karşılaştırmalar: ilanMevcut == true; ${d.stokCheckDegisken} == true; indirimHakki == true; araToplam < ${d.ucretsiz}; odemeBasarili == true. Sonuçları Doğru/Yanlış.`);
    p(`3. Karar dalları: Karar 1 (ilan var mı?) Doğru → seçime geç; Yanlış → uyarı + bitir. Karar 2 (stok var mı?) Doğru → ücret; Yanlış → uyarı + döngü. Karar 3 (indirim?) Doğru → indirimi hesapla; Yanlış → 0. Karar 4 (limit?) Doğru → ek ücret; Yanlış → 0. Karar 5 (ödeme?) Doğru → sipariş + stok; Yanlış → kesme.`);
    p('4. Başarılı koşul: ilanMevcut == true, stok == true, odemeBasarili == true. Oluşturulmaz: biri false ise; kayıtlar korunur.');
    p('Devam: Cevap 3 dosyasinda dongu ve ayrintili algoritma.');
  } else if (fname === '6. 4. kisim soru cvb 3.txt') {
    h1(`Uygulama: ${d.kisa} — 4. Bölümün Çözümü (Cevap 3): İşlemler, Karşılaştırmalar, Kararlar ve Döngü`);
    h2('Döngü ve Ayrıntılı Algoritma');
    p(`1. İşlemler: indirim 400 * 0.10 = 40; 150 < 200 → 25; toplam 385.`);
    p(`2. Karşılaştırmalar: ilan var mı, stok var mı, indirim hakkı, limit, ödeme.`);
    p('3. Karar dalları: yukarıdaki gibi 5 karar; her birinde Doğru/Yanlış yolları tanımlıdır.');
    p('4. Dongu: Karar 2 de stokta olan urun secilene kadar tekrar (While stokVar == false). Dongunun kosulu olmalidir; bitis: stokVar == true. Uc kontrol yapisi: Karar, Dongu, Sonlandirma.');
    h3('Ayrıntılı Algoritma');
    p('1. Başla. 2. Kriterleri al. 3. Ürünü ara. 4. ilanMevcut == false ise uyarı + bitir. 5. While stokVar == false: uyarı, yeni seçim, kontrol. 6. stok true olunca çık. 7. indirimHakki == true ise indirimTutari = fiyat * oran. 8. araToplam < limit ise ek ücret; değilse 0. 9. toplamTutar hesapla. 10. Öde. 11. odemeBasarili == false ise uyarı + bitir (sipariş kesilmez). 12. Siparişi oluştur. 13. Stok azalt; durumu güncelle. 14. Bilgilendir. 15. Bitir.');
    h3('Dallanma Özeti');
    p('Ürün ara → var mı? hayır → bitir; evet → seç → stokta mı? hayır → döngü; evet → indirim? limit? ödeme? → başarılıysa sipariş + stok → bitir.');
    h3('Bu Bölümün Sonunda');
    p('Veriler, işlemler, karşılaştırmalar, kararlar ve döngüler içeren ayrıntılı algoritma hazır; senaryolarla sınanacak.');
  } else {
    return null; // bilinmeyen dosya
  }
  return lines;
}

// ---------- ana üretici ----------
function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function docXml(bodyLines) {
  const out = [];
  out.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>');
  out.push('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">');
  out.push('<w:body>');
  for (const rawLine of bodyLines) {
    let size, bold, color, before, after, align, text;
    const m = rawLine.match(/^(H1|H2|H3|LEAD|Q|A|P)\|(.*)$/);
    if (!m) { text = ''; size = 6; before = 0; after = 0; }
    else {
      const kind = m[1]; text = m[2];
      switch (kind) {
        case 'H1': size = 20; bold = true; color = '990012'; before = 0; after = 200; align = 'center'; break;
        case 'H2': size = 13; bold = true; color = '7B2D8E'; before = 300; after = 160; align = 'center'; break;
        case 'H3': size = 13; bold = true; color = 'B8860B'; before = 360; after = 120; align = 'left'; break;
        case 'LEAD': size = 11; bold = false; color = '596275'; before = 0; after = 200; align = 'left'; break;
        case 'Q': size = 12; bold = true; color = '2631720'; before = 360; after = 80; align = 'left'; break;
        case 'A': size = 12; bold = true; color = 'B8860B'; before = 300; after = 80; align = 'left'; break;
        default: size = 11; bold = false; color = '2631720'; before = 60; after = 120; align = 'left';
      }
    }
    if (text === '') {
      out.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>');
    } else {
      const boldXml = bold ? '<w:b/>' : '';
      out.push(
        `<w:p><w:pPr><w:spacing w:before="${before}" w:after="${after}"/><w:jc w:val="${align}"/></w:pPr>` +
        `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>` +
        `${boldXml}<w:color w:val="${color}"/><w:sz w:val="${size * 2}"/><w:szCs w:val="${size * 2}"/></w:rPr>` +
        `<w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`);
    }
  }
  out.push('<w:sectPr><w:pgMar w:top="720" w:bottom="720" w:left="850" w:right="850" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>');
  out.push('</w:body></w:document>');
  return out.join('\n');
}

// zip kütüphanesi (zipwriter) — klassik zip
const zlib = require('zlib');
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); table[n] = c; }
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
  return (crc ^ -1) >>> 0;
}
function buildZip(entries) {
  const parts = []; const central = []; let offset = 0;
  for (const e of entries) {
    const data = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data, 'utf8');
    const name = Buffer.from(e.name, 'utf8');
    const crc = crc32(data);
    const comp = zlib.deflateRawSync(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10); local.writeUInt16LE(0x0021, 12);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28);
    const localBuf = Buffer.concat([local, name, comp]);
    central.push({ name: e.name, crc, compLen: comp.length, uncompLen: data.length, offset, nameBuf: name });
    offset += localBuf.length;
    parts.push(localBuf);
  }
  const cdStart = offset;
  const cdBufs = [];
  for (const c of central) {
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0x0800, 8); cd.writeUInt16LE(8, 10); cd.writeUInt16LE(0, 12); cd.writeUInt16LE(0x0021, 14);
    cd.writeUInt32LE(c.crc, 16); cd.writeUInt32LE(c.compLen, 20); cd.writeUInt32LE(c.uncompLen, 24);
    cd.writeUInt16LE(c.nameBuf.length, 28); cd.writeUInt16LE(0, 30); cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34); cd.writeUInt16LE(0, 36); cd.writeUInt32LE(0, 38); cd.writeUInt32LE(c.offset, 42);
    cdBufs.push(Buffer.concat([cd, c.nameBuf]));
  }
  const cd = Buffer.concat(cdBufs);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(0, 4); eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(central.length, 8); eocd.writeUInt16LE(central.length, 10);
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(cdStart, 16); eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...parts, cd, eocd]);
}

function makeDocx(outPath, bodyLines) {
  const files = [
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
    { name: 'word/_rels/document.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>' },
    { name: 'word/document.xml', data: docXml(bodyLines) },
  ];
  fs.writeFileSync(outPath, buildZip(files));
}

// ---------- çalıştır ----------
function main() {
  const names = fs.readdirSync(SRC).filter(n => n.endsWith('.txt')).sort();
  console.log('kaynak dosya sayısı: ' + names.length);
  for (const sys of SYSTEMS) {
    const axi = D[sys];
    const dir = path.join(OUT, sys, 'docx');
    fs.mkdirSync(dir, { recursive: true });
    let ok = 0, skipped = 0;
    for (const n of names) {
      const lines = contentFor(sys, n);
      if (!lines) { skipped++; continue; }
      const outPath = path.join(dir, n.replace(/\.txt$/, '.docx'));
      makeDocx(outPath, lines);
      ok++;
    }
    console.log(`${sys}: ${ok} docx üretildi (skip ${skipped})`);
  }
  console.log('BİTTİ');
}
main();
