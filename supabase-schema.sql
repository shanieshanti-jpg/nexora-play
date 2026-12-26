-- NEXORA PLAY database setup
-- Run this in Supabase SQL Editor.
-- The games table is public-readable only for published games.
-- Authenticated admins can create, update and delete games only after
-- their auth user ID is added to the admin_users table.

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Arcade','Puzzle','Racing','Sports','Adventure','Strategy')),
  description text not null,
  cover_url text,
  download_url text,
  version text not null default '1.0',
  file_size text,
  downloads bigint not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.games enable row level security;
alter table public.admin_users enable row level security;

-- Public visitors can only see published games.
drop policy if exists "Public can read published games" on public.games;
create policy "Public can read published games"
on public.games for select
to anon, authenticated
using (published = true or exists (
  select 1 from public.admin_users a where a.user_id = auth.uid()
));

-- Only approved admin accounts can create, edit or delete games.
drop policy if exists "Admins can insert games" on public.games;
create policy "Admins can insert games"
on public.games for insert to authenticated
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can update games" on public.games;
create policy "Admins can update games"
on public.games for update to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins can delete games" on public.games;
create policy "Admins can delete games"
on public.games for delete to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Admin users can read only their own membership row.
drop policy if exists "Admins can read own membership" on public.admin_users;
create policy "Admins can read own membership"
on public.admin_users for select to authenticated
using (user_id = auth.uid());

-- IMPORTANT: create the admin user via Supabase Authentication first.
-- Then copy that user's UUID from Authentication > Users and run:
-- insert into public.admin_users (user_id) values ('PASTE-AUTH-USER-UUID-HERE');
--
-- Do NOT add a public insert/update policy to admin_users.
-- Do NOT expose the Supabase service_role key in website files.
