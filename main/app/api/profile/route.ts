import { NextRequest, NextResponse } from 'next/server';
import {
  AppError,
  getProfileData,
  markNotificationsRead,
  updateProfile,
} from '@/lib/repo';
import { requireUser } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const me = await requireUser();
    const data = await getProfileData(me.id);
    return NextResponse.json({ user: me, ...data });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message }, { status: err.status ?? 401 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const me = await requireUser();
    const body = await req.json();
    if (body?.action === 'read_notifications') {
      await markNotificationsRead(me.id);
      return NextResponse.json({ ok: true });
    }

    await updateProfile(me.id, me.univ_id, {
      full_name: body?.full_name,
      unit_id: body?.unit_id ? Number(body.unit_id) : null,
      dept_id: body?.dept_id ? Number(body.dept_id) : null,
    });
    const updated = await requireUser();
    return NextResponse.json({ ok: true, user: updated });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json({ error: err.message }, { status: err.status ?? 400 });
  }
}
