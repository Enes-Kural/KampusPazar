'use client';
import { useState } from 'react';

export default function IndirButton({
  id,
  price,
  bought,
  isOwner,
}: {
  id: number;
  price: number;
  bought: boolean;
  isOwner?: boolean;
}) {
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [owned, setOwned] = useState(bought);

  async function indir() {
    setBusy(true);
    setMsg('');
    setErr(false);
    try {
      const r = await fetch(`/api/notes/${id}/indir`, { method: 'POST' });
      const d = await r.json();
      setBusy(false);
      if (!r.ok) {
        setErr(true);
        return setMsg(d.error || 'İndirme başarısız.');
      }
      setOwned(true);
      window.dispatchEvent(new Event('kp-auth-change'));
      window.location.href = d.url;
      setMsg(`İndirme başlatıldı. Kalan kredin: ${d.credits}`);
    } catch {
      setBusy(false);
      setErr(true);
      setMsg('Bağlantı hatası.');
    }
  }

  return (
    <div className="mt-4">
      <button
        onClick={indir}
        disabled={busy}
        className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
      >
        {busy
          ? 'Hazırlanıyor…'
          : isOwner
            ? 'Kendi Notunu İndir (Ücretsiz)'
            : owned
              ? 'Tekrar İndir (Ücretsiz)'
              : price === 0
                ? 'Ücretsiz İndir (PDF)'
                : `${price} Kredi ile Satın Al ve İndir`}
      </button>
      {msg && (
        <p className={`mt-2 text-xs font-medium ${err ? 'text-rose-600' : 'text-emerald-700'}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
