import { useCallback, useRef, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { GameOverOverlay } from './components/GameOverOverlay';
import { PauseOverlay } from './components/PauseOverlay';
import { StartOverlay } from './components/StartOverlay';
import { MyJourneyModal, SettingsModal } from './components/StorybookModals';
import { VillageScreen } from './components/VillageScreen';
import { PenguinGameEngine } from './game/PenguinGameEngine';
import { soundEngine } from './game/audio';
import {
  GamePhase,
  GameStats,
  PenguinSkinId,
  STORAGE_KEYS,
  ScarfColor,
  VillageItemId,
  VillageProgress,
} from './types/game';

function readInitialMute(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.MUTED) === 'true';
  } catch {
    return false;
  }
}

function readInitialScarfColor(): ScarfColor {
  try {
    return localStorage.getItem(STORAGE_KEYS.SCARF_COLOR) === 'mustard' ? 'mustard' : 'red';
  } catch {
    return 'red';
  }
}

const INITIAL_STATS: GameStats = {
  score: 0,
  distance: 0,
  fishCount: 0,
  featherCount: 0,
  rescuedCount: 0,
  speed: 14.5,
  multiplier: 1,
  highScore: 0,
  bestDistance: 0,
  bestFish: 0,
  isNewBest: false,
  powerUps: {
    magnetRemaining: 0,
    boostRemaining: 0,
    hasShield: false,
  },
  currentPath: 'frostbite_canyon',
  pathsExplored: ['frostbite_canyon'],
  pathPrompt: {
    active: false,
    distanceRemaining: 0,
    selectedLane: 0,
  },
  activeChallenge: null,
  weather: 'sunny',
  blizzardSurvived: false,
  auroraVisited: false,
  newlyUnlockedAchievements: [],
  fishBank: 0,
  chapter: 1,
  chapterName: 'The Colony',
  highestChapter: 1,
  activeRoute: 'familiar',
  routeBanner: null,
  branchIntersectionActive: false,
  transitionBanner: null,
  introProgress: 0,
  endingProgress: 0,
  summitReached: false,
  movementZone: 'running',
  auroraEnergy: 0,
  auroraDashRemaining: 0,
  sharkDanger: 0,
};

const INITIAL_VILLAGE: VillageProgress = {
  fishBank: 0,
  unlockedItems: [],
  unlockedSkins: ['classic'],
  equippedSkin: 'classic',
  unlockedAchievements: [],
  totalRescuedAllTime: 0,
  totalRuns: 0,
};

export default function App() {
  const engineRef = useRef<PenguinGameEngine | null>(null);
  const [phase, setPhase] = useState<GamePhase>('start');
  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [village, setVillage] = useState<VillageProgress>(INITIAL_VILLAGE);
  const [contextLost, setContextLost] = useState(false);
  const [showJourneyModal, setShowJourneyModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [scarfColor, setScarfColor] = useState<ScarfColor>(() => readInitialScarfColor());
  const [muted, setMuted] = useState<boolean>(() => {
    const initial = readInitialMute();
    soundEngine.setMuted(initial);
    return initial;
  });

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      try {
        localStorage.setItem(STORAGE_KEYS.MUTED, String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const handleChangeScarfColor = useCallback((color: ScarfColor) => {
    setScarfColor(color);
    engineRef.current?.setScarfColor(color);
  }, []);

  const handlePlay = useCallback(() => {
    setShowJourneyModal(false);
    setShowSettingsModal(false);
    engineRef.current?.start();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.restart();
  }, []);

  const handleAuroraDash = useCallback(() => {
    engineRef.current?.handleAction('aurora_dash');
  }, []);

  const handleReturnHome = useCallback(() => {
    engineRef.current?.returnHome();
  }, []);

  const handleExitVillage = useCallback(() => {
    engineRef.current?.exitVillage();
  }, []);

  const handleBuyVillageItem = useCallback((id: VillageItemId) => {
    engineRef.current?.buyVillageItem(id);
  }, []);

  const handleBuyOrEquipSkin = useCallback((id: PenguinSkinId) => {
    engineRef.current?.buyOrEquipSkin(id);
  }, []);

  const handleTogglePause = useCallback(() => {
    if (phase === 'playing') {
      engineRef.current?.pause();
    } else if (phase === 'paused') {
      engineRef.current?.resume();
    }
  }, [phase]);

  const handleStartOrRestart = useCallback(() => {
    if (phase === 'start') {
      if (!showJourneyModal && !showSettingsModal) {
        engineRef.current?.start();
      }
    } else {
      engineRef.current?.restart();
    }
  }, [phase, showJourneyModal, showSettingsModal]);

  return (
    <main className="relative w-screen h-dvh overflow-hidden bg-[#8ecae6] select-none">
      <GameCanvas
        engineRef={engineRef}
        phase={phase}
        onPhaseChange={setPhase}
        onStatsUpdate={setStats}
        onVillageUpdate={setVillage}
        onContextLost={setContextLost}
        onTogglePause={handleTogglePause}
        onStartOrRestart={handleStartOrRestart}
        onExitVillage={handleExitVillage}
      />

      {phase === 'start' && !showJourneyModal && !showSettingsModal && (
        <StartOverlay
          onPlay={handlePlay}
          onOpenJourney={() => setShowJourneyModal(true)}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      )}

      {phase === 'start' && showJourneyModal && (
        <MyJourneyModal
          stats={stats}
          village={village}
          onClose={() => setShowJourneyModal(false)}
        />
      )}

      {phase === 'start' && showSettingsModal && (
        <SettingsModal
          muted={muted}
          scarfColor={scarfColor}
          onToggleMute={handleToggleMute}
          onChangeScarfColor={handleChangeScarfColor}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {phase === 'village' && (
        <VillageScreen
          village={village}
          onBack={handleExitVillage}
          onBuyItem={handleBuyVillageItem}
          onBuyOrEquipSkin={handleBuyOrEquipSkin}
        />
      )}

      {(phase === 'playing' || phase === 'paused') && (
        <GameHUD
          stats={stats}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onAuroraDash={handleAuroraDash}
        />
      )}

      {phase === 'paused' && (
        <PauseOverlay
          muted={muted}
          onToggleMute={handleToggleMute}
          onResume={handleResume}
          onRestart={handleRestart}
          onHome={handleReturnHome}
        />
      )}

      {phase === 'gameover' && (
        <GameOverOverlay
          stats={stats}
          onRestart={handleRestart}
          onHome={handleReturnHome}
        />
      )}

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b30]/90 p-6 text-center">
          <div className="max-w-sm bg-[#112640] border border-white/15 rounded-3xl p-6 text-white">
            <h2 className="font-display text-xl font-bold">Graphics Context Paused</h2>
            <p className="mt-2 text-sm text-[#b8d4ec]">
              WebGL rendering was interrupted by the browser. Reload the page to continue running.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
