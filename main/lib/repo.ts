import { q, tx, ftsSync, ftsRemove, isRemoteDatabase } from './db.ts';
import { PAGE_SIZE, type NoteDetail, type NoteStatus } from './types.ts';

export class AppError extends Error {
  code: string;
  status: number;
  constructor(code: string, status = 400, msg?: string) {
    super(msg ?? code);
    this.code = code;
    this.status = status;
  }
}

const CARD = `
  n.id, n.title, n.description, n.note_type, n.term, n.page_count, n.price_credits,
  n.download_count, n.rating_sum, n.rating_count, n.created_at, n.status, n.reject_reason,
  c.id as course_id, c.code as course_code, c.name as course_name,
  i.id as instructor_id, i.name as instructor_name,
  d.id as dept_id, d.name as dept_name,
  cu.id as unit_id, cu.name as unit_name, cu.unit_type as unit_type
`;

const JOINS = `
  from notes n
  join courses c on c.id = n.course_id
  join departments d on d.id = n.dept_id
  left join campus_units cu on cu.id = coalesce(n.unit_id, d.unit_id)
  left join instructors i on i.id = n.instructor_id
`;

export type SearchArgs = {
  univId: number;
  userId?: number;
  q?: string;
  unit?: number;
  dept?: number;
  course?: number;
  instructor?: number;
  term?: string;
  noteType?: string;
  sort?: 'new' | 'top' | 'rated' | 'cheap' | 'free';
  cursor?: string;
  limit?: number;
};

/** FTS5 söz dizimi hatalarını önlemek için kullanıcı girdisinden güvenli token üretir. */
function buildFtsQuery(raw: string): string | null {
  const normalized = raw.replace(/([a-zA-ZçğıöşüÇĞİÖŞÜ])-(\d)/g, '$1$2');
  const tokens = normalized.match(/[\p{L}\p{N}]+/gu);
  if (!tokens || tokens.length === 0) return null;
  return tokens.map((t) => `${t}*`).join(' ');
}

const shape = (r: any, bookmarkedSet?: Set<number>) => ({
  id: r.id,
  title: r.title,
  description: r.description ?? null,
  note_type: r.note_type ?? 'el_yazisi',
  term: r.term,
  page_count: r.page_count,
  price_credits: r.price_credits,
  download_count: r.download_count,
  rating_sum: r.rating_sum,
  rating_count: r.rating_count,
  created_at: r.created_at,
  status: r.status as NoteStatus,
  reject_reason: r.reject_reason ?? null,
  courses: r.course_code ? { id: r.course_id, code: r.course_code, name: r.course_name } : null,
  instructors: r.instructor_name ? { id: r.instructor_id, name: r.instructor_name } : null,
  departments: r.dept_name ? { id: r.dept_id, name: r.dept_name } : null,
  units: r.unit_name ? { id: r.unit_id, name: r.unit_name, unit_type: r.unit_type } : null,
  is_bookmarked: bookmarkedSet ? bookmarkedSet.has(r.id) : false,
});

