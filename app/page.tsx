import Link from 'next/link';
import { q } from '@/lib/db';
import { ensureGumushaneCatalog } from '@/lib/gumushane';

export const dynamic = 'force-dynamic';

export default function Home() {
  const univId = ensureGumushaneCatalog();
  const units = q(`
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
    notes: (q("select count(*) c from notes where univ_id=? and status='approved'").get(univId) as any).c,
    courses: (q('select count(*) c from courses c join departments d on d.id=c.dept_id where d.univ_id=?').get(univId) as any).c,
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      {/* Hero */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <span>Gümüşhane Üniversitesi · @ogr.gumushane.edu.tr</span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Gümüşhane Üniversitesi &amp; Tüm MYO’ların Ders Notu Arşivi
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Öğrenci e-postanla (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">ornek@ogr.gumushane.edu.tr</code>)
          doğrula; Kelkit, Şiran, Torul, Köse, Kürtün ve Merkez yerleşkelerindeki MYO ve fakülte ders notlarını keşfet.
          Not yükle, kredi kazan; krediyle indir.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/ara"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Notları Keşfet ({stats.notes} Not)
          </Link>
          <Link
            href="/yukle"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Not Yükle (+2 Kredi)
          </Link>
          <Link
            href="/giris"
            className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Öğrenci Girişi (+5 Hoşgeldin)
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xl font-bold text-slate-900">{myos.length}</p>
            <p className="text-xs text-slate-500">Meslek Yüksekokulu</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xl font-bold text-slate-900">{faculties.length}</p>
            <p className="text-xs text-slate-500">Fakülte</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xl font-bold text-slate-900">{stats.courses}</p>
            <p className="text-xs text-slate-500">Kayıtlı Ders</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xl font-bold text-slate-900">PDF + Foto</p>
            <p className="text-xs text-slate-500">Otomatik Filigranlı</p>
          </div>
        </div>
      </section>

      {/* MYO Listesi */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Meslek Yüksekokulları (MYO)</h2>
            <p className="text-xs text-slate-500">Merkez ve ilçe MYO’larındaki bölümler ve ders notları</p>
          </div>
          <Link href="/ara" className="text-xs font-semibold text-slate-700 hover:underline">
            Tümünü gör →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {myos.map((u) => (
            <Link
              key={u.id}
              href={`/ara?unit=${u.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                  MYO · {u.campus_location}
                </span>
                <span className="text-xs text-slate-400">{u.dept_count} program</span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">{u.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Fakülteler */}
      <section className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Fakülteler</h2>
        <p className="text-xs text-slate-500">Bağlarbağı yerleşkesi fakülte notları</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {faculties.map((u) => (
            <Link
              key={u.id}
              href={`/ara?unit=${u.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-400 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                  Fakülte
                </span>
                <span className="text-xs text-slate-400">{u.dept_count} bölüm</span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">{u.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Ekonomi ve Mobil Bilgi */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">1. Adım</p>
          <h3 className="mt-1 font-semibold text-slate-900">Kampüs Doğrulaması</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Yalnızca <code className="rounded bg-slate-100 px-1">@ogr.gumushane.edu.tr</code> öğrencileri katılabilir. İlk girişte +5 kredi hediye.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">2. Adım</p>
          <h3 className="mt-1 font-semibold text-slate-900">PDF veya Defter Fotoğrafı</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            El yazısı defter fotoğraflarını seç, sunucu otomatik PDF + filigranlı önizleme üretsin. Onayda +2 kredi ve her indirmede kazanç.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">3. Adım</p>
          <h3 className="mt-1 font-semibold text-slate-900">Mobil Uygulama Hazır</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Bearer Token API altyapısı ve <code className="rounded bg-slate-100 px-1">mobile/</code> Expo React Native istemcisi ile iOS &amp; Android’e tam uyumlu.
          </p>
        </div>
      </section>
    </main>
  );
}

