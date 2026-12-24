import { useCallback, useEffect, useState } from 'react';
import { Flame, Pencil, Play, RefreshCw, Trophy, X } from 'lucide-react';
import { playClickSound } from '../utils/audio';
import { MAX_LEADERBOARD_ROWS, fetchRankings, isSupabaseConfigured } from '../utils/leaderboard';
import type { LeaderboardEntry } from '../utils/leaderboard';

interface LeaderboardModalProps {
  playerName: string;
  playerBest: number;
  playerWins: number;
  onChangeName?: () => void;
  onClose: () => void;
}

const MEDALS = ['🥇', '🥈', '🥉'];
const MIN_BEST_TO_RANK = 3;
const AVATAR_GRADIENTS = [
  ['#fb923c', '#f43f5e'],
  ['#38bdf8', '#6366f1'],
  ['#34d399', '#0d9488'],
  ['#f472b6', '#a855f7'],
  ['#facc15', '#f97316'],
  ['#60a5fa', '#22d3ee'],
];

function avatarStyle(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  const [from, to] = AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
  return { background: `linear-gradient(135deg, ${from}, ${to})` };
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function LeaderboardModal({ playerName, playerBest, playerWins, onChangeName, onClose }: LeaderboardModalProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [source, setSource] = useState<'supabase' | 'mock'>('mock');
  const [rank, setRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchRankings(playerName, playerBest, playerWins);
    setEntries(res.entries.slice(0, MAX_LEADERBOARD_ROWS));
    setSource(res.source);
    setRank(res.rank);
    setLoading(false);
  }, [playerName, playerBest, playerWins]);

  useEffect(() => {
    void load();
  }, [load]);

  const myKey = playerName.trim().toLowerCase();
  const isMe = (entry: LeaderboardEntry) => myKey !== '' && entry.username.toLowerCase() === myKey;
  const podium = entries.length >= 3 ? entries.slice(0, 3) : [];

  return (
    <div className="azore-instructions" style={{ zIndex: 9995 }} onClick={onClose}>
      <div className="azore-instructions-card az-lb-card az-lb-board-card" onClick={(e) => e.stopPropagation()}>
        <div className="az-lb-top">
          <div className="az-lb-badge">
            <Trophy size={19} />
          </div>
          <div className="az-lb-titles">
            <span className="az-step-kicker">Leaderboard</span>
            <h2 className="azore-step-title">Best Streaks</h2>
          </div>
          <span className="az-lb-count">Top {MAX_LEADERBOARD_ROWS}</span>
          <button
            className="az-lb-icon-btn"
            onClick={() => { playClickSound(false); void load(); }}
            title="Refresh rankings"
            aria-label="Refresh rankings"
          >
            <RefreshCw size={15} className={loading ? 'az-lb-spin' : ''} />
          </button>
          <button
            className="az-lb-icon-btn"
            onClick={() => { playClickSound(false); onClose(); }}
            aria-label="Close leaderboard"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {podium.length === 3 ? (
          <div className="az-lb-podium">
            {[1, 0, 2].map((idx) => {
              const entry = podium[idx];
              const place = idx + 1;
              const mine = isMe(entry);
              return (
                <div key={`${entry.username}-${idx}`} className={`az-lb-pod az-lb-pod--${place} ${mine ? 'me' : ''}`}>
                  <div className="az-lb-pod-ava" style={avatarStyle(entry.username)}>
                    {initials(entry.username)}
                    <span className="az-lb-pod-medal">{MEDALS[idx]}</span>
                  </div>
                  <div className="az-lb-pod-name">
                    {entry.username}
                    {mine ? <span className="az-lb-you">You</span> : null}
                  </div>
                  <div className="az-lb-pod-best">
                    <Flame size={12} /> {entry.bestStreak}
                    <span> · {entry.wins} wins</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {playerName && rank ? (
          <div className="az-lb-rank">
            <span className="az-lb-rank-icon">{rank <= 3 ? MEDALS[rank - 1] : '🏆'}</span>
            <span className="az-lb-rank-text">
              {playerName} is ranked #{rank}
              <small>Best {Math.max(playerBest, entries[rank - 1]?.bestStreak ?? 0)} in a row · {Math.max(playerWins, entries[rank - 1]?.wins ?? 0)} total wins</small>
            </span>
          </div>
        ) : playerName ? (
          <div className="az-lb-rank az-lb-rank--empty">
            <span className="az-lb-rank-icon">🔥</span>
            <span className="az-lb-rank-text">
              {playerName} is not ranked yet
              <small>{playerBest >= MIN_BEST_TO_RANK ? 'New score saved — refresh in a moment.' : `Win ${MIN_BEST_TO_RANK} in a row to enter the Best Streak list.`}</small>
            </span>
          </div>
        ) : (
          <div className="az-lb-rank az-lb-rank--empty">
            <span className="az-lb-rank-icon">👤</span>
            <span className="az-lb-rank-text">
              No username yet
              <small>Enter a username to join the leaderboard.</small>
            </span>
          </div>
        )}

        <div className="az-lb-board">
          <div className="az-lb-head">
            <span>Rank</span>
            <span>Player</span>
            <span>Best</span>
            <span>Wins</span>
          </div>
          <div className="az-lb-list">
            {loading && entries.length === 0 ? (
              <div className="az-lb-empty">Loading rankings…</div>
            ) : entries.length === 0 ? (
              <div className="az-lb-empty">No scores yet. Be the first!</div>
            ) : (
              entries.map((entry, i) => {
                const mine = isMe(entry);
                return (
                  <div key={`${entry.username}-${i}`} className={`az-lb-row ${mine ? 'me' : ''} ${i < 3 ? `top top--${i + 1}` : ''}`}>
                    <span className="az-lb-pos">{i < 3 ? MEDALS[i] : `#${i + 1}`}</span>
                    <span className="az-lb-who">
                      <span className="az-lb-ava" style={avatarStyle(entry.username)}>{initials(entry.username)}</span>
                      <span className="az-lb-name">
                        {entry.username}
                        {mine ? <span className="az-lb-you">You</span> : null}
                      </span>
                    </span>
                    <span className="az-lb-num az-lb-best"><Flame size={13} /> {entry.bestStreak}</span>
                    <span className="az-lb-num az-lb-wins"><Trophy size={13} /> {entry.wins}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {source === 'mock' ? (
          <div className="az-lb-note">
            {isSupabaseConfigured
              ? 'Supabase is connected, but the leaderboard table is not ready. Run supabase/leaderboard.sql in the SQL Editor. Mock data is showing.'
              : 'Mock data is showing. Add Supabase keys to save real scores.'}
          </div>
        ) : null}

        <div className="azore-step-actions">
          {onChangeName && playerName ? (
            <button className="azore-step-btn ghost" onClick={() => { playClickSound(false); onChangeName(); }}>
              <Pencil size={15} /> Change Name
            </button>
          ) : null}
          <button className="azore-step-btn" onClick={() => { playClickSound(false); onClose(); }}>
            {playerName ? <><Play size={16} /> {rank ? 'Play' : 'Close'}</> : <><Trophy size={16} /> Close</>}
          </button>
        </div>
      </div>
    </div>
  );
}