/** Keyset sayfalama + FTS5 + MYO/Fakülte filtresi. */
export async function searchNotes(a: SearchArgs) {
  const limit = Math.min(Math.max(a.limit ?? PAGE_SIZE, 1), 50);
  const w: string[] = ['n.univ_id = ?', "n.status = 'approved'"];
  const p: any[] = [a.univId];

  if (a.course) {
    w.push('n.course_id = ?');
    p.push(a.course);
  } else if (a.dept) {
    w.push('n.dept_id = ?');
    p.push(a.dept);
  } else if (a.unit) {
    w.push('coalesce(n.unit_id, d.unit_id) = ?');
    p.push(a.unit);
  }

  if (a.instructor) {
    w.push('n.instructor_id = ?');
    p.push(a.instructor);
  }
  if (a.term) {
    w.push('n.term = ?');
    p.push(a.term);
  }
  if (a.noteType) {
    w.push('n.note_type = ?');
    p.push(a.noteType);
  }
  if (a.sort === 'free') {
    w.push('n.price_credits = 0');
  }

  let src = JOINS;
  const fts = a.q?.trim() ? buildFtsQuery(a.q.trim()) : null;
  if (fts) {
    if (isRemoteDatabase()) {
      w.unshift(
        `to_tsvector('simple', concat_ws(' ', n.title, c.code, c.name, coalesce(i.name, ''), coalesce(n.term, ''))) @@ to_tsquery('simple', ?)`,
      );
    } else {
      src = `
        from notes_fts f
        join notes n on n.id = f.rowid
        join courses c on c.id = n.course_id
        join departments d on d.id = n.dept_id
        left join campus_units cu on cu.id = coalesce(n.unit_id, d.unit_id)
        left join instructors i on i.id = n.instructor_id
      `;
      w.unshift('notes_fts match ?');
    }
    p.unshift(fts);
  }

  let order = 'n.created_at desc, n.id desc';
  const useCursor = !a.sort || a.sort === 'new';
  if (a.sort === 'top') {
    order = 'n.download_count desc, n.id desc';
  } else if (a.sort === 'rated') {
    order =
      '(case when n.rating_count = 0 then 0 else cast(n.rating_sum as real) / n.rating_count end) desc, n.rating_count desc, n.id desc';
  } else if (a.sort === 'cheap') {
    order = 'n.price_credits asc, n.download_count desc, n.id desc';
  } else if (a.sort === 'free') {
    order = 'n.created_at desc, n.id desc';
  }

  if (useCursor && a.cursor) {
    const [t, i] = a.cursor.split('|');
    if (t && i && Number.isFinite(+i)) {
      w.push('(n.created_at, n.id) < (?, ?)');
      p.push(t, +i);
    }
  }

  const rows = await q(`select ${CARD} ${src} where ${w.join(' and ')} order by ${order} limit ?`)
    .all(...p, limit) as any[];

  let bookmarkedSet: Set<number> | undefined;
  if (a.userId && rows.length > 0) {
    const bRows = await q('select note_id from bookmarks where user_id=?').all(a.userId) as { note_id: number }[];
    bookmarkedSet = new Set(bRows.map((b) => b.note_id));
  }

  const last = rows.at(-1);
  return {
    items: rows.map((r) => shape(r, bookmarkedSet)),
    next: useCursor && rows.length === limit && last ? `${last.created_at}|${last.id}` : null,
  };
}

function maskOwnerLabel(email: string, fullName: string | null, studentNo: string | null): string {
  if (fullName?.trim()) return fullName.trim();
  if (studentNo) return `GÜ Öğrenci ••••${studentNo.slice(-4)}`;
  const local = email.split('@')[0] ?? 'ogrenci';
  return `${local.slice(0, 3)}•••`;
}

export async function getNote(id: number, univId: number) {
  const r = await q(`select ${CARD}, n.preview_path, n.owner_id ${JOINS} where n.id = ? and n.univ_id = ?`)
    .get(id, univId) as any;
  if (!r) return null;
  return {
    ...shape(r),
    preview_path: r.preview_path as string | null,
    owner_id: r.owner_id as number,
    status: r.status as NoteStatus,
  };
}

export async function getNoteDetail(id: number, univId: number, userId: number): Promise<NoteDetail | null> {
  const r = await q(`
    select ${CARD}, n.preview_path, n.owner_id, n.is_handwritten,
           u.email as owner_email, u.full_name as owner_name, u.student_no as owner_student_no
      ${JOINS}
      join users u on u.id = n.owner_id
     where n.id = ? and n.univ_id = ?
  `).get(id, univId) as any;
  if (!r) return null;

  const isBookmarked = !!await q('select 1 from bookmarks where user_id=? and note_id=?').get(userId, id);
  const hasPurchasedFlag = await hasPurchased(userId, id);
  const myRatingRow = await q('select score from ratings where user_id=? and note_id=?').get(userId, id) as any;

  const reviewRows = await q(`
    select r.user_id, r.score, r.comment, coalesce(r.created_at, '') as created_at,
           u.email, u.full_name, u.student_no
      from ratings r
      join users u on u.id = r.user_id
     where r.note_id = ?
     order by r.created_at desc, r.user_id desc
     limit 20
  `).all(id) as any[];

  return {
    ...shape(r),
    is_bookmarked: isBookmarked,
    preview_path: r.preview_path,
    owner_id: r.owner_id,
    status: r.status,
    is_handwritten: r.is_handwritten,
    owner_label: maskOwnerLabel(r.owner_email, r.owner_name, r.owner_student_no),
    has_purchased: hasPurchasedFlag,
    is_owner: r.owner_id === userId,
    my_rating: myRatingRow ? Number(myRatingRow.score) : null,
    reviews: reviewRows.map((rv) => ({
      user_id: rv.user_id,
      score: rv.score,
      comment: rv.comment ?? null,
      created_at: rv.created_at,
      author_label: maskOwnerLabel(rv.email, rv.full_name, rv.student_no),
    })),
  };
}

