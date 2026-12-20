-- ONE-STEP SETUP: tables + security rules + starting content. Safe to run more than once.

-- =====================================================================
--  Manish Poudel Physics — database setup
--  Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query ->
--  paste everything -> Run.  Then run seed.sql the same way.
-- =====================================================================

-- ---------- 1. Who is allowed into /admin ----------------------------
create table if not exists public.admins (
  email text primary key
);

-- Admin login email (add more lines like this for extra admins):
insert into public.admins (email) values ('poudelmanish062@gmail.com')
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ---------- 2. Content tables -----------------------------------------
create table if not exists public.notes (
  id           bigint generated always as identity primary key,
  slug         text unique not null,
  title        text not null,
  nepali_title text default '',
  grade        int  not null default 12,
  unit         text not null default 'Modern Physics',
  summary      text default '',
  body         text default '',
  formulas     jsonb not null default '[]'::jsonb,  -- [{name, latex, explanation}]
  pdf_url      text,
  status       text not null default 'draft' check (status in ('draft','published')),
  sort_order   int  not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.questions (
  id            bigint generated always as identity primary key,
  note_slug     text references public.notes(slug) on update cascade on delete set null,
  type          text not null default 'MCQ' check (type in ('MCQ','Short','Long','Numerical')),
  marks         numeric not null default 1,
  title         text default '',
  question      text not null,
  options       jsonb not null default '[]'::jsonb,   -- ["A","B","C","D"] for MCQ
  correct_index int,
  solution      text default '',
  status        text not null default 'published' check (status in ('draft','published')),
  sort_order    int  not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.posts (
  id           bigint generated always as identity primary key,
  slug         text unique not null,
  title        text not null,
  excerpt      text default '',
  body         text default '',
  cover_url    text,
  status       text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz default now(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.resources (
  id          bigint generated always as identity primary key,
  title       text not null,
  description text default '',
  file_url    text not null,
  grade       int  default 12,
  unit        text default '',
  status      text not null default 'published' check (status in ('draft','published')),
  created_at  timestamptz not null default now()
);

create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 1 and 120),
  grade      text default '',
  unit       text default '',
  school     text default '',
  contact    text default '',
  question   text not null check (char_length(question) between 5 and 4000),
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id    int primary key default 1 check (id = 1),
  value jsonb not null default '{}'::jsonb
);

-- keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists notes_touch on public.notes;
create trigger notes_touch before update on public.notes for each row execute function public.touch_updated_at();
drop trigger if exists questions_touch on public.questions;
create trigger questions_touch before update on public.questions for each row execute function public.touch_updated_at();
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

-- ---------- 3. Security (Row Level Security) ---------------------------
alter table public.admins    enable row level security;
alter table public.notes     enable row level security;
alter table public.questions enable row level security;
alter table public.posts     enable row level security;
alter table public.resources enable row level security;
alter table public.messages  enable row level security;
alter table public.settings  enable row level security;

-- Everyone can read PUBLISHED content; admins can read/write everything.
do $$
declare t text;
begin
  foreach t in array array['notes','questions','posts','resources'] loop
    execute format('drop policy if exists "public read %1$s" on public.%1$s', t);
    execute format('create policy "public read %1$s" on public.%1$s for select using (status = ''published'' or public.is_admin())', t);
    execute format('drop policy if exists "admin write %1$s" on public.%1$s', t);
    execute format('create policy "admin write %1$s" on public.%1$s for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
drop policy if exists "admin write settings" on public.settings;
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- Students can SEND a question, only admins can read/manage them.
drop policy if exists "anyone can send message" on public.messages;
create policy "anyone can send message" on public.messages for insert with check (true);
drop policy if exists "admin manage messages" on public.messages;
create policy "admin manage messages" on public.messages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin read admins" on public.admins;
create policy "admin read admins" on public.admins for select using (public.is_admin());

-- ---------- 4. File storage (PDFs and images) --------------------------
insert into storage.buckets (id, name, public)
values ('files', 'files', true)
on conflict (id) do nothing;

drop policy if exists "public read files" on storage.objects;
create policy "public read files" on storage.objects for select using (bucket_id = 'files');
drop policy if exists "admin upload files" on storage.objects;
create policy "admin upload files" on storage.objects for insert with check (bucket_id = 'files' and public.is_admin());
drop policy if exists "admin update files" on storage.objects;
create policy "admin update files" on storage.objects for update using (bucket_id = 'files' and public.is_admin());
drop policy if exists "admin delete files" on storage.objects;
create policy "admin delete files" on storage.objects for delete using (bucket_id = 'files' and public.is_admin());

-- =====================================================================
--  PART 2 — Students, progress, videos, mock tests, classes & bookings
--  (safe to run again; also safe to run on a database that has Part 1)
-- =====================================================================

-- ---------- 5. Class 11 / 12 on questions, practice vs mock-only ----------
alter table public.questions add column if not exists grade int not null default 12;
alter table public.questions add column if not exists in_practice boolean not null default true;

-- Mock-only questions (in_practice = false) are never readable directly:
-- students only see them through start_mock(), without the answers.
drop policy if exists "public read questions" on public.questions;
create policy "public read questions" on public.questions for select
  using ((status = 'published' and in_practice) or public.is_admin());

-- ---------- 6. Student profiles --------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text default '',
  full_name     text not null default '',
  phone         text default '',
  grade         text default 'Class 12',
  school        text default '',
  premium_until timestamptz,
  created_at    timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, grade, school)
  values (
    new.id, coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 40),
    left(coalesce(new.raw_user_meta_data ->> 'grade', 'Class 12'), 40),
    left(coalesce(new.raw_user_meta_data ->> 'school', ''), 160)
  ) on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Students may edit their own name/phone/class/school, but never their premium date or email.
create or replace function public.protect_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    new.premium_until := old.premium_until;
    new.email := old.email;
    new.id := old.id;
  end if;
  return new;
end; $$;
drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect before update on public.profiles for each row execute function public.protect_profile();

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
drop policy if exists "admin delete profile" on public.profiles;
create policy "admin delete profile" on public.profiles for delete using (public.is_admin());

create or replace function public.has_premium()
returns boolean language sql stable security definer set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.profiles where id = auth.uid() and premium_until > now()
  );
$$;

-- ---------- 7. Progress, bookmarks, practice answers ------------------------
create table if not exists public.note_progress (
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  note_slug    text not null references public.notes(slug) on update cascade on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, note_slug)
);
create table if not exists public.bookmarks (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  note_slug  text not null references public.notes(slug) on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, note_slug)
);
create table if not exists public.question_attempts (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id bigint not null references public.questions(id) on delete cascade,
  chosen      int,
  correct     boolean not null default false,
  answered_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.note_progress     enable row level security;
alter table public.bookmarks         enable row level security;
alter table public.question_attempts enable row level security;
do $$
declare t text;
begin
  foreach t in array array['note_progress','bookmarks','question_attempts'] loop
    execute format('drop policy if exists "own rows %1$s" on public.%1$s', t);
    execute format('create policy "own rows %1$s" on public.%1$s for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- ---------- 8. Video lessons -----------------------------------------------
create table if not exists public.videos (
  id             bigint generated always as identity primary key,
  note_slug      text references public.notes(slug) on update cascade on delete set null,
  grade          int not null default 12,
  title          text not null,
  description    text default '',
  youtube_url    text not null,
  duration_label text default '',
  is_free        boolean not null default true,
  status         text not null default 'published' check (status in ('draft','published')),
  sort_order     int not null default 0,
  created_at     timestamptz not null default now()
);
alter table public.videos enable row level security;
drop policy if exists "read allowed videos" on public.videos;
create policy "read allowed videos" on public.videos for select
  using ((status = 'published' and (is_free or public.has_premium())) or public.is_admin());
drop policy if exists "admin write videos" on public.videos;
create policy "admin write videos" on public.videos for all using (public.is_admin()) with check (public.is_admin());

-- Lists every published video; the link is hidden for premium videos the visitor cannot watch.
drop function if exists public.list_videos();  -- replaced again (with course) in Part 3
create function public.list_videos()
returns table (id bigint, note_slug text, grade int, title text, description text, duration_label text,
               is_free boolean, sort_order int, youtube_url text, locked boolean)
language sql stable security definer set search_path = public
as $$
  select v.id, v.note_slug, v.grade, v.title, v.description, v.duration_label, v.is_free, v.sort_order,
         case when v.is_free or public.has_premium() then v.youtube_url else null end,
         not (v.is_free or public.has_premium())
  from public.videos v
  where v.status = 'published'
  order by v.grade desc, v.sort_order, v.id;
$$;

-- ---------- 9. Mock tests --------------------------------------------------
create table if not exists public.mock_tests (
  id               bigint generated always as identity primary key,
  slug             text unique not null,
  title            text not null,
  description      text default '',
  grade            int not null default 12,
  duration_minutes int not null default 60 check (duration_minutes between 1 and 600),
  negative_mark    numeric not null default 0 check (negative_mark >= 0 and negative_mark <= 1),
  is_free          boolean not null default true,
  status           text not null default 'draft' check (status in ('draft','published')),
  sort_order       int not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create table if not exists public.mock_test_questions (
  test_id     bigint not null references public.mock_tests(id) on delete cascade,
  question_id bigint not null references public.questions(id) on delete cascade,
  position    int not null default 0,
  primary key (test_id, question_id)
);
create table if not exists public.mock_attempts (
  id           bigint generated always as identity primary key,
  test_id      bigint not null references public.mock_tests(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  started_at   timestamptz not null default now(),
  submitted_at timestamptz,
  answers      jsonb not null default '{}'::jsonb,
  correct      int not null default 0,
  wrong        int not null default 0,
  skipped      int not null default 0,
  score        numeric not null default 0,
  total_marks  numeric not null default 0
);
create index if not exists mock_attempts_user on public.mock_attempts (user_id, test_id);

drop trigger if exists mock_tests_touch on public.mock_tests;
create trigger mock_tests_touch before update on public.mock_tests for each row execute function public.touch_updated_at();

alter table public.mock_tests          enable row level security;
alter table public.mock_test_questions enable row level security;
alter table public.mock_attempts       enable row level security;

drop policy if exists "public read mock_tests" on public.mock_tests;
create policy "public read mock_tests" on public.mock_tests for select using (status = 'published' or public.is_admin());
drop policy if exists "admin write mock_tests" on public.mock_tests;
create policy "admin write mock_tests" on public.mock_tests for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin mock_test_questions" on public.mock_test_questions;
create policy "admin mock_test_questions" on public.mock_test_questions for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "own attempts read" on public.mock_attempts;
create policy "own attempts read" on public.mock_attempts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin attempts delete" on public.mock_attempts;
create policy "admin attempts delete" on public.mock_attempts for delete using (public.is_admin());
-- (students create and submit attempts only through the functions below)

create or replace function public.mock_question_count(p_test bigint)
returns int language sql stable security definer set search_path = public
as $$ select count(*)::int from public.mock_test_questions where test_id = p_test $$;

drop view if exists public.mock_test_summary;  -- extended again in Part 3
create view public.mock_test_summary with (security_invoker = true) as
  select t.id, t.slug, t.title, t.description, t.grade, t.duration_minutes, t.negative_mark, t.is_free, t.sort_order,
         public.mock_question_count(t.id) as question_count
  from public.mock_tests t where t.status = 'published';

-- Start (or resume) a test. Returns the questions WITHOUT answers.
create or replace function public.start_mock(p_slug text)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare
  t public.mock_tests;
  a public.mock_attempts;
  qs jsonb;
begin
  if auth.uid() is null then raise exception 'LOGIN_REQUIRED'; end if;
  select * into t from public.mock_tests where slug = p_slug and (status = 'published' or public.is_admin());
  if not found then raise exception 'NOT_FOUND'; end if;
  if not t.is_free and not public.has_premium() then raise exception 'PREMIUM_REQUIRED'; end if;

  select * into a from public.mock_attempts
   where test_id = t.id and user_id = auth.uid() and submitted_at is null
     and started_at + make_interval(mins => t.duration_minutes) > now()
   order by started_at desc limit 1;
  if not found then
    insert into public.mock_attempts (test_id, user_id) values (t.id, auth.uid()) returning * into a;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', q.id, 'question', q.question, 'options', q.options, 'marks', q.marks, 'title', q.title
         ) order by mq.position, q.id), '[]'::jsonb)
    into qs
    from public.mock_test_questions mq join public.questions q on q.id = mq.question_id
   where mq.test_id = t.id and q.type = 'MCQ';

  return jsonb_build_object(
    'attempt_id', a.id, 'started_at', a.started_at,
    'ends_at', a.started_at + make_interval(mins => t.duration_minutes),
    'test', jsonb_build_object('id', t.id, 'title', t.title, 'duration_minutes', t.duration_minutes, 'negative_mark', t.negative_mark),
    'questions', qs);
end; $$;

-- Submit answers ({"questionId": optionIndex, ...}). Marking happens here, on the server.
create or replace function public.submit_mock(p_attempt bigint, p_answers jsonb)
returns bigint language plpgsql security definer set search_path = public
as $$
declare
  a public.mock_attempts;
  t public.mock_tests;
  q record;
  pick int;
  n_correct int := 0; n_wrong int := 0; n_skip int := 0;
  s numeric := 0; total numeric := 0;
begin
  select * into a from public.mock_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if a.submitted_at is not null then return a.id; end if;
  select * into t from public.mock_tests where id = a.test_id;

  for q in
    select qq.id, qq.correct_index, qq.marks from public.mock_test_questions mq
    join public.questions qq on qq.id = mq.question_id where mq.test_id = a.test_id and qq.type = 'MCQ'
  loop
    total := total + q.marks;
    pick := case when jsonb_typeof(p_answers -> q.id::text) = 'number' then (p_answers ->> q.id::text)::int else null end;
    if pick is null then n_skip := n_skip + 1;
    elsif pick = q.correct_index then n_correct := n_correct + 1; s := s + q.marks;
    else n_wrong := n_wrong + 1; s := s - q.marks * t.negative_mark;
    end if;
  end loop;

  update public.mock_attempts
     set submitted_at = now(), answers = coalesce(p_answers, '{}'::jsonb),
         correct = n_correct, wrong = n_wrong, skipped = n_skip, score = round(s, 2), total_marks = total
   where id = a.id;
  return a.id;
end; $$;

-- Full result with correct answers and solutions — only after submitting, only for the owner (or admin).
create or replace function public.get_mock_result(p_attempt bigint)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare a public.mock_attempts; t public.mock_tests; qs jsonb; better int; total_takers int;
begin
  select * into a from public.mock_attempts where id = p_attempt and (user_id = auth.uid() or public.is_admin());
  if not found or a.submitted_at is null then raise exception 'NOT_FOUND'; end if;
  select * into t from public.mock_tests where id = a.test_id;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', q.id, 'question', q.question, 'options', q.options, 'marks', q.marks,
           'correct_index', q.correct_index, 'solution', q.solution,
           'chosen', case when jsonb_typeof(a.answers -> q.id::text) = 'number' then (a.answers ->> q.id::text)::int end
         ) order by mq.position, q.id), '[]'::jsonb)
    into qs
    from public.mock_test_questions mq join public.questions q on q.id = mq.question_id
   where mq.test_id = a.test_id and q.type = 'MCQ';
  select count(distinct user_id) into better from public.mock_attempts
   where test_id = a.test_id and submitted_at is not null and score > a.score;
  select count(distinct user_id) into total_takers from public.mock_attempts where test_id = a.test_id and submitted_at is not null;
  return jsonb_build_object(
    'attempt', jsonb_build_object('id', a.id, 'score', a.score, 'total_marks', a.total_marks, 'correct', a.correct,
       'wrong', a.wrong, 'skipped', a.skipped, 'started_at', a.started_at, 'submitted_at', a.submitted_at,
       'rank', better + 1, 'takers', total_takers),
    'test', jsonb_build_object('title', t.title, 'slug', t.slug, 'negative_mark', t.negative_mark),
    'questions', qs);
end; $$;

-- Top 20, best attempt per student, first name only.
create or replace function public.mock_leaderboard(p_test bigint)
returns table (name text, score numeric, total_marks numeric, minutes int)
language sql stable security definer set search_path = public
as $$
  select split_part(coalesce(nullif(p.full_name, ''), 'Student'), ' ', 1), b.score, b.total_marks,
         greatest(1, ceil(extract(epoch from (b.submitted_at - b.started_at)) / 60))::int
  from (
    select distinct on (user_id) user_id, score, total_marks, started_at, submitted_at
    from public.mock_attempts where test_id = p_test and submitted_at is not null
    order by user_id, score desc, (submitted_at - started_at)
  ) b left join public.profiles p on p.id = b.user_id
  order by b.score desc, (b.submitted_at - b.started_at)
  limit 20;
