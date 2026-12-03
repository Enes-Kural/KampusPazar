import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import CampusIcon from '@/components/CampusIcon';
import CampusModule from '@/components/CampusModule';
import { CAMPUS_MODULES, type CampusModule as CampusModuleName } from '@/lib/campus';
import { getCampusCategory } from '@/lib/campus-categories';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCampusCategory(slug);
  return {
    title: category ? `${category.title} — Kampüs Pazar` : 'Kampüs menüsü — Kampüs Pazar',
    description: category?.description ?? 'Kampüs Pazar öğrenci menüleri.',
  };
}

export default async function CampusCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCampusCategory(slug);

  if (!category) notFound();
  if (category.href) redirect(category.href);
  if (CAMPUS_MODULES.includes(slug as CampusModuleName)) {
    return (
      <CampusModule
        category={slug as CampusModuleName}
        title={category.title}
        description={category.description}
        icon={category.icon}
      />
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <Link href="/kampus" className="text-sm font-semibold text-emerald-800 hover:text-emerald-700">
        ← Tüm kampüs menüleri
      </Link>

      <section className="mt-5 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_55px_rgba(20,43,36,.07)]">
        <div className="bg-gradient-to-br from-[#173b35] to-[#285c4d] p-6 text-white sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#dcff68]">
              <CampusIcon name={category.icon} className="h-7 w-7" />
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-[#dcff68]">
              Bu özellik yakında
            </span>
          </div>
          <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl">{category.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/80">{category.description}</p>
        </div>

        <div className="p-6 sm:p-9">
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            Bu menüyü kampüs ihtiyaçlarına göre hazırlıyoruz. İlan, başvuru ve etkileşim akışları
            sonraki geliştirme aşamasında eklenecek; şimdilik yalnızca planlanan kapsamı görebilirsin.
          </p>
          <h2 className="mt-7 text-sm font-bold text-[#173b35]">Bu bölümde planlananlar</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {category.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2 rounded-xl bg-[#f5f8f6] p-3 text-sm text-slate-700">
                <span className="mt-0.5 font-bold text-emerald-700" aria-hidden="true">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/ara"
              className="rounded-xl bg-[#173b35] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#205147]"
            >
              Yayındaki eğitim bölümünü keşfet
            </Link>
            <Link
              href="/kampus"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Diğer menülere dön
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
