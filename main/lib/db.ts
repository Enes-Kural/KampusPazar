import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Pool, types, type PoolClient } from 'pg';

// Yerel mod: node:sqlite yerleşik, bağımlılık ve ağ isteği yok -> sıfır dış maliyet.
const DIR = process.env.KP_DATA_DIR ?? join(process.cwd(), '..', '.data');

declare global { var __kpdb: DatabaseSync | undefined; }

function open() {
  mkdirSync(DIR, { recursive: true });
  const db = new DatabaseSync(join(DIR, 'kampus.db'));
  db.exec(`
    pragma journal_mode = WAL;
    pragma synchronous = NORMAL;
    pragma foreign_keys = ON;
    pragma busy_timeout = 5000;
    pragma cache_size = -12000;
  `);
  migrate(db);
  return db;
}

export function getDb(): DatabaseSync {
  return (globalThis.__kpdb ??= open());
}

function hasColumn(db: DatabaseSync, table: string, col: string): boolean {
  const rows = db.prepare(`pragma table_info(${table})`).all() as Array<{ name: string }>;
  return rows.some((r) => r.name === col);
}

function ensureColumn(db: DatabaseSync, table: string, col: string, definition: string) {
  if (!hasColumn(db, table, col)) {
    db.exec(`alter table ${table} add column ${col} ${definition}`);
  }
}

