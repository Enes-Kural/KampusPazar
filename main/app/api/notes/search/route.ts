import { NextRequest, NextResponse } from 'next/server';
import { ensureGumushaneCatalog } from '@/lib/gumushane';
import { searchNotes } from '@/lib/repo';
import { currentUser } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const defaultUnivId = await ensureGumushaneCatalog();
  const me = await currentUser();
  const univId = me?.univ_id ?? defaultUnivId;

  const s = req.nextUrl.searchParams;
  const num = (k: string) => {
    const v = s.get(k);
    if (!v) return undefined;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const res = await searchNotes({
    univId,
    userId: me?.id,
    q: s.get('q') ?? undefined,
    unit: num('unit'),
    dept: num('dept'),
    course: num('course'),
    instructor: num('instructor'),
    term: s.get('term') ?? undefined,
    noteType: s.get('type') ?? undefined,
    sort: (s.get('sort') as any) ?? 'new',
    cursor: s.get('cursor') ?? undefined,
    limit: num('limit'),
  });

  return NextResponse.json(res, { headers: { 'Cache-Control': 'private, max-age=15' } });
}
