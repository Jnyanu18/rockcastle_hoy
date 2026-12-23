-- Run in the Supabase SQL editor before deploying.
create table if not exists public.site_content (
  id text primary key check (id = 'site'),
  revision integer not null check (revision > 0),
  body jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
-- The server uses the service role key and writes the initial content on first save.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rockcastle-media', 'rockcastle-media', true, 100000000,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
