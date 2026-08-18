-- Safar uses Supabase Auth plus three small user-owned tables.
-- Enable anonymous sign-ins in Supabase Auth for passwordless PWA sync.

create table if not exists public.reader_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.reading_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  surah smallint not null check (surah between 1 and 114),
  ayah smallint not null check (ayah > 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  surah smallint not null check (surah between 1 and 114),
  ayah smallint not null check (ayah > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, surah, ayah)
);

alter table public.reader_preferences enable row level security;
alter table public.reading_progress enable row level security;
alter table public.bookmarks enable row level security;

create policy "Users manage their reader preferences"
on public.reader_preferences for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their reading progress"
on public.reading_progress for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their bookmarks"
on public.bookmarks for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
