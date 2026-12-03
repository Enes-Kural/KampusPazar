import Link from 'next/link';
import CampusCategoryGrid from '@/components/CampusCategoryGrid';
import { q } from '@/lib/db';
import { ensureGumushaneCatalog } from '@/lib/gumushane';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const univId = await ensureGumushaneCatalog();
  const units = await q(`
    select cu.id, cu.name, cu.unit_type, cu.campus_location,
           (select count(*) from departments d where d.unit_id = cu.id) as dept_count
      from campus_units cu
     where cu.univ_id = ?
     order by case cu.unit_type when 'myo' then 1 when 'fakulte' then 2 else 3 end, cu.name
  `).all(univId) as {
    id: number;
    name: string;
    unit_type: string;
    campus_location: string | null;
    dept_count: number;
  }[];

  const myos = units.filter((u) => u.unit_type === 'myo');
  const faculties = units.filter((u) => u.unit_type !== 'myo');
  const stats = {
    notes: (await q("select count(*) c from notes where univ_id=? and status='approved'").get(univId) as any).c,
    courses: (await q('select count(*) c from courses c join departments d on d.id=c.dept_id where d.univ_id=?').get(univId) as any).c,
  };

  return (
    <main className="overflow-hidden">
      <section className="relative border-b border-slate-200/70">
        <div className="soft-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-[1.15fr_.85fr] lg:px-6 lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#173b35]/10 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#173b35] shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.12)]" />
              Gümüşhane Üniversitesi öğrenci ağı
            </div>

            <h1 className="mt-7 max-w-2xl text-[2.65rem] font-black leading-[1.02] tracking-[-0.045em] text-[#173b35] sm:text-6xl">
              Ders notları için
              <span className="relative ml-2 inline-block">
                kampüsün
                <span className="absolute bottom-1 left-0 -z-10 h-3 w-full -rotate-1 rounded-full bg-[#dcff68]" />
              </span>
              {' '}büyük kütüphanesi.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Üniversite e-postanla güvenli biçimde giriş yap; ihtiyaç duyduğun notları keşfet,
              bilgi paylaşarak kredi kazan.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/ara"
                className="group inline-flex items-center gap-2 rounded-[14px] bg-[#173b35] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(23,59,53,.18)] transition hover:-translate-y-0.5 hover:bg-[#205147]"
              >
                Notları Keşfet
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#dcff68] text-[#173b35] transition group-hover:translate-x-0.5">→</span>
              </Link>
              <Link
                href="/yukle"
                className="inline-flex items-center rounded-[14px] border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#173b35] shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
              >
                Not Yükle
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
              <div>
                <span className="text-2xl font-black tracking-tight text-[#173b35]">{stats.notes}</span>
                <span className="ml-1.5 text-slate-500">yayınlanmış not</span>
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-[#173b35]">{stats.courses}</span>
                <span className="ml-1.5 text-slate-500">ders</span>
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-[#173b35]">{units.length}</span>
                <span className="ml-1.5 text-slate-500">birim</span>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-[#dcff68]/60 blur-2xl" />
            <div className="relative rotate-[1deg] rounded-[28px] border border-white/80 bg-[#173b35] p-5 shadow-[0_30px_70px_rgba(23,59,53,.22)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200/70">Bu hafta öne çıkanlar</p>
                  <p className="mt-1 text-lg font-bold text-white">Popüler ders notları</p>
                </div>
                <span className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-[#dcff68]">CANLI</span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  ['Algoritma & Programlama', 'Bilgisayar Programcılığı', '12 sayfa'],
                  ['Veri Yapıları Özeti', 'Bilgisayar Programcılığı', '8 sayfa'],
                  ['İşletme Matematiği', 'İktisat', '18 sayfa'],
                ].map((item, i) => (
                  <div key={item[0]} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 backdrop-blur">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black ${i === 0 ? 'bg-[#dcff68] text-[#173b35]' : 'bg-white/10 text-white'}`}>
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{item[0]}</p>
                      <p className="mt-0.5 truncate text-xs text-emerald-100/60">{item[1]} · {item[2]}</p>
                    </div>
                    <span className="text-lg text-emerald-100/40">→</span>
                  </div>
                ))}
              </div>

              <Link href="/ara" className="mt-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#173b35] transition hover:bg-[#dcff68]">
                Tüm notları incele
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 lg:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Kampüs yaşamı</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#173b35] sm:text-3xl">
              Öğrenci hayatı için tek durak
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Eğitim, etkinlikler, kulüpler, yemekhane, kayıp eşya, çalışma grupları ve duyurular yayında.
              Kariyer ve Pazar Yeri sonraki aşama için sırada.
            </p>
          </div>
          <Link
            href="/kampus"
            className="hidden shrink-0 text-sm font-bold text-[#173b35] hover:text-emerald-700 sm:block"
          >
            Tüm menüler →
          </Link>
        </div>
        <CampusCategoryGrid />
        <Link
          href="/kampus"
          className="mt-4 block text-center text-sm font-bold text-[#173b35] hover:text-emerald-700 sm:hidden"
        >
          Tüm kampüs menülerini gör →
        </Link>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 lg:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Akademik birimler</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#173b35] sm:text-3xl">Bölümüne göre keşfet</h2>
          </div>
          <Link href="/ara" className="hidden text-sm font-bold text-[#173b35] hover:text-emerald-700 sm:block">
            Tümünü göster →
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {myos.map((u, i) => (
            <Link
              key={u.id}
              href={`/ara?unit=${u.id}`}
              className="group rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(20,43,36,.035)] transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_18px_38px_rgba(20,43,36,.08)]"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#eef7f2] text-sm font-black text-[#173b35]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{u.dept_count} program</span>
              </div>
              <h3 className="mt-5 min-h-10 text-base font-bold leading-snug text-[#173b35]">{u.name}</h3>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{u.campus_location ?? 'Gümüşhane'}</span>
                <span className="font-bold text-emerald-700 transition group-hover:translate-x-1">Keşfet →</span>
              </div>
            </Link>
          ))}
        </div>

        {faculties.length > 0 && (
          <div className="mt-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Fakülteler</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {faculties.map((u) => (
                <Link
                  key={u.id}
                  href={`/ara?unit=${u.id}`}
                  className="group rounded-[18px] border border-slate-200/80 bg-white p-4 transition hover:border-indigo-200 hover:shadow-md"
                >
                  <p className="text-[11px] font-bold text-indigo-600">{u.dept_count} bölüm</p>
                  <h3 className="mt-2 text-sm font-bold leading-snug text-slate-800">{u.name}</h3>
                  <span className="mt-3 block text-xs font-bold text-slate-400 transition group-hover:text-indigo-700">Göz at →</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 lg:px-6">
        <div className="grid gap-4 rounded-[28px] bg-[#173b35] p-5 sm:grid-cols-3 sm:p-7">
          {[
            ['01', 'Üniversite hesabınla doğrulan', 'Yalnızca @ogr.gumushane.edu.tr uzantılı öğrenciler güvenli topluluğa katılır.'],
            ['02', 'Notunu paylaş, kredi kazan', 'Onaylanan her not için +2 kredi. Yardımın değerli ve görünür olsun.'],
            ['03', 'İhtiyacın olan notu indir', 'Kredini kullanarak PDF veya fotoğraftan oluşan notlara ulaş.'],
          ].map(([step, title, text]) => (
            <div key={step} className="rounded-[20px] border border-white/10 bg-white/[0.06] p-5">
              <span className="text-xs font-black text-[#dcff68]">{step}</span>
              <h3 className="mt-4 font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-emerald-100/65">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