/** Kredi düş + yükleyene kazandır + satın alma kaydı: tek transaction, çift harcama imkânsız. */
export async function purchaseNote(userId: number, noteId: number) {
  return tx(async () => {
    const owned = await q('select 1 from note_purchases where user_id=? and note_id=?').get(userId, noteId);
    const n = await q(`select owner_id, price_credits, file_path, status, title from notes where id=?`).get(noteId) as any;
    if (!n) throw new AppError('NOTE_NOT_AVAILABLE', 404);

    if (owned || n.owner_id === userId) {
      const { credits } = await q('select credits from users where id=?').get(userId) as any;
      return { file_path: n.file_path, credits_left: credits, charged: 0 };
    }
    if (n.status !== 'approved') throw new AppError('NOTE_NOT_AVAILABLE', 404);

    const upd = await q('update users set credits = credits - ? where id = ? and credits >= ?')
      .run(n.price_credits, userId, n.price_credits);
    if (upd.changes === 0) throw new AppError('INSUFFICIENT_CREDITS', 402);

    await q('update users set credits = credits + ? where id = ?').run(n.price_credits, n.owner_id);
    await q('insert into note_purchases(user_id,note_id,credits) values(?,?,?)').run(userId, noteId, n.price_credits);
    await q('insert into credit_ledger(user_id,delta,reason,note_id) values(?,?,?,?)')
      .run(userId, -n.price_credits, 'purchase', noteId);
    await q('insert into credit_ledger(user_id,delta,reason,note_id) values(?,?,?,?)')
      .run(n.owner_id, n.price_credits, 'earn_download', noteId);
    await q('update notes set download_count = download_count + 1 where id = ?').run(noteId);

    if (n.price_credits > 0) {
      await q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
        n.owner_id,
        'Notun indirildi!',
        `"${n.title}" notun indirildi ve hesabına +${n.price_credits} kredi eklendi.`,
        `/not/${noteId}`,
      );
    }

    const { credits } = await q('select credits from users where id=?').get(userId) as any;
    return { file_path: n.file_path, credits_left: credits, charged: n.price_credits };
  });
}

export async function createNote(i: {
  ownerId: number;
  univId: number;
  unitId?: number | null;
  deptId: number;
  courseId: number;
  instructorId?: number | null;
  title: string;
  description?: string | null;
  noteType?: string | null;
  term?: string | null;
  price: number;
  filePath: string;
  previewPath?: string | null;
  pageCount?: number | null;
  isHandwritten: boolean;
}) {
  return tx(async () => {
    const dept = await q('select id, univ_id, unit_id from departments where id=?').get(i.deptId) as any;
    if (!dept || dept.univ_id !== i.univId) {
      throw new AppError('INVALID_DEPT', 400, 'Seçilen bölüm geçersiz.');
    }
    const course = await q('select id, dept_id from courses where id=?').get(i.courseId) as any;
    if (!course || course.dept_id !== i.deptId) {
      throw new AppError('INVALID_COURSE', 400, 'Seçilen ders bölümle eşleşmiyor.');
    }
    if (i.instructorId) {
      const instructor = await q('select id from instructors where id=? and univ_id=?')
        .get(i.instructorId, i.univId);
      if (!instructor) throw new AppError('INVALID_INSTRUCTOR', 400, 'Seçilen öğretim üyesi geçersiz.');
    }
    if (i.unitId) {
      const unit = await q('select id from campus_units where id=? and univ_id=?')
        .get(i.unitId, i.univId);
      if (!unit) throw new AppError('INVALID_UNIT', 400, 'Seçilen birim geçersiz.');
    }

    let resolvedUnitId = i.unitId ?? null;
    if (!resolvedUnitId) {
      const d = await q('select unit_id from departments where id=?').get(i.deptId) as any;
      resolvedUnitId = d?.unit_id ?? null;
    }

    const r = await q(`
      insert into notes
        (owner_id, univ_id, unit_id, dept_id, course_id, instructor_id, title, description, note_type,
         term, price_credits, file_path, preview_path, page_count, is_handwritten, copyright_ack, status)
      values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'pending')
      returning id
    `).run(
      i.ownerId,
      i.univId,
      resolvedUnitId,
      i.deptId,
      i.courseId,
      i.instructorId ?? null,
      i.title,
      i.description ?? null,
      i.noteType || 'el_yazisi',
      i.term ?? null,
      i.price,
      i.filePath,
      i.previewPath ?? null,
      i.pageCount ?? null,
      i.isHandwritten ? 1 : 0,
    );
    const id = Number(r.lastInsertRowid);
    await ftsSync(id);
    return id;
  });
}

