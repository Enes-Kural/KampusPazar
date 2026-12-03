-- Kampüs Pazar — Faz 1 şeması (Postgres/Supabase)

create extension if not exists pg_trgm;

-- Kampüs ağı: yalnızca .edu.tr
create table if not exists universities (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  short_name   text,
  email_domain text not null unique check (email_domain like '%.edu.tr'),
  alt_domains  text,
  city         text
);

create table if not exists campus_units (
  id              uuid primary key default gen_random_uuid(),
  univ_id         uuid not null references universities(id) on delete cascade,
  name            text not null,
  unit_type       text not null default 'fakulte' check (unit_type in ('fakulte','myo','yuksekokul','enstitu')),
  campus_location text,
  unique (univ_id, name)
);

create table if not exists departments (
  id       uuid primary key default gen_random_uuid(),
  univ_id  uuid not null references universities(id) on delete cascade,
  unit_id  uuid references campus_units(id) on delete set null,
  name     text not null,
  unique (univ_id, name)
);

create table if not exists instructors (
  id       uuid primary key default gen_random_uuid(),
  univ_id  uuid not null references universities(id) on delete cascade,
  name     text not null,
  unique (univ_id, name)
);

create table if not exists courses (
  id       uuid primary key default gen_random_uuid(),
  dept_id  uuid not null references departments(id) on delete cascade,
  code     text not null,
  name     text not null,
  unique (dept_id, code)
);

create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  univ_id     uuid references universities(id),
  unit_id     uuid references campus_units(id),
  dept_id     uuid references departments(id),
  student_no  text,
  full_name   text,
  credits     int not null default 5 check (credits >= 0),
  is_verified boolean not null default false,  -- .edu.tr doğrulandı
  is_mod      boolean not null default false,
  created_at  timestamptz not null default now()
);

do $$ begin
  create type note_status as enum ('pending','approved','rejected');
exception
  when duplicate_object then null;
end $$;

create table if not exists notes (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references profiles(id) on delete cascade,
  univ_id       uuid not null references universities(id),
  unit_id       uuid references campus_units(id),
  dept_id       uuid not null references departments(id),
  course_id     uuid not null references courses(id),
  instructor_id uuid references instructors(id),
  title         text not null,
  description   text,
  note_type     text not null default 'el_yazisi',
  term          text,                       -- "2024-Guz"
  page_count    int,
  price_credits int  not null default 1 check (price_credits between 0 and 10),
  file_path     text not null,              -- storage: notes/<id>/original.pdf (private)
  preview_path  text,                       -- storage: previews/<id>.pdf (filigranlı)
  status        note_status not null default 'pending',
  reject_reason text,
  is_handwritten boolean not null default true,  -- telif: yalnızca öğrenci/el yazısı
  copyright_ack boolean not null default false,
  download_count int not null default 0,
  rating_sum    int not null default 0,
  rating_count  int not null default 0,
  search_tsv    tsvector,
  created_at    timestamptz not null default now()
);

-- İndeksler: filtreli arama her zaman indeks üzerinden gitsin
create index if not exists notes_browse_idx
  on notes (univ_id, status, course_id, created_at desc);
create index if not exists notes_dept_idx      on notes (univ_id, status, dept_id, created_at desc);
create index if not exists notes_instr_idx     on notes (univ_id, status, instructor_id, created_at desc);
create index if not exists notes_owner_idx     on notes (owner_id, created_at desc);
create index if not exists notes_moderation_idx on notes (status, created_at) where status = 'pending';
create index if not exists notes_tsv_idx       on notes using gin (search_tsv);
create index if not exists courses_code_trgm   on courses using gin (code gin_trgm_ops, name gin_trgm_ops);

create or replace function notes_tsv_update() returns trigger language plpgsql as $$
begin
  new.search_tsv :=
    setweight(to_tsvector('simple', coalesce(new.title,'')), 'A') ||
    setweight(to_tsvector('simple', coalesce(new.term,'')),  'C');
  return new;
end $$;

drop trigger if exists notes_tsv_trg on notes;
create trigger notes_tsv_trg before insert or update of title, term on notes
  for each row execute function notes_tsv_update();

