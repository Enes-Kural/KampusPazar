export type CampusIconName =
  | 'briefcase'
  | 'calendar'
  | 'basket'
  | 'users'
  | 'graduation'
  | 'utensils'
  | 'search'
  | 'book'
  | 'megaphone';

export type CampusCategory = {
  slug: string;
  title: string;
  description: string;
  icon: CampusIconName;
  status: 'active' | 'coming-soon';
  href?: string;
  group: 'campus' | 'extras';
  features: string[];
};

export const CAMPUS_CATEGORIES: CampusCategory[] = [
  {
    slug: 'kariyer',
    title: 'Kariyer',
    description: 'Staj, yarı zamanlı iş ve yeni mezun fırsatlarını takip et.',
    icon: 'briefcase',
    status: 'coming-soon',
    group: 'campus',
    features: ['Staj ve iş ilanları', 'Çalışma türüne göre filtreleme', 'Kariyer etkinlikleri'],
  },
  {
    slug: 'etkinlikler',
    title: 'Etkinlikler',
    description: 'Kampüsteki atölye, söyleşi, konser ve buluşmaları kaçırma.',
    icon: 'calendar',
    status: 'active',
    group: 'campus',
    features: ['Kampüs etkinlik takvimi', 'Etkinlik ayrıntıları', 'Katılım bilgileri'],
  },
  {
    slug: 'pazar-yeri',
    title: 'Pazar Yeri',
    description: 'Kullanılmış kitap, elektronik ve öğrenci eşyalarını keşfet.',
    icon: 'basket',
    status: 'coming-soon',
    group: 'campus',
    features: ['İkinci el öğrenci ürünleri', 'Kategori ve durum filtreleri', 'Güvenli iletişim için ilan bilgileri'],
  },
  {
    slug: 'kulupler',
    title: 'Kulüpler',
    description: 'İlgi alanına uygun öğrenci topluluklarını ve çalışmalarını bul.',
    icon: 'users',
    status: 'active',
    group: 'campus',
    features: ['Öğrenci kulüpleri', 'Topluluk etkinlikleri', 'Katılım bilgileri'],
  },
  {
    slug: 'egitim',
    title: 'Eğitim',
    description: 'Ders notlarını, akademik kaynakları ve bölümleri keşfet.',
    icon: 'graduation',
    status: 'active',
    href: '/ara',
    group: 'campus',
    features: ['Ders notu arşivi', 'Bölüm ve ders filtreleri', 'Not paylaşarak kredi kazanma'],
  },
  {
    slug: 'yemekhane',
    title: 'Yemekhane',
    description: 'Yemekhane menüsünü ve günlük yemek bilgilerini takip et.',
    icon: 'utensils',
    status: 'active',
    group: 'extras',
    features: ['Yemekhane menüsü', 'Günlük yemek bilgileri'],
  },
  {
    slug: 'kayip-esya',
    title: 'Kayıp Eşya',
    description: 'Kayıp eşya bildirimi oluştur veya bulunan eşyaları kontrol et.',
    icon: 'search',
    status: 'active',
    group: 'extras',
    features: ['Kayıp eşya bildirimi', 'Bulunan eşya listesi', 'Güvenli teslim bilgileri'],
  },
  {
    slug: 'calisma-gruplari',
    title: 'Çalışma Grupları',
    description: 'Aynı ders veya sınava hazırlanan öğrencilerle çalışma grubu kur.',
    icon: 'book',
    status: 'active',
    group: 'extras',
    features: ['Ders bazlı çalışma grupları', 'Yüz yüze veya çevrim içi buluşmalar', 'Sınav hazırlık oturumları'],
  },
  {
    slug: 'duyurular',
    title: 'Kampüs Duyuruları',
    description: 'Üniversite, fakülte ve öğrenci topluluğu duyurularını tek yerde gör.',
    icon: 'megaphone',
    status: 'active',
    group: 'extras',
    features: ['Üniversite ve bölüm duyuruları', 'Önemli tarihler', 'Etkinlik takvimi'],
  },
];

export function getCampusCategory(slug: string) {
  return CAMPUS_CATEGORIES.find((category) => category.slug === slug);
}
