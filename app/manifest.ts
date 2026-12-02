import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gümüşhane Üniversitesi Kampüs Pazar',
    short_name: 'GÜ Kampüs Pazar',
    description: 'Gümüşhane Üniversitesi ve MYO öğrencileri için ders notu paylaşım platformu.',
    start_url: '/ara',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#0f172a',
    lang: 'tr',
  };
}