$$;

-- ---------- 10. Classes, one-to-one sessions & payments --------------------
create table if not exists public.plans (
  id           bigint generated always as identity primary key,
  kind         text not null default 'one_to_one' check (kind in ('one_to_one','online_class','premium')),
  title        text not null,
  description  text default '',
  price_npr    int not null default 0 check (price_npr >= 0),
  price_label  text default '',
  features     jsonb not null default '[]'::jsonb,
  premium_days int not null default 0 check (premium_days >= 0),
  highlight    boolean not null default false,
  status       text not null default 'published' check (status in ('draft','published')),
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);
alter table public.plans enable row level security;
drop policy if exists "public read plans" on public.plans;
create policy "public read plans" on public.plans for select using (status = 'published' or public.is_admin());
drop policy if exists "admin write plans" on public.plans;
create policy "admin write plans" on public.plans for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.bookings (
  id                 bigint generated always as identity primary key,
  user_id            uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan_id            bigint references public.plans(id) on delete set null,
  plan_title         text default '',
  amount             int not null default 0,
  preferred_date     date,
  preferred_time     text default '',
  topic              text default '',
  message            text default '',
  payment_method     text default '',
  payment_ref        text default '',
  payment_screenshot text default '',   -- storage path in the private "payments" bucket
  status             text not null default 'pending_payment'
                     check (status in ('pending_payment','payment_submitted','confirmed','completed','cancelled')),
  meeting_link       text default '',
  scheduled_at       timestamptz,
  admin_note         text default '',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists bookings_user on public.bookings (user_id, created_at desc);
alter table public.bookings enable row level security;

-- Students cannot set prices, confirm their own booking or write the meeting link.
create or replace function public.protect_booking()
returns trigger language plpgsql security definer set search_path = public
as $$
declare p public.plans;
begin
  if public.is_admin() then
    new.updated_at := now();
    return new;
  end if;
  if tg_op = 'INSERT' then
    select * into p from public.plans where id = new.plan_id and status = 'published';
    if not found then raise exception 'PLAN_NOT_FOUND'; end if;
    new.user_id := auth.uid();
    new.plan_title := p.title;
    new.amount := p.price_npr;
    new.meeting_link := ''; new.scheduled_at := null; new.admin_note := '';
    if new.status not in ('pending_payment','payment_submitted') then new.status := 'pending_payment'; end if;
  else
    if old.status not in ('pending_payment','payment_submitted') then raise exception 'BOOKING_LOCKED'; end if;
    if new.status not in ('pending_payment','payment_submitted','cancelled') then new.status := old.status; end if;
    new.user_id := old.user_id; new.plan_id := old.plan_id; new.plan_title := old.plan_title; new.amount := old.amount;
    new.meeting_link := old.meeting_link; new.scheduled_at := old.scheduled_at; new.admin_note := old.admin_note;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end; $$;
drop trigger if exists bookings_protect on public.bookings;
create trigger bookings_protect before insert or update on public.bookings for each row execute function public.protect_booking();

-- When you confirm a booking for a plan that includes premium days, premium access is added automatically.
create or replace function public.grant_premium_on_confirm()
returns trigger language plpgsql security definer set search_path = public
as $$
declare days int;
begin
  if new.status = 'confirmed' and old.status is distinct from 'confirmed' then
    select premium_days into days from public.plans where id = new.plan_id;
    if coalesce(days, 0) > 0 then
      update public.profiles
         set premium_until = greatest(coalesce(premium_until, now()), now()) + make_interval(days => days)
       where id = new.user_id;
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists bookings_grant_premium on public.bookings;
create trigger bookings_grant_premium after update on public.bookings for each row execute function public.grant_premium_on_confirm();

drop policy if exists "own bookings read" on public.bookings;
create policy "own bookings read" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "own bookings insert" on public.bookings;
create policy "own bookings insert" on public.bookings for insert with check (auth.uid() is not null);
drop policy if exists "own bookings update" on public.bookings;
create policy "own bookings update" on public.bookings for update using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin bookings delete" on public.bookings;
create policy "admin bookings delete" on public.bookings for delete using (public.is_admin());

-- Private bucket for payment screenshots: each student uploads into a folder named after their user id.
insert into storage.buckets (id, name, public) values ('payments', 'payments', false) on conflict (id) do nothing;
drop policy if exists "student upload payment" on storage.objects;
create policy "student upload payment" on storage.objects for insert
  with check (bucket_id = 'payments' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "read own payment" on storage.objects;
create policy "read own payment" on storage.objects for select
  using (bucket_id = 'payments' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists "admin delete payment" on storage.objects;
create policy "admin delete payment" on storage.objects for delete using (bucket_id = 'payments' and public.is_admin());

-- =====================================================================
--  PART 3 — Courses (NEB 11/12, AS & A Level, CTEVT, Technical), written
--  answers in mock tests with teacher marking, live class timetable,
--  Old is Gold (solved past questions) and chapter progress.
--  Safe to run more than once.
-- =====================================================================

alter table public.notes        add column if not exists course text;
alter table public.notes        add column if not exists topics text[] not null default '{}';
alter table public.notes        add column if not exists lab text not null default '';   -- V-Lab experiment id
alter table public.questions    add column if not exists course text;
alter table public.questions    add column if not exists seed_key text;
alter table public.videos       add column if not exists course text;
alter table public.mock_tests   add column if not exists course text;
alter table public.mock_tests   add column if not exists sections jsonb not null default '[]'::jsonb;  -- [{name, sub, pick}]
alter table public.mock_test_questions add column if not exists section int not null default 0;
alter table public.mock_attempts add column if not exists written_total    numeric not null default 0;
alter table public.mock_attempts add column if not exists written_score    numeric;
alter table public.mock_attempts add column if not exists written_feedback text not null default '';
alter table public.mock_attempts add column if not exists marked_at        timestamptz;
create unique index if not exists questions_seed_key on public.questions (seed_key);
alter table public.notes alter column course set default 'neb-12';
alter table public.questions alter column course set default 'neb-12';
alter table public.videos alter column course set default 'neb-12';
alter table public.mock_tests alter column course set default 'neb-12';

update public.notes      set course = case when grade = 11 then 'neb-11' else 'neb-12' end where course is null;
update public.questions  set course = case when grade = 11 then 'neb-11' else 'neb-12' end where course is null;
update public.videos     set course = case when grade = 11 then 'neb-11' else 'neb-12' end where course is null;
update public.mock_tests set course = case when grade = 11 then 'neb-11' else 'neb-12' end where course is null;

-- The teacher marks written answers.
drop policy if exists "admin marks attempts" on public.mock_attempts;
create policy "admin marks attempts" on public.mock_attempts for update using (public.is_admin()) with check (public.is_admin());

create or replace view public.mock_test_summary with (security_invoker = true) as
  select t.id, t.slug, t.title, t.description, t.grade, t.duration_minutes, t.negative_mark, t.is_free, t.sort_order,
         public.mock_question_count(t.id) as question_count, t.course, t.sections
  from public.mock_tests t where t.status = 'published';

drop function if exists public.list_videos();
create function public.list_videos()
returns table (id bigint, note_slug text, grade int, title text, description text, duration_label text,
               is_free boolean, sort_order int, youtube_url text, locked boolean, course text)
language sql stable security definer set search_path = public
as $$
  select v.id, v.note_slug, v.grade, v.title, v.description, v.duration_label, v.is_free, v.sort_order,
         case when v.is_free or public.has_premium() then v.youtube_url else null end,
         not (v.is_free or public.has_premium()), v.course
  from public.videos v
  where v.status = 'published'
  order by v.grade desc, v.sort_order, v.id;
$$;
grant execute on function public.list_videos() to anon, authenticated;

-- Start (or resume) a test: MCQs without answers, plus written questions, in sections.
create or replace function public.start_mock(p_slug text)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare t public.mock_tests; a public.mock_attempts; qs jsonb;
begin
  if auth.uid() is null then raise exception 'LOGIN_REQUIRED'; end if;
  select * into t from public.mock_tests where slug = p_slug and (status = 'published' or public.is_admin());
  if not found then raise exception 'NOT_FOUND'; end if;
  if not t.is_free and not public.has_premium() then raise exception 'PREMIUM_REQUIRED'; end if;

  select * into a from public.mock_attempts
   where test_id = t.id and user_id = auth.uid() and submitted_at is null
     and started_at + make_interval(mins => t.duration_minutes) > now()
   order by started_at desc limit 1;
  if not found then
    insert into public.mock_attempts (test_id, user_id) values (t.id, auth.uid()) returning * into a;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', q.id, 'type', q.type, 'question', q.question,
           'options', case when q.type = 'MCQ' then q.options else '[]'::jsonb end,
           'marks', q.marks, 'title', q.title, 'section', mq.section
         ) order by mq.section, mq.position, q.id), '[]'::jsonb)
    into qs
    from public.mock_test_questions mq join public.questions q on q.id = mq.question_id
   where mq.test_id = t.id;

  return jsonb_build_object(
    'attempt_id', a.id, 'started_at', a.started_at,
    'ends_at', a.started_at + make_interval(mins => t.duration_minutes),
    'test', jsonb_build_object('id', t.id, 'title', t.title, 'duration_minutes', t.duration_minutes,
                               'negative_mark', t.negative_mark, 'sections', t.sections),
    'questions', qs);
end; $$;

-- Submit: {"questionId": optionIndex} for MCQs, {"questionId": "text"} for written answers.
-- MCQs are marked here; written answers wait for the teacher.
create or replace function public.submit_mock(p_attempt bigint, p_answers jsonb)
returns bigint language plpgsql security definer set search_path = public
as $$
declare
  a public.mock_attempts; t public.mock_tests; q record; pick int;
  n_correct int := 0; n_wrong int := 0; n_skip int := 0;
  s numeric := 0; total numeric := 0; wt numeric := 0;
begin
  select * into a from public.mock_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if a.submitted_at is not null then return a.id; end if;
  if length(coalesce(p_answers, '{}'::jsonb)::text) > 300000 then raise exception 'ANSWERS_TOO_LONG'; end if;
  select * into t from public.mock_tests where id = a.test_id;

  for q in
    select qq.id, qq.correct_index, qq.marks from public.mock_test_questions mq
    join public.questions qq on qq.id = mq.question_id where mq.test_id = a.test_id and qq.type = 'MCQ'
  loop
    total := total + q.marks;
    pick := case when jsonb_typeof(p_answers -> q.id::text) = 'number' then (p_answers ->> q.id::text)::int else null end;
    if pick is null then n_skip := n_skip + 1;
    elsif pick = q.correct_index then n_correct := n_correct + 1; s := s + q.marks;
    else n_wrong := n_wrong + 1; s := s - q.marks * t.negative_mark;
    end if;
  end loop;

  -- Full marks of the written part ("attempt any N" counts the N biggest).
  select coalesce(sum(x.m), 0) into wt from (
    select mq.section, qq.marks as m, row_number() over (partition by mq.section order by qq.marks desc) as rn
    from public.mock_test_questions mq join public.questions qq on qq.id = mq.question_id
    where mq.test_id = a.test_id and qq.type <> 'MCQ') x
  where coalesce((t.sections -> x.section ->> 'pick')::int, 0) = 0 or x.rn <= (t.sections -> x.section ->> 'pick')::int;

  update public.mock_attempts
     set submitted_at = now(), answers = coalesce(p_answers, '{}'::jsonb),
         correct = n_correct, wrong = n_wrong, skipped = n_skip, score = round(s, 2), total_marks = total,
         written_total = wt
   where id = a.id;
  return a.id;
end; $$;

create or replace function public.get_mock_result(p_attempt bigint)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare a public.mock_attempts; t public.mock_tests; qs jsonb; better int; total_takers int;
begin
  select * into a from public.mock_attempts where id = p_attempt and (user_id = auth.uid() or public.is_admin());
  if not found or a.submitted_at is null then raise exception 'NOT_FOUND'; end if;
  select * into t from public.mock_tests where id = a.test_id;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', q.id, 'type', q.type, 'question', q.question, 'options', q.options, 'marks', q.marks,
           'correct_index', q.correct_index, 'solution', q.solution, 'section', mq.section,
           'chosen', case when jsonb_typeof(a.answers -> q.id::text) = 'number' then (a.answers ->> q.id::text)::int end,
           'answer_text', case when jsonb_typeof(a.answers -> q.id::text) = 'string' then a.answers ->> q.id::text end
         ) order by mq.section, mq.position, q.id), '[]'::jsonb)
    into qs
    from public.mock_test_questions mq join public.questions q on q.id = mq.question_id
   where mq.test_id = a.test_id;
  select count(distinct user_id) into better from public.mock_attempts
   where test_id = a.test_id and submitted_at is not null and score > a.score;
  select count(distinct user_id) into total_takers from public.mock_attempts where test_id = a.test_id and submitted_at is not null;
  return jsonb_build_object(
    'attempt', jsonb_build_object('id', a.id, 'score', a.score, 'total_marks', a.total_marks, 'correct', a.correct,
       'wrong', a.wrong, 'skipped', a.skipped, 'started_at', a.started_at, 'submitted_at', a.submitted_at,
       'rank', better + 1, 'takers', total_takers, 'written_total', a.written_total, 'written_score', a.written_score,
       'written_feedback', a.written_feedback, 'marked_at', a.marked_at),
    'test', jsonb_build_object('title', t.title, 'slug', t.slug, 'negative_mark', t.negative_mark, 'sections', t.sections),
    'questions', qs);
end; $$;

-- ---------------------------- Live classes ----------------------------
create table if not exists public.live_classes (
  id         bigint generated always as identity primary key,
  day        int  not null check (day between 0 and 6),          -- 0 = Sunday
  start_time text not null check (start_time ~ '^[0-2][0-9]:[0-5][0-9]$'),  -- Nepal time, 24-hour
  minutes    int  not null default 60 check (minutes between 10 and 300),
  course     text default '',
  topic      text not null default '',
  status     text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);
alter table public.live_classes enable row level security;
drop policy if exists "read live classes" on public.live_classes;
create policy "read live classes" on public.live_classes for select using (status = 'published' or public.is_admin());
drop policy if exists "admin live classes" on public.live_classes;
create policy "admin live classes" on public.live_classes for all using (public.is_admin()) with check (public.is_admin());

-- The class link is shown only to logged-in students.
create table if not exists public.private_settings (
  id              int primary key default 1 check (id = 1),
  live_class_link text not null default ''
);
insert into public.private_settings (id) values (1) on conflict do nothing;
alter table public.private_settings enable row level security;
drop policy if exists "students read class link" on public.private_settings;
create policy "students read class link" on public.private_settings for select using (auth.uid() is not null);
drop policy if exists "admin class link" on public.private_settings;
create policy "admin class link" on public.private_settings for all using (public.is_admin()) with check (public.is_admin());

