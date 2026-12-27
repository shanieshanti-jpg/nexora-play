-- Run this in Supabase Dashboard > SQL Editor.
-- Creates the game catalogue and public image bucket.
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  icon_url text,
  cover_url text,
  screenshots jsonb not null default '[]'::jsonb,
  download_url text,
  version text not null default '1.0',
  file_size text,
  downloads bigint not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.games enable row level security;

drop policy if exists "Public can view published games" on public.games;
create policy "Public can view published games" on public.games
for select using (published = true);

drop policy if exists "Authenticated admins can view all games" on public.games;
create policy "Authenticated admins can view all games" on public.games
for select to authenticated using (true);

drop policy if exists "Authenticated admins can insert games" on public.games;
create policy "Authenticated admins can insert games" on public.games
for insert to authenticated with check (true);

drop policy if exists "Authenticated admins can update games" on public.games;
create policy "Authenticated admins can update games" on public.games
for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated admins can delete games" on public.games;
create policy "Authenticated admins can delete games" on public.games
for delete to authenticated using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('game-media', 'game-media', true, 8388608, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/png','image/jpeg','image/webp'];

drop policy if exists "Public can view game media" on storage.objects;
create policy "Public can view game media" on storage.objects
for select using (bucket_id = 'game-media');

drop policy if exists "Authenticated admins can upload game media" on storage.objects;
create policy "Authenticated admins can upload game media" on storage.objects
for insert to authenticated with check (bucket_id = 'game-media');

drop policy if exists "Authenticated admins can update game media" on storage.objects;
create policy "Authenticated admins can update game media" on storage.objects
for update to authenticated using (bucket_id = 'game-media') with check (bucket_id = 'game-media');

drop policy if exists "Authenticated admins can delete game media" on storage.objects;
create policy "Authenticated admins can delete game media" on storage.objects
for delete to authenticated using (bucket_id = 'game-media');
