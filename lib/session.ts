import { cookies, headers } from 'next/headers';
import { createHmac, timingSafeEqual, randomInt } from 'node:crypto';
import { q, tx } from './db';
import { domainOf, isEduTr, parseStudentEmail } from './edu';
import { ensureGumushaneCatalog } from './gumushane';
import { PRIVACY_NOTICE_VERSION } from './privacy';
import { AppError } from './repo';
import type { UserProfile } from './types';

const SECRET = process.env.KP_SECRET ?? 'dev-only-secret-change-me';
const COOKIE = 'kp_session';
const TOKEN_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30;

const sign = (v: string) => createHmac('sha256', SECRET).update(v).digest('base64url');

export function createSessionToken(userId: number): string {
  const body = `${userId}.${Date.now()}`;
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const i = raw.lastIndexOf('.');
  if (i <= 0) return null;
  const body = raw.slice(0, i);
  const mac = raw.slice(i + 1);
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const [uidStr, tsStr] = body.split('.');
  const uid = Number(uidStr);
  const ts = Number(tsStr);
  if (!Number.isInteger(uid) || uid <= 0 || !Number.isFinite(ts)) return null;
  if (ts > Date.now() + 5 * 60_000) return null;
  if (Date.now() - ts > TOKEN_MAX_AGE_MS) return null;
  return uid;
}

