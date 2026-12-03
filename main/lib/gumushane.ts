import { q, tx } from './db.ts';
import type { UnitType } from './types';

export type UnitSeed = {
  name: string;
  unitType: UnitType;
  campus: string;
  departments: {
    name: string;
    courses: [string, string][];
  }[];
};

export const GUMUSHANE_UNI = {
  name: 'Gümüşhane Üniversitesi',
  shortName: 'GÜ',
  emailDomain: 'ogr.gumushane.edu.tr',
  altDomains: 'gumushane.edu.tr',
  city: 'Gümüşhane',
};

export const GUMUSHANE_UNITS: UnitSeed[] = [
  // ================= MESLEK YÜKSEKOKULLARI (MYO) =================
  {
    name: 'Gümüşhane Meslek Yüksekokulu',
    unitType: 'myo',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Bilgisayar Programcılığı',
        courses: [
          ['BPR101', 'Algoritma ve Programlama I'],
          ['BPR102', 'Veri Tabanı Yönetim Sistemleri'],
          ['BPR104', 'Web Tasarımının Temelleri'],
          ['BPR201', 'Nesne Tabanlı Programlama'],
          ['BPR203', 'Görsel Programlama'],
          ['BPR205', 'Mobil Uygulama Geliştirme'],
        ],
      },
      {
        name: 'Elektrik',
        courses: [
          ['ELK101', 'Doğru Akım Devreleri'],
          ['ELK104', 'Alternatif Akım Devreleri'],
          ['ELK201', 'Elektrik Makinaları'],
          ['ELK204', 'PLC ve Otomasyon Sistemleri'],
        ],
      },
      {
        name: 'Mekatronik',
        courses: [
          ['MEK101', 'Temel İmalat İşlemleri'],
          ['MEK106', 'Hidrolik ve Pnömatik'],
          ['MEK202', 'Mikrodenetleyiciler'],
        ],
      },
      {
        name: 'İnşaat Teknolojisi',
        courses: [
          ['INT101', 'Yapı Malzemeleri'],
          ['INT104', 'Statik ve Mukavemet'],
          ['INT201', 'Betonarme Yapılar'],
        ],
      },
      {
        name: 'Grafik Tasarımı',
        courses: [
          ['GRF101', 'Temel Sanat Eğitimi'],
          ['GRF106', 'Tipografi'],
          ['GRF201', 'Kurumsal Kimlik Tasarımı'],
        ],
      },
      {
        name: 'Biyomedikal Cihaz Teknolojisi',
        courses: [
          ['BMC101', 'Biyomedikal Ölçme ve Enstrümantasyon'],
          ['BMC201', 'Tıbbi Görüntüleme Cihazları'],
        ],
      },
      {
        name: 'Coğrafi Bilgi Sistemleri',
        courses: [
          ['CBS101', 'CBS Temelleri ve Kartografya'],
          ['CBS201', 'Uzaktan Algılama'],
        ],
      },
      {
        name: 'İç Mekan Tasarımı',
        courses: [
          ['IMT101', 'Teknik Çizim ve Perspektif'],
          ['IMT201', 'Mekan Tasarımı Projesi'],
        ],
      },
      {
        name: 'Mimari Restorasyon',
        courses: [
          ['MRS101', 'Rölöve ve Restorasyon Teknikleri'],
          ['MRS201', 'Tarihi Yapı Malzemeleri'],
        ],
      },
      {
        name: 'Madencilik Teknolojisi',
        courses: [
          ['MDT101', 'Genel Jeoloji ve Mineraloji'],
          ['MDT201', 'Maden İşletme Yöntemleri'],
        ],
      },
      {
        name: 'Ormancılık ve Orman Ürünleri',
        courses: [
          ['ORM101', 'Orman Botaniği'],
          ['ORM201', 'Silvikültür Teknikleri'],
        ],
      },
      {
        name: 'Laboratuvar Teknolojisi',
        courses: [
          ['LBT101', 'Temel Kimya ve Analiz'],
          ['LBT201', 'Enstrümantal Analiz'],
        ],
      },
    ],
  },
  {
    name: 'Gümüşhane Sağlık Hizmetleri MYO',
    unitType: 'myo',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'İlk ve Acil Yardım',
        courses: [
          ['IAY101', 'Temel Anatomi ve Fizyoloji'],
          ['IAY104', 'Acil Hasta Bakımı I'],
          ['IAY201', 'Farmakoloji ve Resüsitasyon'],
          ['IAY204', 'Travma ve Afet Yönetimi'],
        ],
      },
      {
        name: 'Tıbbi Laboratuvar Teknikleri',
        courses: [
          ['TLT101', 'Tıbbi Biyokimya'],
          ['TLT104', 'Klinik Mikrobiyoloji'],
          ['TLT201', 'Hematoloji Teknikleri'],
        ],
      },
      {
        name: 'Fizyoterapi',
        courses: [
          ['FZT101', 'Kinezyoloji ve Biyomekanik'],
          ['FZT201', 'Elektroterapi ve Rehabilitasyon'],
        ],
      },
      {
        name: 'Diyaliz',
        courses: [
          ['DYL101', 'Nefroloji Temelleri'],
          ['DYL201', 'Hemodiyaliz Uygulamaları'],
        ],
      },
      {
        name: 'Patoloji Laboratuvar Teknikleri',
        courses: [
          ['PLT101', 'Histoloji ve Doku Takibi'],
          ['PLT201', 'Sitopatoloji Teknikleri'],
        ],
      },
      {
        name: 'Çocuk Gelişimi (MYO)',
        courses: [
          ['CGL101', 'Erken Çocuklukta Gelişim'],
          ['CGL201', 'Özel Eğitim ve Oyun Terapisi'],
        ],
      },
      {
        name: 'Yaşlı Bakımı',
        courses: [
          ['YBK101', 'Geriatri ve Yaşlı Sağlığı'],
          ['YBK201', 'Kronik Hastalıklarda Bakım'],
        ],
      },
    ],
  },
  {
    name: 'Kelkit Aydın Doğan MYO',
    unitType: 'myo',
    campus: 'Kelkit',
    departments: [
      {
        name: 'Bilgisayar Programcılığı (Kelkit)',
        courses: [
          ['KBP101', 'Programlama Temelleri'],
          ['KBP104', 'Veri Tabanı ve SQL'],
          ['KBP201', 'İnternet Programcılığı'],
        ],
      },
      {
        name: 'Sivil Hava Ulaştırma İşletmeciliği',
        courses: [
          ['SHU101', 'Havacılık Güvenliği ve Kuralları'],
          ['SHU104', 'Yolcu Hizmetleri ve Bilet Satış'],
          ['SHU201', 'Havaalanı Operasyon Yönetimi'],
        ],
      },
      {
        name: 'Elektrik Enerjisi Üretim, İletim ve Dağıtımı',
        courses: [
          ['EEU101', 'Enerji Santralleri ve Dağıtım'],
          ['EEU201', 'Yüksek Gerilim Tekniği'],
        ],
      },
      {
        name: 'Elektronik Teknolojisi',
        courses: [
          ['ELT101', 'Analog Elektronik'],
          ['ELT201', 'Sayısal Elektronik ve Lojik'],
        ],
      },
      {
        name: 'Muhasebe ve Vergi Uygulamaları',
        courses: [
          ['MVU101', 'Genel Muhasebe'],
          ['MVU201', 'Vergi Hukuku ve Uygulamaları'],
        ],
      },
    ],
  },
  {
    name: 'Kelkit Sema Doğan Sağlık Hizmetleri MYO',
    unitType: 'myo',
    campus: 'Kelkit',
    departments: [
      {
        name: 'Anestezi',
        courses: [
          ['ANS101', 'Anesteziyolojiye Giriş'],
          ['ANS201', 'Klinik Anestezi Uygulamaları'],
        ],
      },
      {
        name: 'Tıbbi Görüntüleme Teknikleri',
        courses: [
          ['TGT101', 'Radyolojik Anatomi'],
          ['TGT201', 'Bilgisayarlı Tomografi ve MR'],
        ],
      },
      {
        name: 'İlk ve Acil Yardım (Kelkit)',
        courses: [
          ['KIY101', 'Temel Yaşam Desteği'],
          ['KIY201', 'Acil Obstetrik ve Pediatri'],
        ],
      },
    ],
  },
  {
    name: 'Şiran Mustafa Beyaz MYO',
    unitType: 'myo',
    campus: 'Şiran',
    departments: [
      {
        name: 'Aşçılık',
        courses: [
          ['ASC101', 'Temel Mutfak Teknikleri'],
          ['ASC201', 'Türk ve Dünya Mutfakları'],
        ],
      },
      {
        name: 'Gıda Kalite Kontrolü ve Analizi',
        courses: [
          ['GKK101', 'Gıda Kimyası ve Analizleri'],
          ['GKK201', 'Gıda Güvenliği ve HACCP'],
        ],
      },
      {
        name: 'Laborant ve Veteriner Sağlık',
        courses: [
          ['LVS101', 'Veteriner Anatomi'],
          ['LVS201', 'Hayvan Hastalıkları ve Klinik Laboratuvar'],
        ],
      },
      {
        name: 'Acil Durum ve Afet Yönetimi (MYO)',
        courses: [
          ['ADY101', 'Afet Farkındalığı ve Arama Kurtarma'],
          ['ADY201', 'Kriz ve Lojistik Yönetimi'],
        ],
      },
    ],
  },
  {
    name: 'Şiran Dursun Keleş Sağlık Hizmetleri MYO',
    unitType: 'myo',
    campus: 'Şiran',
    departments: [
      {
        name: 'Eczane Hizmetleri',
        courses: [
          ['ECZ101', 'Temel Eczacılık ve Reçete Bilgisi'],
          ['ECZ201', 'Farmakoloji ve İlaç Etkileşimleri'],
        ],
      },
      {
        name: 'Tıbbi Dokümantasyon ve Sekreterlik',
        courses: [
          ['TDS101', 'Tıbbi Terminoloji'],
          ['TDS201', 'Sağlık Bilgi Sistemleri ve Arşiv'],
        ],
      },
      {
        name: 'İlk ve Acil Yardım (Şiran)',
        courses: [
          ['SIY101', 'Acil Bakım İlkeleri'],
          ['SIY201', 'Ambulans ve İleri Yaşam Desteği'],
        ],
      },
    ],
  },
  {
    name: 'İrfan Can Köse MYO',
    unitType: 'myo',
    campus: 'Köse',
    departments: [
      {
        name: 'Lojistik',
        courses: [
          ['LOJ101', 'Tedarik Zinciri Yönetimi'],
          ['LOJ104', 'Uluslararası Taşımacılık'],
          ['LOJ201', 'Depo ve Envanter Yönetimi'],
        ],
      },
      {
        name: 'Ceza İnfaz ve Güvenlik Hizmetleri',
        courses: [
          ['CIG101', 'Ceza İnfaz Hukuku'],
          ['CIG201', 'Kurum Güvenliği ve Psikoloji'],
        ],
      },
      {
        name: 'Sosyal Güvenlik',
        courses: [
          ['SOG101', 'Sosyal Güvenlik Hukuku'],
          ['SOG201', 'İş Hukuku ve Bordro'],
        ],
      },
      {
        name: 'Posta Hizmetleri',
        courses: [
          ['PST101', 'Posta İşletmeciliği'],
          ['PST201', 'Kargo ve Dağıtım Ağları'],
        ],
      },
    ],
  },
  {
    name: 'Torul MYO',
    unitType: 'myo',
    campus: 'Torul',
    departments: [
      {
        name: 'Optisyenlik',
        courses: [
          ['OPT101', 'Geometrik ve Fizik Optik'],
          ['OPT201', 'Gözlükçülük ve Kontakt Lens'],
        ],
      },
      {
        name: 'Mahkeme Büro Hizmetleri',
        courses: [
          ['MBH101', 'Adli Yazışma ve UYAP'],
          ['MBH201', 'Medeni Usul ve İcra Hukuku'],
        ],
      },
      {
        name: 'Özel Güvenlik ve Koruma',
        courses: [
          ['OGK101', 'Özel Güvenlik Hukuku'],
          ['OGK201', 'Kişi Koruma ve Kriz Yönetimi'],
        ],
      },
      {
        name: 'Basım ve Yayım Teknolojileri',
        courses: [
          ['BYT101', 'Baskı Öncesi Hazırlık'],
          ['BYT201', 'Dijital Yayıncılık'],
        ],
      },
    ],
  },
  {
    name: 'Kürtün MYO',
    unitType: 'myo',
    campus: 'Kürtün',
    departments: [
      {
        name: 'Büro Yönetimi ve Yönetici Asistanlığı',
        courses: [
          ['BYA101', 'Büro Teknolojileri ve Klavye'],
          ['BYA201', 'Kurumsal İletişim ve Protokol'],
        ],
      },
      {
        name: 'Ormancılık ve Orman Ürünleri (Kürtün)',
        courses: [
          ['KRO101', 'Orman Ekolojisi'],
          ['KRO201', 'Odun Dışı Orman Ürünleri'],
        ],
      },
    ],
  },

  // ================= FAKÜLTELER =================
  {
    name: 'Mühendislik ve Doğa Bilimleri Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Yazılım Mühendisliği',
        courses: [
          ['YZM101', 'Algoritmalar ve Programlama'],
          ['YZM201', 'Veri Yapıları ve Algoritmalar'],
          ['YZM204', 'Veritabanı Sistemleri'],
          ['YZM301', 'Yazılım Mimarisi ve Tasarımı'],
          ['YZM305', 'İşletim Sistemleri'],
        ],
      },
      {
        name: 'Bilgisayar Mühendisliği',
        courses: [
          ['BLM101', 'Bilgisayar Mühendisliğine Giriş'],
          ['BLM201', 'Ayrık Matematik'],
          ['BLM206', 'Mantıksal Devre Tasarımı'],
          ['BLM304', 'Bilgisayar Ağları'],
        ],
      },
      {
        name: 'Elektrik-Elektronik Mühendisliği',
        courses: [
          ['EEM201', 'Devre Analizi I'],
          ['EEM204', 'Sinyaller ve Sistemler'],
          ['EEM301', 'Elektromanyetik Alanlar'],
        ],
      },
      {
        name: 'İnşaat Mühendisliği',
        courses: [
          ['INS201', 'Mukavemet I'],
          ['INS206', 'Yapı Statiği'],
          ['INS301', 'Betonarme I'],
        ],
      },
      {
        name: 'Makine Mühendisliği',
        courses: [
          ['MAK201', 'Termodinamik I'],
          ['MAK204', 'Akışkanlar Mekaniği'],
          ['MAK301', 'Makine Elemanları'],
        ],
      },
      {
        name: 'Harita Mühendisliği',
        courses: [
          ['HRT201', 'Ölçme Bilgisi'],
          ['HRT301', 'Fotogrametri ve CBS'],
        ],
      },
      {
        name: 'Maden ve Jeoloji Mühendisliği',
        courses: [
          ['MJM201', 'Kaya Mekaniği'],
          ['MJM301', 'Cevher Hazırlama'],
        ],
      },
    ],
  },
  {
    name: 'İktisadi ve İdari Bilimler Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Yönetim Bilişim Sistemleri',
        courses: [
          ['YBS101', 'Yönetim Bilişim Sistemlerine Giriş'],
          ['YBS201', 'Kurumsal Kaynak Planlama (ERP)'],
          ['YBS301', 'Veri Madenciliği ve İş Zekası'],
        ],
      },
      {
        name: 'İşletme',
        courses: [
          ['ISL101', 'Genel Muhasebe I'],
          ['ISL201', 'Pazarlama Yönetimi'],
          ['ISL301', 'Finansal Yönetim'],
        ],
      },
      {
        name: 'Siyaset Bilimi ve Kamu Yönetimi',
        courses: [
          ['SBK101', 'Anayasa Hukuku'],
          ['SBK201', 'İdare Hukuku'],
          ['SBK301', 'Türk Siyasal Hayatı'],
        ],
      },
      {
        name: 'Maliye ve İktisat',
        courses: [
          ['IKT101', 'Mikro İktisat'],
          ['IKT102', 'Makro İktisat'],
          ['MAL201', 'Kamu Maliyesi'],
        ],
      },
    ],
  },
  {
    name: 'Sağlık Bilimleri Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Hemşirelik',
        courses: [
          ['HEM101', 'Hemşirelik Esasları'],
          ['HEM201', 'İç Hastalıkları Hemşireliği'],
          ['HEM301', 'Cerrahi Hastalıkları Hemşireliği'],
        ],
      },
      {
        name: 'Beslenme ve Diyetetik',
        courses: [
          ['BSD101', 'Beslenme İlkeleri'],
          ['BSD201', 'Hastalıklarda Diyet Tedavisi'],
        ],
      },
      {
        name: 'İş Sağlığı ve Güvenliği',
        courses: [
          ['ISG101', 'İş Güvenliği Mevzuatı'],
          ['ISG201', 'Risk Değerlendirme Yöntemleri'],
        ],
      },
      {
        name: 'Sosyal Hizmet',
        courses: [
          ['SHZ101', 'Sosyal Hizmete Giriş'],
          ['SHZ201', 'Sosyal Politika ve Refah'],
        ],
      },
    ],
  },
  {
    name: 'Edebiyat Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Psikoloji',
        courses: [
          ['PSK101', 'Psikolojiye Giriş'],
          ['PSK201', 'Gelişim Psikolojisi'],
          ['PSK301', 'Klinik Psikoloji'],
        ],
      },
      {
        name: 'Türk Dili ve Edebiyatı',
        courses: [
          ['TDE101', 'Eski Türk Dili'],
          ['TDE201', 'Yeni Türk Edebiyatı'],
        ],
      },
      {
        name: 'İngiliz Dili ve Edebiyatı',
        courses: [
          ['IDE101', 'English Literature Survey'],
          ['IDE201', 'Academic Writing & Linguistics'],
        ],
      },
      {
        name: 'Tarih ve Coğrafya',
        courses: [
          ['TAR101', 'Osmanlı Tarihi'],
          ['COG201', 'Türkiye Beşeri Coğrafyası'],
        ],
      },
    ],
  },
  {
    name: 'İletişim Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Halkla İlişkiler ve Tanıtım',
        courses: [
          ['HIT101', 'İletişim Kuramları'],
          ['HIT201', 'Medya Planlama ve Kampanya'],
        ],
      },
      {
        name: 'Radyo, Televizyon ve Sinema',
        courses: [
          ['RTS101', 'Senaryo Yazımı'],
          ['RTS201', 'Kurgu ve Görüntü Yönetimi'],
        ],
      },
      {
        name: 'Gazetecilik',
        courses: [
          ['GAZ101', 'Haber Toplama ve Yazma'],
          ['GAZ201', 'Dijital Gazetecilik'],
        ],
      },
    ],
  },
  {
    name: 'İlahiyat Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'İlahiyat',
        courses: [
          ['ILH101', 'Arapça I'],
          ['ILH104', 'Tefsir Usulü ve Tarihi'],
          ['ILH201', 'Hadis ve Fıkıh Usulü'],
        ],
      },
    ],
  },
  {
    name: 'Turizm Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Gastronomi ve Mutfak Sanatları',
        courses: [
          ['GMS101', 'Mutfak Uygulamaları'],
          ['GMS201', 'Gıda Hijyeni ve Menü Planlama'],
        ],
      },
      {
        name: 'Turizm İşletmeciliği ve Rehberlik',
        courses: [
          ['TUR101', 'Genel Turizm ve Seyahat İşletmeciliği'],
          ['TUR201', 'Anadolu Kültür Tarihi'],
        ],
      },
    ],
  },
  {
    name: 'Spor Bilimleri Fakültesi',
    unitType: 'fakulte',
    campus: 'Merkez (Bağlarbaşı)',
    departments: [
      {
        name: 'Beden Eğitimi ve Spor',
        courses: [
          ['BES101', 'Spor Anatomisi ve Kinesyoloji'],
          ['BES201', 'Antrenman Bilimi'],
        ],
      },
    ],
  },
];

