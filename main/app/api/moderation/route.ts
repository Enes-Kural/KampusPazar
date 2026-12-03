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
import { decideCampusPost, pendingCampusPosts } from '@/lib/campus';
import { requireUser } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  const me = await requireUser().catch(() => null);
  if (!me?.is_mod) return NextResponse.json({ error: 'Yetkin yok.' }, { status: 403 });
  return NextResponse.json({
    items: await pendingNotes(),
    reports: await listReports(),
    campusPosts: await pendingCampusPosts(me.univ_id),
    stats: await getModStats(me.univ_id),
  });
}

export async function POST(req: NextRequest) {
  try {
    const me = await requireUser();
    const { id, action, reason, reportId, campusPostId } = await req.json();

    if (action === 'approve') {
      await approveNote(me.id, +id);
    } else if (action === 'reject') {
      await rejectNote(me.id, +id, reason ?? 'Kurallara uymuyor.');
    } else if (action === 'approve_campus_post' || action === 'reject_campus_post') {
      const postId = Number(campusPostId);
      if (!Number.isSafeInteger(postId) || postId <= 0) {
        return NextResponse.json({ error: 'İçerik numarası geçersiz.' }, { status: 400 });
      }
      await decideCampusPost(postId, me, action === 'approve_campus_post' ? 'approve' : 'reject', reason);
    } else if (action === 'dismiss_report') {
      await resolveReport(me.id, +reportId, 'dismiss', reason);
    } else if (action === 'remove_reported_note') {
      await resolveReport(me.id, +reportId, 'remove_note', reason);
    } else {
      return NextResponse.json({ error: 'Geçersiz işlem.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message || 'İşlem reddedildi.' }, { status: err.status ?? 403 });
  }
}
