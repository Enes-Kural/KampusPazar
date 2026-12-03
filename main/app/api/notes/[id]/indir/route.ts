import { NextRequest, NextResponse } from 'next/server';
import { AppError, purchaseNote } from '@/lib/repo';
import { requireUser } from '@/lib/session';
import { signedUrl } from '@/lib/storage';

export const runtime = 'nodejs';

const MSG: Record<string, string> = {
  AUTH_REQUIRED: 'Giriş yapmalısın.',
  NOTE_NOT_AVAILABLE: 'Not yayında değil.',
  OWN_NOTE: 'Bu not zaten senin.',
  INSUFFICIENT_CREDITS: 'Kredin yetersiz. Not yükleyerek kredi kazanabilirsin.',
};

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireUser();
    const { id } = await params;
    const r = await purchaseNote(me.id, +id);
    return NextResponse.json({
      url: `${signedUrl(r.file_path)}&d=1`,
      credits: r.credits_left,
      charged: r.charged,
    });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json(
      { error: MSG[err.code] ?? err.message ?? 'İndirme başarısız.', code: err.code },
      { status: err.status ?? 400 },
    );
  }
}