export const UPLOAD_BONUS = 2;

export async function approveNote(modId: number, noteId: number) {
  return tx(async () => {
    const mod = await q('select is_mod from users where id=?').get(modId) as any;
    if (!mod?.is_mod) throw new AppError('FORBIDDEN', 403);
    const r = await q("update notes set status='approved', reject_reason=null where id=? and status<>'approved'").run(noteId);
    if (r.changes === 0) return false;
    const note = await q('select owner_id, title from notes where id=?').get(noteId) as any;
    await q('update users set credits = credits + ? where id = ?').run(UPLOAD_BONUS, note.owner_id);
    await q('insert into credit_ledger(user_id,delta,reason,note_id) values(?,?,?,?)')
      .run(note.owner_id, UPLOAD_BONUS, 'upload_bonus', noteId);
    await q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
      note.owner_id,
      'Notun onaylandı (+2 kredi)',
      `"${note.title}" notun moderasyon onayından geçti ve yayına alındı.`,
      `/not/${noteId}`,
    );
    await ftsSync(noteId);
    return true;
  });
}

export async function rejectNote(modId: number, noteId: number, reason: string) {
  return tx(async () => {
    const mod = await q('select is_mod from users where id=?').get(modId) as any;
    if (!mod?.is_mod) throw new AppError('FORBIDDEN', 403);
    const note = await q('select owner_id, title from notes where id=?').get(noteId) as any;
    if (!note) throw new AppError('NOT_FOUND', 404);
    await q("update notes set status='rejected', reject_reason=? where id=?").run(reason, noteId);
    await ftsRemove(noteId);
    await q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
      note.owner_id,
      'Notun reddedildi',
      `"${note.title}" notun yayına alınmadı. Gerekçe: ${reason}`,
      '/profil',
    );
  });
}

export async function rateNote(userId: number, noteId: number, score: number, comment?: string | null) {
  return tx(async () => {
    const bought = await q('select 1 from note_purchases where user_id=? and note_id=?').get(userId, noteId);
    if (!bought) throw new AppError('PURCHASE_REQUIRED', 403);
    const cleanComment = comment ? comment.trim().slice(0, 300) : null;
    const old = await q('select score from ratings where user_id=? and note_id=?').get(userId, noteId) as any;
    await q(`
      insert into ratings(user_id, note_id, score, comment, created_at)
      values(?, ?, ?, ?, datetime('now'))
      on conflict(user_id, note_id) do update set
        score = excluded.score,
        comment = coalesce(excluded.comment, ratings.comment),
        created_at = datetime('now')
    `).run(userId, noteId, score, cleanComment);
    if (old) await q('update notes set rating_sum = rating_sum - ? + ? where id=?').run(old.score, score, noteId);
    else await q('update notes set rating_sum = rating_sum + ?, rating_count = rating_count + 1 where id=?').run(score, noteId);
  });
}