-- ------------------------- Old is Gold (solved) ------------------------
create table if not exists public.solved_questions (
  id          bigint generated always as identity primary key,
  seed_key    text unique,
  course      text not null default 'neb-12',
  year        text default '',
  label       text not null default '',
  marks       numeric not null default 0,
  question    text not null,
  steps       jsonb not null default '[]'::jsonb,   -- [[heading, explanation, latex], ...]
  answer      text default '',
  image_url   text default '',
  youtube_url text default '',
  note_slug   text references public.notes(slug) on update cascade on delete set null,
  status      text not null default 'published' check (status in ('draft','published')),
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.solved_questions enable row level security;
drop trigger if exists solved_touch on public.solved_questions;
create trigger solved_touch before update on public.solved_questions for each row execute function public.touch_updated_at();
drop policy if exists "read solved" on public.solved_questions;
create policy "read solved" on public.solved_questions for select using (status = 'published' or public.is_admin());
drop policy if exists "admin solved" on public.solved_questions;
create policy "admin solved" on public.solved_questions for all using (public.is_admin()) with check (public.is_admin());

-- -------------------------- Chapter progress ---------------------------
create table if not exists public.chapter_progress (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course     text not null,
  chapter    text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, course, chapter)
);
alter table public.chapter_progress enable row level security;
drop policy if exists "own chapter progress" on public.chapter_progress;
create policy "own chapter progress" on public.chapter_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ===================== STARTING CONTENT =====================
-- Starter content. Run AFTER schema.sql (SQL Editor -> paste -> Run).
-- Safe to run more than once: nothing you added or edited is overwritten.

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('electrons-and-photons','Electrons and Photons: Millikan & Photoelectric Effect','इलेक्ट्रोन र फोटोन: मिलिकन तथा प्रकाश-विद्युतीय असर',12,'Modern Physics','Comprehensive notes covering Millikan''s oil drop experiment (determination of electronic charge), and Einstein''s photoelectric equation with experimental verification.','## Key points

- Millikan''s experiment proves charge quantization: q = ne, where e = 1.602 × 10⁻¹⁹ C
- Work function (φ) is the minimum energy required to eject an electron from a metal surface
- Stopping potential (V₀) depends strictly on frequency of incident radiation, NOT intensity
- Einstein''s Photoelectric Equation: hν = φ + ½mv_max² = hν₀ + eV₀
- Threshold frequency (ν₀) is the minimum frequency below which no photoemission occurs

## Derivation: Millikan''s Oil Drop Experiment: Determination of Electronic Charge (q)

**Step 1: Motion of Oil Drop Under Gravity Alone (Downward)**

$$
F_g - F_u = F_v \implies \frac{4}{3}\pi r^3(\rho - \sigma)g = 6\pi\eta r v_1
$$

When no electric field is applied, the oil drop falls under gravity and reaches terminal velocity v₁. Weight minus buoyant force equals viscous drag according to Stokes'' Law.

**Step 2: Expression for Radius of the Drop**

$$
r = \sqrt{\frac{9\eta v_1}{2(\rho - \sigma)g}}
$$

Solving for r gives the droplet radius purely in terms of measurable terminal speed v₁ and known fluid constants.

**Step 3: Motion Under Opposing Electric Field (Upward)**

$$
F_e - (F_g - F_u) = 6\pi\eta r v_2 \implies qE - 6\pi\eta r v_1 = 6\pi\eta r v_2
$$

For a negatively charged droplet, a downward electric field of magnitude E = V/d produces an upward force of magnitude |q|E, so the droplet rises with terminal velocity v₂. Upward electrical force balances effective weight and downward viscous drag.

**Step 4: Final Charge Formula & Quantization**

$$
q = \frac{6\pi\eta r(v_1 + v_2)d}{V} = n e
$$

Substituting r yields the charge q. Repeating for hundreds of drops demonstrated that q is always an integral multiple of fundamental charge e = 1.6 × 10⁻¹⁹ C.

## Derivation: Einstein''s Photoelectric Equation and Stopping Potential

**Step 1: Photon Energy Absorption**

$$
E = h\nu
$$

According to Planck''s quantum theory, light interacts as discrete packets called photons, each carrying energy hν.

**Step 2: Conservation of Energy at Surface**

$$
h\nu = \phi + K_{max}
$$

A single photon gives all its energy to one conduction electron. Part of it overcomes the surface potential barrier (work function φ), and the remainder appears as kinetic energy.

**Step 3: Threshold Condition & Stopping Potential**

$$
h\nu = h\nu_0 + eV_0 \implies V_0 = \left(\frac{h}{e}\right)\nu - \left(\frac{\phi}{e}\right)
$$

Stopping potential V₀ is the retarding voltage that reduces photocurrent to zero. The graph of V₀ versus ν is a straight line with slope (h/e) and intercept -(φ/e).

## Practice these exam-style questions

- **[8 marks]** Describe Millikan’s oil drop experiment to determine the charge of an electron with necessary theoretical deductions.
- **[4 marks]** State Einstein’s photoelectric equation. Explain the characteristics of photoelectric effect on its basis.
- **[4 marks]** Show that stopping potential depends on the frequency of incident radiation but is independent of intensity.

> **Teacher''s tip:** Always draw the free-body diagram showing viscous force (6πηrv), buoyant force, and weight in Millikan’s derivation. State the assumptions for Stokes’ law and terminal motion.','[{"name":"Einstein''s Photoelectric Equation","latex":"E = h\\nu = \\phi + K_{max} = h\\nu_0 + eV_0","explanation":"Energy of incident photon equals work function plus maximum kinetic energy of ejected electron."},{"name":"Millikan''s Droplet Radius (Under Gravity)","latex":"r = \\sqrt{\\frac{9\\eta v_1}{2(\\rho - \\sigma)g}}","explanation":"Radius of oil drop where η is air viscosity, v₁ is terminal velocity under gravity, ρ is oil density, and σ is air density."},{"name":"Charge on Oil Drop","latex":"q = \\frac{6\\pi\\eta r(v_1 + v_2)}{E} = \\frac{6\\pi\\eta r(v_1 + v_2)d}{V}","explanation":"Magnitude |q| of the droplet charge, using downward terminal speed v₁ and upward terminal speed v₂."},{"name":"De Broglie Wavelength of Electron","latex":"\\lambda = \\frac{h}{p} = \\frac{h}{\\sqrt{2m_e eV}} = \\frac{1.227}{\\sqrt{V}}\\text{ nm}","explanation":"Matter wavelength for an electron accelerated through potential difference V."}]'::jsonb,null,'published',1,'neb-12',array['Electrons','Photons','Quantum physics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Electrons','Photons','Quantum physics']::text[] where slug = 'electrons-and-photons' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('bohr-atom-and-spectral-series','Quantization of Energy: Bohr Atom & Spectral Series','उर्जाको क्वान्टाइजेसन: बोहरको आणविक नमुना र हाइड्रोजन स्पेक्ट्रम',12,'Modern Physics','Detailed theoretical breakdown of Bohr''s postulates for hydrogen atom, mathematical derivation of radius of n-th stationary orbit, total energy, Rydberg constant, and hydrogen spectral series.','## Key points

- Bohr''s 1st Postulate: Electrons occupy stationary orbits without continuously radiating energy; Coulomb attraction supplies centripetal force
- Bohr''s 2nd Postulate: Angular momentum is quantized: L = mvr = nh / (2π)
- Bohr''s 3rd Postulate: Photon energy in a transition: hν = |E_i - E_f|; emission for E_i > E_f and absorption for E_f > E_i
- Radius of n-th orbit: r_n ∝ n² (for n=1, r₁ = 0.529 Å, Bohr radius)
- Total energy: E_n = -13.6 / n² eV (negative sign indicates bound state)
- Spectral lines: Lyman (UV), Balmer (visible lines and a near-UV series limit), Paschen, Brackett, Pfund (Infrared)

## Derivation: Derivation of Radius and Total Energy of Electron in Hydrogen Atom

**Step 1: Centripetal & Coulomb Force Equilibrium**

$$
\frac{m v^2}{r} = \frac{1}{4\pi\varepsilon_0} \frac{e^2}{r^2} \implies m v^2 r = \frac{e^2}{4\pi\varepsilon_0}
$$

The electrostatic Coulomb force between the positively charged nucleus (+e) and the electron (-e) supplies the necessary centripetal force.

**Step 2: Quantization of Angular Momentum**

$$
L = m v r = \frac{n h}{2\pi} \implies v = \frac{n h}{2\pi m r}
$$

According to Bohr''s second postulate, an electron can only revolve in non-radiating orbits where orbital angular momentum is an integral multiple of h/(2π).

**Step 3: Solving for Radius r_n**

$$
m \left(\frac{n h}{2\pi m r}\right)^2 r = \frac{e^2}{4\pi\varepsilon_0} \implies r_n = \frac{\varepsilon_0 n^2 h^2}{\pi m e^2}
$$

Eliminating velocity v yields the orbit radius formula. For n = 1, r₁ = 0.529 × 10⁻¹⁰ m.

**Step 4: Kinetic, Potential, and Total Energy**

$$
E = K + U = \frac{1}{2}m v^2 - \frac{e^2}{4\pi\varepsilon_0 r} = -\frac{1}{2} \frac{e^2}{4\pi\varepsilon_0 r} = -\frac{m e^4}{8\varepsilon_0^2 n^2 h^2}
$$

Potential energy is negative twice the kinetic energy. Total energy is negative, proving the electron is electrostatically bound to the nucleus.

## Practice these exam-style questions

- **[8 marks]** State Bohr’s postulates for hydrogen atom. Deduce an expression for the radius of the n-th stationary orbit.
- **[4 marks]** Derive the Rydberg formula for hydrogen spectrum. In which region of electromagnetic spectrum does the Balmer series lie?
- **[4 marks]** Calculate the shortest and longest wavelengths of Lyman series of hydrogen atom (R = 1.097 × 10⁷ m⁻¹).

> **Teacher''s tip:** Balmer transitions end at n = 2. Its familiar first lines are visible, but the series converges in the near ultraviolet. Lyman is ultraviolet; Paschen, Brackett and Pfund are infrared.','[{"name":"Radius of n-th Stationary Orbit","latex":"r_n = \\frac{\\varepsilon_0 n^2 h^2}{\\pi m e^2} = (0.529\\text{ \\AA}) \\cdot n^2","explanation":"Radius of electron orbit in hydrogen atom as a function of principal quantum number n."},{"name":"Orbital Speed of Electron","latex":"v_n = \\frac{e^2}{2\\varepsilon_0 n h} = \\frac{c}{137 n}","explanation":"Speed of electron in n-th orbit inversely proportional to n."},{"name":"Total Energy of Electron in n-th Orbit","latex":"E_n = -\\frac{m e^4}{8\\varepsilon_0^2 n^2 h^2} = -\\frac{13.6}{n^2}\\text{ eV}","explanation":"Sum of kinetic energy (+13.6/n²) and potential energy (-27.2/n²)."},{"name":"Rydberg Formula for Wave Number","latex":"\\bar{\\nu} = \\frac{1}{\\lambda} = R_H \\left( \\frac{1}{n_1^2} - \\frac{1}{n_2^2} \\right)","explanation":"Rydberg constant R_H = 1.097 × 10⁷ m⁻¹."}]'::jsonb,null,'published',2,'neb-12',array['Quantization of energy','Atomic physics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Quantization of energy','Atomic physics']::text[] where slug = 'bohr-atom-and-spectral-series' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('x-rays-and-braggs-law','X-Rays: Production, Spectra & Bragg’s Law','एक्स-रे: उत्पादन, स्पेक्ट्रम र ब्रागको नियम',12,'Modern Physics','Coolidge tube production of X-rays, continuous X-ray spectrum (Bremsstrahlung) and Duane-Hunt law, characteristic X-ray lines (Kα, Kβ), Moseley''s law, and Bragg''s law of crystal diffraction.','## Key points

- X-rays are high-energy electromagnetic waves (λ ≈ 0.01 nm to 10 nm)
- Produced when high-speed cathode electrons strike a heavy target with high melting point (Tungsten/Molybdenum)
- Continuous X-rays result from deceleration (Bremsstrahlung) of incident electrons
- Cutoff wavelength λ_min = hc / (eV) = 12400 / V Å
- Characteristic X-rays result from electronic transitions filling inner-shell vacancies (K, L, M)
- Bragg''s Law: 2d sin θ = nλ (condition for constructive diffraction interference)

## Derivation: Derivation of Bragg''s Law of X-Ray Diffraction

**Step 1: Incident Wave Geometry on Parallel Lattice Planes**

$$
\text{Glancing angle } \theta \text{ between incident beam and lattice plane}
$$

Consider monochromatic X-rays of wavelength λ incident at glancing angle θ on parallel atomic planes separated by interplanar distance d.

**Step 2: Path Difference Determination**

$$
\Delta x = AB + BC = d \sin\theta + d \sin\theta = 2d \sin\theta
$$

Drawing perpendiculars from the incident and scattered ray fronts onto the second plane reveals the lower ray travels an extra distance equal to 2d sin θ.

**Step 3: Constructive Interference Condition**

$$
2d \sin\theta = n\lambda \quad (n = 1, 2, 3, \dots)
$$

For constructive interference (maximum intensity of diffracted beam), the path difference must be an integral multiple of the wavelength.

## Practice these exam-style questions

- **[4 marks]** Derive Bragg’s law of X-ray diffraction. Why are ordinary optical gratings unsuitable for X-ray diffraction?
- **[4 marks]** Differentiate between continuous and characteristic X-rays. What is the effect of increasing tube voltage on λ_min?

> **Teacher''s tip:** Crucial distinction: The angle θ in Bragg’s law is the GLANCING angle with the crystal surface, NOT the angle with the normal as in Snell’s law.','[{"name":"Duane-Hunt Cutoff Wavelength","latex":"\\lambda_{min} = \\frac{hc}{eV} = \\frac{12400}{V}\\text{ \\AA}","explanation":"Shortest wavelength possible when an electron converts 100% of kinetic energy into a single photon."},{"name":"Bragg''s Diffraction Law","latex":"2d \\sin\\theta = n\\lambda","explanation":"Path difference between reflected X-ray waves from adjacent crystal planes separated by distance d."},{"name":"Moseley''s Law","latex":"\\sqrt{\\nu} = a(Z - b)","explanation":"Linear relation between square root of frequency of characteristic line and atomic number Z."}]'::jsonb,null,'published',3,'neb-12',array['Photons']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Photons']::text[] where slug = 'x-rays-and-braggs-law' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('nuclear-physics-and-radioactivity','Nuclear Physics: Radioactivity & Mass Defect','पारमाणविक भौतिकी: रेडियोधर्मीयता र पिण्ड क्षय',12,'Modern Physics','Nucleus composition, nuclear density, mass defect and binding energy per nucleon curve, Rutherford-Soddy Radioactive Decay Law, half-life, mean life, and decay constant derivation.','## Key points

- Nuclear density is independent of mass number A (ρ_nucleus ≈ 2.3 × 10¹⁷ kg/m³)
- Mass defect: Δm = [Z·m_p + (A - Z)·m_n] - M_nucleus
- Binding Energy: BE = Δm · c² = Δm (in amu) × 931.5 MeV
- The BE/A curve peaks in the iron–nickel region (about 8.8 MeV per nucleon); nickel-62 has the highest binding energy per nucleon
- Radioactive Decay Law: N(t) = N₀ e^(-λt)
- Half-life relation: T_½ = ln(2) / λ = 0.693 / λ
- Mean life relation: τ = 1 / λ = 1.44 T_½

## Derivation: Derivation of Radioactive Decay Law (N = N₀ e^(-λt))

**Step 1: Rate of Disintegration Law**

$$
-\frac{dN}{dt} \propto N \implies \frac{dN}{dt} = -\lambda N
$$

The rate of decay of radioactive nuclei at any instant is directly proportional to the number of radioactive nuclei present at that instant. The negative sign denotes that N decreases as time increases.

**Step 2: Separation of Variables and Integration**

$$
\frac{dN}{N} = -\lambda dt \implies \int_{N_0}^{N} \frac{dN}{N} = -\lambda \int_{0}^{t} dt
$$

Integrate from initial time t = 0 (where N = N₀) to time t (where N nuclei remain undecayed).

**Step 3: Evaluating Definite Integrals**

$$
[\ln N]_{N_0}^N = -\lambda t \implies \ln\left(\frac{N}{N_0}\right) = -\lambda t
$$

Taking natural logarithm on left side.

**Step 4: Exponential Form & Half-Life**

$$
N = N_0 e^{-\lambda t}; \quad \text{When } t = T_{1/2}, \frac{N_0}{2} = N_0 e^{-\lambda T_{1/2}} \implies T_{1/2} = \frac{0.693}{\lambda}
$$

Yields the celebrated exponential decay law and connects half-life directly with the decay constant.

## Practice these exam-style questions

- **[8 marks]** State the laws of radioactive decay and deduce the relation N = N₀ e^(-λt). Hence show that half-life T_½ = 0.693/λ.
- **[8 marks]** Define mass defect and binding energy per nucleon. Draw the binding energy curve and explain fission and fusion based on it.

> **Teacher''s tip:** State -dN/dt = λN, define λ, show the integration limits and then substitute N = N₀/2 for the half-life. Marks depend on the question and its official scheme.','[{"name":"Mass Defect & Binding Energy","latex":"BE = \\Delta m \\cdot 931.5\\text{ MeV} = [Z m_p + (A-Z)m_n - M_N] \\cdot 931.5\\text{ MeV}","explanation":"For the 931.5 MeV conversion, every mass in the difference must be expressed in atomic mass units (u); equivalently BE = Δm c². Use nuclear masses with proton/neutron masses."},{"name":"Radioactive Decay Law","latex":"N(t) = N_0 e^{-\\lambda t} \\quad \\text{and} \\quad A(t) = -\\frac{dN}{dt} = \\lambda N","explanation":"Exponential decay of undecayed parent nuclei over time."},{"name":"Half-Life Relation","latex":"T_{1/2} = \\frac{\\ln 2}{\\lambda} = \\frac{0.693}{\\lambda}","explanation":"Time required for half of radioactive nuclei in a sample to disintegrate."}]'::jsonb,null,'published',4,'neb-12',array['Radioactivity and nuclear reaction','Nuclear physics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Radioactivity and nuclear reaction','Nuclear physics']::text[] where slug = 'nuclear-physics-and-radioactivity' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('semiconductors-and-rectifiers','Solid State & Semiconductors: p-n Junction & Rectifiers','अर्धचालक भौतिकी: p-n जङ्क्सन र रेक्टिफायर',12,'Modern Physics','Energy bands in solids (valence, conduction, band gap), intrinsic vs extrinsic semiconductors, p-n junction diode forward and reverse biasing, half-wave and full-wave center-tapped / bridge rectifiers.','## Key points

- Insulators typically have a large band gap; Si ≈ 1.1 eV and Ge ≈ 0.7 eV are common semiconductors. Conductors have partially filled or overlapping bands. There is no universal 3 eV boundary.
- n-type: Doped with pentavalent impurities (P, As, Sb), majority carriers are electrons
- p-type: Doped with trivalent impurities (B, Al, Ga, In), majority carriers are holes
- Depletion region is formed by diffusion of majority carriers across junction creating immobile ions
- Forward Bias: p connected to +ve, n to -ve -> Depletion layer narrows, large current conducts
- Reverse Bias: p connected to -ve, n to +ve -> Depletion layer widens, negligible leakage current
- Full-wave rectifier efficiency: η_max = 81.1% (twice that of half-wave 40.5%)

## Derivation: Full-Wave Rectifier Circuit Operation and Efficiency

**Step 1: Center-Tapped Transformer & Diode Arrangement**

$$
\text{AC voltage } v_i = V_0 \sin(\omega t)
$$

The secondary coil of transformer is center-tapped (ground/zero potential). Two diodes D₁ and D₂ are connected such that during positive half-cycle, terminal A is positive with respect to center tap, making D₁ forward biased and D₂ reverse biased.

**Step 2: Negative Half-Cycle Conduction**

$$
\text{Current through } R_L \text{ flows in the SAME direction in both cycles}
$$

During negative half-cycle, terminal B is positive with respect to center tap. Diode D₂ becomes forward biased and D₁ reverse biased. Current still flows through load resistor R_L from top to bottom.

**Step 3: Mathematical Efficiency Deduction**

$$
\eta = \frac{P_{dc}}{P_{ac}} = \frac{(2I_0/\pi)^2 R_L}{(I_0/\sqrt{2})^2 (r_f + R_L)} = \frac{8}{\pi^2} \approx 81.1\% \quad (\text{when } r_f \ll R_L)
$$

Efficiency of full-wave rectifier is approximately 81.1% in the ideal model (8/π²), about twice the half-wave value (4/π² ≈ 40.5%). Real diode and transformer losses reduce it.

## Practice these exam-style questions

- **[8 marks]** Explain the working of a full-wave center-tapped rectifier with circuit diagram and input-output waveforms.
- **[4 marks]** Explain the formation of depletion region and potential barrier in an unbiased p-n junction diode.

> **Teacher''s tip:** Make sure to draw neat input and output waveforms showing all peaks aligned. Follow the mark allocation in the actual question; waveform marks are not fixed across all papers.','[{"name":"Rectifier Efficiency Formula","latex":"\\eta = \\frac{P_{dc}}{P_{ac}} = \\frac{I_{dc}^2 R_L}{I_{rms}^2 (r_f + R_L)}","explanation":"Ratio of DC output power across load to AC input power supplied."},{"name":"Full-Wave DC Current & Voltage","latex":"I_{dc} = \\frac{2 I_0}{\\pi} \\approx 0.637 I_0, \\quad V_{dc} = \\frac{2 V_0}{\\pi}","explanation":"Average output current across load resistor in full wave rectification."},{"name":"Ripple Factor","latex":"r = \\sqrt{\\left(\\frac{I_{rms}}{I_{dc}}\\right)^2 - 1} = 0.482 \\text{ (Full Wave)}, \\quad 1.21 \\text{ (Half Wave)}","explanation":"Measure of unwanted AC component remaining in rectified output."}]'::jsonb,null,'published',5,'neb-12',array['Semiconductor devices','Semiconductors']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Semiconductor devices','Semiconductors']::text[] where slug = 'semiconductors-and-rectifiers' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('wave-optics-interference','Wave Optics: Interference & Young’s Double Slit','तरङ्ग प्रकाशिकी: व्यतिकरण र योङको डबल स्लिट',12,'Wave & Optics','Huygens'' wave principle, Young''s double slit experiment, fringe width derivation (β = λD/d), and conditions for sustained interference.','## Key points

- Huygens’ principle: Every point on a wavefront acts as a secondary spherical wavelet source
- Coherent sources have constant phase difference and identical frequency
- Path difference for bright fringe (maxima): Δx = nλ
- Path difference for dark fringe (minima): Δx = (2n - 1)λ / 2
- Fringe width is uniform: β = λD / d

## Derivation: Derivation of Fringe Width (β = λD/d) in Young''s Double Slit Experiment

**Step 1: Geometry of Two Coherent Slits S₁ and S₂**

$$
S_1S_2 = d, \quad \text{Distance to screen } = D
$$

Let two narrow slits S₁ and S₂ be illuminated by monochromatic light of wavelength λ. P is a point on screen at distance y from central axis O.

**Step 2: Path Difference Calculation**

$$
(S_2P)^2 - (S_1P)^2 = \left[D^2 + \left(y + \frac{d}{2}\right)^2\right] - \left[D^2 + \left(y - \frac{d}{2}\right)^2\right] = 2yd
$$

Using Pythagoras theorem on triangles S₂P N₂ and S₁P N₁.

**Step 3: Approximation for D >> d**

$$
S_2P - S_1P = \frac{2yd}{S_2P + S_1P} \approx \frac{2yd}{2D} = \frac{yd}{D}
$$

For D much greater than d and small observation angles (|y| much less than D), S₂P + S₁P ≈ 2D.

**Step 4: Fringe Width Deduction**

$$
y_n = \frac{n\lambda D}{d} \implies \beta = y_{n+1} - y_n = \frac{\lambda D}{d}
$$

The separation between any two consecutive bright (or dark) fringes is constant.

## Practice these exam-style questions

- **[8 marks]** Describe Young’s double slit experiment and derive an expression for fringe width β = λD/d.

> **Teacher''s tip:** Ensure students write: "All bright and dark fringes in YDSE have equal width β = λD/d, unlike single slit diffraction where the central maximum is double the width."','[{"name":"Fringe Width in YDSE","latex":"\\beta = \\frac{\\lambda D}{d}","explanation":"Distance between any two successive bright or dark fringes. D is screen distance, d is slit separation."},{"name":"Fringe Shift in Thin Film","latex":"\\Delta y = \\frac{D}{d} (\\mu - 1) t","explanation":"Lateral displacement of fringe pattern when a thin transparent sheet of thickness t and refractive index μ is placed in one path."}]'::jsonb,null,'published',6,'neb-12',array['Interference','Physical optics','Superposition']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Interference','Physical optics','Superposition']::text[] where slug = 'wave-optics-interference' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('thermodynamics-carnot-engine','Heat & Thermodynamics: Carnot Engine','ताप र थर्मोडायनामिक्स: कार्नो इन्जिन',12,'Heat & Thermodynamics','First-law and adiabatic-process formulas, the four reversible strokes of the Carnot cycle, and its efficiency derivation (η = 1 - T₂/T₁).','## Key points

- First Law: dQ = dU + dW (Conservation of energy)
- Adiabatic process equation: PV^γ = constant, where γ = Cp / Cv
- Carnot cycle is ideal reversible cycle consisting of 2 isothermal and 2 adiabatic operations
- Carnot efficiency depends ONLY on temperatures of source and sink: η = 1 - T₂/T₁
- No real heat engine can have 100% efficiency because sink temperature T₂ cannot be 0 K

## Derivation: Derivation of Efficiency of Carnot Reversible Heat Engine

**Step 1: Stroke 1: Isothermal Expansion at Temperature T₁**

$$
W_1 = Q_1 = n R T_1 \ln\left(\frac{V_2}{V_1}\right)
$$

Working substance absorbs heat Q₁ reversibly from source at constant temperature T₁ while expanding from V₁ to V₂.

**Step 2: Stroke 2: Adiabatic Expansion from T₁ to T₂**

$$
W_2 = \frac{n R (T_1 - T_2)}{\gamma - 1}
$$

Cylinder placed on non-conducting stand. Gas expands adiabatically until temperature falls to sink temperature T₂.

**Step 3: Stroke 3: Isothermal Compression at Temperature T₂**

$$
W_3 = -Q_2 = -n R T_2 \ln\left(\frac{V_3}{V_4}\right)
$$

Gas compressed while on sink at T₂, rejecting heat Q₂.

**Step 4: Stroke 4: Adiabatic Compression from T₂ back to T₁**

$$
W_4 = -\frac{n R (T_1 - T_2)}{\gamma - 1} = -W_2
$$

Gas compressed adiabatically back to initial state (P₁, V₁, T₁). Net work W = W₁ + W₂ + W₃ + W₄ = W₁ - |W₃|.

**Step 5: Adiabatic Relations and Final Efficiency**

$$
\frac{V_2}{V_1} = \frac{V_3}{V_4} \implies \eta = \frac{W}{Q_1} = 1 - \frac{T_2}{T_1}
$$

Combining strokes yields the classic Carnot efficiency formula.

## Practice these exam-style questions

- **[8 marks]** Describe Carnot cycle. Derive an expression for its efficiency and state Carnot theorem.

> **Teacher''s tip:** Study reminder: Temperatures T₁ and T₂ must always be converted to absolute scale (Kelvin). Students losing marks by using degrees Celsius is the #1 mistake.','[{"name":"Carnot Engine Efficiency","latex":"\\eta = 1 - \\frac{Q_2}{Q_1} = 1 - \\frac{T_2}{T_1} = \\frac{T_1 - T_2}{T_1}","explanation":"T₁ is source absolute temperature and T₂ is sink absolute temperature in Kelvin."},{"name":"Work Done in Adiabatic Expansion","latex":"W = \\frac{nR(T_1 - T_2)}{\\gamma - 1} = \\frac{P_1 V_1 - P_2 V_2}{\\gamma - 1}","explanation":"Work done purely at the expense of internal energy."}]'::jsonb,null,'published',7,'neb-12',array['Second law of thermodynamics','Thermodynamics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Second law of thermodynamics','Thermodynamics']::text[] where slug = 'thermodynamics-carnot-engine' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('vectors','Vectors','',11,'Mechanics','A vector has size and direction. A scalar has only size.','- A vector has size and direction. A scalar has only size.
- Split a vector into two parts at right angles, work with each part, then combine them.

## Key formulas

**Horizontal part**

$$F_x = F\cos\theta$$

**Vertical part**

$$F_y = F\sin\theta$$

**Resultant of two vectors**

$$R^2 = A^2 + B^2 + 2AB\cos\theta$$

> **Try it yourself:** open the [vectors experiment in the V-Lab](/lab/slope) and change the values.','[{"name":"Horizontal part","latex":"F_x = F\\cos\\theta"},{"name":"Vertical part","latex":"F_y = F\\sin\\theta"},{"name":"Resultant of two vectors","latex":"R^2 = A^2 + B^2 + 2AB\\cos\\theta"}]'::jsonb,null,'published',100,'neb-11',array['Vectors','Scalars and vectors']::text[],'slope')
on conflict (slug) do nothing;
update public.notes set topics = array['Vectors','Scalars and vectors']::text[] where slug = 'vectors' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('kinematics-and-projectiles','Kinematics and projectiles','',11,'Mechanics','A projectile moves under gravity alone. Its horizontal velocity stays constant.','- A projectile moves under gravity alone. Its horizontal velocity stays constant.
- Its vertical velocity changes by $g$ every second. Treat the two directions separately.
- The area under a velocity-time graph is the displacement.

## Key formulas

**Time of flight**

$$T = \dfrac{2u\sin\theta}{g}$$

**Greatest height**

$$H = \dfrac{u^2\sin^2\theta}{2g}$$

**Range**

$$R = \dfrac{u^2\sin 2\theta}{g}$$

> **Try it yourself:** open the [kinematics and projectiles experiment in the V-Lab](/lab/projectile) and change the values.','[{"name":"Time of flight","latex":"T = \\dfrac{2u\\sin\\theta}{g}"},{"name":"Greatest height","latex":"H = \\dfrac{u^2\\sin^2\\theta}{2g}"},{"name":"Range","latex":"R = \\dfrac{u^2\\sin 2\\theta}{g}"}]'::jsonb,null,'published',101,'neb-11',array['Kinematics']::text[],'projectile')
on conflict (slug) do nothing;
update public.notes set topics = array['Kinematics']::text[] where slug = 'kinematics-and-projectiles' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('dynamics','Dynamics','',11,'Mechanics','Force is the rate of change of momentum.','- Force is the rate of change of momentum.
- When no outside force acts, total momentum stays the same.

## Key formulas

**Newton’s second law**

$$F = ma$$

**Conservation of momentum**

$$m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$$

> **Try it yourself:** open the [dynamics experiment in the V-Lab](/lab/slope) and change the values.','[{"name":"Newton’s second law","latex":"F = ma"},{"name":"Conservation of momentum","latex":"m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2"}]'::jsonb,null,'published',102,'neb-11',array['Dynamics','Newton’s laws of motion']::text[],'slope')
on conflict (slug) do nothing;
update public.notes set topics = array['Dynamics','Newton’s laws of motion']::text[] where slug = 'dynamics' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('work-energy-and-power','Work, energy and power','',11,'Mechanics','Work done by the net force equals the change in kinetic energy.','- Work done by the net force equals the change in kinetic energy.
- Power is the rate of doing work.

## Key formulas

**Work**

$$W = Fs\cos\theta$$

**Kinetic energy**

$$KE = \tfrac12 mv^2$$

**Power**

$$P = \dfrac{W}{t}$$
','[{"name":"Work","latex":"W = Fs\\cos\\theta"},{"name":"Kinetic energy","latex":"KE = \\tfrac12 mv^2"},{"name":"Power","latex":"P = \\dfrac{W}{t}"}]'::jsonb,null,'published',103,'neb-11',array['Work, energy and power']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Work, energy and power']::text[] where slug = 'work-energy-and-power' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('circular-motion','Circular motion','',11,'Mechanics','Velocity keeps changing direction, so the body accelerates even at constant speed.','- Velocity keeps changing direction, so the body accelerates even at constant speed.
- The acceleration points towards the centre.

## Key formulas

**Linear and angular speed**

$$v = \omega r$$

**Centripetal acceleration**

$$a = \dfrac{v^2}{r}$$

**Centripetal force**

$$F = \dfrac{mv^2}{r}$$
','[{"name":"Linear and angular speed","latex":"v = \\omega r"},{"name":"Centripetal acceleration","latex":"a = \\dfrac{v^2}{r}"},{"name":"Centripetal force","latex":"F = \\dfrac{mv^2}{r}"}]'::jsonb,null,'published',104,'neb-11',array['Circular motion','Uniform circular motion','Motion in a circle']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Circular motion','Uniform circular motion','Motion in a circle']::text[] where slug = 'circular-motion' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('simple-harmonic-motion','Simple harmonic motion','',12,'Mechanics','In simple harmonic motion the acceleration is proportional to displacement and points to the middle.','- In simple harmonic motion the acceleration is proportional to displacement and points to the middle.
- A simple pendulum’s period depends on its length and on $g$, for small swings.

## Key formulas

**Condition for SHM**

$$a = -\omega^2 x$$

**Simple pendulum**

$$T = 2\pi\sqrt{\dfrac{l}{g}}$$

> **Try it yourself:** open the [simple harmonic motion experiment in the V-Lab](/lab/pendulum) and change the values.','[{"name":"Condition for SHM","latex":"a = -\\omega^2 x"},{"name":"Simple pendulum","latex":"T = 2\\pi\\sqrt{\\dfrac{l}{g}}"}]'::jsonb,null,'published',105,'neb-12',array['Periodic motion','Simple harmonic motion','Oscillations']::text[],'pendulum')
on conflict (slug) do nothing;
update public.notes set topics = array['Periodic motion','Simple harmonic motion','Oscillations']::text[] where slug = 'simple-harmonic-motion' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('first-law-of-thermodynamics','First law of thermodynamics','',12,'Heat & Thermodynamics','Heat given to a gas raises its internal energy, does work, or both.','- Heat given to a gas raises its internal energy, does work, or both.
- The first law is conservation of energy.

## Key formulas

**First law**

$$\Delta Q = \Delta U + \Delta W$$

**Work done by a gas**

$$\Delta W = P\,\Delta V$$
','[{"name":"First law","latex":"\\Delta Q = \\Delta U + \\Delta W"},{"name":"Work done by a gas","latex":"\\Delta W = P\\,\\Delta V"}]'::jsonb,null,'published',106,'neb-12',array['First law of thermodynamics','Thermodynamics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['First law of thermodynamics','Thermodynamics']::text[] where slug = 'first-law-of-thermodynamics' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('transfer-of-heat','Transfer of heat','',11,'Heat & Thermodynamics','Heat moves by conduction, convection and radiation.','- Heat moves by conduction, convection and radiation.
- Conduction is faster through a thin, wide slab with a large temperature difference.

## Key formulas

**Rate of conduction**

$$\dfrac{Q}{t} = \dfrac{kA(\theta_1 - \theta_2)}{x}$$
','[{"name":"Rate of conduction","latex":"\\dfrac{Q}{t} = \\dfrac{kA(\\theta_1 - \\theta_2)}{x}"}]'::jsonb,null,'published',107,'neb-11',array['Rate of heat flow','Transfer of heat']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Rate of heat flow','Transfer of heat']::text[] where slug = 'transfer-of-heat' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('wave-motion','Wave motion','',12,'Wave & Optics','A wave carries energy without carrying matter along with it.','- A wave carries energy without carrying matter along with it.
- When two waves meet, their displacements add.

## Key formulas

**Wave speed**

$$v = f\lambda$$

**Progressive wave**

$$y = A\sin(\omega t - kx)$$

> **Try it yourself:** open the [wave motion experiment in the V-Lab](/lab/waves) and change the values.','[{"name":"Wave speed","latex":"v = f\\lambda"},{"name":"Progressive wave","latex":"y = A\\sin(\\omega t - kx)"}]'::jsonb,null,'published',108,'neb-12',array['Wave motion','Mechanical waves','Waves','Superposition','Waves in pipes and strings','Sound waves']::text[],'waves')
on conflict (slug) do nothing;
update public.notes set topics = array['Wave motion','Mechanical waves','Waves','Superposition','Waves in pipes and strings','Sound waves']::text[] where slug = 'wave-motion' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('dc-circuits','DC circuits','',11,'Electricity & Magnetism','Current is the rate of flow of charge.','- Current is the rate of flow of charge.
- Resistors in series add up. Resistors in parallel give a smaller total.

## Key formulas

**Ohm’s law**

$$V = IR$$

**Resistors in parallel**

$$\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2}$$

**Electric power**

$$P = VI$$

> **Try it yourself:** open the [dc circuits experiment in the V-Lab](/lab/ohm) and change the values.','[{"name":"Ohm’s law","latex":"V = IR"},{"name":"Resistors in parallel","latex":"\\dfrac{1}{R} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}"},{"name":"Electric power","latex":"P = VI"}]'::jsonb,null,'published',109,'neb-11',array['DC circuits','Electrical circuits','Current electricity','Electricity']::text[],'ohm')
on conflict (slug) do nothing;
update public.notes set topics = array['DC circuits','Electrical circuits','Current electricity','Electricity']::text[] where slug = 'dc-circuits' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('lenses','Lenses','',11,'Wave & Optics','A convex lens can form real or virtual images. It depends on where the object is.','- A convex lens can form real or virtual images. It depends on where the object is.
- A concave lens always gives a virtual, smaller, upright image of a real object.

## Key formulas

**Lens formula**

$$\dfrac{1}{f} = \dfrac{1}{u} + \dfrac{1}{v}$$

**Power of a lens**

$$P = \dfrac{1}{f}$$

> **Try it yourself:** open the [lenses experiment in the V-Lab](/lab/lens) and change the values.','[{"name":"Lens formula","latex":"\\dfrac{1}{f} = \\dfrac{1}{u} + \\dfrac{1}{v}"},{"name":"Power of a lens","latex":"P = \\dfrac{1}{f}"}]'::jsonb,null,'published',110,'neb-11',array['Lenses','Refraction through prisms and lenses']::text[],'lens')
on conflict (slug) do nothing;
update public.notes set topics = array['Lenses','Refraction through prisms and lenses']::text[] where slug = 'lenses' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('semiconductors-and-the-p-n-junction','Semiconductors and the p-n junction','',12,'Modern Physics','Doping adds extra electrons (n-type) or holes (p-type).','- Doping adds extra electrons (n-type) or holes (p-type).
- A p-n junction lets current pass easily in one direction only.

> **Try it yourself:** open the [semiconductors and the p-n junction experiment in the V-Lab](/lab/diode) and change the values.','[]'::jsonb,null,'published',111,'neb-12',array['Semiconductors','Semiconductor devices']::text[],'diode')
on conflict (slug) do nothing;
update public.notes set topics = array['Semiconductors','Semiconductor devices']::text[] where slug = 'semiconductors-and-the-p-n-junction' and topics = '{}';

do $seed$ begin if (select count(*) from public.questions where seed_key is null) = 0 then
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('electrons-and-photons','MCQ',1,'Work Function & Kinetic Energy','When ultraviolet light of wavelength 300 nm is incident on a metal surface, photoelectrons are emitted. If the frequency of incident radiation is doubled, the maximum kinetic energy of the emitted photoelectrons will:','["Remain unchanged","Be doubled","Become more than double","Become less than double"]'::jsonb,2,'According to Einstein''s equation, K_max = hν - φ. When frequency is doubled: K''_max = h(2ν) - φ = 2(hν - φ) + φ = 2 K_max + φ. Since work function φ > 0, the new maximum kinetic energy is strictly GREATER than twice the initial kinetic energy.','published',1,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('bohr-atom-and-spectral-series','MCQ',1,'Bohr Radius Ratio in Hydrogen','According to Bohr''s atomic theory, the ratio of the radius of the first orbit to that of the second orbit in a hydrogen atom is:','["1 : 2","1 : 4","2 : 1","4 : 1"]'::jsonb,1,'From Bohr''s formula, radius r_n ∝ n². Therefore, r₁ / r₂ = 1² / 2² = 1 / 4. The ratio is 1:4.','published',2,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('x-rays-and-braggs-law','MCQ',1,'Cutoff Wavelength of X-Rays','The minimum cutoff wavelength (λ_min) of continuous X-rays produced in a Coolidge tube depends primarily on:','["Atomic number of target material","Accelerating potential applied across tube (V)","Filament heating current","Nature of gas inside tube"]'::jsonb,1,'From Duane-Hunt law: λ_min = hc / (eV). The shortest cutoff wavelength depends exclusively on the accelerating potential difference V between cathode and target anode, independent of the target material.','published',3,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('nuclear-physics-and-radioactivity','MCQ',1,'Radioactive Sample Remaining Fraction','A radioactive element has a half-life of 20 days. The fraction of the original sample remaining undecayed after 60 days is:','["1/2","1/4","1/8","1/16"]'::jsonb,2,'Number of half-lives n = t / T_½ = 60 / 20 = 3. Remaining fraction N / N₀ = (1/2)ⁿ = (1/2)³ = 1/8.','published',4,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('semiconductors-and-rectifiers','MCQ',1,'Semiconductor Depletion Layer','When a p-n junction diode is reverse-biased, the width of the depletion layer:','["Increases","Decreases","Remains unaffected","Becomes zero"]'::jsonb,0,'Under reverse bias, the external battery pulls majority carriers (holes in p-region, electrons in n-region) away from the junction, thereby broadening the immobile ion space-charge region (depletion layer).','published',5,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('thermodynamics-carnot-engine','MCQ',1,'Carnot Engine Efficiency','A Carnot engine operates between temperatures of 227°C and 27°C. Its theoretical thermal efficiency is:','["20%","40%","50%","88%"]'::jsonb,1,'Convert to absolute Kelvin: T₁ = 227 + 273 = 500 K, T₂ = 27 + 273 = 300 K. Efficiency η = 1 - (T₂ / T₁) = 1 - (300 / 500) = 1 - 0.6 = 0.40 = 40%.','published',6,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('electrons-and-photons','Short',4,'Explain Photoelectric Characteristics via Einstein’s Equation','State Einstein’s photoelectric equation. Explain on its basis: (i) why there is a threshold frequency, and (ii) why photoelectric emission is instantaneous.','[]'::jsonb,null,'**Model answer**

- Einstein''s Photoelectric Equation: hν = φ + ½mv_max², where hν is energy of incident photon, φ is work function of target metal, and ½mv_max² is maximum kinetic energy of emitted photoelectrons.
- (i) Existence of Threshold Frequency: Since kinetic energy cannot be negative, photoemission requires hν ≥ φ, which means ν ≥ φ/h. The minimum frequency ν₀ = φ/h is the threshold frequency. Radiation with frequency ν < ν₀ cannot overcome the surface binding energy, regardless of light intensity.
- (ii) Instantaneous Emission: In quantum theory, light interacts as discrete localized packets (photons). An electron absorbs a photon in a single interaction; the photon is absorbed, so this is not an elastic collision. Unlike classical wave theory, there is no progressive energy accumulation time required.

**Marking scheme**

| Point | Marks |
|---|---|
| Statement of Einstein equation hν = φ + K_max with terms defined | 1 |
| Explanation of threshold frequency (ν < ν₀ => K_max < 0, unphysical) | 1.5 |
| Explanation of instantaneous emission (single photon-electron collision) | 1.5 |','published',7,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('x-rays-and-braggs-law','Short',4,'Bragg’s Law Formulation & Why Light Gratings Fail for X-Rays','State Bragg’s law of X-ray diffraction and derive the formula 2d sin θ = nλ. Explain why ordinary optical diffraction gratings are unsuitable for resolving X-ray diffraction in this experiment.','[]'::jsonb,null,'**Model answer**

- Bragg''s Law states that when a monochromatic X-ray beam strikes parallel crystal planes at glancing angle θ, constructive interference occurs when the path difference between waves reflected from adjacent planes is an integral multiple of the wavelength: 2d sin θ = nλ.
- Derivation: For two parallel planes separated by distance d, the lower ray travels an extra path before reflection (d sin θ) and after reflection (d sin θ). Total path difference Δx = 2d sin θ. For constructive interference, Δx = nλ, yielding 2d sin θ = nλ.
- Why Ordinary Optical Gratings Are Unsuitable: Noticeable diffraction requires the obstacle/slit spacing (d) to be comparable in size to the wavelength (λ). Optical diffraction gratings have ruling separation of order 10⁻⁶ m (microns), whereas X-rays have tiny wavelengths of order 10⁻¹⁰ m (0.1 nm). Therefore, λ/d ≈ 10⁻⁴, producing negligible diffraction angles. Crystal lattice spacings (roughly 0.1–0.3 nm) give useful diffraction angles. Specially designed X-ray gratings also exist.

**Marking scheme**

| Point | Marks |
|---|---|
| Derivation of 2d sin θ = nλ with ray path diagram | 2.5 |
| Explanation of grating spacing comparison (d vs λ) | 1.5 |','published',8,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('nuclear-physics-and-radioactivity','Short',4,'Nuclear Binding Energy Curve & Stability','Sketch the curve showing binding energy per nucleon (BE/A) as a function of mass number A. Using this curve, explain why both nuclear fission and nuclear fusion release energy.','[]'::jsonb,null,'**Model answer**

- The Binding Energy per nucleon curve rises sharply from light nuclei (²H ≈ 1.1 MeV) up to a broad plateau between A = 30 and 170 with a maximum in the iron–nickel region (about 8.8 MeV/nucleon; the highest value is at ⁶²Ni), and then gently decreases to ~7.6 MeV/nucleon for heavy nuclei like ²³⁸U.
- Explanation of Nuclear Fission: When a heavy, less stable nucleus (like ²³⁵U with BE/A ≈ 7.6 MeV) splits into two intermediate nuclei (like Ba and Kr with BE/A ≈ 8.5 MeV), the binding energy per nucleon increases. The daughter nuclei are more tightly bound, and the mass difference is released as massive kinetic energy and radiation.
- Explanation of Nuclear Fusion: When two light nuclei (like ²H and ³H with low BE/A ≈ 1.1–2.8 MeV) fuse to form a helium nucleus ⁴He (BE/A ≈ 7.1 MeV), there is an enormous leap in binding energy per nucleon, liberating huge amounts of thermonuclear energy.

**Marking scheme**

| Point | Marks |
|---|---|
| Neat graph of BE/A versus mass number A with key landmarks | 1.5 |
| Explanation of nuclear fission of heavy nuclei | 1.25 |
| Explanation of nuclear fusion of lighter nuclei | 1.25 |','published',9,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('electrons-and-photons','Long',8,'Millikan’s Oil Drop Experiment (Full Theory & Derivation)','Describe Millikan’s oil drop experiment to determine the charge of an electron. Deduce necessary mathematical expressions for (a) the radius of the oil drop, and (b) the charge carried by the drop.','[]'::jsonb,null,'**Model answer**

- Apparatus: Two parallel metallic plates separated by distance d in an enclosed chamber with glass windows. Highly insulating oil is sprayed via an atomizer into the upper chamber; droplets pick up frictional charge and enter through a pinhole. An X-ray beam ionizes surrounding air to add charges to drops. A traveling microscope with micrometer eyepiece observes the droplets.
- Part A: Motion Under Gravity Alone (Downward Terminal Velocity v₁): When electric field is OFF, the droplet of radius r, density ρ falls in air of density σ and viscosity η. Forces acting: Weight W = 4/3 π r³ ρ g (downward), Upthrust U = 4/3 π r³ σ g (upward), Viscous force F_v = 6 π η r v₁ (upward). At terminal speed: W - U = F_v => 4/3 π r³ (ρ - σ) g = 6 π η r v₁. Solving for radius: r = √[ 9η v₁ / (2(ρ - σ)g) ].
- Part B: Motion Under Electric Field (Upward Terminal Velocity v₂): A potential difference V is applied so the top plate is positive and electric field E = V/d directs downward, exerting upward electrical force of magnitude F_e = |q|E on negatively charged drop. Upward electrical force balances effective weight and downward viscous drag: qE - (W - U) = 6 π η r v₂. But (W - U) = 6 π η r v₁. Thus, qE = 6 π η r (v₁ + v₂). Substituting E = V/d: q = [ 6 π η r (v₁ + v₂) d ] / V.
- Part C: Quantization Conclusion: By repeating measurements for thousands of droplets of varying sizes, Millikan discovered that the magnitude |q| of the charge on each drop was an integer multiple of a fundamental unit: q = n·e, where e = 1.602 × 10⁻¹⁹ C.

**Marking scheme**

| Point | Marks |
|---|---|
| Experimental apparatus description and neat labeled diagram | 2 |
| Motion under gravity alone & Stokes’ law deduction of drop radius r | 2 |
| Motion under electric field & complete charge deduction q | 2.5 |
| Conclusion on charge quantization (q = ne) | 1.5 |','published',10,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('bohr-atom-and-spectral-series','Long',8,'Bohr’s Postulates & Hydrogen Energy Levels Derivation','State Bohr’s postulates for the hydrogen atom. Deduce an expression for the radius of the n-th stationary orbit and show that the total energy of an electron in the n-th orbit is inversely proportional to n².','[]'::jsonb,null,'**Model answer**

- Bohr’s Postulates: (1) An electron revolves around the nucleus only in certain stable, non-radiating orbits where centripetal force is supplied by Coulomb electrostatic attraction. (2) Only those orbits are permitted in which orbital angular momentum is an integral multiple of h/(2π): L = mvr = nh/(2π). (3) Radiation is emitted or absorbed only when an electron jumps from one stationary state (E_i) to another (E_f): hν = |E_i - E_f|; emission requires E_i > E_f, and absorption requires E_f > E_i.
- Radius Derivation: Balancing Coulomb force with centripetal force: m v² / r = (1 / 4πε₀) (e² / r²) => m v² r = e² / (4πε₀). From second postulate: v = n h / (2π m r). Substituting v: m (n² h² / (4π² m² r²)) r = e² / (4πε₀) => r_n = (ε₀ n² h²) / (π m e²). For ground state n = 1 in hydrogen, r₁ = 0.529 × 10⁻¹⁰ m = 0.529 Å.
- Total Energy Derivation: Kinetic Energy K = ½ m v² = e² / (8πε₀ r). Potential Energy U = -(1 / 4πε₀) (e² / r). Total Energy E = K + U = -e² / (8πε₀ r). Substituting r_n: E_n = - [ m e⁴ ] / [ 8 ε₀² n² h² ]. Substituting fundamental constants yields: E_n = -13.6 / n² eV.
- Significance of Negative Sign: The negative sign indicates that the electron is bound to the nucleus by attractive electrostatic forces. Work must be done from outside to detach the electron and take it to infinity (E_∞ = 0).

**Marking scheme**

| Point | Marks |
|---|---|
| Three Bohr postulates clearly stated | 2 |
| Derivation of orbital radius r_n = ε₀ n² h² / (π m e²) | 2 |
| Derivation of total energy E_n = -13.6 / n² eV | 2 |
| Explanation of negative sign and energy level diagram | 2 |','published',11,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('electrons-and-photons','Numerical',4,'Photoelectric Stopping Potential & Work Function','Light of wavelength 2000 Å falls on an aluminum surface. In aluminum, 4.2 eV energy is required to remove an electron. Calculate: (a) the maximum kinetic energy of the photoelectrons, (b) the stopping potential, and (c) the threshold wavelength. (Given: h = 6.63 × 10⁻³⁴ J·s, c = 3 × 10⁸ m/s, 1 eV = 1.6 × 10⁻¹⁹ J).','[]'::jsonb,null,'**Given**

- Incident wavelength (λ): 2000 Å = 2000 × 10⁻¹⁰ m = 2 × 10⁻⁷ m
- Work function (φ): 4.2 eV
- Planck constant (h): 6.63 × 10⁻³⁴ J·s
- Speed of light (c): 3 × 10⁸ m/s
- Charge of electron (e): 1.6 × 10⁻¹⁹ C

**Formula used:** E = hc / λ; K_max = E - φ; V₀ = K_max / e; λ₀ = hc / φ

**Solution**

- Calculate incident photon energy: E = (6.63 × 10⁻³⁴ × 3 × 10⁸) / (2 × 10⁻⁷) = 9.945 × 10⁻¹⁹ J = (9.945 × 10⁻¹⁹) / (1.6 × 10⁻¹⁹) = 6.216 eV
- Calculate maximum kinetic energy: K_max = E - φ = 6.216 eV - 4.2 eV = 2.016 eV (or 3.226 × 10⁻¹⁹ J)
- Calculate stopping potential: Since K_max = eV₀, V₀ = 2.016 V
- Calculate threshold wavelength: λ₀ = hc / φ = (6.63 × 10⁻³⁴ × 3 × 10⁸) / (4.2 × 1.6 × 10⁻¹⁹) = 2.96 × 10⁻⁷ m = 2960 Å

**Answer:** K_max = 2.02 eV; Stopping Potential V₀ = 2.02 V; Threshold wavelength λ₀ = 2960 Å','published',12,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('bohr-atom-and-spectral-series','Numerical',4,'Hydrogen Balmer Series Wavelength & Frequency','Calculate the wavelength and frequency of the H_α line (the first line) of the Balmer series in the hydrogen spectrum. (Given: Rydberg constant R_H = 1.097 × 10⁷ m⁻¹).','[]'::jsonb,null,'**Given**

- Lower state (n₁): 2 (Balmer series condition)
- Upper state (n₂): 3 (First line H_α transition)
- Rydberg constant (R_H): 1.097 × 10⁷ m⁻¹
- Speed of light (c): 3 × 10⁸ m/s

**Formula used:** 1 / λ = R_H [ 1 / n₁² - 1 / n₂² ] and ν = c / λ

**Solution**

- Substitute n₁ = 2 and n₂ = 3 into Rydberg formula: 1 / λ = 1.097 × 10⁷ [ 1/4 - 1/9 ]
- Simplify fraction: (9 - 4) / 36 = 5 / 36
- 1 / λ = 1.097 × 10⁷ × (5 / 36) = 1.5236 × 10⁶ m⁻¹
- Wavelength λ = 1 / (1.5236 × 10⁶) = 6.563 × 10⁻⁷ m = 656.3 nm = 6563 Å (Red color in visible spectrum)
- Frequency ν = c / λ = (3 × 10⁸) / (6.563 × 10⁻⁷) = 4.57 × 10¹⁴ Hz

**Answer:** Wavelength λ = 656.3 nm (6563 Å); Frequency ν = 4.57 × 10¹⁴ Hz','published',13,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('nuclear-physics-and-radioactivity','Numerical',4,'Radioactive Decay Constant & Disintegration Rate','The half-life of Radon is 3.8 days. Find: (a) the decay constant per second, and (b) the time taken for 75% of a given radon sample to decay.','[]'::jsonb,null,'**Given**

- Half-life T_½: 3.8 days = 3.8 × 24 × 3600 s = 328,320 s
- Decayed percentage: 75% (Remaining undecayed N = 25% of N₀ = N₀ / 4)

**Formula used:** λ = 0.693 / T_½ and N / N₀ = (1/2)ⁿ where t = n · T_½

**Solution**

- Decay constant λ = 0.693 / 328,320 s = 2.11 × 10⁻⁶ s⁻¹
- Fraction remaining undecayed: N / N₀ = 100% - 75% = 25% = 1/4
- Since (1/2)ⁿ = 1/4 = (1/2)², the number of elapsed half-lives n = 2
- Total time required t = n × T_½ = 2 × 3.8 days = 7.6 days

**Answer:** Decay constant λ = 2.11 × 10⁻⁶ s⁻¹; Time taken = 7.6 days','published',14,12,true,'neb-12');
end if; end $seed$;

insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:vectors:0','vectors','MCQ',1,'','Forces of 3 N and 4 N act at right angles. Their resultant is:','["1 N","5 N","7 N","12 N"]'::jsonb,1,'At right angles, $R^2 = 3^2 + 4^2 = 25$, so $R = 5$ N.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:vectors:1','vectors','MCQ',1,'','A 50 N force acts at 37° above the horizontal. Its horizontal part is about:','["30 N","37 N","40 N","50 N"]'::jsonb,2,'$50 \times \cos 37° = 39.9$ N, which is about 40 N.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:vectors:2','vectors','MCQ',1,'','Two equal vectors have a resultant the same size as each of them. The angle between them is:','["60°","90°","120°","180°"]'::jsonb,2,'Put $R = A = B$ in $R^2 = A^2 + B^2 + 2AB\cos\theta$. Then $\cos\theta = -\tfrac12$ and $\theta = 120°$.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:kinematics:0','kinematics-and-projectiles','MCQ',1,'','Two balls are kicked at the same speed, one at 30° and one at 60°. Which lands further away?','["The ball at 60°","The ball at 30°","Both land at the same distance","It depends on their masses"]'::jsonb,2,'Range depends on $\sin 2\theta$. Twice 30° is 60° and twice 60° is 120°, and both have the same sine.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:kinematics:1','kinematics-and-projectiles','MCQ',1,'','At the highest point of its path, a projectile’s velocity is:','["Zero","Horizontal only","Vertical only","Equal to its launch velocity"]'::jsonb,1,'Only the vertical part is zero at the top. The horizontal part never changes.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:kinematics:2','kinematics-and-projectiles','MCQ',1,'','A car speeds up steadily from rest to 12 m/s in 4 s, then keeps that speed for 4 s. How far does it go?','["48 m","72 m","84 m","96 m"]'::jsonb,1,'Area under the graph: $\tfrac12 \times 4 \times 12 + 4 \times 12 = 24 + 48 = 72$ m.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:dynamics:0','dynamics','MCQ',1,'','A net force of 10 N acts on a 2 kg body. Its acceleration is:','["0.2 m/s²","5 m/s²","12 m/s²","20 m/s²"]'::jsonb,1,'$a = F/m = 10/2 = 5$ m/s².','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:dynamics:1','dynamics','MCQ',1,'','The two forces in Newton’s third law act on:','["The same body","Different bodies","Only bodies at rest","Only moving bodies"]'::jsonb,1,'They act on two different bodies, so they never cancel each other.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:dynamics:2','dynamics','MCQ',1,'','A 20 g bullet at 400 m/s stops inside a 1.98 kg block at rest. Their common velocity is:','["2 m/s","4 m/s","8 m/s","40 m/s"]'::jsonb,1,'$0.02 \times 400 = 2 \times v$, so $v = 4$ m/s.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:work:0','work-energy-and-power','MCQ',1,'','A body’s speed doubles. Its kinetic energy becomes:','["The same","Twice as large","Four times as large","Eight times as large"]'::jsonb,2,'Kinetic energy depends on $v^2$, and $2^2 = 4$.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:work:1','work-energy-and-power','MCQ',1,'','A 60 kg student climbs 3 m of stairs in 6 s. Take g = 10 m/s². The useful power is:','["30 W","180 W","300 W","1800 W"]'::jsonb,2,'$P = mgh/t = 60 \times 10 \times 3 / 6 = 300$ W.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:work:2','work-energy-and-power','MCQ',1,'','The work done by the centripetal force in uniform circular motion is:','["Positive","Negative","Zero","Equal to the kinetic energy"]'::jsonb,2,'The force is always at right angles to the motion, so it does no work.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circular:0','circular-motion','MCQ',1,'','The speed of a body moving in a circle doubles. The centripetal force becomes:','["Half","The same","Twice as large","Four times as large"]'::jsonb,3,'$F = mv^2/r$, so doubling $v$ makes $F$ four times as large.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circular:1','circular-motion','MCQ',1,'','In uniform circular motion the acceleration points:','["Along the motion","Towards the centre","Away from the centre","Nowhere, it is zero"]'::jsonb,1,'Only the direction of velocity changes, and that change is towards the centre.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circular:2','circular-motion','MCQ',1,'','A wheel turns once every 2 s. Its angular velocity is:','["π/2 rad/s","π rad/s","2π rad/s","4π rad/s"]'::jsonb,1,'$\omega = 2\pi/T = 2\pi/2 = \pi$ rad/s.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:shm:0','simple-harmonic-motion','MCQ',1,'','A pendulum is made four times as long. Its period becomes:','["Half","The same","Twice as long","Four times as long"]'::jsonb,2,'$T$ depends on the square root of length, and $\sqrt4 = 2$.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:shm:1','simple-harmonic-motion','MCQ',1,'','At the middle of simple harmonic motion:','["Speed and acceleration are both greatest","Speed is greatest and acceleration is zero","Speed is zero and acceleration is greatest","Both are zero"]'::jsonb,1,'Displacement is zero there, so acceleration is zero and the body is moving fastest.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:shm:2','simple-harmonic-motion','MCQ',1,'','The mass of a pendulum bob is doubled. Its period:','["Halves","Stays the same","Doubles","Becomes four times as long"]'::jsonb,1,'Mass does not appear in $T = 2\pi\sqrt{l/g}$.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:thermo:0','first-law-of-thermodynamics','MCQ',1,'','A gas takes in 500 J of heat and does 200 J of work. Its internal energy changes by:','["−300 J","+200 J","+300 J","+700 J"]'::jsonb,2,'$\Delta U = \Delta Q - \Delta W = 500 - 200 = 300$ J.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:thermo:1','first-law-of-thermodynamics','MCQ',1,'','In an adiabatic process:','["Temperature stays constant","Pressure stays constant","No heat enters or leaves","No work is done"]'::jsonb,2,'Adiabatic means no heat is exchanged with the surroundings.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:thermo:2','first-law-of-thermodynamics','MCQ',1,'','An ideal gas expands at constant temperature. Its internal energy:','["Rises","Falls","Stays the same","Becomes zero"]'::jsonb,2,'For an ideal gas, internal energy depends only on temperature.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:heat:0','transfer-of-heat','MCQ',1,'','The thickness of a wall is doubled. The rate of heat flow through it becomes:','["A quarter","Half","Twice","Four times"]'::jsonb,1,'The rate is inversely proportional to thickness.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:heat:1','transfer-of-heat','MCQ',1,'','Heat from the Sun reaches the Earth by:','["Conduction","Convection","Radiation","All three"]'::jsonb,2,'Only radiation can cross empty space.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:heat:2','transfer-of-heat','MCQ',1,'','Metals conduct heat well mainly because of their:','["High density","Free electrons","Shiny surface","High melting point"]'::jsonb,1,'Free electrons carry energy quickly through the metal.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:waves:0','wave-motion','MCQ',1,'','Sound travels at 340 m/s. The wavelength of a 170 Hz note is:','["0.5 m","2 m","170 m","510 m"]'::jsonb,1,'$\lambda = v/f = 340/170 = 2$ m.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:waves:1','wave-motion','MCQ',1,'','Sound waves in air are:','["Transverse","Longitudinal","Electromagnetic","Stationary"]'::jsonb,1,'Air moves back and forth along the direction the sound travels.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:waves:2','wave-motion','MCQ',1,'','In a stationary wave, the distance from a node to the next antinode is:','["λ/4","λ/2","λ","2λ"]'::jsonb,0,'Nodes are $\lambda/2$ apart, and the antinode is halfway between them.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circuits:0','dc-circuits','MCQ',1,'','Two 6 Ω resistors are joined in parallel. Their total resistance is:','["3 Ω","6 Ω","12 Ω","36 Ω"]'::jsonb,0,'Two equal resistors in parallel give half of one of them.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circuits:1','dc-circuits','MCQ',1,'','A 12 V battery is connected across a 4 Ω resistor. The current is:','["0.33 A","3 A","8 A","48 A"]'::jsonb,1,'$I = V/R = 12/4 = 3$ A.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circuits:2','dc-circuits','MCQ',1,'','Kirchhoff’s junction rule follows from conservation of:','["Energy","Charge","Momentum","Mass"]'::jsonb,1,'The charge arriving at a junction each second must also leave it.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:lenses:0','lenses','MCQ',1,'','A convex lens has a focal length of 20 cm. Its power is:','["+0.05 D","+0.2 D","+5 D","+20 D"]'::jsonb,2,'$P = 1/0.20\text{ m} = +5$ D.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:lenses:1','lenses','MCQ',1,'','An object is at twice the focal length of a convex lens. The image is:','["Real and the same size","Virtual and larger","Real and larger","Virtual and smaller"]'::jsonb,0,'It forms at $2f$ on the other side: real, inverted and the same size.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:lenses:2','lenses','MCQ',1,'','A concave lens forms an image of a real object that is always:','["Real and inverted","Virtual and smaller","Virtual and larger","Real and smaller"]'::jsonb,1,'The rays spread out, so the image is virtual, upright and smaller.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:semiconductors:0','semiconductors-and-the-p-n-junction','MCQ',1,'','The majority carriers in an n-type semiconductor are:','["Holes","Electrons","Protons","Positive ions"]'::jsonb,1,'Donor atoms give extra electrons.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:semiconductors:1','semiconductors-and-the-p-n-junction','MCQ',1,'','When a p-n junction is forward biased, its depletion layer:','["Gets narrower","Gets wider","Stays the same","Moves to the n side"]'::jsonb,0,'The battery pushes carriers towards the junction, which narrows the layer.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:semiconductors:2','semiconductors-and-the-p-n-junction','MCQ',1,'','When a pure semiconductor is heated, its resistance:','["Rises","Falls","Stays the same","Becomes infinite"]'::jsonb,1,'Heating frees more charge carriers, so current flows more easily.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:0',null,'MCQ',1,'','The dimensions of force are:','["[MLT⁻¹]","[MLT⁻²]","[ML²T⁻²]","[ML⁻¹T⁻²]"]'::jsonb,1,'','published',0,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:1',null,'MCQ',1,'','Two equal vectors have a resultant equal in size to each of them. The angle between them is:','["60°","90°","120°","180°"]'::jsonb,2,'','published',1,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:2',null,'MCQ',1,'','At the top of its path, a projectile’s velocity is:','["Zero","Horizontal","Vertical","Equal to its launch velocity"]'::jsonb,1,'','published',2,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:3',null,'MCQ',1,'','A net force of 10 N acts on a 2 kg body. Its acceleration is:','["0.2 m/s²","5 m/s²","12 m/s²","20 m/s²"]'::jsonb,1,'','published',3,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:4',null,'MCQ',1,'','A body’s speed doubles. Its kinetic energy becomes:','["The same","Twice as large","Four times as large","Eight times as large"]'::jsonb,2,'','published',4,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:5',null,'MCQ',1,'','At a height equal to the Earth’s radius, the acceleration due to gravity is:','["g/4","g/2","g","2g"]'::jsonb,0,'','published',5,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:6',null,'MCQ',1,'','The thickness of a slab is doubled. The rate of heat flow becomes:','["A quarter","Half","Twice","Four times"]'::jsonb,1,'','published',6,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:7',null,'MCQ',1,'','The power of a convex lens of focal length 20 cm is:','["+0.05 D","+0.2 D","+5 D","+20 D"]'::jsonb,2,'','published',7,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:8',null,'MCQ',1,'','The critical angle for a medium of refractive index 2, in air, is:','["30°","45°","60°","90°"]'::jsonb,0,'','published',8,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:9',null,'MCQ',1,'','Two 6 Ω resistors in parallel have a total resistance of:','["3 Ω","6 Ω","12 Ω","36 Ω"]'::jsonb,0,'','published',9,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:10',null,'MCQ',1,'','The energy released in nuclear fusion comes from:','["Chemical bonds","Loss of mass","Electron jumps","Friction"]'::jsonb,1,'','published',10,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:0',null,'Short',5,'','**a)** State the triangle law of vector addition. **[1]**

**b)** Forces of 5 N and 12 N act at right angles. Find the size and direction of the resultant. **[2]**

**c)** Can the resultant of two vectors be smaller than either one? Explain. **[2]**','[]'::jsonb,null,'','published',0,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:1',null,'Short',5,'','**a)** Define a projectile. **[1]**

**b)** Show that the path of a projectile fired at an angle to the horizontal is a parabola. **[4]**','[]'::jsonb,null,'','published',1,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:2',null,'Short',5,'','**a)** State the principle of conservation of linear momentum. **[1]**

**b)** A 20 g bullet at 400 m/s hits a 1.98 kg block at rest on a smooth table and stays inside it. Find their common velocity. **[2]**

**c)** What fraction of the kinetic energy is lost? **[2]**','[]'::jsonb,null,'','published',2,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:3',null,'Short',5,'','**a)** State Newton’s law of gravitation. **[1]**

**b)** Derive an expression for the variation of g with height. **[2]**

**c)** At what height is g one quarter of its value at the surface? Take the Earth’s radius as 6400 km. **[2]**','[]'::jsonb,null,'','published',3,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:4',null,'Short',5,'','**a)** Define thermal conductivity. **[1]**

**b)** A 2 m² window is 4 mm thick, with surfaces at 20 °C and 10 °C. Find the rate of heat loss if k = 0.8 W/m K. **[2]**

**c)** Why are two thin panes with air between them better than one thick pane? **[2]**','[]'::jsonb,null,'','published',4,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:5',null,'Short',5,'','**a)** Define the power of a lens. **[1]**

**b)** An object is 30 cm from a convex lens of focal length 20 cm. Find the position and magnification of the image. **[4]**','[]'::jsonb,null,'','published',5,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:6',null,'Short',5,'','**a)** State Coulomb’s law. **[1]**

**b)** Find the force between charges of 2 μC and 3 μC that are 30 cm apart in air. **[2]**

**c)** What happens to the force if the gap is filled with a medium of relative permittivity 2? **[2]**','[]'::jsonb,null,'','published',6,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:7',null,'Short',5,'','**a)** What is meant by mass defect? **[1]**

**b)** Define binding energy per nucleon and sketch how it changes with mass number. **[2]**

**c)** Use your sketch to explain why fission releases energy. **[2]**','[]'::jsonb,null,'','published',7,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:2:0',null,'Long',8,'','**a)** State the work-energy theorem and prove it for a constant force. **[3]**

**b)** Show that the total mechanical energy of a freely falling body is conserved. **[3]**

