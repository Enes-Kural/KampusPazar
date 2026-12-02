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
  themeColor: '#0f172a',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="min-h-screen pb-16 md:pb-0">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
