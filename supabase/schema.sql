-- VibeEnglish: minimal profile & progress sync for a small group (up to 10 people)
create table if not exists public.user_profiles (
  id text primary key,
  group_code text not null default 'vibe-friends',
  handle text not null,
  name text not null,
  avatar text not null default '✦',
  pin text not null default '',
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (group_code, handle)
);

create index if not exists idx_user_profiles_group_updated
  on public.user_profiles (group_code, updated_at desc);

alter table public.user_profiles enable row level security;

drop policy if exists "Allow anon group read/write" on public.user_profiles;
create policy "Allow anon group read/write"
  on public.user_profiles
  for all
  using (true)
  with check (true);
