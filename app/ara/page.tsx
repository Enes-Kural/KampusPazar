'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import NoteCard from '@/components/NoteCard';
import { NOTE_TYPES } from '@/lib/edu';
import type { CampusUnit, NoteCard as T } from '@/lib/types';

type DeptItem = { id: number; name: string; unit_id: number | null };

function AraContent() {
  const sp = useSearchParams();
  const initialUnit = sp.get('unit') ?? '';

  const [q, setQ] = useState('');
  const [unitId, setUnitId] = useState(initialUnit);
  const [deptId, setDeptId] = useState('');
  const [noteType, setNoteType] = useState('');
  const [sort, setSort] = useState<'new' | 'top' | 'rated' | 'cheap' | 'free'>('new');

  const [units, setUnits] = useState<CampusUnit[]>([]);
  const [depts, setDepts] = useState<DeptItem[]>([]);
  const [items, setItems] = useState<T[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const cache = useRef(new Map<string, { items: T[]; next: string | null }>());

  useEffect(() => {
    fetch('/api/catalog?kind=unit&all=1')
      .then((r) => r.json())
      .then((d) => setUnits(d.items ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const p = new URLSearchParams({ kind: 'dept', all: '1' });
    if (unitId) p.set('unit', unitId);
    fetch(`/api/catalog?${p}`)
      .then((r) => r.json())
      .then((d) => setDepts(d.items ?? []))
      .catch(() => {});
  }, [unitId]);

  const fetchPage = useCallback(
    async (cursor?: string) => {
      const key = `${q}|${unitId}|${deptId}|${noteType}|${sort}|${cursor ?? ''}`;
      const hit = cache.current.get(key);
      if (hit) {
        setItems((p) => (cursor ? [...p, ...hit.items] : hit.items));
        setNext(hit.next);
        return;
      }

      setLoading(true);
      const p = new URLSearchParams({ sort });
      if (q.trim()) p.set('q', q.trim());
      if (unitId) p.set('unit', unitId);
      if (deptId) p.set('dept', deptId);
      if (noteType) p.set('type', noteType);
      if (cursor) p.set('cursor', cursor);

      const r = await fetch(`/api/notes/search?${p}`)
        .then((x) => x.json())
        .catch(() => ({ items: [], next: null }));

      cache.current.set(key, { items: r.items ?? [], next: r.next ?? null });
      setItems((prev) => (cursor ? [...prev, ...(r.items ?? [])] : r.items ?? []));
      setNext(r.next ?? null);
      setLoading(false);
    },
    [q, unitId, deptId, noteType, sort],
  );

  useEffect(() => {
    const t = setTimeout(() => fetchPage(), 250);
    return () => clearTimeout(t);
  }, [fetchPage]);

  const myos = units.filter((u) => u.unit_type === 'myo');
  const faculties = units.filter((u) => u.unit_type !== 'myo');

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Ders notu arşivi</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#173b35]">Aradığın notu bul</h1>
      </div>
      <div className="rounded-[24px] border border-slate-200/80 bg-white p-4 shadow-[0_16px_38px_rgba(20,43,36,.05)] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ders kodu (BPR101, IAY101...), ders adı, konu veya hoca ara"
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
          />
          {(q || unitId || deptId || noteType) && (
            <button
              type="button"
              onClick={() => {
                setQ('');
                setUnitId('');
                setDeptId('');
                setNoteType('');
              }}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Filtreleri Temizle
            </button>
          )}
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <select
            value={unitId}
            onChange={(e) => {
              setUnitId(e.target.value);
              setDeptId('');
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Tüm Fakülte ve MYO’lar</option>
            {myos.length > 0 && (
              <optgroup label="Meslek Yüksekokulları (MYO)">
                {myos.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </optgroup>
            )}
            {faculties.length > 0 && (
              <optgroup label="Fakülteler">
                {faculties.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <select
            value={deptId}
            onChange={(e) => setDeptId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Tüm Bölümler / Programlar</option>
            {depts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={noteType}
            onChange={(e) => setNoteType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Tüm Not Türleri</option>
            {NOTE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {(
            [
              ['new', 'En Yeni'],
              ['top', 'Popüler'],
              ['rated', 'En Yüksek Puan'],
              ['cheap', 'En Ucuz'],
              ['free', 'Ücretsiz'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setSort(k)}
              className={`rounded-full border px-3 py-1 font-medium transition ${
                sort === k
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {loading && items.length === 0 && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        )}
        {items.map((n) => (
          <NoteCard key={n.id} n={n} />
        ))}
        {!loading && !items.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">Bu filtrelerle eşleşen not bulunamadı.</p>
            <p className="mt-1 text-xs text-slate-500">
              İlk notu sen yükleyip +2 kredi kazanabilirsin!
            </p>
          </div>
        )}
      </div>

      {next && (
        <button
          onClick={() => fetchPage(next)}
          disabled={loading}
          className="mt-5 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {loading ? 'Yükleniyor…' : 'Daha Fazla Not Göster'}
        </button>
      )}
    </main>
  );
}

export default function Ara() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-4xl p-6 text-sm text-slate-500">Yükleniyor…</main>}>
      <AraContent />
    </Suspense>
  );
}