function migrate(db: DatabaseSync) {
  db.exec(`
create table if not exists universities (
  id integer primary key,
  name text not null,
  email_domain text not null unique
);

create table if not exists campus_units (
  id integer primary key,
  univ_id integer not null references universities(id),
  name text not null,
  unit_type text not null default 'fakulte' check (unit_type in ('fakulte','myo','yuksekokul','enstitu')),
  campus_location text,
  unique (univ_id, name)
);

create table if not exists departments (
  id integer primary key,
  univ_id integer not null references universities(id),
  unit_id integer references campus_units(id),
  name text not null,
  unique (univ_id, name)
);

create table if not exists instructors (
  id integer primary key,
  univ_id integer not null references universities(id),
  name text not null,
  unique (univ_id, name)
);

create table if not exists courses (
  id integer primary key,
  dept_id integer not null references departments(id),
  code text not null,
  name text not null,
  unique (dept_id, code)
);

create table if not exists users (
  id integer primary key,
  email text not null unique,
  univ_id integer not null references universities(id),
  dept_id integer references departments(id),
  full_name text,
  credits integer not null default 5 check (credits >= 0),
  is_verified integer not null default 0,
  is_mod integer not null default 0,
  created_at text not null default (datetime('now'))
);

create table if not exists privacy_notice_acceptances (
  user_id integer not null references users(id),
  notice_version text not null,
  accepted_at text not null default (datetime('now')),
  primary key (user_id, notice_version)
) without rowid;

create table if not exists notes (
  id integer primary key,
  owner_id integer not null references users(id),
  univ_id integer not null references universities(id),
  dept_id integer not null references departments(id),
  course_id integer not null references courses(id),
  instructor_id integer references instructors(id),
  title text not null,
  term text,
  page_count integer,
  price_credits integer not null default 1 check (price_credits between 0 and 10),
  file_path text not null,
  preview_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reject_reason text,
  is_handwritten integer not null default 1,
  copyright_ack integer not null default 0,
  download_count integer not null default 0,
  rating_sum integer not null default 0,
  rating_count integer not null default 0,
  created_at text not null default (datetime('now'))
);

create index if not exists notes_browse  on notes (univ_id, status, created_at desc, id);
create index if not exists notes_course  on notes (univ_id, status, course_id, created_at desc);
create index if not exists notes_dept    on notes (univ_id, status, dept_id, created_at desc);
create index if not exists notes_instr   on notes (univ_id, status, instructor_id, created_at desc);
create index if not exists notes_pending on notes (status, created_at) where status = 'pending';
create index if not exists notes_owner   on notes (owner_id, created_at desc);

create table if not exists note_purchases (
  user_id integer not null references users(id),
  note_id integer not null references notes(id),
  credits integer not null,
  created_at text not null default (datetime('now')),
  primary key (user_id, note_id)
) without rowid;

create table if not exists bookmarks (
  user_id integer not null references users(id),
  note_id integer not null references notes(id),
  created_at text not null default (datetime('now')),
  primary key (user_id, note_id)
) without rowid;

create table if not exists credit_ledger (
  id integer primary key,
  user_id integer not null references users(id),
  delta integer not null,
  reason text not null,
  note_id integer,
  created_at text not null default (datetime('now'))
);
create index if not exists ledger_user on credit_ledger (user_id, id desc);

create table if not exists ratings (
  user_id integer not null references users(id),
  note_id integer not null references notes(id),
  score integer not null check (score between 1 and 5),
  primary key (user_id, note_id)
) without rowid;

create table if not exists reports (
  id integer primary key,
  note_id integer not null references notes(id),
  user_id integer not null references users(id),
  reason text not null,
  detail text,
  resolved integer not null default 0,
  created_at text not null default (datetime('now'))
);

create table if not exists notifications (
  id integer primary key,
  user_id integer not null references users(id),
  title text not null,
  body text not null,
  link text,
  is_read integer not null default 0,
  created_at text not null default (datetime('now'))
);
create index if not exists notif_user on notifications (user_id, is_read, id desc);

create table if not exists campus_posts (
  id integer primary key,
  univ_id integer not null references universities(id),
  owner_id integer not null references users(id),
  category text not null check (category in ('etkinlikler','kulupler','yemekhane','kayip-esya','calisma-gruplari','duyurular')),
  title text not null,
  description text not null,
  details text not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reject_reason text,
  created_at text not null default (datetime('now')),
  published_at text
);
create index if not exists campus_posts_browse on campus_posts (univ_id, category, status, published_at desc, id desc);
create index if not exists campus_posts_pending on campus_posts (univ_id, status, created_at desc) where status = 'pending';

create table if not exists campus_post_participants (
  post_id integer not null references campus_posts(id) on delete cascade,
  user_id integer not null references users(id),
  created_at text not null default (datetime('now')),
  primary key (post_id, user_id)
) without rowid;
create index if not exists campus_participants_user on campus_post_participants (user_id, post_id);

create virtual table if not exists notes_fts using fts5(
  title, course, instructor, term, tokenize='unicode61 remove_diacritics 2'
);

create table if not exists kv (k text primary key, v text) without rowid;
  `);

  // Güvenli şema yükseltmeleri (mevcut DB verilerini korur)
  ensureColumn(db, 'universities', 'short_name', 'text');
  ensureColumn(db, 'universities', 'alt_domains', 'text');
  ensureColumn(db, 'universities', 'city', 'text');

  ensureColumn(db, 'departments', 'unit_id', 'integer references campus_units(id)');

  ensureColumn(db, 'users', 'student_no', 'text');
  ensureColumn(db, 'users', 'unit_id', 'integer references campus_units(id)');
  ensureColumn(db, 'users', 'updated_at', "text");

  ensureColumn(db, 'notes', 'unit_id', 'integer references campus_units(id)');
  ensureColumn(db, 'notes', 'note_type', "text not null default 'el_yazisi'");
  ensureColumn(db, 'notes', 'description', 'text');

  ensureColumn(db, 'ratings', 'comment', 'text');
  ensureColumn(db, 'ratings', 'created_at', "text");

  ensureColumn(db, 'reports', 'resolution_note', 'text');
  ensureColumn(db, 'reports', 'resolved_by', 'integer references users(id)');
  ensureColumn(db, 'reports', 'resolved_at', 'text');

  db.exec(`
    create index if not exists depts_unit on departments (univ_id, unit_id, name);
    create index if not exists notes_unit on notes (univ_id, status, unit_id, created_at desc);
    create index if not exists notes_type on notes (univ_id, status, note_type, created_at desc);
    create index if not exists reports_open on reports (resolved, created_at desc);
  `);

  // Eğer eski notes_fts tablosu content='' (contentless) olarak oluşturulmuşsa standart FTS5'e geçir
  const ftsMeta = db
    .prepare("select sql from sqlite_master where type='table' and name='notes_fts'")
    .get() as { sql?: string } | undefined;
  if (ftsMeta?.sql && ftsMeta.sql.includes("content=''")) {
    db.exec(`
      drop table notes_fts;
      create virtual table notes_fts using fts5(
        title, course, instructor, term, tokenize='unicode61 remove_diacritics 2'
      );
      insert into notes_fts(rowid, title, course, instructor, term)
      select n.id, n.title, c.code || ' ' || c.name, coalesce(i.name, ''), coalesce(n.term, '')
        from notes n
        join courses c on c.id = n.course_id
        left join instructors i on i.id = n.instructor_id
       where n.status = 'approved';
    `);
  }
}

