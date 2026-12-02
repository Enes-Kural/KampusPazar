'use client';
import { useState } from 'react';
import { REPORT_REASONS } from '@/lib/edu';

export default function ReportModal({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0].value);
  const [detail, setDetail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setErr(false);
    const r = await fetch(`/api/notes/${id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, detail }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) {
      setErr(true);
      return setMsg(d.error || 'Bildirim gönderilemedi.');
    }
    setMsg('Bildirimin moderasyon ekibine iletildi. Teşekkürler.');
    setDetail('');
    setTimeout(() => setOpen(false), 1200);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setMsg('');
          setErr(false);
        }}
        className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 hover:bg-rose-100"
      >
        Telif / Sorun Bildir
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Notu Bildir</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Telifli kitap, ders slaytı veya okunaksız içerikleri bildirerek kampüs arşivini temiz tut.
            </p>

            <form onSubmit={submit} className="mt-4 space-y-3">
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>

              <textarea
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                rows={3}
                maxLength={400}
                placeholder="Ek açıklama (opsiyonel)..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />

              {msg && (
                <p className={`text-xs font-medium ${err ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {msg}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border px-4 py-2 text-xs font-medium text-slate-600"
                >
                  İptal
                </button>
                <button
                  disabled={busy}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {busy ? 'Gönderiliyor…' : 'Bildirimi Gönder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
