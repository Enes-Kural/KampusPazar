import { NextRequest, NextResponse } from 'next/server';
import { AppError, toggleBookmark } from '@/lib/repo';
import { requireUser } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireUser();
    const { id } = await params;
    const bookmarked = await toggleBookmark(me.id, +id);
    return NextResponse.json({ ok: true, bookmarked });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message }, { status: err.status ?? 401 });
  }
}
