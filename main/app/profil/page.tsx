'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import NoteCard from '@/components/NoteCard';
import type {
  CampusUnit,
  CreditLedgerItem,
  NoteCard as NoteItem,
  NotificationItem,
  UserProfile,
} from '@/lib/types';

type DeptItem = { id: number; name: string; unit_id: number | null };

const LEDGER_REASON: Record<string, string> = {
  signup: 'Kayıt Hoşgeldin Bonusu',
  upload_bonus: 'Not Onay Bonusu',
  earn_download: 'Not İndirme Kazancı',
  purchase: 'Not Satın Alma',
};

export default function ProfilPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [myNotes, setMyNotes] = useState<NoteItem[]>([]);
  const [purchases, setPurchases] = useState<NoteItem[]>([]);
  const [bookmarks, setBookmarks] = useState<NoteItem[]>([]);
  const [ledger, setLedger] = useState<CreditLedgerItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [units, setUnits] = useState<CampusUnit[]>([]);
  const [depts, setDepts] = useState<DeptItem[]>([]);

  const [tab, setTab] = useState<'my' | 'purchases' | 'bookmarks' | 'ledger' | 'notifs'>('my');
  const [fullName, setFullName] = useState('');
  const [unitId, setUnitId] = useState<string>('');
  const [deptId, setDeptId] = useState<string>('');
  const [saveMsg, setSaveMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch('/api/profile', { cache: 'no-store' });
    if (r.status === 401) {
      location.href = '/giris';
      return;
    }
    const d = await r.json();
    setUser(d.user);
    setFullName(d.user?.full_name ?? '');
    setUnitId(d.user?.unit_id ? String(d.user.unit_id) : '');
    setDeptId(d.user?.dept_id ? String(d.user.dept_id) : '');
    setMyNotes(d.myNotes ?? []);
    setPurchases(d.purchases ?? []);
    setBookmarks(d.bookmarks ?? []);
    setLedger(d.ledger ?? []);
    setNotifications(d.notifications ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    fetch('/api/catalog?kind=unit&all=1')
      .then((r) => r.json())
      .then((d) => setUnits(d.items ?? []))
      .catch(() => {});
  }, [load]);

  useEffect(() => {
    const p = new URLSearchParams({ kind: 'dept', all: '1' });
    if (unitId) p.set('unit', unitId);
    fetch(`/api/catalog?${p}`)
      .then((r) => r.json())
      .then((d) => setDepts(d.items ?? []))
      .catch(() => {});
  }, [unitId]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaveMsg('');
    const r = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: fullName,
        unit_id: unitId ? Number(unitId) : null,
        dept_id: deptId ? Number(deptId) : null,
      }),
    });
    const d = await r.json();
    if (r.ok) {
      setUser(d.user);
      setSaveMsg('Profil bilgilerin güncellendi.');
      window.dispatchEvent(new Event('kp-auth-change'));
    } else {
      setSaveMsg(d.error || 'Güncellenemedi.');
    }
  }

  async function deletePending(id: number) {
    if (!confirm('Bu notu silmek istediğine emin misin?')) return;
    const r = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    if (r.ok) {
      setMyNotes((prev) => prev.filter((n) => n.id !== id));
    }
  }

  async function markAllRead() {
    await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'read_notifications' }),
    });
    setNotifications((p) => p.map((n) => ({ ...n, is_read: 1 })));
    window.dispatchEvent(new Event('kp-auth-change'));
  }

  if (loading || !user) {
    return <main className="mx-auto max-w-4xl px-4 py-8 text-sm text-slate-500">Yükleniyor…</main>;
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      {/* Üst Öğrenci Kartı */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
              {user.univ_name} {user.student_no ? `· Öğrenci No: ${user.student_no}` : ''}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {user.full_name || user.email}
            </h1>
            <p className="text-xs text-slate-500">
              {user.email}
              {user.unit_name ? ` · ${user.unit_name}` : ''}
              {user.dept_name ? ` · ${user.dept_name}` : ''}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">Kredi Bakiyen</p>
            <p className="text-2xl font-bold text-amber-950">{user.credits} Kredi</p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ad Soyad"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <select
            value={unitId}
            onChange={(e) => {
              setUnitId(e.target.value);
              setDeptId('');
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          >
            <option value="">Fakülte / MYO Seç</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <select
            value={deptId}
            onChange={(e) => setDeptId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          >
            <option value="">Bölüm / Program Seç</option>
            {depts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            Bilgileri Kaydet
          </button>
        </form>
        {saveMsg && <p className="mt-2 text-xs font-medium text-emerald-700">{saveMsg}</p>}
      </section>

      {/* Sekmeler */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ['my', `Yüklediklerim (${myNotes.length})`],
            ['purchases', `İndirdiklerim (${purchases.length})`],
            ['bookmarks', `Kaydedilenler (${bookmarks.length})`],
            ['ledger', `Kredi Hareketleri (${ledger.length})`],
            ['notifs', `Bildirimler (${notifications.filter((n) => !n.is_read).length})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => {
              setTab(k);
              if (k === 'notifs' && notifications.some((n) => !n.is_read)) markAllRead();
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === k
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* İçerik */}
      <section className="mt-4 space-y-3">
        {tab === 'my' && (
          <>
            {myNotes.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
                Henüz not yüklemedin. <Link href="/yukle" className="font-semibold text-slate-900 underline">Not yükle (+2 kredi)</Link>
              </div>
            )}
            {myNotes.map((n) => (
              <div key={n.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        n.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-800'
                          : n.status === 'pending'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-rose-50 text-rose-800'
                      }`}
                    >
                      {n.status === 'approved' ? 'Yayında' : n.status === 'pending' ? 'Onay Bekliyor' : 'Reddedildi'}
                    </span>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900">{n.title}</h3>
                    <p className="text-xs text-slate-500">
                      {n.courses?.code} · {n.price_credits} kredi · {n.download_count} indirme
                    </p>
                    {n.reject_reason && (
                      <p className="mt-1 text-xs text-rose-600">Gerekçe: {n.reject_reason}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/not/${n.id}`} className="rounded-lg border px-3 py-1.5 text-xs font-medium">
                      Görüntüle
                    </Link>
                    {n.status !== 'approved' && (
                      <button
                        onClick={() => deletePending(n.id)}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'purchases' && (
          <>
            {purchases.length === 0 && (
              <p className="rounded-2xl border border-dashed bg-white p-6 text-center text-xs text-slate-500">
                Henüz indirdiğin bir not yok.
              </p>
            )}
            {purchases.map((n) => (
              <NoteCard key={n.id} n={n} />
            ))}
          </>
        )}

        {tab === 'bookmarks' && (
          <>
            {bookmarks.length === 0 && (
              <p className="rounded-2xl border border-dashed bg-white p-6 text-center text-xs text-slate-500">
                Kaydettiğin not bulunmuyor.
              </p>
            )}
            {bookmarks.map((n) => (
              <NoteCard key={n.id} n={n} />
            ))}
          </>
        )}

        {tab === 'ledger' && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {ledger.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500">Henüz işlem kaydı yok.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {ledger.map((l) => (
                  <li key={l.id} className="flex items-center justify-between px-4 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{LEDGER_REASON[l.reason] ?? l.reason}</p>
                      {l.note_title && <p className="text-slate-500">{l.note_title}</p>}
                    </div>
                    <span className={`font-bold ${l.delta >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {l.delta >= 0 ? `+${l.delta}` : l.delta} kredi
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === 'notifs' && (
          <div className="space-y-2">
            {notifications.length === 0 && (
              <p className="rounded-2xl border border-dashed bg-white p-6 text-center text-xs text-slate-500">
                Bildirim yok.
              </p>
            )}
            {notifications.map((nf) => (
              <div
                key={nf.id}
                className={`rounded-2xl border p-4 text-xs ${
                  nf.is_read ? 'border-slate-200 bg-white' : 'border-emerald-200 bg-emerald-50/50'
                }`}
              >
                <p className="font-semibold text-slate-900">{nf.title}</p>
                <p className="mt-1 text-slate-600">{nf.body}</p>
                {nf.link && (
                  <Link href={nf.link} className="mt-2 inline-block font-semibold text-slate-900 underline">
                    İncele →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
