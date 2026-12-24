-- Azore World leaderboard: full setup in one go.
-- Paste this whole file in the Supabase SQL Editor and press Run.
-- Safe to run again: it fixes the table, access rules, and adds the mock players.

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


-- Optional mock players for the Azore World leaderboard (50 rows).
-- Run after supabase/leaderboard.sql in the Supabase SQL Editor.

insert into public.leaderboard (username, best_streak, wins) values
  ('Christian Jee Ong', 12, 42),
  ('Timora', 10, 36),
  ('spagetli', 9, 31),
  ('Kerwin Noha', 8, 27),
  ('FlagHunter', 7, 24),
  ('AteLindol', 7, 21),
  ('TrapDodger', 6, 19),
  ('KuyaBomb', 6, 17),
  ('MineKingPH', 5, 16),
  ('sweatyboi', 5, 14),
  ('LoloSafe', 5, 12),
  ('NoLuckNeeded', 4, 12),
  ('BombWhisperer', 4, 11),
  ('TremorSensei', 4, 10),
  ('ChillWalker', 4, 9),
  ('BiniFan123', 4, 8),
  ('AdoboMaster', 3, 9),
  ('SiopaoKing', 3, 8),
  ('JollibeeKid', 3, 8),
  ('LechonLover', 3, 7),
  ('HaloHaloHero', 3, 7),
  ('JeepneyJoe', 3, 6),
  ('TarsierTots', 3, 6),
  ('MangoShake', 3, 6),
  ('KareKareKid', 3, 5),
  ('SinigangSis', 3, 5),
  ('PancitPalabok', 3, 5),
  ('TuronTime', 3, 4),
  ('BibingkaBoss', 3, 4),
  ('LumpiaLord', 3, 4),
  ('PutoPanda', 3, 4),
  ('SumanSlayer', 3, 4),
  ('BukoPieBoi', 3, 3),
  ('IsawIkaw', 3, 3),
  ('FishballFlex', 3, 3),
  ('KwekKwekKing', 3, 3),
  ('TahoTito', 3, 3),
  ('GulamanGuy', 3, 3),
  ('DirtyIceCream', 3, 3),
  ('PenoyPrince', 3, 3),
  ('BalutBaron', 3, 3),
  ('TahoTwist', 3, 3),
  ('SagoAtGulaman', 3, 3),
  ('PandesalPro', 3, 3),
  ('EnsaymadaEve', 3, 3),
  ('HopiaHustler', 3, 3),
  ('SiopaoSniper', 3, 3),
  ('BagoongBoss', 3, 3),
  ('KamoteKid', 3, 3),
  ('SiliSniper', 3, 3)
on conflict (username) do nothing;