**c)** A 2 kg body falls from 20 m. Find its speed just before it lands. Take g = 10 m/s². **[2]**','[]'::jsonb,null,'','published',0,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:2:1',null,'Long',8,'','**a)** Derive the lens maker’s formula, with a ray diagram. **[5]**

**b)** A thin lens of refractive index 1.5 has surfaces of radius 20 cm, both convex. Find its focal length. **[3]**','[]'::jsonb,null,'','published',1,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:2:2',null,'Long',8,'','**a)** Derive an expression for the capacitance of a parallel plate capacitor. **[3]**

**b)** Find the total capacitance when three capacitors are joined in series. **[3]**

**c)** Two capacitors of 3 μF and 6 μF are in series across 12 V. Find the charge on each. **[2]**','[]'::jsonb,null,'','published',2,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:0',null,'MCQ',1,'','The rotational equivalent of mass is:','["Torque","Moment of inertia","Angular momentum","Angular velocity"]'::jsonb,1,'','published',0,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:1',null,'MCQ',1,'','A pendulum is made four times as long. Its period becomes:','["Half","The same","Twice as long","Four times as long"]'::jsonb,2,'','published',1,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:2',null,'MCQ',1,'','The upthrust on a floating body equals:','["Its volume","Its own weight","Half its weight","Zero"]'::jsonb,1,'','published',2,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:3',null,'MCQ',1,'','A gas takes in 500 J of heat and does 200 J of work. Its internal energy changes by:','["−300 J","+200 J","+300 J","+700 J"]'::jsonb,2,'','published',3,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:4',null,'MCQ',1,'','The distance from a node to the next antinode is:','["λ/4","λ/2","λ","2λ"]'::jsonb,0,'','published',4,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:5',null,'MCQ',1,'','The fundamental frequency of a closed pipe of length l is:','["v/l","v/2l","v/4l","4v/l"]'::jsonb,2,'','published',5,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:6',null,'MCQ',1,'','Interference of light shows that light behaves as:','["A particle","A wave","A solid","An electric charge"]'::jsonb,1,'','published',6,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:7',null,'MCQ',1,'','A charge moves parallel to a magnetic field. The magnetic force on it is:','["Greatest","Zero","Equal to qE","Equal to qvB"]'::jsonb,1,'','published',7,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:8',null,'MCQ',1,'','The peak of an AC supply of rms value 220 V is about:','["156 V","220 V","311 V","440 V"]'::jsonb,2,'','published',8,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:9',null,'MCQ',1,'','In the photoelectric effect, brighter light of the same frequency gives:','["Faster electrons","More electrons","A larger work function","No change"]'::jsonb,1,'','published',9,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:10',null,'MCQ',1,'','The majority carriers in an n-type semiconductor are:','["Holes","Electrons","Protons","Positive ions"]'::jsonb,1,'','published',10,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:0',null,'Short',5,'','**a)** Define torque. **[1]**

