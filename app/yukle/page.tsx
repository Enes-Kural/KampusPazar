'use client';
import { useState } from 'react';
import Link from 'next/link';
import Autocomplete from '@/components/Autocomplete';
import { COPYRIGHT_NOTICE, NOTE_TYPES } from '@/lib/edu';

export default function Yukle() {
  const [unitId, setUnitId] = useState<number | null>(null);
  const [deptId, setDeptId] = useState<number | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);

  async function gonder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.delete('file');
    fd.delete('files');

    if (files.length === 0) {
      setErr(true);
      return setMsg('Lütfen en az 1 PDF veya defter fotoğrafı (JPG/PNG) seç.');
    }

    for (const f of files) {
      fd.append('files', f);
    }

    setBusy(true);
    setMsg('');
    setErr(false);
    const r = await fetch('/api/notes/upload', { method: 'POST', body: fd });
    const d = await r.json();
    setBusy(false);

    if (!r.ok) {
      setErr(true);
      return setMsg(d.error || 'Yükleme başarısız.');
    }

    setMsg(`Notun yüklendi (${d.pageCount} sayfa)! Moderasyon onayından sonra yayına alınacak ve +2 kredi kazanacaksın.`);
    setFiles([]);
    form.reset();
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Not Yükle, Kredi Kazan</h1>
            <p className="mt-0.5 text-xs text-slate-500">
              PDF veya telefonla çektiğin el yazısı defter fotoğraflarını (JPG/PNG) doğrudan yükle.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            +2 Kredi Bonus
          </span>
        </div>

        <form onSubmit={gonder} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Not Başlığı *</label>
            <input
              name="title"
              required
              maxLength={120}
              placeholder="Örn. Algoritma ve Programlama Vize 1 Özeti"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Fakülte / MYO</label>
              <Autocomplete
                kind="unit"
                name="unit_id"
                placeholder="Örn. Gümüşhane MYO (opsiyonel)"
                onPick={(id) => setUnitId(id)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Bölüm / Program *</label>
              <Autocomplete
                kind="dept"
                name="dept_id"
                placeholder="Bölüm seç..."
                unit={unitId}
                required
                onPick={(id) => setDeptId(id)}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Ders *</label>
              <Autocomplete
                kind="course"
                name="course_id"
                placeholder="Ders kodu veya adı..."
                unit={unitId}
                dept={deptId}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Öğretim Elemanı</label>
              <Autocomplete kind="instructor" name="instructor_id" placeholder="Hoca (opsiyonel)" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Not Türü</label>
              <select
                name="note_type"
                defaultValue="el_yazisi"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium"
              >
                {NOTE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Dönem</label>
              <input
                name="term"
                defaultValue="2025-Güz"
                placeholder="2025-Güz"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Fiyat (0–10 Kredi)</label>
              <input
                name="price_credits"
                type="number"
                min={0}
                max={10}
                defaultValue={2}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Kısa Açıklama</label>
            <textarea
              name="description"
              rows={2}
              maxLength={500}
              placeholder="Hangi konuları kapsıyor? Örnek sorular var mı?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <label className="block text-xs font-semibold text-slate-700">
              Dosya Seç (Tek PDF veya Birden Fazla JPG/PNG Fotoğraf) *
            </label>
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
              className="mt-2 w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            {files.length > 0 && (
              <p className="mt-2 text-xs font-medium text-emerald-700">
                {files.length} dosya seçildi ({(files.reduce((a, f) => a + f.size, 0) / 1024 / 1024).toFixed(2)} MB)
                {files.length > 1 || !files[0].type.includes('pdf') ? ' — Fotoğraflar otomatik PDF’e birleştirilecek' : ''}
              </p>
            )}
          </div>

          <label className="flex gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <input name="copyright_ack" type="checkbox" value="true" required className="mt-0.5" />
            <span>{COPYRIGHT_NOTICE}</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input name="is_handwritten" type="checkbox" value="true" defaultChecked />
            <span>Bu not bana aittir (el yazısı tarama veya kendi ders derlemem).</span>
          </label>

          <button
            disabled={busy}
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {busy ? 'PDF ve Önizleme Hazırlanıyor…' : 'Notu Gönder'}
          </button>
        </form>

        {msg && (
          <div
            className={`mt-4 rounded-xl border p-3 text-xs font-medium ${
              err ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            <p>{msg}</p>
            {!err && (
              <Link href="/profil" className="mt-1 inline-block font-semibold underline">
                Notlarım sayfasından durumu takip et →
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
