import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { ensureGumushaneCatalog } from '@/lib/gumushane';

export const runtime = 'nodejs';

export async function GET() {
  const univId = await ensureGumushaneCatalog();
  const units = (await q('select count(*) c from campus_units where univ_id=?').get(univId) as any).c;
  const depts = (await q('select count(*) c from departments where univ_id=?').get(univId) as any).c;
  const courses = (await q(`select count(*) c from courses c join departments d on d.id=c.dept_id where d.univ_id=?`).get(univId) as any).c;
  return NextResponse.json({
    ok: true,
    service: 'kampus-pazar-api',
    university: 'Gümüşhane Üniversitesi',
    domain: 'ogr.gumushane.edu.tr',
    catalog: { units, depts, courses },
  });
}