**b)** Derive the relation between torque and moment of inertia. **[2]**

**c)** A torque of 10 N m acts on a wheel of moment of inertia 2 kg m² at rest. Find its angular velocity after 3 s. **[2]**','[]'::jsonb,null,'','published',0,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:1',null,'Short',5,'','**a)** Define simple harmonic motion. **[1]**

**b)** Show that a simple pendulum moves with simple harmonic motion for small swings. **[3]**

**c)** Find the length of a pendulum with a period of 2 s. Take g = 9.8 m/s². **[1]**','[]'::jsonb,null,'','published',1,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:2',null,'Short',5,'','**a)** State Archimedes’ principle. **[1]**

**b)** Ice of density 900 kg/m³ floats in water of density 1000 kg/m³. What fraction is under water? **[2]**

**c)** What happens to the water level in a glass when floating ice melts? Explain. **[2]**','[]'::jsonb,null,'','published',2,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:3',null,'Short',5,'','**a)** State the first law of thermodynamics. **[1]**

**b)** Show that Cp − Cv = R for one mole of an ideal gas. **[4]**','[]'::jsonb,null,'','published',3,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:4',null,'Short',5,'','**a)** What is a stationary wave? **[1]**

**b)** Show that a closed pipe gives only odd harmonics. **[2]**

