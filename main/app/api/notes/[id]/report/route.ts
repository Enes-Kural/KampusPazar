import { NextRequest, NextResponse } from 'next/server';
import { AppError, createReport } from '@/lib/repo';
import { requireUser } from '@/lib/session';

export const runtime = 'nodejs';

const VALID = new Set(['telif', 'kalitesiz', 'alakasiz', 'spam']);

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireUser();
    const { id } = await params;
    const { reason, detail } = await req.json();
    if (!VALID.has(reason)) {
      return NextResponse.json({ error: 'Geçerli bir bildirim nedeni seç.' }, { status: 400 });
    }
    const reportId = await createReport(me.id, +id, reason, typeof detail === 'string' ? detail : null);
    return NextResponse.json({ ok: true, reportId });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message }, { status: err.status ?? 400 });
  }
}
