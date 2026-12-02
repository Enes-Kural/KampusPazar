'use client';
import { useEffect, useState } from 'react';
import { NOTE_TYPE_LABEL } from '@/lib/edu';

type PendingRow = {
  id: number;
  title: string;
  description: string | null;
  note_type: string;
  term: string | null;
  price_credits: number;
  page_count: number | null;
  is_handwritten: number;
  course_code: string;
  course_name: string;
  dept_name: string;
  unit_name: string | null;
  owner_email: string;
};

type ReportRow = {
  id: number;
  note_id: number;
  reason: string;
  detail: string | null;
  created_at: string;
  note_title: string;
  course_code: string;
  reporter_email: string;
  owner_email: string;
};

type Stats = {
  pendingNotes: number;
  approvedNotes: number;
  openReports: number;
  totalUsers: number;
};

export default function Moderasyon() {
  const [items, setItems] = useState<PendingRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tab, setTab] = useState<'pending' | 'reports'>('pending');
  const [err, setErr] = useState('');

  const yukle = () =>
    fetch('/api/moderation')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) return setErr(d.error);
        setItems(d.items ?? []);
        setReports(d.reports ?? []);
        setStats(d.stats ?? null);
      });

  useEffect(() => {
    yukle();
  }, []);

  async function karar(id: number, action: 'approve' | 'reject') {
    let reason: string | undefined;
    if (action === 'reject') {
      const input = prompt('Ret gerekçesi?', 'Kurallara uymuyor.');
      if (input === null) return;
      reason = input.trim() || 'Kurallara uymuyor.';
    }
    await fetch('/api/moderation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action, reason }),
    });
    setItems((p) => p.filter((x) => x.id !== id));
  }

  async function reportKarar(reportId: number, action: 'dismiss_report' | 'remove_reported_note') {
    const reason =
      action === 'remove_reported_note'
        ? prompt('Kaldırma gerekçesi?', 'Telif / kalite ihlali nedeniyle kaldırıldı.') ?? undefined
        : undefined;
    await fetch('/api/moderation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId, action, reason }),
    });
    setReports((p) => p.filter((x) => x.id !== reportId));
  }

  if (err) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{err}</div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Kampüs Moderasyon Merkezi</h1>

      {stats && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">{items.length}</p>
            <p className="text-xs text-slate-500">Onay Bekleyen</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">{reports.length}</p>
            <p className="text-xs text-slate-500">Açık Şikayet</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">{stats.approvedNotes}</p>
            <p className="text-xs text-slate-500">Yayındaki Not</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">{stats.totalUsers}</p>
            <p className="text-xs text-slate-500">Doğrulanmış Öğrenci</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setTab('pending')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'pending' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Bekleyen Notlar ({items.length})
        </button>
        <button
          onClick={() => setTab('reports')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'reports' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Telif &amp; Şikayetler ({reports.length})
        </button>
      </div>

      {tab === 'pending' && (
        <div className="mt-4 space-y-3">
          {items.map((n) => (
            <div key={n.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {n.unit_name && <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-800">{n.unit_name}</span>}
                <span>{n.dept_name}</span>
                <span>·</span>
                <span className="font-semibold text-slate-700">{n.course_code} {n.course_name}</span>
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-slate-900">{n.title}</h3>
              {n.description && <p className="mt-1 text-xs text-slate-600">{n.description}</p>}
              <p className="mt-2 text-xs text-slate-500">
                Yükleyen: {n.owner_email} · {NOTE_TYPE_LABEL[n.note_type] ?? n.note_type} · {n.term ?? '—'} ·{' '}
                {n.page_count ?? '?'} sayfa · {n.price_credits} kredi ·{' '}
                {n.is_handwritten ? 'El yazısı beyanı var' : 'Beyan yok'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <a
                  href={`/not/${n.id}`}
                  target="_blank"
                  className="rounded-xl border border-slate-200 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Önizlemeyi Aç
                </a>
                <button
                  onClick={() => karar(n.id, 'approve')}
                  className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800"
                >
                  Onayla (+2 Kredi)
                </button>
                <button
                  onClick={() => karar(n.id, 'reject')}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Reddet
                </button>
              </div>
            </div>
          ))}
          {!items.length && (
            <p className="rounded-2xl border border-dashed bg-white p-6 text-center text-xs text-slate-500">
              Onay bekleyen not yok.
            </p>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-4 space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="rounded-2xl border border-rose-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-900">
                  Neden: {r.reason}
                </span>
                <span className="text-slate-400">{r.course_code}</span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">{r.note_title}</h3>
              {r.detail && <p className="mt-1 text-xs text-slate-600">Açıklama: {r.detail}</p>}
              <p className="mt-2 text-xs text-slate-500">
                Bildiren: {r.reporter_email} · Not Sahibi: {r.owner_email}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <a
                  href={`/not/${r.note_id}`}
                  target="_blank"
                  className="rounded-xl border px-3 py-1.5 font-medium"
                >
                  Notu İncele
                </a>
                <button
                  onClick={() => reportKarar(r.id, 'remove_reported_note')}
                  className="rounded-xl bg-rose-600 px-3.5 py-1.5 font-semibold text-white"
                >
                  Notu Kaldır
                </button>
                <button
                  onClick={() => reportKarar(r.id, 'dismiss_report')}
                  className="rounded-xl border px-3.5 py-1.5 font-medium text-slate-700"
                >
                  Sorun Yok (Kapat)
                </button>
              </div>
            </div>
          ))}
          {!reports.length && (
            <p className="rounded-2xl border border-dashed bg-white p-6 text-center text-xs text-slate-500">
              Açık şikayet bulunmuyor.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
