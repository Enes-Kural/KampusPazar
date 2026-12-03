import Link from 'next/link';
import { NOTE_TYPE_LABEL } from '@/lib/edu';
import { avg, type NoteCard as T } from '@/lib/types';

export default function NoteCard({ n }: { n: T }) {
  const isMyo = n.units?.unit_type === 'myo';
  const typeLabel = n.note_type ? NOTE_TYPE_LABEL[n.note_type] ?? 'Ders Notu' : 'Ders Notu';

  return (
    <Link
      href={`/not/${n.id}`}
      className="group block rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(20,43,36,.04)] transition duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_16px_38px_rgba(20,43,36,.08)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {n.units?.name && (
              <span
                className={`rounded-md px-2 py-0.5 font-medium ${
                  isMyo
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                }`}
              >
                {n.units.name}
              </span>
            )}
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">{typeLabel}</span>
          </div>

          <p className="mt-2 truncate text-xs font-medium text-slate-500">
            {n.courses?.code} · {n.courses?.name}
            {n.departments?.name ? ` · ${n.departments.name}` : ''}
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-slate-900 group-hover:text-slate-700">
            {n.title}
          </h3>
          {n.description && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{n.description}</p>
          )}
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
            n.price_credits === 0
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-900 text-white'
          }`}
        >
          {n.price_credits === 0 ? 'Ücretsiz' : `${n.price_credits} kredi`}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <span>{n.term ?? 'Güncel'}</span>
          <span>·</span>
          <span>{n.page_count ?? '?'} sayfa</span>
          {n.instructors?.name && (
            <>
              <span>·</span>
              <span>{n.instructors.name}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <span>★ {avg(n) || '—'} ({n.rating_count})</span>
          <span>·</span>
          <span>{n.download_count} indirme</span>
        </div>
      </div>
    </Link>
  );
}