**c)** Find the fundamental frequency of a 25 cm closed pipe. Take the speed of sound as 340 m/s. **[2]**','[]'::jsonb,null,'','published',4,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:5',null,'Short',5,'','**a)** State Biot and Savart’s law. **[1]**

**b)** Use it to find the magnetic field at the centre of a circular coil. **[2]**

**c)** A coil of 100 turns and radius 10 cm carries 2 A. Find the field at its centre. **[2]**','[]'::jsonb,null,'','published',5,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:6',null,'Short',5,'','**a)** What is the work function of a metal? **[1]**

**b)** Write Einstein’s photoelectric equation and explain each term. **[2]**

**c)** The work function of a metal is 2 eV. Find its threshold frequency. **[2]**','[]'::jsonb,null,'','published',6,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:7',null,'Short',5,'','**a)** Explain how a depletion layer forms in a p-n junction. **[2]**

**b)** Draw the forward and reverse characteristics of a junction diode. **[2]**

**c)** What is rectification? **[1]**','[]'::jsonb,null,'','published',7,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:2:0',null,'Long',8,'','**a)** Describe Young’s double slit experiment and derive the fringe width. **[5]**

**b)** Slits 0.5 mm apart are lit by light of wavelength 600 nm. Find the fringe width on a screen 1 m away. **[3]**','[]'::jsonb,null,'','published',0,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:2:1',null,'Long',8,'','**a)** Derive the impedance of a series LCR circuit using a phasor diagram. **[5]**

