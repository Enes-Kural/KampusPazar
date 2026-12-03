import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ensureGumushaneCatalog } from '@/lib/gumushane';
import { NOTE_TYPE_LABEL } from '@/lib/edu';
import { getNote, getNoteDetail } from '@/lib/repo';
import { currentUser } from '@/lib/session';
import { signedUrl } from '@/lib/storage';
import { avg } from '@/lib/types';
import IndirButton from '@/components/IndirButton';
import Puanla from '@/components/Puanla';
import BookmarkButton from '@/components/BookmarkButton';
import ReportModal from '@/components/ReportModal';

export default async function NotDetay({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const noteId = +id;
  if (!Number.isFinite(noteId) || noteId <= 0) notFound();

  const me = await currentUser();
  const univId = me?.univ_id ?? (await ensureGumushaneCatalog());

  if (!me) {
    const basic = await getNote(noteId, univId);
    if (!basic || basic.status !== 'approved') notFound();
    return (
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            {basic.units?.name ? `${basic.units.name} · ` : ''}
            {basic.departments?.name ? `${basic.departments.name} · ` : ''}
            {basic.courses?.code} {basic.courses?.name}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">{basic.title}</h1>
          {basic.description && <p className="mt-2 text-sm text-slate-600">{basic.description}</p>}
          <p className="mt-3 text-xs text-slate-500">
            {basic.term ?? 'Güncel'} · {basic.page_count ?? '?'} sayfa · ★ {avg(basic) || '—'} ({basic.rating_count}) ·{' '}
            {basic.download_count} indirme
          </p>

          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-900">
              Önizleme ve indirme için öğrenci doğrulaması gerekli
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              Gümüşhane Üniversitesi <code className="rounded bg-white px-1">@ogr.gumushane.edu.tr</code> adresinle giriş yaparak filigranlı önizlemeyi görebilir ve notu indirebilirsin.
            </p>
            <Link
              href="/giris"
              className="mt-3 inline-block rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Öğrenci Girişi Yap
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const n = await getNoteDetail(noteId, me.univ_id, me.id);
  if (!n || (n.status !== 'approved' && n.owner_id !== me.id && !me.is_mod)) {
    notFound();
  }

  const preview = n.preview_path ? signedUrl(n.preview_path, 300) : null;
  const typeLabel = n.note_type ? NOTE_TYPE_LABEL[n.note_type] ?? 'Ders Notu' : 'Ders Notu';

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {n.units?.name && (
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800 border border-emerald-200">
                {n.units.name}
              </span>
            )}
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">{typeLabel}</span>
            {n.status !== 'approved' && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                Durum: {n.status === 'pending' ? 'Moderasyon Bekliyor' : 'Reddedildi'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <BookmarkButton id={n.id} initial={!!n.is_bookmarked} />
            <ReportModal id={n.id} />
          </div>
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">
          {n.departments?.name ? `${n.departments.name} · ` : ''}
          {n.courses?.code} — {n.courses?.name}
          {n.instructors?.name ? ` · ${n.instructors.name}` : ''}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">{n.title}</h1>
        {n.description && <p className="mt-2 text-sm text-slate-600">{n.description}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span>Paylaşan: <strong className="text-slate-700">{n.owner_label}</strong></span>
          <span>·</span>
          <span>{n.term ?? 'Güncel'}</span>
          <span>·</span>
          <span>{n.page_count ?? '?'} sayfa</span>
          <span>·</span>
          <span>★ {avg(n) || '—'} ({n.rating_count} oy)</span>
          <span>·</span>
          <span>{n.download_count} indirme</span>
        </div>

        <IndirButton id={n.id} price={n.price_credits} bought={n.has_purchased} isOwner={n.is_owner} />
        {n.has_purchased && !n.is_owner && <Puanla id={n.id} initialRating={n.my_rating} />}

        {preview && (
          <div className="mt-6 select-none">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800">Filigranlı Önizleme (İlk 3 Sayfa)</h2>
              <a
                href={preview}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-slate-600 underline"
              >
                Yeni sekmede aç
              </a>
            </div>
            <iframe
              src={`${preview}#toolbar=0`}
              className="h-[68vh] w-full rounded-2xl border border-slate-200 bg-slate-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Önizleme öğrenci numaranla filigranlıdır. Telifli kitap veya slayt görürsen yukarıdan bildir.
            </p>
          </div>
        )}

        {/* Değerlendirmeler */}
        <section className="mt-8 border-t border-slate-100 pt-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Öğrenci Değerlendirmeleri ({n.reviews.length})
          </h2>
          {n.reviews.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">Henüz yazılı yorum yok.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {n.reviews.map((rv, idx) => (
                <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700">{rv.author_label}</span>
                    <span className="text-amber-500">{'★'.repeat(rv.score)}</span>
                  </div>
                  {rv.comment && <p className="mt-1 text-slate-600">{rv.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
