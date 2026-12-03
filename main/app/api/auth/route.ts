import { NextRequest, NextResponse } from 'next/server';
import { AppError } from '@/lib/repo';
import { sendVerificationCode } from '@/lib/email';
import {
  clearSession,
  currentUser,
  discardOtp,
  requestOtp,
  setSession,
  verifyOtp,
} from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  const me = await currentUser();
  return NextResponse.json({ user: me });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, code } = body ?? {};

    if (action === 'otp') {
      if (!email || typeof email !== 'string') {
        return NextResponse.json({ error: 'E-posta adresi gerekli.' }, { status: 400 });
      }
      const { code: otp, univName, parsed } = await requestOtp(email, body?.privacyNoticeAccepted);
      try {
        await sendVerificationCode(email.trim().toLowerCase(), otp);
      } catch (error) {
        await discardOtp(email);
        throw error;
      }

      return NextResponse.json({
        ok: true,
        univName,
        studentNo: parsed.studentNo,
        entryYear: parsed.entryYear,
      });
    }

    if (action === 'verify') {
      if (!email || !code) {
        return NextResponse.json({ error: 'E-posta ve 6 haneli kod gerekli.' }, { status: 400 });
      }
      const userId = await verifyOtp(String(email), String(code), body?.privacyNoticeAccepted);
      const token = await setSession(userId);
      const user = await currentUser();
      return NextResponse.json({ ok: true, token, user });
    }

    await clearSession();
    return NextResponse.json({ ok: true });
  } catch (e) {
    const err = e as AppError;
    return NextResponse.json(
      { error: err.message || 'Kimlik doğrulama hatası.', code: err.code },
      { status: err.status ?? 400 },
    );
  }
}
