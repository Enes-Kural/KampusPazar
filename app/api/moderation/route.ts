import { NextRequest, NextResponse } from 'next/server';
import {
  AppError,
  approveNote,
  getModStats,
  listReports,
  pendingNotes,
  rejectNote,
  resolveReport,
} from '@/lib/repo';
import { requireUser } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  const me = await requireUser().catch(() => null);
  if (!me?.is_mod) return NextResponse.json({ error: 'Yetkin yok.' }, { status: 403 });
  return NextResponse.json({
    items: pendingNotes(),
    reports: listReports(),
    stats: getModStats(me.univ_id),
  });
}

export async function POST(req: NextRequest) {
  try {
    const me = await requireUser();
    const { id, action, reason, reportId } = await req.json();

    if (action === 'approve') {
      approveNote(me.id, +id);
    } else if (action === 'reject') {
      rejectNote(me.id, +id, reason ?? 'Kurallara uymuyor.');
    } else if (action === 'dismiss_report') {
      resolveReport(me.id, +reportId, 'dismiss', reason);
    } else if (action === 'remove_reported_note') {
      resolveReport(me.id, +reportId, 'remove_note', reason);
    } else {
      return NextResponse.json({ error: 'Geçersiz işlem.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message || 'İşlem reddedildi.' }, { status: err.status ?? 403 });
  }
}
