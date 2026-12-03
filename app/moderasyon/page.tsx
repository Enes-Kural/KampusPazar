'use client';
import { useEffect, useState } from 'react';
import { NOTE_TYPE_LABEL } from '@/lib/edu';
import { getCampusCategory } from '@/lib/campus-categories';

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

type CampusPendingRow = {
  id: number;
  category: string;
  title: string;
  description: string;
  details: Record<string, string>;
  created_at: string;
  owner_email: string;
};

const CAMPUS_DETAIL_LABELS: Record<string, string> = {
  startsAt: 'Tarih',
  location: 'Konum',
  meeting: 'Buluşma',
  serviceDate: 'Menü tarihi',
  meals: 'Menü',
  kind: 'Bildirim türü',
  date: 'Tarih',
  course: 'Ders',
  mode: 'Biçim',
  expiresAt: 'Yayın bitişi',
};

function formatCampusDetail(key: string, value: string) {
  if (key === 'kind') return value === 'found' ? 'Bulunan eşya' : 'Kayıp eşya';
  if (key === 'mode') return value === 'online' ? 'Çevrim içi' : 'Yüz yüze';
  if (['startsAt', 'serviceDate', 'date', 'expiresAt'].includes(key)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return value.includes('T')
        ? date.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
        : date.toLocaleDateString('tr-TR', { dateStyle: 'medium' });
    }
  }
  return value;
}

export default function Moderasyon() {
  const [items, setItems] = useState<PendingRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [campusPosts, setCampusPosts] = useState<CampusPendingRow[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tab, setTab] = useState<'pending' | 'reports' | 'campus'>('pending');
  const [err, setErr] = useState('');

  const yukle = async () => {
    setErr('');
    try {
      const response = await fetch('/api/moderation', { cache: 'no-store' });
      const d = await response.json();
      if (!response.ok) throw new Error(d.error ?? 'Moderasyon bilgileri alınamadı.');
      setItems(d.items ?? []);
      setReports(d.reports ?? []);
      setCampusPosts(d.campusPosts ?? []);
      setStats(d.stats ?? null);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Moderasyon bilgileri alınamadı.');
    }
  };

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
    try {
      const response = await fetch('/api/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, reason }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Not kararı kaydedilemedi.');
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Not kararı kaydedilemedi.');
    }
  }

  async function reportKarar(reportId: number, action: 'dismiss_report' | 'remove_reported_note') {
    let reason: string | undefined;
    if (action === 'remove_reported_note') {
      const input = prompt('Kaldırma gerekçesi?', 'Telif / kalite ihlali nedeniyle kaldırıldı.');
      if (input === null) return;
      reason = input.trim() || 'Telif / kalite ihlali nedeniyle kaldırıldı.';
    }
    try {
      const response = await fetch('/api/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, action, reason }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Şikayet kararı kaydedilemedi.');
      setReports((current) => current.filter((report) => report.id !== reportId));
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Şikayet kararı kaydedilemedi.');
    }
  }

  async function campusKarar(id: number, action: 'approve_campus_post' | 'reject_campus_post') {
    const reason = action === 'reject_campus_post' ? prompt('Ret gerekçesi?', 'Kurallara uymuyor.') : undefined;
    if (reason === null) return;
    try {
      const response = await fetch('/api/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campusPostId: id, action, reason }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Kampüs içeriği güncellenemedi.');
      setCampusPosts((current) => current.filter((post) => post.id !== id));
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Kampüs içeriği güncellenemedi.');
    }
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
        <button
          onClick={() => setTab('campus')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'campus' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Kampüs İçerikleri ({campusPosts.length})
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

      {tab === 'campus' && (
        <div className="mt-4 space-y-3">
          {campusPosts.map((post) => (
            <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
                  {getCampusCategory(post.category)?.title ?? post.category}
                </span>
                <span>{post.owner_email}</span>
                <span>·</span>
                <time dateTime={post.created_at}>{new Date(post.created_at).toLocaleString('tr-TR')}</time>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{post.title}</h3>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">{post.description}</p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                {Object.entries(post.details)
                  .filter(([, value]) => Boolean(value))
                  .map(([key, value]) => (
                    <div key={key} className="rounded-lg bg-slate-50 px-3 py-2 text-xs">
                      <dt className="font-semibold text-slate-500">{CAMPUS_DETAIL_LABELS[key] ?? key}</dt>
                      <dd className="mt-0.5 whitespace-pre-line text-slate-800">{formatCampusDetail(key, value)}</dd>
                    </div>
                  ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => campusKarar(post.id, 'approve_campus_post')}
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Onayla ve yayınla
                </button>
                <button
                  onClick={() => campusKarar(post.id, 'reject_campus_post')}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Reddet
                </button>
              </div>
            </article>
          ))}
          {!campusPosts.length && (
            <p className="rounded-2xl border border-dashed bg-white p-6 text-center text-xs text-slate-500">
              Onay bekleyen kampüs içeriği yok.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
