import { useState } from 'react';
import type { FormEvent } from 'react';
import { Play, Trophy, UserRound } from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface UsernameGateProps {
  initialName: string;
  onConfirm: (name: string) => void;
  onViewLeaderboard: () => void;
}

export const MAX_NAME_LENGTH = 24;

export function UsernameGate({ initialName, onConfirm, onViewLeaderboard }: UsernameGateProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
    if (clean.length < 2) {
      setError('Please use at least 2 characters.');
      return;
    }
    playClickSound(false);
    onConfirm(clean);
  };

  return (
    <div className="azore-instructions" style={{ zIndex: 9990 }}>
      <form className="azore-instructions-card az-lb-card" onSubmit={submit}>
        <div className="az-step-art" style={{ background: 'rgba(56, 189, 248, 0.14)', margin: '0 auto 16px', width: '72px', height: '72px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <UserRound size={34} color="#0ea5e9" />
        </div>
        <span className="az-step-kicker" style={{ display: 'block', marginBottom: '6px' }}>Leaderboard</span>
        <h2 className="azore-step-title">Who&apos;s Playing?</h2>
        <p className="azore-step-text" style={{ marginBottom: '14px' }}>
          Enter a username before you play. Your best win streak is saved to the leaderboard.
        </p>
        <input
          className="az-name-input"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          placeholder="Your username"
          maxLength={MAX_NAME_LENGTH}
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-label="Username"
        />
        <div className="az-name-hint">2–{MAX_NAME_LENGTH} characters. Best = longest win streak.</div>
        {error ? <div className="az-name-error">{error}</div> : null}
        <div className="azore-step-actions">
          <button type="button" className="azore-step-btn ghost" onClick={() => { playClickSound(false); onViewLeaderboard(); }}>
            <Trophy size={16} /> Rankings
          </button>
          <button type="submit" className="azore-step-btn">
            <Play size={16} /> Let&apos;s Play!
          </button>
        </div>
      </form>
    </div>
  );
}
