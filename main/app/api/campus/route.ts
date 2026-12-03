import { NextRequest, NextResponse } from 'next/server';
import { CAMPUS_MODULES, createCampusPost, listCampusPosts, toggleCampusParticipation } from '@/lib/campus';
import { ensureGumushaneCatalog } from '@/lib/gumushane';
import { AppError } from '@/lib/repo';
import { currentUser, requireUser } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get('category');
  if (!category || !CAMPUS_MODULES.includes(category as (typeof CAMPUS_MODULES)[number])) {
    return NextResponse.json({ error: 'Geçersiz kampüs menüsü.' }, { status: 400 });
  }

  const me = await currentUser();
  const univId = me?.univ_id ?? (await ensureGumushaneCatalog());
  return NextResponse.json({
    items: await listCampusPosts(univId, category as (typeof CAMPUS_MODULES)[number], me?.id),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const me = await requireUser();
    if (body?.action === 'participate') {
      const postId = Number(body.postId);
      if (!Number.isSafeInteger(postId) || postId <= 0) {
        return NextResponse.json({ error: 'İçerik numarası geçersiz.' }, { status: 400 });
      }
      return NextResponse.json(await toggleCampusParticipation(postId, me));
    }

    const created = await createCampusPost(
      {
        category: body?.category,
        title: body?.title,
        description: body?.description,
        details: body?.details,
      },
      me,
    );
    return NextResponse.json({ ok: true, ...created }, { status: 201 });
  } catch (error) {
    const appError = error as AppError;
    return NextResponse.json(
      { error: appError.message || 'Kampüs içeriği işlenemedi.', code: appError.code },
      { status: appError.status ?? 400 },
    );
  }
}
