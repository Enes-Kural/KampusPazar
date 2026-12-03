import Link from 'next/link';
import { getPrivacyControllerDetails, PRIVACY_NOTICE_VERSION } from '@/lib/privacy';

export const dynamic = 'force-dynamic';

const sections = [
  {
    title: 'İşlenen kişisel veriler',
    content:
      'Üniversite e-posta adresi ve e-posta adresinden çıkarılabilen öğrenci numarası; isteğe bağlı ad-soyad, birim ve bölüm bilgileri; yüklediğiniz ders notları ve bu notlara ait başlık, açıklama, ders, dönem ve dosya bilgileri; yer imi, satın alma/kredi hareketleri, puan, yorum, bildirim ve moderasyon bildirimi kayıtları işlenebilir. Tek kullanımlık doğrulama kodu geçici olarak tutulur. Oturum için tarayıcıda HTTP-only çerez, mobil uygulamada güvenli cihaz deposu kullanılır.',
  },
  {
    title: 'İşleme amaçları ve hukuki sebepler',
    content:
      'Veriler; öğrenci hesabı oluşturma ve doğrulama, platformun temel işlevlerini sunma, notları yayınlama ve arama, kredi hareketlerini yürütme, güvenlik ve kötüye kullanımın önlenmesi, moderasyon, destek taleplerini yanıtlama ve hukuki yükümlülükleri yerine getirme amaçlarıyla işlenir. Her veri ve amaç için uygulanacak hukuki sebep, veri sorumlusu tarafından gerçek hizmet modeli ve sözleşmeler dikkate alınarak belirlenmelidir; bu metin tek başına açık rıza oluşturmaz.',
  },
  {
    title: 'Toplama yöntemi ve aktarım',
    content:
      'Veriler; kayıt ve profil formları, platform içi işlemler ve yüklediğiniz dosyalar aracılığıyla elektronik ortamda toplanır. Hizmetin sunulması için yetkili teknik hizmet/hosting sağlayıcıları verileri sunucu altyapısında işleyebilir; yetkili kamu kurumlarına ise yalnızca mevzuatın gerektirdiği hallerde aktarım yapılabilir. Kullanılan sağlayıcılar, sunucu konumu ve olası yurt dışı aktarımı yayına almadan önce veri sorumlusu tarafından doğrulanıp bu metinde açıklanmalıdır.',
  },
  {
    title: 'Saklama süresi',
    content:
      'Doğrulama kodları kısa süreli doğrulama amacıyla en fazla 10 dakika geçerli olacak şekilde saklanır. Oturum bilgisi en fazla 30 gün geçerlidir. Hesap, yükleme, kredi, değerlendirme ve moderasyon kayıtları; hizmetin sunulması, uyuşmazlıkların çözümü ve ilgili yasal saklama yükümlülükleri için gerekli olduğu süre boyunca tutulur. Kesin saklama ve silme takvimi veri sorumlusu tarafından belirlenip uygulanmalıdır.',
  },
  {
    title: 'KVKK kapsamındaki haklarınız',
    content:
      '6698 sayılı Kanun’un 11. maddesi kapsamındaki haklarınız için veri sorumlusuna başvurabilirsiniz. Bu kapsamda kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, amacını ve amaca uygun kullanımı öğrenme, aktarıldığı kişileri bilme, eksik veya yanlış verilerin düzeltilmesini isteme, kanuni şartlarda silme/yok etme isteme, bu işlemlerin aktarılan üçüncü kişilere bildirilmesini isteme, otomatik analiz sonuçlarına itiraz etme ve kanuna aykırı işleme nedeniyle zararın giderilmesini talep etme hakları bulunur. Başvuru, kimliğinizi doğrulamaya yetecek bilgilerle aşağıdaki iletişim adresine iletilebilir.',
  },
];

export default function KvkkPage() {
  const controller = getPrivacyControllerDetails();
  const detailsComplete = controller.name && controller.email && controller.address;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <div className="rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-[0_16px_44px_rgba(20,43,36,.06)] sm:p-10">
        <Link href="/" className="text-sm font-bold text-emerald-800 hover:text-emerald-700">← Kampüs Pazar</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Gizlilik ve kişisel veriler</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#173b35] sm:text-4xl">KVKK Aydınlatma Metni</h1>
        <p className="mt-3 text-sm text-slate-500">Sürüm {PRIVACY_NOTICE_VERSION} · Son güncelleme 3 Aralık 2026</p>

        {!detailsComplete && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            Bu metin uygulamanın mevcut veri akışına göre hazırlanmış bir taslaktır. Yayına almadan önce veri sorumlusunun tam unvanı, adresi, iletişim bilgileri, saklama süreleri, barındırma sağlayıcıları ve yurt dışı aktarım durumu tamamlanmalı; metin hukuk/KVKK uzmanı tarafından incelenmelidir.
          </div>
        )}

        <section className="mt-8 rounded-2xl bg-[#f3f8f5] p-5">
          <h2 className="font-bold text-[#173b35]">Veri sorumlusu ve iletişim</h2>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[150px_1fr]">
            <dt className="text-slate-500">Unvan / ad</dt>
            <dd className="font-medium text-slate-800">{controller.name ?? 'Yapılandırılmalı'}</dd>
            <dt className="text-slate-500">Adres</dt>
            <dd className="font-medium text-slate-800">{controller.address ?? 'Yapılandırılmalı'}</dd>
            <dt className="text-slate-500">Başvuru e-postası</dt>
            <dd className="font-medium text-slate-800">
              {controller.email
                ? <a className="text-emerald-800 underline" href={`mailto:${controller.email}`}>{controller.email}</a>
                : 'Yapılandırılmalı'}
            </dd>
          </dl>
        </section>

        <div className="mt-8 space-y-7">
          {sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="text-lg font-bold text-[#173b35]">{index + 1}. {section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{section.content}</p>
            </section>
          ))}
        </div>

        <div className="mt-9 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-500">
          Bu aydınlatma metni, kişisel verilerin işlenmesine dair bilgilendirme amacı taşır; kanunen ayrıca açık rıza gereken işlemler için ayrı ve özgür iradeye dayalı rıza alınmalıdır. Bu taslak tek başına hukuki uygunluk veya KVKK uyumu garantisi vermez.
        </div>
      </div>
    </main>
  );
}