export async function setSession(userId: number): Promise<string> {
  const token = createSessionToken(userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return token;
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

/** Hem Authorization: Bearer <token> (mobil) hem kp_session çerezini (web) okur. */
export async function currentUser(): Promise<UserProfile | null> {
  ensureGumushaneCatalog();
  let token: string | undefined;
  try {
    const h = await headers();
    const auth = h.get('authorization');
    if (auth && auth.toLowerCase().startsWith('bearer ')) {
      token = auth.slice(7).trim();
    }
  } catch {
    // Statik render sırasında headers() kullanılamazsa cookie'ye düşer.
  }

  if (!token) {
    try {
      token = (await cookies()).get(COOKIE)?.value;
    } catch {
      return null;
    }
  }

  const id = verifySessionToken(token);
  if (!id) return null;

  const row = q(`
    select u.id, u.email, u.student_no, u.full_name, u.univ_id, un.name as univ_name,
           u.unit_id, cu.name as unit_name, u.dept_id, d.name as dept_name,
           u.credits, u.is_verified, u.is_mod,
           (select count(*) from notifications n where n.user_id = u.id and n.is_read = 0) as unread_notifications
      from users u
      join universities un on un.id = u.univ_id
      left join campus_units cu on cu.id = u.unit_id
      left join departments d on d.id = u.dept_id
     where u.id = ?
  `).get(id) as any;

  if (!row) return null;
  return {
    ...row,
    is_verified: !!row.is_verified,
    is_mod: !!row.is_mod,
    unread_notifications: Number(row.unread_notifications ?? 0),
  };
}

export async function requireUser(): Promise<UserProfile> {
  const u = await currentUser();
  if (!u) throw new AppError('AUTH_REQUIRED', 401, 'Giriş yapmalısın.');
  return u;
}

function findUniversityByDomain(domain: string) {
  ensureGumushaneCatalog();
  const exact = q('select id, name from universities where email_domain=?').get(domain) as any;
  if (exact) return exact;
  const all = q('select id, name, alt_domains from universities where alt_domains is not null').all() as any[];
  for (const row of all) {
    const alts = String(row.alt_domains ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (alts.includes(domain)) return row;
  }
  return null;
}

/** Tek kullanımlık öğrenci doğrulama kodu: yalnızca .edu.tr adresleri kabul edilir. */
export function requestOtp(email: string, noticeAccepted: unknown) {
  if (noticeAccepted !== true) {
    throw new AppError('PRIVACY_NOTICE_REQUIRED', 409, 'Devam etmek için güncel KVKK aydınlatma metnini okuyup onaylamalısın.');
  }

  const e = email.trim().toLowerCase();
  if (!isEduTr(e)) {
    throw new AppError('EDU_TR_REQUIRED', 400, 'Yalnızca .edu.tr uzantılı üniversite e-postası kabul edilir.');
  }

  const domain = domainOf(e);
  const univ = findUniversityByDomain(domain);
  if (!univ) {
    throw new AppError(
      'UNIV_NOT_FOUND',
      400,
      'Bu üniversite henüz kayıtlı değil. Gümüşhane Üniversitesi için @ogr.gumushane.edu.tr kullan.',
    );
  }

  const existingRow = q('select v from kv where k=?').get(`otp:${e}`) as any;
  if (existingRow) {
    try {
      const prev = JSON.parse(existingRow.v);
      if (prev.lastSent && Date.now() - prev.lastSent < 15_000) {
        throw new AppError('OTP_COOLDOWN', 429, 'Yeni kod istemek için lütfen 15 saniye bekle.');
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
    }
  }

  const code = String(randomInt(100000, 999999));
  q('insert into kv(k,v) values(?,?) on conflict(k) do update set v=excluded.v').run(
    `otp:${e}`,
    JSON.stringify({ code, exp: Date.now() + 10 * 60_000, attempts: 0, lastSent: Date.now() }),
  );

  return {
    code,
    univId: univ.id as number,
    univName: univ.name as string,
    parsed: parseStudentEmail(e),
  };
}

export function discardOtp(email: string) {
  q('delete from kv where k=?').run(`otp:${email.trim().toLowerCase()}`);
}

export function verifyOtp(email: string, code: string, noticeAccepted: unknown) {
  if (noticeAccepted !== true) {
    throw new AppError('PRIVACY_NOTICE_REQUIRED', 409, 'Güncel KVKK aydınlatma metni onayı gerekli.');
  }

  const e = email.trim().toLowerCase();
  const cleanCode = String(code).trim();
  const row = q('select v from kv where k=?').get(`otp:${e}`) as any;
  if (!row) throw new AppError('OTP_NOT_FOUND', 400, 'Doğrulama kodu bulunamadı. Önce kod iste.');

  const data = JSON.parse(row.v) as { code: string; exp: number; attempts?: number; lastSent?: number };
  if (Date.now() > data.exp) {
    q('delete from kv where k=?').run(`otp:${e}`);
    throw new AppError('OTP_EXPIRED', 400, 'Kodun süresi doldu. Yeni kod iste.');
  }
  if (cleanCode !== data.code) {
    const attempts = (data.attempts ?? 0) + 1;
    if (attempts >= 5) {
      q('delete from kv where k=?').run(`otp:${e}`);
      throw new AppError('OTP_TOO_MANY_ATTEMPTS', 400, 'Çok fazla hatalı deneme. Yeni kod iste.');
    }
    q('insert into kv(k,v) values(?,?) on conflict(k) do update set v=excluded.v').run(
      `otp:${e}`,
      JSON.stringify({ ...data, attempts }),
    );
    throw new AppError('OTP_INVALID', 400, `Kod hatalı (${5 - attempts} deneme hakkı kaldı).`);
  }

  const parsed = parseStudentEmail(e);

  return tx(() => {
    q('delete from kv where k=?').run(`otp:${e}`);
    const existing = q('select id, student_no from users where email=?').get(e) as any;
    if (existing) {
      q("update users set is_verified=1, student_no=coalesce(student_no, ?), updated_at=datetime('now') where id=?")
        .run(parsed.studentNo, existing.id);
      q('insert or ignore into privacy_notice_acceptances(user_id, notice_version) values(?, ?)').run(
        existing.id,
        PRIVACY_NOTICE_VERSION,
      );
      return existing.id as number;
    }

    const univ = findUniversityByDomain(domainOf(e));
    if (!univ) throw new AppError('UNIV_NOT_FOUND', 400, 'Üniversite bulunamadı.');

    const r = q(
      'insert into users(email, student_no, univ_id, is_verified, credits) values(?, ?, ?, 1, 5)',
    ).run(e, parsed.studentNo, univ.id);
    const id = Number(r.lastInsertRowid);
    q('insert into privacy_notice_acceptances(user_id, notice_version) values(?, ?)').run(
      id,
      PRIVACY_NOTICE_VERSION,
    );
    q("insert into credit_ledger(user_id,delta,reason) values(?,5,'signup')").run(id);
    q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
      id,
      'Kampüs Pazar’a Hoş Geldin!',
      'Gümüşhane Üniversitesi öğrenci hesabın doğrulandı. Başlangıç için +5 kredi hesabına tanımlandı.',
      '/ara',
    );
    return id;
  });
}