export async function toggleBookmark(userId: number, noteId: number): Promise<boolean> {
  return tx(async () => {
    const note = await q('select status from notes where id=?').get(noteId) as any;
    if (!note) throw new AppError('NOT_FOUND', 404, 'Not bulunamadı.');
    if (note.status !== 'approved') throw new AppError('NOTE_NOT_AVAILABLE', 404, 'Not yayında değil.');
    const exists = await q('select 1 from bookmarks where user_id=? and note_id=?').get(userId, noteId);
    if (exists) {
      await q('delete from bookmarks where user_id=? and note_id=?').run(userId, noteId);
      return false;
    }
    await q('insert into bookmarks(user_id, note_id) values(?, ?)').run(userId, noteId);
    return true;
  });
}

export async function createReport(userId: number, noteId: number, reason: string, detail?: string | null) {
  return tx(async () => {
    const note = await q('select id from notes where id=?').get(noteId);
    if (!note) throw new AppError('NOT_FOUND', 404, 'Not bulunamadı.');
    const existing = await q('select id from reports where note_id=? and user_id=? and resolved=0').get(noteId, userId);
    if (existing) throw new AppError('ALREADY_REPORTED', 409, 'Bu not için zaten açık bir bildirimin var.');
    const r = await q('insert into reports(note_id, user_id, reason, detail) values(?, ?, ?, ?) returning id')
      .run(noteId, userId, reason, detail?.trim().slice(0, 400) || null);
    return Number(r.lastInsertRowid);
  });
}

export async function listReports(limit = 30) {
  return await q(`
    select r.id, r.note_id, r.reason, r.detail, r.created_at,
           n.title as note_title, n.status as note_status, c.code as course_code,
           u.email as reporter_email, o.email as owner_email
      from reports r
      join notes n on n.id = r.note_id
      join courses c on c.id = n.course_id
      join users u on u.id = r.user_id
      join users o on o.id = n.owner_id
     where r.resolved = 0
     order by r.created_at desc
     limit ?
  `).all(limit);
}

export async function resolveReport(modId: number, reportId: number, action: 'dismiss' | 'remove_note', noteText?: string) {
  return tx(async () => {
    const mod = await q('select is_mod from users where id=?').get(modId) as any;
    if (!mod?.is_mod) throw new AppError('FORBIDDEN', 403);

    const rep = await q('select id, note_id, user_id from reports where id=?').get(reportId) as any;
    if (!rep) throw new AppError('NOT_FOUND', 404);

    if (action === 'remove_note') {
      const reason = noteText?.trim() || 'Telif / kalite ihlali nedeniyle kaldırıldı.';
      const note = await q('select owner_id, title from notes where id=?').get(rep.note_id) as any;
      await q("update notes set status='rejected', reject_reason=? where id=?").run(reason, rep.note_id);
      await ftsRemove(rep.note_id);
      await q("update reports set resolved=1, resolved_by=?, resolution_note=?, resolved_at=datetime('now') where note_id=? and resolved=0")
        .run(modId, reason, rep.note_id);
      if (note) {
        await q('insert into notifications(user_id,title,body,link) values(?,?,?,?)').run(
          note.owner_id,
          'Notun şikayet üzerine kaldırıldı',
          `"${note.title}" notun inceleme sonucu yayından kaldırıldı. Gerekçe: ${reason}`,
          '/profil',
        );
      }
    } else {
      await q("update reports set resolved=1, resolved_by=?, resolution_note=?, resolved_at=datetime('now') where id=?")
        .run(modId, noteText?.trim() || 'İncelendi, ihlal görülmedi.', reportId);
    }
  });
}

export async function getModStats(univId: number) {
  return {
    pendingNotes: (await q("select count(*) c from notes where status='pending'").get() as any).c,
    approvedNotes: (await q("select count(*) c from notes where univ_id=? and status='approved'").get(univId) as any).c,
    openReports: (await q('select count(*) c from reports where resolved=0').get() as any).c,
    totalUsers: (await q('select count(*) c from users where univ_id=?').get(univId) as any).c,
  };
}

