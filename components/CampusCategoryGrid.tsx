import Link from 'next/link';
import { CAMPUS_CATEGORIES } from '@/lib/campus-categories';
import CampusIcon from './CampusIcon';

export default function CampusCategoryGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {CAMPUS_CATEGORIES.map((category) => (
        <Link
          key={category.slug}
          href={category.href ?? `/kampus/${category.slug}`}
          className="group rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-[0_8px_24px_rgba(20,43,36,.035)] transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_14px_30px_rgba(20,43,36,.08)] sm:p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#eef7f2] text-[#173b35] transition group-hover:bg-[#dcff68]">
              <CampusIcon name={category.icon} className="h-5 w-5" />
            </span>
            <span
              className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                category.status === 'active'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              {category.status === 'active' ? 'Yayında' : 'Yakında'}
            </span>
          </div>
          <h3 className="mt-4 text-sm font-bold text-[#173b35] sm:text-base">{category.title}</h3>
          <p className="mt-1.5 min-h-10 text-xs leading-5 text-slate-500">{category.description}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-800 transition group-hover:gap-2">
            {category.status === 'active' ? 'Keşfet' : 'Önizlemeyi gör'}
            <span aria-hidden="true">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
