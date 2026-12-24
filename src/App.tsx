import { useState, useCallback, useEffect, useRef } from 'react';
import { ThreeWorld } from './components/ThreeWorld';
import { Sun, Moon, Trophy, Skull, RotateCcw, Smartphone, Volume2, VolumeX, Flame } from 'lucide-react';
import type { LightingMode, MapPreset, CharacterState } from './types/game';
import { MAP_PRESETS, generateRandomMap } from './utils/maps';
import { LIGHTING_PALETTES } from './utils/isometric';
import { playClickSound } from './utils/audio';
import { InstructionsModal } from './components/InstructionsModal';
import { AzoreIntro } from './components/AzoreIntro';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { UsernameGate } from './components/UsernameGate';
import { LeaderboardModal } from './components/LeaderboardModal';
import { submitScore, loadPlayerName, savePlayerName } from './utils/leaderboard';
import { Player } from '@lottiefiles/react-lottie-player';
type BootPhase = 'intro' | 'name' | 'instructions' | 'ready';
export function App() {
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const [winstreak, setWinstreak] = useState(0);
  const [highestStreak, setHighestStreak] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [mapPreset, setMapPreset] = useState<MapPreset>(MAP_PRESETS[0]);
  const [lighting, setLighting] = useState<LightingMode>('day');
  const [characterState, setCharacterState] = useState<CharacterState>({
    ...MAP_PRESETS[0].startPos,
    facing: 'SE',
    isMoving: false,
    speechText: null,
    speechEmoji: null,
    speechId: Date.now()
  });
  const [phase, setPhase] = useState<BootPhase>(() =>
    typeof navigator !== 'undefined' && navigator.webdriver ? 'ready' : 'intro'
  );
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [firstVisit, setFirstVisit] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [devClickCount, setDevClickCount] = useState(0);
  const [playerName, setPlayerName] = useState(() => loadPlayerName());
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const firstVisitRef = useRef(false);
  useEffect(() => {
    const migrate = (newKey: string, oldKey: string) => {
      if (localStorage.getItem(newKey) === null) {
        const old = localStorage.getItem(oldKey);
        if (old !== null) localStorage.setItem(newKey, old);
      }
    };
    migrate('azore_world_visited', 'openworld3d_visited');
    migrate('azore_world_wins', 'openworld3d_wins');
    migrate('azore_world_losses', 'openworld3d_losses');
    const visited = localStorage.getItem('azore_world_visited') === 'true';
    setFirstVisit(!visited);
    const savedWins = parseInt(localStorage.getItem('azore_world_wins') || '0', 10);
    const savedLosses = parseInt(localStorage.getItem('azore_world_losses') || '0', 10);
    const savedStreak = parseInt(localStorage.getItem('azore_world_winstreak') || '0', 10);
    const savedHighestStreak = parseInt(localStorage.getItem('azore_world_highest_streak') || '0', 10);
    const savedHints = parseInt(localStorage.getItem('azore_world_hints') || '3', 10);
    setWins(savedWins);
    setLosses(savedLosses);
    setWinstreak(savedStreak);
    setHighestStreak(savedHighestStreak);
    setHintsRemaining(savedHints);
    setMapPreset(prev => generateRandomMap(prev.id, savedWins));
  }, []);
  useEffect(() => { firstVisitRef.current = firstVisit; }, [firstVisit]);
  const handleGameOver = useCallback((isWin: boolean) => {
    const newWins = isWin ? wins + 1 : wins;
    const newLosses = !isWin ? losses + 1 : losses;
    const newStreak = isWin ? winstreak + 1 : 0;
    // Only record a "Best" streak if they hit 3 or more consecutive wins
    const newHighest = newStreak >= 3 ? Math.max(highestStreak, newStreak) : highestStreak;

    let newHints = hintsRemaining;
    if (isWin) {
      newHints += 1;
      if (newStreak > 0 && newStreak % 3 === 0) {
        newHints += 3;
      }
    } else {
      newHints = 3;
    }

    setWins(newWins);
    setLosses(newLosses);
    setWinstreak(newStreak);
    setHighestStreak(newHighest);
    setHintsRemaining(newHints);

    localStorage.setItem('azore_world_wins', newWins.toString());
    localStorage.setItem('azore_world_losses', newLosses.toString());
    localStorage.setItem('azore_world_winstreak', newStreak.toString());
    localStorage.setItem('azore_world_highest_streak', newHighest.toString());
    localStorage.setItem('azore_world_hints', newHints.toString());

    // Save the player's best score to the leaderboard when their Best streak improves.
    if (isWin && playerName && newHighest >= 3) {
      void submitScore(playerName, newHighest, newWins);
    }

    setMapPreset(prev => generateRandomMap(prev.id, newWins));
  }, [wins, losses, winstreak, highestStreak, hintsRemaining, playerName]);
  const isDark = lighting === 'cyber';
  const skyBackground = LIGHTING_PALETTES[lighting].skyBg;
  const requestReset = () => {
    playClickSound(false);
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setWins(0);
    setLosses(0);
    setWinstreak(0);
    setHighestStreak(0);
    setHintsRemaining(3);
    localStorage.setItem('azore_world_wins', '0');
    localStorage.setItem('azore_world_losses', '0');
    localStorage.setItem('azore_world_winstreak', '0');
    localStorage.setItem('azore_world_highest_streak', '0');
    localStorage.setItem('azore_world_hints', '3');
    setMapPreset(prev => generateRandomMap(prev.id, 0));
    setShowResetConfirm(false);
  };

  const cancelReset = () => {
    setShowResetConfirm(false);
  };
  const toggleTheme = () => {
    playClickSound(false);
    setLighting(prev => (prev === 'day' ? 'cyber' : 'day'));
  };
  const closeInstructions = () => {
    playClickSound(false);
    localStorage.setItem('azore_world_visited', 'true');
    setPhase('ready');
  };
  const handleIntroComplete = useCallback(() => {
    if (!loadPlayerName()) {
      setPhase('name');
      return;
    }
    setPhase(firstVisitRef.current ? 'instructions' : 'ready');
  }, []);
  const handleNameConfirm = useCallback((name: string) => {
    savePlayerName(name);
    setPlayerName(name);
    setPhase(firstVisitRef.current ? 'instructions' : 'ready');
  }, []);
  return (
    <main
      className="relative w-screen h-screen overflow-hidden transition-all duration-700"
      style={{
        background: skyBackground,
        width: '100vw',
        height: '100dvh',
        position: 'fixed',
        top: 0,
        left: 0,
        touchAction: 'none' 
      }}
    >
      {}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 40%, rgba(192,132,252,0.14), transparent 70%)'
            : 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.18), transparent 70%)',
          width: '100%',
          height: '100%'
        }}
      />
     
      {}
      <div className="stats-container">
        <div className="stat-pill wins">
          <Trophy size={18} />
          <span>{wins}</span>
        </div>
        <div className="stat-pill losses" title="Losses">
          <Skull size={18} />
          <span>{losses}</span>
        </div>
        <div className="stat-pill winstreak" title="Highest Win Streak">
          <Flame size={18} style={{ color: '#f97316' }} />
          <span>Best: {highestStreak}</span>
        </div>
        <button 
          onClick={requestReset}
          className="stat-pill reset-btn"
          title="Reset Stats"
          style={{ pointerEvents: 'auto' }}
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
        <a 
          href="https://markjoseph.is-a.dev" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="stat-pill dev-pill" 
          style={{ pointerEvents: 'auto', textDecoration: 'none', color: 'rgba(255,255,255,0.85)' }}
          onClick={(e) => {
            setDevClickCount(prev => prev + 1);
            if (devClickCount >= 4) {
              e.preventDefault();
              setAdminMode(prev => !prev);
              setDevClickCount(0);
            }
          }}
        >
          <span className="dev-prefix">Developed By:</span> <span style={{ color: '#ffffff', fontWeight: 600 }}>Mark Joseph Potot</span>
        </a>
      </div>
      <div className="landscape-suggestion">
        <Smartphone size={18} className="landscape-icon" />
        <span>Rotate device for better experience</span>
      </div>
      {}
      <ThreeWorld
        mapPreset={mapPreset}
        lighting={lighting}
        characterState={characterState}
        setCharacterState={setCharacterState}
        onGameOver={handleGameOver}
        wins={wins}
        winstreak={winstreak}
        isMuted={isMuted}
        isAdminMode={adminMode}
        hintsRemaining={hintsRemaining}
        setHintsRemaining={setHintsRemaining}
      />
      <div className="top-right-controls" style={{ display: 'flex', gap: '12px', zIndex: 100, alignItems: 'center' }}>
        <button
          onClick={() => { playClickSound(false); setShowLeaderboard(true); }}
          className="stat-pill rank-pill"
          title="Leaderboard & Rankings"
          aria-label="Open leaderboard"
          style={{ pointerEvents: 'auto' }}
        >
          <Trophy size={16} />
          <span>{playerName || 'Ranks'}</span>
        </button>
        <button 
          onClick={() => setIsMuted(prev => !prev)}
          className="stat-pill volume-btn"
          title={isMuted ? "Unmute Sound" : "Mute Sound"}
          style={{ pointerEvents: 'auto' }}
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          className={`theme-toggle ${isDark ? 'dark' : 'light'}`}
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode (Day)' : 'Switch to Dark Mode (Cyber)'}
          aria-label="Toggle dark and light mode"
          style={{ position: 'relative', top: '0', right: '0' }}
        >
          <span className="theme-toggle-track">
            <Sun className="theme-toggle-sun" />
            <Moon className="theme-toggle-moon" />
            <span className="theme-toggle-thumb" />
          </span>
        </button>
      </div>
      {/* Azore World boot: intro → username → instructions (first visit) → world */}
      {phase === 'intro' && <AzoreIntro onComplete={handleIntroComplete} />}
      {phase === 'name' && (
        <UsernameGate
          initialName={playerName}
          onConfirm={handleNameConfirm}
          onViewLeaderboard={() => { playClickSound(false); setShowLeaderboard(true); }}
        />
      )}
      {phase === 'instructions' && <InstructionsModal onClose={closeInstructions} />}
      {showLeaderboard && (
        <LeaderboardModal
          playerName={playerName}
          playerBest={highestStreak}
          playerWins={wins}
          onChangeName={playerName ? () => { setShowLeaderboard(false); setPhase('name'); } : undefined}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
      
      {/* Modals */}
      {showResetConfirm && (
        <ResetConfirmModal 
          onConfirm={confirmReset} 
          onCancel={cancelReset} 
        />
      )}

      {/* Winstreak Fire Animation */}
      {winstreak >= 3 && (
        <div className="winstreak-fire-container">
          <Player src="/streak.json" loop autoplay className="winstreak-fire-lottie" />
          <span className="winstreak-fire-text">{winstreak}x</span>
        </div>
      )}
    </main>
  );
}
export default App;
