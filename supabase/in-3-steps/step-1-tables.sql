-- STEP 1 of 3: tables and security rules. Run this first. Safe to run more than once.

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