export async function getProfileData(userId: number) {
  const myNotes = await q(`
    select ${CARD} ${JOINS}
     where n.owner_id = ?
     order by n.created_at desc
     limit 50
  `).all(userId) as any[];

  const purchases = await q(`
    select ${CARD}, p.created_at as purchased_at ${JOINS}
      join note_purchases p on p.note_id = n.id
     where p.user_id = ?
     order by p.created_at desc
     limit 50
  `).all(userId) as any[];

  const bookmarks = await q(`
    select ${CARD} ${JOINS}
      join bookmarks b on b.note_id = n.id
     where b.user_id = ? and n.status = 'approved'
     order by b.created_at desc
     limit 50
  `).all(userId) as any[];

  const ledger = await q(`
    select l.id, l.delta, l.reason, l.note_id, l.created_at, n.title as note_title
      from credit_ledger l
      left join notes n on n.id = l.note_id
     where l.user_id = ?
     order by l.id desc
     limit 50
  `).all(userId) as any[];

  const notifications = await q(`
    select id, title, body, link, is_read, created_at
      from notifications
     where user_id = ?
     order by id desc
     limit 30
  `).all(userId) as any[];

  return {
    myNotes: myNotes.map((r) => shape(r)),
    purchases: purchases.map((r) => shape(r)),
    bookmarks: bookmarks.map((r) => shape(r)),
    ledger,
    notifications,
  };
}

export async function updateProfile(
  userId: number,
  univId: number,
  input: { full_name?: string | null; unit_id?: number | null; dept_id?: number | null },
) {
  return tx(async () => {
    let unitId = input.unit_id ?? null;
    const deptId = input.dept_id ?? null;

    if (deptId) {
      const d = await q('select id, unit_id from departments where id=? and univ_id=?').get(deptId, univId) as any;
      if (!d) throw new AppError('INVALID_DEPT', 400, 'Seçilen bölüm geçersiz.');
      if (unitId && unitId !== d.unit_id) {
        throw new AppError('INVALID_UNIT', 400, 'Seçilen birim bölümle eşleşmiyor.');
      }
      unitId = d.unit_id;
    } else if (unitId) {
      const u = await q('select id from campus_units where id=? and univ_id=?').get(unitId, univId);
      if (!u) throw new AppError('INVALID_UNIT', 400, 'Seçilen birim geçersiz.');
    }

    const cleanName = input.full_name !== undefined ? (input.full_name?.trim().slice(0, 80) || null) : undefined;
    if (cleanName !== undefined) {
      await q("update users set full_name=?, unit_id=?, dept_id=?, updated_at=datetime('now') where id=?")
        .run(cleanName, unitId, deptId, userId);
    } else {
      await q("update users set unit_id=?, dept_id=?, updated_at=datetime('now') where id=?")
        .run(unitId, deptId, userId);
    }
  });
}

export async function deleteOwnNote(userId: number, noteId: number) {
  return tx(async () => {
    const n = await q('select owner_id, status from notes where id=?').get(noteId) as any;
    if (!n) throw new AppError('NOT_FOUND', 404, 'Not bulunamadı.');
    if (n.owner_id !== userId) throw new AppError('FORBIDDEN', 403, 'Bu not sana ait değil.');
    if (n.status === 'approved') {
      throw new AppError('CANNOT_DELETE_APPROVED', 400, 'Onaylanmış not doğrudan silinemez; gerekirse moderasyona bildir.');
    }
    await ftsRemove(noteId);
    await q('delete from bookmarks where note_id=?').run(noteId);
    await q('delete from notes where id=?').run(noteId);
  });
}

export async function markNotificationsRead(userId: number) {
  await q('update notifications set is_read=1 where user_id=? and is_read=0').run(userId);
}

export const pendingNotes = async (limit = 30) =>
  await q(`
    select n.id, n.title, n.description, n.note_type, n.term, n.price_credits, n.page_count,
           n.is_handwritten, n.created_at,
           c.code as course_code, c.name as course_name,
           d.name as dept_name, cu.name as unit_name,
           u.email as owner_email
      ${JOINS}
      join users u on u.id = n.owner_id
     where n.status = 'pending'
     order by n.created_at asc
     limit ?
  `).all(limit);

export const hasPurchased = async (userId: number, noteId: number) =>
  !!await q('select 1 from note_purchases where user_id=? and note_id=?').get(userId, noteId);

export const userCredits = async (userId: number) =>
  (await q('select credits from users where id=?').get(userId) as any)?.credits ?? 0;