export const GUMUSHANE_INSTRUCTORS = [
  'Dr. Öğr. Üyesi Ahmet Yılmaz',
  'Doç. Dr. Mehmet Kaya',
  'Prof. Dr. Ayşe Demir',
  'Öğr. Gör. Burak Şahin',
  'Öğr. Gör. Zeynep Çelik',
  'Dr. Öğr. Üyesi Mustafa Arslan',
  'Doç. Dr. Fatma Aydın',
  'Öğr. Gör. Emre Karahan',
  'Dr. Öğr. Üyesi Selin Özdemir',
  'Prof. Dr. Hakan Aksoy',
];

let bootstrapped = false;

/** Gümüşhane Üniversitesi ve tüm MYO/Fakülte kataloğunu veritabanına idempotent olarak işler. */
export async function ensureGumushaneCatalog(force = false): Promise<number> {
  if (bootstrapped && !force) {
    const existing = await q('select id from universities where email_domain=?').get(GUMUSHANE_UNI.emailDomain) as any;
    if (existing) return existing.id as number;
  }

  const univId = await tx(async () => {
    await q(`insert into universities(name, email_domain, short_name, alt_domains, city)
       values (?, ?, ?, ?, ?)
       on conflict(email_domain) do update set
         name=excluded.name,
         short_name=excluded.short_name,
         alt_domains=excluded.alt_domains,
         city=excluded.city`)
      .run(
        GUMUSHANE_UNI.name,
        GUMUSHANE_UNI.emailDomain,
        GUMUSHANE_UNI.shortName,
        GUMUSHANE_UNI.altDomains,
        GUMUSHANE_UNI.city,
      );

    const u = await q('select id from universities where email_domain=?').get(GUMUSHANE_UNI.emailDomain) as { id: number };

    for (const unit of GUMUSHANE_UNITS) {
      await q(`insert into campus_units(univ_id, name, unit_type, campus_location)
         values (?, ?, ?, ?)
         on conflict(univ_id, name) do update set
           unit_type=excluded.unit_type,
           campus_location=excluded.campus_location`)
        .run(u.id, unit.name, unit.unitType, unit.campus);

      const unitRow = await q('select id from campus_units where univ_id=? and name=?').get(u.id, unit.name) as { id: number };

      for (const dept of unit.departments) {
        await q(`insert into departments(univ_id, unit_id, name)
           values (?, ?, ?)
           on conflict(univ_id, name) do update set unit_id=excluded.unit_id`)
          .run(u.id, unitRow.id, dept.name);

        const deptRow = await q('select id from departments where univ_id=? and name=?').get(u.id, dept.name) as { id: number };

        for (const [code, name] of dept.courses) {
          await q(`insert into courses(dept_id, code, name) values (?, ?, ?) on conflict do nothing`).run(deptRow.id, code, name);
        }
      }
    }

    for (const instr of GUMUSHANE_INSTRUCTORS) {
      await q('insert into instructors(univ_id, name) values (?, ?) on conflict do nothing').run(u.id, instr);
    }

    return u.id;
  });

  bootstrapped = true;
  return univId;
}