const stmts = new Map<string, ReturnType<DatabaseSync['prepare']>>();
const localTxStorage = new AsyncLocalStorage<boolean>();
const pgTxStorage = new AsyncLocalStorage<PoolClient>();
let localQueue = Promise.resolve();
let pool: Pool | undefined;

types.setTypeParser(20, (value) => Number(value));

export function isRemoteDatabase(): boolean {
  if (process.env.SUPABASE_DATABASE_URL?.trim()) return true;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SUPABASE_DATABASE_URL yapılandırılmamış.');
  }
  return false;
}

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.SUPABASE_DATABASE_URL?.trim();
    if (!connectionString) throw new Error('SUPABASE_DATABASE_URL yapılandırılmamış.');
    pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 30_000 });
    pool.on('error', (error) => console.error('Supabase database connection failed.', error));
  }
  return pool;
}

function toPostgresSql(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

async function withLocalLock<T>(fn: () => T): Promise<T> {
  if (localTxStorage.getStore()) return fn();
  const previous = localQueue;
  let release!: () => void;
  localQueue = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try {
    return await fn();
  } finally {
    release();
  }
}

type RunResult = { changes: number; lastInsertRowid?: number };

export function q(sql: string) {
  const getStatement = async () => withLocalLock(() => {
      let stmt = stmts.get(sql);
      if (!stmt) {
        stmt = getDb().prepare(sql);
        stmts.set(sql, stmt);
      }
      return stmt;
    });

  return {
    async all(...args: unknown[]): Promise<unknown[]> {
      if (isRemoteDatabase()) {
        const result = await (pgTxStorage.getStore() ?? getPool()).query(toPostgresSql(sql), args);
        return result.rows;
      }
      const stmt = await getStatement();
      return withLocalLock(() => stmt.all(...(args as SQLInputValue[])));
    },
    async get(...args: unknown[]): Promise<unknown> {
      if (isRemoteDatabase()) {
        const result = await (pgTxStorage.getStore() ?? getPool()).query(toPostgresSql(sql), args);
        return result.rows[0];
      }
      const stmt = await getStatement();
      return withLocalLock(() => stmt.get(...(args as SQLInputValue[])));
    },
    async run(...args: unknown[]): Promise<RunResult> {
      if (isRemoteDatabase()) {
        const result = await (pgTxStorage.getStore() ?? getPool()).query(toPostgresSql(sql), args);
        return {
          changes: result.rowCount ?? 0,
          lastInsertRowid: result.rows[0]?.id === undefined ? undefined : Number(result.rows[0].id),
        };
      }
      const stmt = await getStatement();
      return withLocalLock(() => {
        if (/\breturning\b/i.test(sql)) {
          const row = stmt.get(...(args as SQLInputValue[])) as { id?: number | bigint } | undefined;
          return {
            changes: row ? 1 : 0,
            lastInsertRowid: row?.id === undefined ? undefined : Number(row.id),
          };
        }
        const result = stmt.run(...(args as SQLInputValue[]));
        return {
          changes: Number(result.changes),
          lastInsertRowid: Number(result.lastInsertRowid),
        };
      });
    },
  };
}

export async function tx<T>(fn: () => T | Promise<T>): Promise<T> {
  if (isRemoteDatabase()) {
    const client = await getPool().connect();
    try {
      await client.query('begin');
      const result = await pgTxStorage.run(client, fn);
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  return withLocalLock(async () => {
    const db = getDb();
    db.exec('begin immediate');
    try {
      const result = await localTxStorage.run(true, fn);
      db.exec('commit');
      return result;
    } catch (error) {
      db.exec('rollback');
      throw error;
    }
  });
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
  if (globalThis.__kpdb) {
    globalThis.__kpdb.close();
    globalThis.__kpdb = undefined;
  }
}

export async function ftsSync(noteId: number) {
  if (isRemoteDatabase()) return;
  const row = await q(`
    select n.id, n.title, n.term, c.code || ' ' || c.name as course,
           coalesce(i.name,'') as instructor
      from notes n join courses c on c.id = n.course_id
      left join instructors i on i.id = n.instructor_id
     where n.id = ?`).get(noteId) as any;
  if (!row) return;
  await q('delete from notes_fts where rowid = ?').run(noteId);
  await q('insert into notes_fts(rowid,title,course,instructor,term) values (?,?,?,?,?)')
    .run(noteId, row.title, row.course, row.instructor, row.term ?? '');
}

export async function ftsRemove(noteId: number) {
  if (isRemoteDatabase()) return;
  await q('delete from notes_fts where rowid = ?').run(noteId);
}
