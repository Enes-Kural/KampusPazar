'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import CampusIcon from '@/components/CampusIcon';
import type { CampusIconName } from '@/lib/campus-categories';
import type { CampusModule as CampusModuleName } from '@/lib/campus';
import type { UserProfile } from '@/lib/types';

type FieldOption = { value: string; label: string };
type FormField = {
  name: string;
  label: string;
  type: 'text' | 'date' | 'datetime-local' | 'textarea' | 'select';
  required?: boolean;
  placeholder?: string;
  options?: FieldOption[];
};

type CampusPost = {
  id: number;
  category: CampusModuleName;
  title: string;
  description: string;
  details: Record<string, string>;
  created_at: string;
  published_at: string | null;
  participant_count: number;
  is_participating: boolean;
};

const FIELDS: Record<CampusModuleName, FormField[]> = {
  etkinlikler: [
    { name: 'startsAt', label: 'Etkinlik tarihi ve saati', type: 'datetime-local' },
    { name: 'location', label: 'Konum', type: 'text', placeholder: 'Örn. MYO konferans salonu' },
  ],
  kulupler: [
    { name: 'meeting', label: 'Buluşma bilgisi', type: 'text', required: false, placeholder: 'Gün, saat veya iletişim bilgisi' },
  ],
  yemekhane: [
    { name: 'serviceDate', label: 'Menü tarihi', type: 'date' },
    { name: 'meals', label: 'Günün menüsü', type: 'textarea', placeholder: 'Menüde yer alan yemekleri yaz.' },
  ],
  'kayip-esya': [
    {
      name: 'kind',
      label: 'Bildirim türü',
      type: 'select',
      options: [
        { value: 'lost', label: 'Eşyamı kaybettim' },
        { value: 'found', label: 'Bir eşya buldum' },
      ],
    },
    { name: 'date', label: 'Tarih', type: 'date' },
    { name: 'location', label: 'Yer', type: 'text', placeholder: 'Örn. kütüphane giriş katı' },
  ],
  'calisma-gruplari': [
    { name: 'course', label: 'Ders', type: 'text', placeholder: 'Ders adı veya kodu' },
    { name: 'startsAt', label: 'Buluşma tarihi ve saati', type: 'datetime-local' },
    {
      name: 'mode',
      label: 'Çalışma biçimi',
      type: 'select',
      options: [
        { value: 'in_person', label: 'Yüz yüze' },
        { value: 'online', label: 'Çevrim içi' },
      ],
    },
    { name: 'location', label: 'Konum veya çevrim içi buluşma bilgisi', type: 'text' },
  ],
  duyurular: [
    { name: 'expiresAt', label: 'Yayından kalkma tarihi (isteğe bağlı)', type: 'date', required: false },
  ],
};

const MODERATOR_ONLY = new Set<CampusModuleName>(['yemekhane', 'duyurular']);
const PARTICIPATION_LABEL: Partial<Record<CampusModuleName, string>> = {
  etkinlikler: 'Etkinliğe katıl',
  kulupler: 'Kulübe katıl',
  'calisma-gruplari': 'Gruba katıl',
};

function displayDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return value.includes('T')
    ? date.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
    : date.toLocaleDateString('tr-TR', { dateStyle: 'medium' });
}

function detailRows(category: CampusModuleName, details: Record<string, string>) {
  switch (category) {
    case 'etkinlikler':
      return [
        ['Tarih', details.startsAt ? displayDate(details.startsAt) : ''],
        ['Konum', details.location],
      ];
    case 'kulupler':
      return details.meeting ? [['Buluşma', details.meeting]] : [];
    case 'yemekhane':
      return [
        ['Menü tarihi', details.serviceDate ? displayDate(details.serviceDate) : ''],
        ['Menü', details.meals],
      ];
    case 'kayip-esya':
      return [
        ['Bildirim', details.kind === 'found' ? 'Bulunan eşya' : 'Kayıp eşya'],
        ['Tarih', details.date ? displayDate(details.date) : ''],
        ['Yer', details.location],
      ];
    case 'calisma-gruplari':
      return [
        ['Ders', details.course],
        ['Buluşma', details.startsAt ? displayDate(details.startsAt) : ''],
        ['Biçim', details.mode === 'online' ? 'Çevrim içi' : 'Yüz yüze'],
        ['Konum', details.location],
      ];
    case 'duyurular':
      return details.expiresAt ? [['Yayın bitişi', displayDate(details.expiresAt)]] : [];
  }
}

