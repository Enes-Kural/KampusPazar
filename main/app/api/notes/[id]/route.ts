import { NextRequest, NextResponse } from 'next/server';
import { AppError, deleteOwnNote, getNoteDetail } from '@/lib/repo';
import { requireUser } from '@/lib/session';
import { signedUrl } from '@/lib/storage';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireUser();
    const { id } = await params;
    const detail = await getNoteDetail(+id, me.univ_id, me.id);
    if (!detail || (detail.status !== 'approved' && detail.owner_id !== me.id && !me.is_mod)) {
      return NextResponse.json({ error: 'Not bulunamadı.' }, { status: 404 });
    }

    const previewUrl = detail.preview_path ? signedUrl(detail.preview_path, 300) : null;
    return NextResponse.json({ note: detail, previewUrl });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message }, { status: err.status ?? 401 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireUser();
    const { id } = await params;
    await deleteOwnNote(me.id, +id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message }, { status: err.status ?? 400 });
  }
}
