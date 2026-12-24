import { createClient } from '@supabase/supabase-js';

export type LeaderboardEntry = {
  username: string;
  bestStreak: number;
  wins: number;
};

export type RankingsResult = {
  entries: LeaderboardEntry[];
  source: 'supabase' | 'mock';
  rank: number | null;
};

export const PLAYER_NAME_KEY = 'azore_world_player';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
const supabase = isSupabaseConfigured ? createClient(supabaseUrl!, supabaseKey!) : null;

// How many rows the leaderboard shows at most.
export const MAX_LEADERBOARD_ROWS = 50;

// Shown when no Supabase keys are set, or when Supabase cannot be reached.
export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { username: 'Christian Jee Ong', bestStreak: 12, wins: 42 },
  { username: 'Timora', bestStreak: 10, wins: 36 },
  { username: 'spagetli', bestStreak: 9, wins: 31 },
  { username: 'Kerwin Noha', bestStreak: 8, wins: 27 },
  { username: 'FlagHunter', bestStreak: 7, wins: 24 },
  { username: 'AteLindol', bestStreak: 7, wins: 21 },
  { username: 'TrapDodger', bestStreak: 6, wins: 19 },
  { username: 'KuyaBomb', bestStreak: 6, wins: 17 },
  { username: 'MineKingPH', bestStreak: 5, wins: 16 },
  { username: 'sweatyboi', bestStreak: 5, wins: 14 },
  { username: 'LoloSafe', bestStreak: 5, wins: 12 },
  { username: 'NoLuckNeeded', bestStreak: 4, wins: 12 },
  { username: 'BombWhisperer', bestStreak: 4, wins: 11 },
  { username: 'TremorSensei', bestStreak: 4, wins: 10 },
  { username: 'ChillWalker', bestStreak: 4, wins: 9 },
  { username: 'BiniFan123', bestStreak: 4, wins: 8 },
  { username: 'AdoboMaster', bestStreak: 3, wins: 9 },
  { username: 'SiopaoKing', bestStreak: 3, wins: 8 },
  { username: 'JollibeeKid', bestStreak: 3, wins: 8 },
  { username: 'LechonLover', bestStreak: 3, wins: 7 },
  { username: 'HaloHaloHero', bestStreak: 3, wins: 7 },
  { username: 'JeepneyJoe', bestStreak: 3, wins: 6 },
  { username: 'TarsierTots', bestStreak: 3, wins: 6 },
  { username: 'MangoShake', bestStreak: 3, wins: 6 },
  { username: 'KareKareKid', bestStreak: 3, wins: 5 },
  { username: 'SinigangSis', bestStreak: 3, wins: 5 },
  { username: 'PancitPalabok', bestStreak: 3, wins: 5 },
  { username: 'TuronTime', bestStreak: 3, wins: 4 },
  { username: 'BibingkaBoss', bestStreak: 3, wins: 4 },
  { username: 'LumpiaLord', bestStreak: 3, wins: 4 },
  { username: 'PutoPanda', bestStreak: 3, wins: 4 },
  { username: 'SumanSlayer', bestStreak: 3, wins: 4 },
  { username: 'BukoPieBoi', bestStreak: 3, wins: 3 },
  { username: 'IsawIkaw', bestStreak: 3, wins: 3 },
  { username: 'FishballFlex', bestStreak: 3, wins: 3 },
  { username: 'KwekKwekKing', bestStreak: 3, wins: 3 },
  { username: 'TahoTito', bestStreak: 3, wins: 3 },
  { username: 'GulamanGuy', bestStreak: 3, wins: 3 },
  { username: 'DirtyIceCream', bestStreak: 3, wins: 3 },
  { username: 'PenoyPrince', bestStreak: 3, wins: 3 },
  { username: 'BalutBaron', bestStreak: 3, wins: 3 },
  { username: 'TahoTwist', bestStreak: 3, wins: 3 },
  { username: 'SagoAtGulaman', bestStreak: 3, wins: 3 },
  { username: 'PandesalPro', bestStreak: 3, wins: 3 },
  { username: 'EnsaymadaEve', bestStreak: 3, wins: 3 },
  { username: 'HopiaHustler', bestStreak: 3, wins: 3 },
  { username: 'SiopaoSniper', bestStreak: 3, wins: 3 },
  { username: 'BagoongBoss', bestStreak: 3, wins: 3 },
  { username: 'KamoteKid', bestStreak: 3, wins: 3 },
  { username: 'SiliSniper', bestStreak: 3, wins: 3 },
];

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string) {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name);
  } catch {
    // storage can be blocked; the name still lives in React state
  }
}

export async function fetchLeaderboard(): Promise<{ entries: LeaderboardEntry[]; source: 'supabase' | 'mock' }> {
  if (!supabase) return { entries: MOCK_LEADERBOARD, source: 'mock' };
  try {
    const { data, error } = await supabase
      .from('leaderboard')
      .select('username,best_streak,wins')
      .order('best_streak', { ascending: false })
      .order('wins', { ascending: false })
      .limit(MAX_LEADERBOARD_ROWS);
    if (error) throw error;
    return {
      entries: (data ?? []).map((row) => ({
        username: String(row.username),
        bestStreak: Number(row.best_streak ?? 0),
        wins: Number(row.wins ?? 0),
      })),
      source: 'supabase',
    };
  } catch (err) {
    console.warn('Leaderboard fetch failed, using mock data:', err);
    return { entries: MOCK_LEADERBOARD, source: 'mock' };
  }
}

// Reads the rankings and works out the current player's position.
// In mock mode the player's own best is added to the list so ranks still work.
export async function fetchRankings(playerName: string, playerBest: number, playerWins: number): Promise<RankingsResult> {
  const base = await fetchLeaderboard();
  const entries = base.entries.map((e) => ({ ...e }));
  const key = playerName.trim().toLowerCase();
  if (key) {
    const idx = entries.findIndex((e) => e.username.toLowerCase() === key);
    if (idx >= 0) {
      entries[idx] = {
        ...entries[idx],
        bestStreak: Math.max(entries[idx].bestStreak, playerBest),
        wins: Math.max(entries[idx].wins, playerWins),
      };
    } else if (base.source === 'mock' && playerBest > 0) {
      entries.push({ username: playerName.trim(), bestStreak: playerBest, wins: playerWins });
    }
  }
  entries.sort((a, b) => b.bestStreak - a.bestStreak || b.wins - a.wins || a.username.localeCompare(b.username));
  const rankIdx = key ? entries.findIndex((e) => e.username.toLowerCase() === key) : -1;
  return {
    entries: entries.slice(0, MAX_LEADERBOARD_ROWS),
    source: base.source,
    rank: rankIdx >= 0 ? rankIdx + 1 : null,
  };
}

// Saves the player's best score. Keeps the highest values if the row already exists.
export async function submitScore(username: string, bestStreak: number, wins: number): Promise<boolean> {
  const name = username.trim();
  if (!supabase || !name) return false;
  try {
    const { data: existing, error: readError } = await supabase
      .from('leaderboard')
      .select('best_streak,wins')
      .eq('username', name)
      .maybeSingle();
    if (readError) throw readError;
    const { error } = await supabase.from('leaderboard').upsert(
      {
        username: name,
        best_streak: Math.max(bestStreak, Number(existing?.best_streak ?? 0)),
        wins: Math.max(wins, Number(existing?.wins ?? 0)),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'username' },
    );
    if (error) throw error;
    return true;
  } catch (err) {
    console.warn('Leaderboard submit failed:', err);
    return false;
  }
}
