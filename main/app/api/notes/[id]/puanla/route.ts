import { NextRequest, NextResponse } from 'next/server';
import { AppError, rateNote } from '@/lib/repo';
import { requireUser } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireUser();
    const { id } = await params;
    const { score, comment } = await req.json();
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      return NextResponse.json({ error: 'Puan 1-5 arasında olmalı.' }, { status: 400 });
    }
    await rateNote(me.id, +id, score, typeof comment === 'string' ? comment : null);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json(
      { error: err.code === 'PURCHASE_REQUIRED' ? 'Puanlamak için önce notu indirmelisin.' : 'Puanlanamadı.' },
      { status: err.status ?? 400 },
    );
  }
}