**b)** What is resonance, and what is the impedance at resonance? **[3]**','[]'::jsonb,null,'','published',1,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:2:2',null,'Long',8,'','**a)** State Bohr’s postulates. **[3]**

**b)** Derive the energy of an electron in the nth orbit of hydrogen. **[5]**','[]'::jsonb,null,'','published',2,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:0',null,'MCQ',1,'','Which is an SI base unit?','["newton","joule","ampere","volt"]'::jsonb,2,'','published',0,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:1',null,'MCQ',1,'','A car speeds up steadily from rest to 12 m/s in 4 s, then keeps that speed for 4 s. How far does it travel?','["48 m","72 m","84 m","96 m"]'::jsonb,1,'','published',1,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:2',null,'MCQ',1,'','A 0.50 kg ball hits a wall at 6.0 m/s and rebounds straight back at 4.0 m/s. What is the size of its change in momentum?','["1.0 N s","2.0 N s","3.0 N s","5.0 N s"]'::jsonb,3,'','published',2,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:3',null,'MCQ',1,'','Water has a density of 1000 kg/m³. What is the pressure due to 5.0 m of water? Take g = 9.81 m/s².','["4.9 kPa","49 kPa","490 kPa","4.9 MPa"]'::jsonb,1,'','published',3,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:4',null,'MCQ',1,'','A motor lifts a 20 kg load 5.0 m in 10 s. What is its useful power? Take g = 9.81 m/s².','["10 W","98 W","980 W","9.8 kW"]'::jsonb,1,'','published',4,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:5',null,'MCQ',1,'','A wire stretches 2.0 mm under 40 N, obeying Hooke’s law. What is the elastic potential energy stored?','["0.040 J","0.080 J","40 J","80 J"]'::jsonb,0,'','published',5,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:6',null,'MCQ',1,'','A wave has a frequency of 50 Hz and a speed of 300 m/s. What is its wavelength?','["0.17 m","6.0 m","250 m","15 000 m"]'::jsonb,1,'','published',6,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:7',null,'MCQ',1,'','The distance between neighbouring nodes in a stationary wave is 0.30 m. What is the wavelength?','["0.15 m","0.30 m","0.60 m","1.2 m"]'::jsonb,2,'','published',7,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:8',null,'MCQ',1,'','A cell of e.m.f. 1.5 V and internal resistance 0.50 Ω is connected to a 2.5 Ω resistor. What is the current?','["0.50 A","0.60 A","3.0 A","4.5 A"]'::jsonb,0,'','published',8,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:9',null,'MCQ',1,'','What is the quark composition of a proton?','["up, up, up","up, up, down","up, down, down","down, down, down"]'::jsonb,1,'','published',9,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:0',null,'Long',6,'','State Newton’s laws of motion and prove the principle of conservation of linear momentum.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:1',null,'Long',6,'','What is simple harmonic motion? Show that a simple pendulum moves with it, and find its time period.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:2',null,'Long',6,'','Derive the orbital velocity and time period of a satellite.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:3',null,'Long',6,'','Show that Cp − Cv = R for one mole of an ideal gas. Why is Cp greater than Cv?','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:4',null,'Long',6,'','Derive the lens maker’s formula.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:5',null,'Long',6,'','Describe the hysteresis of a magnetic material, with a diagram.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:0',null,'Short',3,'','Check that v² = u² + 2as is dimensionally correct.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:1',null,'Short',3,'','Why is a curved road banked?','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:2',null,'Short',3,'','Distinguish between conduction and convection.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:3',null,'Short',3,'','Define dew point and relative humidity.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:4',null,'Short',3,'','What are the conditions for total internal reflection?','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:5',null,'Short',3,'','Define the angle of dip and the angle of declination.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:0',null,'Long',6,'','A ball is kicked at 20 m/s at 30° to the ground. Find its time of flight, greatest height and range. Take g = 10 m/s².','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:1',null,'Long',6,'','A 1000 kg car rounds a flat bend of radius 50 m at 10 m/s. Find the friction force needed and the smallest coefficient of friction. Take g = 10 m/s².','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:2',null,'Long',6,'','A 2 m² window is 4 mm thick, with surfaces at 20 °C and 10 °C. Find the heat lost in one hour if k = 0.8 W/m K.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:3',null,'Long',6,'','How much heat turns 100 g of ice at 0 °C into water at 20 °C? Take the latent heat as 336 000 J/kg and the specific heat of water as 4200 J/kg K.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:4',null,'Long',6,'','An object is 30 cm from a convex lens of focal length 20 cm. Find the position, nature and magnification of the image.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:5',null,'Long',6,'','A flywheel of moment of inertia 5 kg m² speeds up from rest to 20 rad/s in 4 s. Find the torque and its final kinetic energy.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:6',null,'Long',6,'','A gas fills 2 litres at 27 °C. Find its volume at 127 °C if the pressure does not change.','[]'::jsonb,null,'','published',6,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:7',null,'Long',6,'','A prism has an angle of 60° and a minimum deviation of 30°. Find its refractive index.','[]'::jsonb,null,'','published',7,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:0',null,'Long',6,'','Define electric potential and derive it for a point charge.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:1',null,'Long',6,'','What is a Wheatstone bridge? Find its balance condition using Kirchhoff’s laws.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:2',null,'Long',6,'','Derive the magnetic field along the axis of a circular coil.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:3',null,'Long',6,'','Explain Laplace’s correction to Newton’s formula for the speed of sound.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:4',null,'Long',6,'','State Bohr’s postulates and derive the radius of the nth orbit.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:5',null,'Long',6,'','Explain how a full wave rectifier works, with a circuit diagram.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:0',null,'Short',3,'','State Coulomb’s law and define one coulomb.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:1',null,'Short',3,'','Define the rms value of an alternating current.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:2',null,'Short',3,'','Distinguish between progressive and stationary waves.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:3',null,'Short',3,'','What is surface tension? Give one everyday example.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:4',null,'Short',3,'','State Hooke’s law and define Young’s modulus.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:5',null,'Short',3,'','Distinguish between nuclear fission and fusion.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:0',null,'Long',6,'','Find the force between charges of 2 μC and 3 μC that are 30 cm apart in air.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:1',null,'Long',6,'','Capacitors of 3 μF and 6 μF are in series across 12 V. Find the charge on each and the voltage across each.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:2',null,'Long',6,'','A cell of e.m.f. 1.5 V and internal resistance 0.5 Ω drives a 2.5 Ω resistor. Find the current and the terminal voltage.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:3',null,'Long',6,'','A coil of 100 turns and radius 10 cm carries 2 A. Find the magnetic field at its centre.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:4',null,'Long',6,'','A steel wire 2 m long and 1 mm² in area is stretched by 100 N. Find its extension. Take Young’s modulus as 2 × 10¹¹ N/m².','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:5',null,'Long',6,'','A 25 cm closed pipe is sounded where sound travels at 340 m/s. Find its first two frequencies.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:6',null,'Long',6,'','Slits 0.5 mm apart are lit by 600 nm light. Find the fringe width 1 m away.','[]'::jsonb,null,'','published',6,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:7',null,'Long',6,'','A radioactive sample has a half-life of 5 days. What fraction is left after 20 days?','[]'::jsonb,null,'','published',7,12,false,'ctevt')
on conflict (seed_key) do nothing;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('how-to-study-modern-physics-for-neb','How to study Modern Physics for the NEB Class 12 exam','A simple weekly plan: read the derivation, close the book, rewrite it, then solve two numericals.','Modern Physics carries a big share of marks in the NEB Class 12 paper, and most of it is predictable: a few standard derivations and a handful of numerical types.

## A simple weekly routine

1. **Read one derivation** from the notes and understand every step.
2. **Close the book and rewrite it** from memory. Check where you got stuck.
3. **Solve two numericals** on the same topic from the practice bank.
4. **Take the quick quiz** for that chapter.

## Formulas to know by heart

- Photoelectric equation: $h\nu = \phi + eV_0$
- Bohr energy levels: $E_n = -\dfrac{13.6}{n^2}\ \text{eV}$
- Decay law: $N = N_0 e^{-\lambda t}$, with $T_{1/2} = \dfrac{0.693}{\lambda}$

> Write units at every step. Many marks are lost on units, not on physics.

Use the formula sheet for last-minute revision and the Physics Lab to *see* what each equation means.',null,'published','2026-11-23T00:00:00.000Z')
on conflict (slug) do nothing;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('best-launch-angle','Why 45° isn’t always the best angle','Throw from a height and the rule you memorised stops working. Here’s what changes.','You’ve learned that a ball goes furthest when you launch it at 45°. That’s true only when it lands at the height it left from.

## Start higher and the ball stays in the air longer anyway

When you throw from shoulder height or a rooftop, the extra drop gives the ball more time. You no longer need to throw as steeply, so a flatter launch with more horizontal speed wins.

$$\tan^2\theta = \frac{u^2}{u^2 + 2gh}$$

At 10 m/s from a height of 2 m, the best angle is about 40°. Try it with your own numbers in the [projectile experiment](/lab/projectile).',null,'published','2026-12-01T06:00:00Z')
on conflict (slug) do nothing;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('full-mark-derivations','How to write a derivation that earns full marks','Examiners give marks for steps. Show them in the right order.','A derivation is marked step by step, so a correct last line on its own earns very little.

## Start with a labelled diagram

Draw it large and mark every symbol you are going to use. If a symbol appears in your working, it should be on the diagram or defined in a sentence.

## Say which law you are using

Write its name before the first equation. One short line is enough.

## Finish with what the result means

Underline the final equation, then say in a few words what it depends on.',null,'published','2026-12-05T06:00:00Z')
on conflict (slug) do nothing;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('pressure-cooker-in-the-hills','Why a pressure cooker matters more in the hills','Water boils before it reaches 100 °C up there, and your dal notices.','Water boils when its vapour pressure equals the air pressure around it. The higher you live, the lower the air pressure, so water boils at a lower temperature.

## Cooler boiling water cooks slowly

Once water is boiling in an open pot, more flame does not make it hotter. It only boils away faster.

## What the cooker changes

The sealed lid traps steam, the pressure rises, and the boiling point rises with it. The food sits in much hotter water and cooks sooner.',null,'published','2026-12-10T06:00:00Z')
on conflict (slug) do nothing;

do $plans$ begin if (select count(*) from public.plans) = 0 then
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('one_to_one','One-to-one session','A private online session on any physics topic or doubt you choose.',1000,'per hour','["Any Class 11 or 12 topic","Solve your own doubts and questions","Google Meet or Zoom","Pick a time that suits you"]'::jsonb,0,false,'published',1);
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('online_class','Online class — monthly','Live group classes covering the NEB syllabus chapter by chapter.',2500,'per month','["Live classes every week","All premium videos and mock tests","Doubt-clearing sessions","Notes and practice sets"]'::jsonb,30,true,'published',2);
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('premium','Premium self-study','Unlock every premium video lesson and mock test for one month.',500,'per month','["All premium video lessons","All premium mock tests with ranking","Study at your own pace"]'::jsonb,30,false,'published',3);
end if; end $plans$;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('modern-physics-quick-test','Modern Physics — quick test','Six MCQs from Electrons & Photons, Bohr atom, X-rays, Radioactivity, Semiconductors and Thermodynamics.',12,10,0,true,'published',1,'neb-12','[]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, position)
select t.id, x.id, x.sort_order from public.mock_tests t, public.questions x
where t.slug = 'modern-physics-quick-test' and x.type = 'MCQ' and x.seed_key is null
  and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('neb-11-mock-test','Grade 11 Physics mock test','75 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',11,180,0,true,'published',10,'neb-11','[{"name":"Group A","sub":"Multiple choice, 11 × 1 = 11"},{"name":"Group B","sub":"Short answer, 8 × 5 = 40"},{"name":"Group C","sub":"Long answer, 3 × 8 = 24"}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:neb-11:0:0',0,1),('paper:neb-11:0:1',0,2),('paper:neb-11:0:2',0,3),('paper:neb-11:0:3',0,4),('paper:neb-11:0:4',0,5),('paper:neb-11:0:5',0,6),('paper:neb-11:0:6',0,7),('paper:neb-11:0:7',0,8),('paper:neb-11:0:8',0,9),('paper:neb-11:0:9',0,10),('paper:neb-11:0:10',0,11),('paper:neb-11:1:0',1,1),('paper:neb-11:1:1',1,2),('paper:neb-11:1:2',1,3),('paper:neb-11:1:3',1,4),('paper:neb-11:1:4',1,5),('paper:neb-11:1:5',1,6),('paper:neb-11:1:6',1,7),('paper:neb-11:1:7',1,8),('paper:neb-11:2:0',2,1),('paper:neb-11:2:1',2,2),('paper:neb-11:2:2',2,3)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'neb-11-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('neb-12-mock-test','Grade 12 Physics mock test','75 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',12,180,0,true,'published',11,'neb-12','[{"name":"Group A","sub":"Multiple choice, 11 × 1 = 11"},{"name":"Group B","sub":"Short answer, 8 × 5 = 40"},{"name":"Group C","sub":"Long answer, 3 × 8 = 24"}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:neb-12:0:0',0,1),('paper:neb-12:0:1',0,2),('paper:neb-12:0:2',0,3),('paper:neb-12:0:3',0,4),('paper:neb-12:0:4',0,5),('paper:neb-12:0:5',0,6),('paper:neb-12:0:6',0,7),('paper:neb-12:0:7',0,8),('paper:neb-12:0:8',0,9),('paper:neb-12:0:9',0,10),('paper:neb-12:0:10',0,11),('paper:neb-12:1:0',1,1),('paper:neb-12:1:1',1,2),('paper:neb-12:1:2',1,3),('paper:neb-12:1:3',1,4),('paper:neb-12:1:4',1,5),('paper:neb-12:1:5',1,6),('paper:neb-12:1:6',1,7),('paper:neb-12:1:7',1,8),('paper:neb-12:2:0',2,1),('paper:neb-12:2:1',2,2),('paper:neb-12:2:2',2,3)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'neb-12-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('as-physics-paper-1-sample','AS Physics 9702, Paper 1 style','A short sample: 10 questions in 19 minutes, the same pace as the real paper’s 40 questions in 75 minutes.',12,19,0,true,'published',12,'a-level','[{"name":"Multiple choice","sub":"10 questions, 1 mark each"}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:cie-p1:0:0',0,1),('paper:cie-p1:0:1',0,2),('paper:cie-p1:0:2',0,3),('paper:cie-p1:0:3',0,4),('paper:cie-p1:0:4',0,5),('paper:cie-p1:0:5',0,6),('paper:cie-p1:0:6',0,7),('paper:cie-p1:0:7',0,8),('paper:cie-p1:0:8',0,9),('paper:cie-p1:0:9',0,10)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'as-physics-paper-1-sample' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('ctevt-1-mock-test','Engineering Physics I mock test','60 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',12,180,0,true,'published',13,'ctevt','[{"name":"Group A","sub":"Attempt any 4, 4 × 6 = 24","pick":4},{"name":"Group B","sub":"Attempt any 4, 4 × 3 = 12","pick":4},{"name":"Group C","sub":"Numericals. Attempt any 4, 4 × 6 = 24","pick":4}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:ctevt-1:0:0',0,1),('paper:ctevt-1:0:1',0,2),('paper:ctevt-1:0:2',0,3),('paper:ctevt-1:0:3',0,4),('paper:ctevt-1:0:4',0,5),('paper:ctevt-1:0:5',0,6),('paper:ctevt-1:1:0',1,1),('paper:ctevt-1:1:1',1,2),('paper:ctevt-1:1:2',1,3),('paper:ctevt-1:1:3',1,4),('paper:ctevt-1:1:4',1,5),('paper:ctevt-1:1:5',1,6),('paper:ctevt-1:2:0',2,1),('paper:ctevt-1:2:1',2,2),('paper:ctevt-1:2:2',2,3),('paper:ctevt-1:2:3',2,4),('paper:ctevt-1:2:4',2,5),('paper:ctevt-1:2:5',2,6),('paper:ctevt-1:2:6',2,7),('paper:ctevt-1:2:7',2,8)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'ctevt-1-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('ctevt-2-mock-test','Engineering Physics II mock test','60 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',12,180,0,true,'published',14,'ctevt','[{"name":"Group A","sub":"Attempt any 4, 4 × 6 = 24","pick":4},{"name":"Group B","sub":"Attempt any 4, 4 × 3 = 12","pick":4},{"name":"Group C","sub":"Numericals. Attempt any 4, 4 × 6 = 24","pick":4}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:ctevt-2:0:0',0,1),('paper:ctevt-2:0:1',0,2),('paper:ctevt-2:0:2',0,3),('paper:ctevt-2:0:3',0,4),('paper:ctevt-2:0:4',0,5),('paper:ctevt-2:0:5',0,6),('paper:ctevt-2:1:0',1,1),('paper:ctevt-2:1:1',1,2),('paper:ctevt-2:1:2',1,3),('paper:ctevt-2:1:3',1,4),('paper:ctevt-2:1:4',1,5),('paper:ctevt-2:1:5',1,6),('paper:ctevt-2:2:0',2,1),('paper:ctevt-2:2:1',2,2),('paper:ctevt-2:2:2',2,3),('paper:ctevt-2:2:3',2,4),('paper:ctevt-2:2:4',2,5),('paper:ctevt-2:2:5',2,6),('paper:ctevt-2:2:6',2,7),('paper:ctevt-2:2:7',2,8)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'ctevt-2-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values ('neb11-momentum','neb-11','Sample','Momentum',5,'A 20 g bullet moving at 400 m/s hits a 1.98 kg block at rest on a smooth table and stays inside it. Find their common velocity, and the fraction of kinetic energy lost.','[["Use conservation of momentum","No outside force acts along the smooth table, so momentum is the same before and after.","m_1u_1 = (m_1 + m_2)\\,v"],["Put in the values","Change 20 g to 0.02 kg first.","0.02 \\times 400 = 2 \\times v \\;\\Rightarrow\\; v = 4\\ \\text{m/s}"],["Compare the kinetic energies","Before: 1600 J. After: 16 J.","\\dfrac{1600 - 16}{1600} = 0.99"]]'::jsonb,'4 m/s, and 99% of the kinetic energy is lost.','','','dynamics','published',0)
on conflict (seed_key) do nothing;
insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values ('neb12-organ-pipe','neb-12','Sample','Organ pipe',3,'A pipe closed at one end is 25 cm long. Find the frequency of its fundamental note and its first overtone. Take the speed of sound as 340 m/s and ignore the end correction.','[["Find the wavelength","A closed pipe holds a quarter of a wave at its lowest note.","\\lambda = 4l = 4 \\times 0.25 = 1\\ \\text{m}"],["Find the fundamental","Use $v = f\\lambda$.","f = \\dfrac{340}{1} = 340\\ \\text{Hz}"],["Find the first overtone","A closed pipe gives only odd multiples, so the next note is three times the first.","3 \\times 340 = 1020\\ \\text{Hz}"]]'::jsonb,'340 Hz and 1020 Hz.','','','wave-motion','published',1)
on conflict (seed_key) do nothing;
insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values ('ctevt-conduction','ctevt','Sample','Heat conduction',6,'A glass window is 2 m² in area and 4 mm thick. The inside surface is at 20 °C and the outside surface is at 10 °C. Find the heat lost each second. Take k = 0.8 W/m K.','[["Choose the formula","Heat passes through the glass by conduction.","\\dfrac{Q}{t} = \\dfrac{kA(\\theta_1 - \\theta_2)}{x}"],["Put in the values","Change 4 mm to 0.004 m.","\\dfrac{Q}{t} = \\dfrac{0.8 \\times 2 \\times 10}{0.004}"],["Work it out","The answer is in joules per second, or watts.","\\dfrac{Q}{t} = 4000\\ \\text{W}"]]'::jsonb,'4000 J every second.','','','transfer-of-heat','published',2)
on conflict (seed_key) do nothing;

do $live$ begin if (select count(*) from public.live_classes) = 0 then
insert into public.live_classes (day,start_time,minutes,course,topic) values (0,'06:30',60,'neb-11','Vectors');
insert into public.live_classes (day,start_time,minutes,course,topic) values (1,'06:30',60,'neb-12','Wave motion');
insert into public.live_classes (day,start_time,minutes,course,topic) values (2,'06:30',60,'neb-11','Kinematics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (3,'06:30',60,'neb-12','Wave motion');
insert into public.live_classes (day,start_time,minutes,course,topic) values (4,'06:30',60,'neb-11','Kinematics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (5,'06:30',60,'neb-12','Doubt class');
insert into public.live_classes (day,start_time,minutes,course,topic) values (0,'17:00',60,'ctevt','Transfer of heat');
insert into public.live_classes (day,start_time,minutes,course,topic) values (2,'17:00',60,'a-level','Dynamics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (3,'17:00',60,'ctevt','Transfer of heat');
insert into public.live_classes (day,start_time,minutes,course,topic) values (4,'17:00',60,'a-level','Dynamics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (1,'19:00',60,'technical','Electrical circuits');
insert into public.live_classes (day,start_time,minutes,course,topic) values (2,'19:00',60,'a-level','Paper 4 practice');
insert into public.live_classes (day,start_time,minutes,course,topic) values (3,'19:00',60,'technical','Electrical circuits');
insert into public.live_classes (day,start_time,minutes,course,topic) values (5,'19:00',60,'neb-11','MCQ practice');
end if; end $live$;

insert into public.settings (id, value) values (1, '{"site_name":"Manish Poudel Physics","tagline":"NEB, A Level & CTEVT Physics, made clear","hero_title":"Physics makes sense when you see it move.","hero_subtitle":"Notes, video lessons, live classes, mock tests and virtual experiments for NEB Grade 11 & 12, AS & A Level, CTEVT and technical students — every test set in your own exam’s format.","about_title":"About Manish Poudel","about_body":"I teach physics to Class 12 students in Kathmandu. This site collects my notes, worked derivations and practice questions so you can revise at your own pace.\n\nStart with a chapter, work through each derivation step by step, then test yourself in the practice section. Use the lab to see how the equations behave.\n\nThese are selected study resources: always follow your prescribed textbook and the current NEB syllabus for complete coverage.","phone":"","whatsapp":"","email":"","location":"Kathmandu, Nepal","facebook":"","youtube":"","announcement":"","teacher_photo_url":"","teacher_credentials":"Physics teacher · Kathmandu","esewa_id":"","khalti_id":"","bank_details":"","payment_qr_url":"","payment_note":"After paying, upload a screenshot of the payment. Your booking is confirmed once the payment is checked (usually within a few hours).","teacher_name":"Manish Poudel","motto":"Physics for All","booking_times":"Morning: 7:30 AM, 8:30 AM, 9:30 AM\nEvening: 4:00 PM, 6:00 PM, 8:00 PM"}'::jsonb) on conflict (id) do nothing;
update public.settings set value = '{"site_name":"Manish Poudel Physics","tagline":"NEB, A Level & CTEVT Physics, made clear","hero_title":"Physics makes sense when you see it move.","hero_subtitle":"Notes, video lessons, live classes, mock tests and virtual experiments for NEB Grade 11 & 12, AS & A Level, CTEVT and technical students — every test set in your own exam’s format.","about_title":"About Manish Poudel","about_body":"I teach physics to Class 12 students in Kathmandu. This site collects my notes, worked derivations and practice questions so you can revise at your own pace.\n\nStart with a chapter, work through each derivation step by step, then test yourself in the practice section. Use the lab to see how the equations behave.\n\nThese are selected study resources: always follow your prescribed textbook and the current NEB syllabus for complete coverage.","phone":"","whatsapp":"","email":"","location":"Kathmandu, Nepal","facebook":"","youtube":"","announcement":"","teacher_photo_url":"","teacher_credentials":"Physics teacher · Kathmandu","esewa_id":"","khalti_id":"","bank_details":"","payment_qr_url":"","payment_note":"After paying, upload a screenshot of the payment. Your booking is confirmed once the payment is checked (usually within a few hours).","teacher_name":"Manish Poudel","motto":"Physics for All","booking_times":"Morning: 7:30 AM, 8:30 AM, 9:30 AM\nEvening: 4:00 PM, 6:00 PM, 8:00 PM"}'::jsonb || value where id = 1;
