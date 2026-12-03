import Link from 'next/link';
import CampusCategoryGrid from '@/components/CampusCategoryGrid';

export const metadata = {
  title: 'Kampüs Yaşamı — Kampüs Pazar',
  description: 'Gümüşhane Üniversitesi öğrencileri için eğitim ve kampüs yaşamı menüleri.',
};

export default function KampusPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14 lg:px-6">
      <section className="rounded-[28px] bg-[#173b35] p-6 text-white shadow-[0_20px_50px_rgba(23,59,53,.15)] sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Gümüşhane Üniversitesi</p>
        <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Kampüs yaşamı</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/75">
              Eğitim, etkinlikler, kulüpler ve öğrenci yaşamı araçları burada. Kariyer ve Pazar Yeri sonraki aşama için sırada.
            </p>
          </div>
          <Link
            href="/ara"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#dcff68] px-4 py-2.5 text-sm font-bold text-[#173b35] transition hover:bg-white"
          >
            Ders notlarını keşfet <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="mt-9">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Öğrenci menüleri</p>
          <h2 className="mt-1.5 text-xl font-black text-[#173b35]">İhtiyacın olanı seç</h2>
        </div>
        <CampusCategoryGrid />
      </section>
    </main>
  );
}
