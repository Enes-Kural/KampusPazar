'use client';
import { useState } from 'react';

export default function BookmarkButton({
  id,
  initial,
}: {
  id: number;
  initial: boolean;
}) {
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const r = await fetch(`/api/notes/${id}/bookmark`, { method: 'POST' });
    setBusy(false);
    if (r.ok) {
      const d = await r.json();
      setSaved(!!d.bookmarked);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
        saved
          ? 'border-amber-300 bg-amber-50 text-amber-900'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      {saved ? '★ Kaydedildi' : '☆ Kaydet'}
    </button>
  );
}
