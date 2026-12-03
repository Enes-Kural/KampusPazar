import type { Metadata, Viewport } from 'next';
import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kampüs Pazar — Gümüşhane Üniversitesi & MYO Not Paylaşımı',
  description:
    'Gümüşhane Üniversitesi fakülte ve meslek yüksekokulları için .edu.tr doğrulamalı ders notu paylaşım ve kredi ekosistemi.',
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#173b35',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen pb-16 md:pb-0">
        <Navbar />
        {children}
        <footer className="border-t border-slate-200/80 bg-white/70">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-6">
            <span>© {new Date().getFullYear()} Kampüs Pazar · Gümüşhane Üniversitesi</span>
            <a href="/kvkk" className="font-semibold text-emerald-800 hover:text-emerald-700">KVKK Aydınlatma Metni</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
