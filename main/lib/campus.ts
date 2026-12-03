import { q, tx } from './db';
import { AppError } from './repo';

export const CAMPUS_MODULES = [
  'etkinlikler',
  'kulupler',
  'yemekhane',
  'kayip-esya',
  'calisma-gruplari',
  'duyurular',
] as const;

export type CampusModule = (typeof CAMPUS_MODULES)[number];

const STUDENT_MODULES = new Set<CampusModule>([
  'etkinlikler',
  'kulupler',
  'kayip-esya',
  'calisma-gruplari',
]);
const MODERATOR_MODULES = new Set<CampusModule>(['yemekhane', 'duyurular']);
const PARTICIPATION_MODULES = new Set<CampusModule>([
  'etkinlikler',
  'kulupler',
  'calisma-gruplari',
]);

type CampusPostInput = {
  category: unknown;
  title: unknown;
  description: unknown;
  details: unknown;
};

type CampusUser = {
  id: number;
  univ_id: number;
  is_verified: boolean;
  is_mod: boolean;
};

function isCampusModule(value: unknown): value is CampusModule {
  return typeof value === 'string' && CAMPUS_MODULES.includes(value as CampusModule);
}

function requiredText(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string') {
    throw new AppError('INVALID_CAMPUS_POST', 400, `${label} alanı gerekli.`);
  }
  const text = value.trim();
  if (!text || text.length > maxLength) {
    throw new AppError('INVALID_CAMPUS_POST', 400, `${label} alanı boş olamaz ve ${maxLength} karakteri aşamaz.`);
  }
  return text;
}

function optionalText(value: unknown, label: string, maxLength: number): string {
  if (value === undefined || value === null || value === '') return '';
  return requiredText(value, label, maxLength);
}

function requireDate(value: unknown, label: string): string {
  const date = requiredText(value, label, 40);
  if (Number.isNaN(Date.parse(date))) {
    throw new AppError('INVALID_CAMPUS_POST', 400, `${label} geçerli bir tarih olmalı.`);
  }
  return date;
}

function parseDetails(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new AppError('INVALID_CAMPUS_POST', 400, 'İlan ayrıntıları geçersiz.');
  }
  return value as Record<string, unknown>;
}

function currentCampusDate(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul' }).format(new Date());
}

function validateDetails(category: CampusModule, raw: unknown): Record<string, string> {
  const value = parseDetails(raw);
  switch (category) {
    case 'etkinlikler':
      return {
        startsAt: requireDate(value.startsAt, 'Etkinlik tarihi'),
        location: requiredText(value.location, 'Konum', 120),
      };
    case 'kulupler':
      return {
        meeting: optionalText(value.meeting, 'Buluşma bilgisi', 160),
      };
    case 'yemekhane':
      return {
        serviceDate: requireDate(value.serviceDate, 'Menü tarihi'),
        meals: requiredText(value.meals, 'Menü içeriği', 2000),
      };
    case 'kayip-esya': {
      if (value.kind !== 'lost' && value.kind !== 'found') {
        throw new AppError('INVALID_CAMPUS_POST', 400, 'Kayıp eşya türünü seç.');
      }
      return {
        kind: value.kind,
        date: requireDate(value.date, 'Tarih'),
        location: requiredText(value.location, 'Bulunduğu/kaybolduğu yer', 120),
      };
    }
    case 'calisma-gruplari': {
      if (value.mode !== 'in_person' && value.mode !== 'online') {
        throw new AppError('INVALID_CAMPUS_POST', 400, 'Çalışma biçimini seç.');
      }
      return {
        course: requiredText(value.course, 'Ders', 100),
        startsAt: requireDate(value.startsAt, 'Buluşma tarihi'),
        mode: value.mode,
        location: requiredText(value.location, 'Konum veya çevrim içi buluşma bilgisi', 120),
      };
    }
    case 'duyurular':
      return {
        expiresAt: value.expiresAt ? requireDate(value.expiresAt, 'Yayın bitiş tarihi') : '',
      };
  }
}

export async function listCampusPosts(univId: number, category: CampusModule, userId?: number) {
  const rows = await q(`
    select p.id, p.category, p.title, p.description, p.details, p.created_at, p.published_at,
           (select count(*) from campus_post_participants cp where cp.post_id = p.id) as participant_count,
           case when cast(? as bigint) is null then false else exists(
             select 1 from campus_post_participants cp where cp.post_id = p.id and cp.user_id = ?
           ) end as is_participating
      from campus_posts p
     where p.univ_id = ? and p.category = ? and p.status = 'approved'
       and (p.category != 'yemekhane' or json_extract(p.details, '$.serviceDate') >= ?)
       and (p.category != 'duyurular' or json_extract(p.details, '$.expiresAt') = ''
            or json_extract(p.details, '$.expiresAt') >= ?)
     order by coalesce(p.published_at, p.created_at) desc, p.id desc
     limit 100
  `).all(userId ?? null, userId ?? null, univId, category, currentCampusDate(), currentCampusDate()) as Array<{
    id: number;
    category: CampusModule;
    title: string;
    description: string;
    details: string;
    created_at: string;
    published_at: string | null;
    participant_count: number;
    is_participating: number;
  }>;

  return rows.map((row) => ({
    ...row,
    details: JSON.parse(row.details) as Record<string, string>,
    participant_count: Number(row.participant_count),
    is_participating: Boolean(row.is_participating),
  }));
}