-- Satın alma = indirme hakkı (tek seferlik ödeme)
create table if not exists note_purchases (
  user_id  uuid not null references profiles(id) on delete cascade,
  note_id  uuid not null references notes(id) on delete cascade,
  credits  int  not null,
  created_at timestamptz not null default now(),
  primary key (user_id, note_id)
);

create table if not exists credit_ledger (
  id        bigserial primary key,
  user_id   uuid not null references profiles(id) on delete cascade,
  delta     int  not null,
  reason    text not null,              -- 'purchase','earn_download','upload_bonus','signup'
  note_id   uuid references notes(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists ledger_user_idx on credit_ledger (user_id, created_at desc);

create table if not exists ratings (
  user_id uuid not null references profiles(id) on delete cascade,
  note_id uuid not null references notes(id) on delete cascade,
  score   int not null check (score between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  primary key (user_id, note_id)
);

create table if not exists bookmarks (
  user_id uuid not null references profiles(id) on delete cascade,
  note_id uuid not null references notes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, note_id)
);

create table if not exists notifications (
  id bigserial primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  body text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id       uuid primary key default gen_random_uuid(),
  note_id  uuid not null references notes(id) on delete cascade,
  user_id  uuid not null references profiles(id) on delete cascade,
  reason   text not null,               -- 'telif','kalitesiz','alakasiz','spam'
  detail   text,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists reports_open_idx on reports (resolved, created_at) where resolved = false;

-- ATOMİK: kredi düş + yükleyene kazandır + satın alma kaydı (tek transaction)
create or replace function purchase_note(p_note uuid)
returns table (file_path text, credits_left int)
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_price int; v_owner uuid; v_path text; v_left int;
begin
  if v_user is null then raise exception 'AUTH_REQUIRED'; end if;

  -- Zaten satın alındıysa krediyi tekrar düşme
  select n.file_path into v_path from notes n
    join note_purchases p on p.note_id = n.id and p.user_id = v_user
   where n.id = p_note;
  if found then
    select c.credits into v_left from profiles c where c.id = v_user;
    return query select v_path, v_left;
    return;
  end if;

  select n.price_credits, n.owner_id, n.file_path
    into v_price, v_owner, v_path
    from notes n where n.id = p_note and n.status = 'approved'
    for update;
  if not found then raise exception 'NOTE_NOT_AVAILABLE'; end if;
  if v_owner = v_user then raise exception 'OWN_NOTE'; end if;

  -- Koşullu düşüm: yetersiz bakiyede satır güncellenmez
  update profiles set credits = credits - v_price
   where id = v_user and credits >= v_price
   returning credits into v_left;
  if not found then raise exception 'INSUFFICIENT_CREDITS'; end if;

  update profiles set credits = credits + v_price where id = v_owner;
  insert into note_purchases (user_id, note_id, credits) values (v_user, p_note, v_price);
  insert into credit_ledger (user_id, delta, reason, note_id) values
    (v_user,  -v_price, 'purchase',       p_note),
    (v_owner,  v_price, 'earn_download',  p_note);
  update notes set download_count = download_count + 1 where id = p_note;

  return query select v_path, v_left;
end $$;

-- ATOMİK: moderasyon onayı + yükleme bonusu (yalnızca ilk onayda)
create or replace function approve_note(p_note uuid, p_bonus int default 2)
returns void language plpgsql security definer set search_path = public as $$
declare v_owner uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_mod) then
    raise exception 'FORBIDDEN';
  end if;
  update notes set status = 'approved', reject_reason = null
   where id = p_note and status <> 'approved'
   returning owner_id into v_owner;
  if not found then return; end if;
  update profiles set credits = credits + p_bonus where id = v_owner;
  insert into credit_ledger (user_id, delta, reason, note_id)
    values (v_owner, p_bonus, 'upload_bonus', p_note);
end $$;

create or replace function reject_note(p_note uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_mod) then
    raise exception 'FORBIDDEN';
  end if;
  update notes set status = 'rejected', reject_reason = p_reason where id = p_note;
end $$;

create or replace function rate_note(p_note uuid, p_score int)
returns void language plpgsql security definer set search_path = public as $$
declare v_old int;
begin
  if not exists (select 1 from note_purchases where user_id = auth.uid() and note_id = p_note) then
    raise exception 'PURCHASE_REQUIRED';
  end if;
  select score into v_old from ratings where user_id = auth.uid() and note_id = p_note;
  insert into ratings (user_id, note_id, score) values (auth.uid(), p_note, p_score)
    on conflict (user_id, note_id) do update set score = excluded.score;
  if v_old is null then
    update notes set rating_sum = rating_sum + p_score, rating_count = rating_count + 1 where id = p_note;
  else
    update notes set rating_sum = rating_sum - v_old + p_score where id = p_note;
  end if;
end $$;

-- Kayıt tetikleyicisi: .edu.tr zorunlu, domain -> üniversite eşlemesi (Gümüşhane Üni. dahil)
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_local text; v_domain text; v_univ uuid; v_student_no text;
begin
  v_local := lower(split_part(new.email, '@', 1));
  v_domain := lower(split_part(new.email, '@', 2));
  if v_domain not like '%.edu.tr' then raise exception 'EDU_TR_REQUIRED'; end if;

  select id into v_univ
    from universities
   where email_domain = v_domain
      or (',' || coalesce(alt_domains, '') || ',') like ('%,' || v_domain || ',%')
   limit 1;

  if v_local ~ '^\d{8,12}$' then
    v_student_no := v_local;
  end if;

  insert into profiles (id, univ_id, student_no, is_verified, credits)
    values (new.id, v_univ, v_student_no, new.email_confirmed_at is not null, 5);
  insert into credit_ledger (user_id, delta, reason) values (new.id, 5, 'signup');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- RLS
alter table profiles       enable row level security;
alter table notes          enable row level security;
alter table note_purchases enable row level security;
alter table credit_ledger  enable row level security;
alter table ratings        enable row level security;
alter table reports        enable row level security;
alter table bookmarks      enable row level security;
alter table notifications  enable row level security;

drop policy if exists profiles_self on profiles;
create policy profiles_self on profiles for select using (id = auth.uid());

drop policy if exists profiles_self_upd on profiles;
create policy profiles_self_upd on profiles for update using (id = auth.uid())
  with check (credits = (select credits from profiles p where p.id = auth.uid())); -- kredi istemciden değişmez

-- Not listeleme: yalnızca kendi kampüsündeki onaylı notlar (+ kendi notları, + moderatör)
drop policy if exists notes_read on notes;
create policy notes_read on notes for select using (
  (status = 'approved' and univ_id = (select univ_id from profiles where id = auth.uid()))
  or owner_id = auth.uid()
  or exists (select 1 from profiles where id = auth.uid() and is_mod)
);

drop policy if exists notes_insert on notes;
create policy notes_insert on notes for insert with check (
  owner_id = auth.uid()
  and copyright_ack = true
  and univ_id = (select univ_id from profiles where id = auth.uid())
);

drop policy if exists notes_update_own on notes;
create policy notes_update_own on notes for update using (owner_id = auth.uid() and status <> 'approved');

drop policy if exists purchases_self on note_purchases;
create policy purchases_self on note_purchases for select using (user_id = auth.uid());

drop policy if exists ledger_self on credit_ledger;
create policy ledger_self on credit_ledger for select using (user_id = auth.uid());

drop policy if exists ratings_self on ratings;
create policy ratings_self on ratings for select using (user_id = auth.uid());

drop policy if exists reports_insert on reports;
create policy reports_insert on reports for insert with check (user_id = auth.uid());

drop policy if exists reports_read on reports;
create policy reports_read on reports for select using (
  user_id = auth.uid() or exists (select 1 from profiles where id = auth.uid() and is_mod));

drop policy if exists bookmarks_self on bookmarks;
create policy bookmarks_self on bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists notifications_self on notifications;
create policy notifications_self on notifications for select using (user_id = auth.uid());

-- Gümüşhane Üniversitesi başlangıç kaydı
insert into universities (name, short_name, email_domain, alt_domains, city)
values ('Gümüşhane Üniversitesi', 'GÜ', 'ogr.gumushane.edu.tr', 'gumushane.edu.tr', 'Gümüşhane')
on conflict (email_domain) do nothing;

-- Storage: 'notes' (private, yalnızca signed URL) ve 'previews' (private, filigranlı)
-- Orijinal dosyaya doğrudan erişim yok; indirme her zaman purchase_note üzerinden.
