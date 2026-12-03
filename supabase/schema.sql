-- =====================================================================
--  Manish Poudel Physics — database setup
--  Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query ->
--  paste everything -> Run.  Then run seed.sql the same way.
-- =====================================================================

-- ---------- 1. Who is allowed into /admin ----------------------------
create table if not exists public.admins (
  email text primary key
);

-- 👉 CHANGE THIS to the email you will log in with:
insert into public.admins (email) values ('your-email@example.com')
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