export async function createCampusPost(input: CampusPostInput, user: CampusUser) {
  if (!user.is_verified) {
    throw new AppError('VERIFIED_STUDENT_REQUIRED', 403, 'Bu içerik için doğrulanmış öğrenci hesabı gerekli.');
  }
  if (!isCampusModule(input.category)) {
    throw new AppError('INVALID_CAMPUS_MODULE', 400, 'Geçersiz kampüs menüsü.');
  }

  const category = input.category;
  if (MODERATOR_MODULES.has(category) && !user.is_mod) {
    throw new AppError('MODERATOR_REQUIRED', 403, 'Bu içerikleri yalnızca moderatörler yayınlayabilir.');
  }
  if (!MODERATOR_MODULES.has(category) && !STUDENT_MODULES.has(category)) {
    throw new AppError('INVALID_CAMPUS_MODULE', 400, 'Bu menüde içerik oluşturulamıyor.');
  }

  const title = requiredText(input.title, 'Başlık', 120);
  const description = requiredText(input.description, 'Açıklama', 3000);
  const details = validateDetails(category, input.details);
  const status = user.is_mod ? 'approved' : 'pending';

  const result = await q(`
    insert into campus_posts(univ_id, owner_id, category, title, description, details, status, published_at)
    values(?, ?, ?, ?, ?, ?, ?, case when ? = 'approved' then datetime('now') else null end)
    returning id
  `).run(
    user.univ_id,
    user.id,
    category,
    title,
    description,
    JSON.stringify(details),
    status,
    status,
  );

  return { id: Number(result.lastInsertRowid), status };
}

export async function toggleCampusParticipation(postId: number, user: CampusUser) {
  if (!user.is_verified) {
    throw new AppError('VERIFIED_STUDENT_REQUIRED', 403, 'Katılmak için doğrulanmış öğrenci hesabı gerekli.');
  }

  return tx(async () => {
    const post = await q('select id, univ_id, category, status from campus_posts where id=?').get(postId) as
      | { id: number; univ_id: number; category: CampusModule; status: string }
      | undefined;
    if (!post || post.univ_id !== user.univ_id || post.status !== 'approved') {
      throw new AppError('CAMPUS_POST_NOT_FOUND', 404, 'İçerik bulunamadı.');
    }
    if (!PARTICIPATION_MODULES.has(post.category)) {
      throw new AppError('PARTICIPATION_UNAVAILABLE', 400, 'Bu içerik için katılım kaydı yok.');
    }

    const existing = await q('select 1 from campus_post_participants where post_id=? and user_id=?')
      .get(postId, user.id);
    if (existing) {
      await q('delete from campus_post_participants where post_id=? and user_id=?').run(postId, user.id);
    } else {
      await q('insert into campus_post_participants(post_id, user_id) values(?, ?)').run(postId, user.id);
    }
    const count = await q('select count(*) as count from campus_post_participants where post_id=?').get(postId) as {
      count: number;
    };
    return { participating: !existing, participantCount: Number(count.count) };
  });
}

export async function pendingCampusPosts(univId: number) {
  const rows = await q(`
    select p.id, p.category, p.title, p.description, p.details, p.created_at,
           u.email as owner_email
      from campus_posts p join users u on u.id = p.owner_id
     where p.univ_id = ? and p.status = 'pending'
     order by p.created_at asc, p.id asc
  `).all(univId) as Array<{
    id: number;
    category: CampusModule;
    title: string;
    description: string;
    details: string;
    created_at: string;
    owner_email: string;
  }>;
  return rows.map((row) => ({ ...row, details: JSON.parse(row.details) as Record<string, string> }));
}

export async function decideCampusPost(
  postId: number,
  moderator: CampusUser,
  action: 'approve' | 'reject',
  reason?: unknown,
) {
  if (!moderator.is_mod) {
    throw new AppError('MODERATOR_REQUIRED', 403, 'Yetkin yok.');
  }

  const rejectReason =
    action === 'reject' ? optionalText(reason, 'Ret gerekçesi', 300) || 'Kurallara uymuyor.' : null;

  return tx(async () => {
    const post = await q(`
      select id, owner_id, category, title, status
        from campus_posts where id=? and univ_id=?
    `).get(postId, moderator.univ_id) as
      | { id: number; owner_id: number; category: CampusModule; title: string; status: string }
      | undefined;
    if (!post || post.status !== 'pending') {
      throw new AppError('CAMPUS_POST_NOT_PENDING', 404, 'Onay bekleyen içerik bulunamadı.');
    }

    if (action === 'approve') {
      await q("update campus_posts set status='approved', reject_reason=null, published_at=datetime('now') where id=?")
        .run(postId);
      await q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
        post.owner_id,
        'Kampüs içeriğin yayınlandı',
        `"${post.title}" içeriğin onaylandı.`,
        `/kampus/${post.category}`,
      );
    } else {
      await q("update campus_posts set status='rejected', reject_reason=? where id=?").run(rejectReason, postId);
      await q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
        post.owner_id,
        'Kampüs içeriğin onaylanmadı',
        `"${post.title}" içeriğin yayınlanmadı. ${rejectReason}`,
        `/kampus/${post.category}`,
      );
    }

    return { ok: true };
  });
}
