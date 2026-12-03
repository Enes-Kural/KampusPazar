import { NextRequest, NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { ensureGumushaneCatalog } from '@/lib/gumushane';
import { currentUser } from '@/lib/session';

export const runtime = 'nodejs';

/** Fakülte/MYO, bölüm, ders ve hoca kataloğu. Herkese açık birim listesi + girişli kullanıcıya tam katalog. */
export async function GET(req: NextRequest) {
  const defaultUnivId = await ensureGumushaneCatalog();
  const me = await currentUser();
  const univId = me?.univ_id ?? defaultUnivId;

  const s = req.nextUrl.searchParams;
  const kind = s.get('kind');
  const rawQ = (s.get('q') ?? '').trim();
  const like = `%${rawQ}%`;
  const unit = s.get('unit') ? +s.get('unit')! : null;
  const dept = s.get('dept') ? +s.get('dept')! : null;
  const all = s.get('all') === '1';
  const limit = all ? 200 : 15;

  let items: unknown[] = [];

  if (kind === 'unit') {
    items = await q(`
      select cu.id, cu.name, cu.unit_type, cu.campus_location,
             (select count(*) from departments d where d.unit_id = cu.id) as dept_count
        from campus_units cu
       where cu.univ_id = ? and cu.name like ?
       order by case cu.unit_type when 'myo' then 1 when 'fakulte' then 2 else 3 end, cu.name
       limit ?
    `).all(univId, like, limit);
  } else if (kind === 'dept') {
    items = await q(`
      select d.id, d.name, d.unit_id, cu.name as unit_name, cu.unit_type
        from departments d
        left join campus_units cu on cu.id = d.unit_id
       where d.univ_id = ?
         and d.unit_id = coalesce(?, d.unit_id)
         and d.name like ?
       order by d.name
       limit ?
    `).all(univId, unit, like, limit);
  } else if (kind === 'course') {
    items = await q(`
      select c.id, c.code, c.name, c.dept_id, d.name as dept_name
        from courses c
        join departments d on d.id = c.dept_id
       where d.univ_id = ?
         and c.dept_id = coalesce(?, c.dept_id)
         and d.unit_id = coalesce(?, d.unit_id)
         and (c.code like ? or c.name like ?)
       order by c.code
       limit ?
    `).all(univId, dept, unit, like, like, limit);
  } else if (kind === 'instructor') {
    items = await q(`
      select id, name
        from instructors
       where univ_id = ? and name like ?
       order by name
       limit ?
    `).all(univId, like, limit);
  } else {
    // Özet katalog: tüm fakülte & MYO birimleri
    const units = await q(`
      select cu.id, cu.name, cu.unit_type, cu.campus_location,
             (select count(*) from departments d where d.unit_id = cu.id) as dept_count
        from campus_units cu
       where cu.univ_id = ?
       order by case cu.unit_type when 'myo' then 1 when 'fakulte' then 2 else 3 end, cu.name
    `).all(univId);
    return NextResponse.json({ units }, { headers: { 'Cache-Control': 'private, max-age=300' } });
  }

  return NextResponse.json({ items }, { headers: { 'Cache-Control': 'private, max-age=300' } });
}