export default function CampusModule({
  category,
  title,
  description,
  icon,
}: {
  category: CampusModuleName;
  title: string;
  description: string;
  icon: CampusIconName;
}) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<CampusPost[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [workingPostId, setWorkingPostId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [authResponse, postsResponse] = await Promise.all([
        fetch('/api/auth', { cache: 'no-store' }),
        fetch(`/api/campus?category=${encodeURIComponent(category)}`, { cache: 'no-store' }),
      ]);
      const [authData, postsData] = await Promise.all([authResponse.json(), postsResponse.json()]);
      if (!authResponse.ok) throw new Error(authData.error ?? 'Oturum bilgisi alınamadı.');
      if (!postsResponse.ok) throw new Error(postsData.error ?? 'Kampüs içerikleri yüklenemedi.');
      setUser(authData.user ?? null);
      setItems(postsData.items ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Kampüs içerikleri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    void load();
  }, [load]);

  async function createPost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    const details = Object.fromEntries(FIELDS[category].map((field) => [field.name, form[field.name] ?? '']));

    try {
      const response = await fetch('/api/campus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, title: form.title, description: form.description, details }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'İçerik gönderilemedi.');
      setMessage(data.status === 'approved' ? 'İçerik yayınlandı.' : 'İçerik moderatör onayına gönderildi.');
      setForm({});
      await load();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'İçerik gönderilemedi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleParticipation(post: CampusPost) {
    setWorkingPostId(post.id);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/campus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'participate', postId: post.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Katılım güncellenemedi.');
      setItems((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                is_participating: data.participating,
                participant_count: data.participantCount,
              }
            : item,
        ),
      );
    } catch (participationError) {
      setError(participationError instanceof Error ? participationError.message : 'Katılım güncellenemedi.');
    } finally {
      setWorkingPostId(null);
    }
  }

  const moderatorOnly = MODERATOR_ONLY.has(category);
  const canCreate = Boolean(user?.is_verified && (!moderatorOnly || user.is_mod));

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12 lg:px-6">
      <Link href="/kampus" className="text-sm font-semibold text-emerald-800 hover:text-emerald-700">
        ← Tüm kampüs menüleri
      </Link>

      <section className="mt-4 rounded-[28px] bg-gradient-to-br from-[#173b35] to-[#285c4d] p-6 text-white shadow-[0_20px_50px_rgba(23,59,53,.15)] sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#dcff68]">
          <CampusIcon name={icon} className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/80">{description}</p>
        <p className="mt-4 text-xs text-emerald-100/70">
          {moderatorOnly
            ? 'Resmî kampüs bilgileri moderatörler tarafından yayınlanır.'
            : 'Öğrenci gönderileri yayınlanmadan önce moderatör onayından geçer.'}
        </p>
      </section>

      {(error || message) && (
        <div
          role="status"
          className={`mt-4 rounded-xl border p-3 text-sm ${
            error
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {error || message}
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.4fr_.8fr]">
        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Gümüşhane Üniversitesi</p>
              <h2 className="mt-1 text-xl font-black text-[#173b35]">Yayındaki içerikler</h2>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500 shadow-sm">
              {items.length}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((item) => (
                <div key={item} className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ))}
            </div>
          ) : items.length ? (
            <div className="space-y-3">
              {items.map((post) => (
                <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-[#173b35]">{post.title}</h3>
                    <time className="text-xs text-slate-400" dateTime={post.published_at ?? post.created_at}>
                      {displayDate(post.published_at ?? post.created_at)}
                    </time>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{post.description}</p>
                  <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                    {detailRows(category, post.details)
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (
                        <div key={label} className="rounded-lg bg-[#f5f8f6] px-3 py-2 text-xs">
                          <dt className="font-semibold text-slate-500">{label}</dt>
                          <dd className="mt-0.5 whitespace-pre-line text-slate-800">{value}</dd>
                        </div>
                      ))}
                  </dl>
                  {PARTICIPATION_LABEL[category] && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-500">{post.participant_count} katılımcı</span>
                      {user?.is_verified ? (
                        <button
                          type="button"
                          disabled={workingPostId === post.id}
                          onClick={() => toggleParticipation(post)}
                          className={`rounded-lg px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 ${
                            post.is_participating
                              ? 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                              : 'bg-[#173b35] text-white hover:bg-[#205147]'
                          }`}
                        >
                          {workingPostId === post.id
                            ? 'Güncelleniyor…'
                            : post.is_participating
                              ? 'Katılımı iptal et'
                              : PARTICIPATION_LABEL[category]}
                        </button>
                      ) : (
                        <Link href="/giris" className="text-xs font-bold text-emerald-800 hover:underline">
                          Katılmak için giriş yap
                        </Link>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-center">
              <p className="text-sm font-semibold text-slate-700">Henüz yayınlanmış içerik yok.</p>
              <p className="mt-1 text-xs text-slate-500">İlk içerik onaylandığında burada görünecek.</p>
            </div>
          )}
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-[#173b35]">
            {moderatorOnly ? 'İçerik yayınla' : 'İçerik öner'}
          </h2>
          {!user ? (
            <p className="mt-2 text-sm leading-6 text-slate-600">
              İçerik göndermek veya etkinliklere katılmak için{' '}
              <Link href="/giris" className="font-bold text-emerald-800 hover:underline">üniversite hesabınla giriş yap</Link>.
            </p>
          ) : !user.is_verified ? (
            <p className="mt-2 text-sm leading-6 text-slate-600">
              İçerik göndermek için önce üniversite e-postanı doğrula.
            </p>
          ) : moderatorOnly && !user.is_mod ? (
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Bu bölümde yalnızca kampüs moderatörleri resmî içerik yayınlayabilir.
            </p>
          ) : (
            <form onSubmit={createPost} className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                {category === 'kulupler' ? 'Kulüp adı' : category === 'kayip-esya' ? 'Eşya' : 'Başlık'}
                <input
                  required
                  maxLength={120}
                  value={form.title ?? ''}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-700"
                  placeholder={category === 'yemekhane' ? 'Örn. Günün menüsü' : ''}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700">
                Açıklama
                <textarea
                  required
                  maxLength={3000}
                  rows={3}
                  value={form.description ?? ''}
                  onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-700"
                  placeholder="Gerekli bilgileri ve ayrıntıları yaz."
                />
              </label>

              {FIELDS[category].map((field) => (
                <label key={field.name} className="block text-xs font-semibold text-slate-700">
                  {field.label}
                  {field.type === 'textarea' ? (
                    <textarea
                      required={field.required !== false}
                      maxLength={2000}
                      rows={4}
                      value={form[field.name] ?? ''}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-700"
                      placeholder={field.placeholder}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      required={field.required !== false}
                      value={form[field.name] ?? ''}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-700"
                    >
                      <option value="">Seç</option>
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required={field.required !== false}
                      maxLength={160}
                      type={field.type}
                      value={form[field.name] ?? ''}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-700"
                      placeholder={field.placeholder}
                    />
                  )}
                </label>
              ))}

              {category === 'kayip-esya' && (
                <p className="text-[11px] leading-5 text-amber-800">
                  Güvenliğin için açıklamaya telefon, e-posta veya öğrenci numarası ekleme.
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#173b35] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#205147] disabled:opacity-50"
              >
                {submitting ? 'Gönderiliyor…' : moderatorOnly ? 'Yayınla' : 'Onaya gönder'}
              </button>
              <p className="text-[11px] leading-5 text-slate-500">
                {moderatorOnly
                  ? 'Yalnızca yetkili moderatörler yayın yapabilir.'
                  : 'Gönderin moderatör tarafından incelendikten sonra yayınlanır.'}
              </p>
            </form>
          )}
        </aside>
      </div>
    </main>
  );
}
