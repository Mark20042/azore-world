-- Azore World leaderboard (Supabase / Postgres)
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.leaderboard (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  best_streak integer not null default 0,
  wins integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint leaderboard_username_len check (char_length(username) between 2 and 24),
  constraint leaderboard_best_nonneg check (best_streak >= 0),
  constraint leaderboard_wins_nonneg check (wins >= 0)
);

-- If the table already exists with the old 16 character limit, raise it to 24.
alter table public.leaderboard drop constraint if exists leaderboard_username_len;
alter table public.leaderboard add constraint leaderboard_username_len check (char_length(username) between 2 and 24);

alter table public.leaderboard enable row level security;

-- Open game: anyone can read the board and add/update their own row.
drop policy if exists "Anyone can read leaderboard" on public.leaderboard;
create policy "Anyone can read leaderboard"
  on public.leaderboard for select
  using (true);

drop policy if exists "Anyone can add score" on public.leaderboard;
create policy "Anyone can add score"
  on public.leaderboard for insert
  with check (true);

drop policy if exists "Anyone can update score" on public.leaderboard;
create policy "Anyone can update score"
  on public.leaderboard for update
  using (true)
  with check (true);

-- New Supabase projects also need table grants for the anon role.
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.leaderboard to anon, authenticated;
