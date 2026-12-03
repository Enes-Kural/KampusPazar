'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Puanla({ id, initialRating }: { id: number; initialRating?: number | null }) {
  const router = useRouter();
  const [sent, setSent] = useState(initialRating ?? 0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) return setMsg('Lütfen 1-5 arası yıldız seç.');
    setBusy(true);
    const r = await fetch(`/api/notes/${id}/puanla`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: sent, comment }),
    });
    setBusy(false);
    if (r.ok) {
      setMsg('Değerlendirmen kaydedildi.');
      setComment('');
      router.refresh();
    } else {
      const d = await r.json();
      setMsg(d.error || 'Kaydedilemedi.');
    }
  }

  return (
    <form onSubmit={gonder} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">Notu Değerlendir</span>
        <div className="flex items-center gap-1 text-lg">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSent(s)}
              aria-label={`${s} yıldız`}
              className={`transition ${s <= sent ? 'text-amber-500 scale-110' : 'text-slate-300 hover:text-amber-300'}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2.5 flex gap-2">
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Kısa yorumun (opsiyonel, ör. Vize soruları çok net)"
          maxLength={300}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-slate-900"
        />
        <button
          disabled={busy || !sent}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
        >
          {busy ? '…' : 'Gönder'}
        </button>
      </div>
      {msg && <p className="mt-2 text-xs text-emerald-700">{msg}</p>}
    </form>
  );
}
