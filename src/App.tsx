import { useCallback, useRef, useState } from 'react';
import { CharactersScreen } from './components/CharactersScreen';
import { EquipmentScreen } from './components/EquipmentScreen';
import { GameCanvas } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { GameOverOverlay } from './components/GameOverOverlay';
import { IceCrystalParticles } from './components/IceCrystalShell';
import { PauseOverlay } from './components/PauseOverlay';
import { StartOverlay } from './components/StartOverlay';
import { MyJourneyModal, SettingsModal } from './components/StorybookModals';
import { VillageScreen } from './components/VillageScreen';
import { WorldMapScreen } from './components/WorldMapScreen';
import { PenguinGameEngine } from './game/PenguinGameEngine';
import { soundEngine } from './game/audio';
import {
  DestinationId,
  EquipmentId,
  EquipmentSlot,
  GamePhase,
  GameStats,
  GearAccessoryId,
  HeadAccessoryId,
  PenguinSkinId,
  PreviewPose,
  STORAGE_KEYS,
  ScarfAccessoryId,
  ScarfColor,
  TrailEffectId,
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
  achievementBonusCoins: 0,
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
  selectedDestination: 'antarctic_home',
};

const INITIAL_VILLAGE: VillageProgress = {
  fishBank: 0,
  unlockedItems: [],
  unlockedSkins: ['classic'],
  equippedSkin: 'classic',
  unlockedAchievements: [],
  totalRescuedAllTime: 0,
  totalRuns: 0,
  unlockedDestinations: ['antarctic_home'],
  selectedDestination: 'antarctic_home',
  unlockedEquipment: ['scarf_crimson', 'scarf_mustard'],
  equippedHead: 'none',
  equippedScarf: 'scarf_crimson',
  equippedGear: 'none',
  equippedTrail: 'none',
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
    engineRef.current?.buyOrEquipEquipment(
      color === 'mustard' ? 'scarf_mustard' : 'scarf_crimson'
    );
  }, []);

  const handleOpenMenuScreen = useCallback(
    (screen: 'start' | 'map' | 'characters' | 'equipment' | 'shop' | 'village') => {
      setShowJourneyModal(false);
      setShowSettingsModal(false);
      engineRef.current?.setMenuScreen(screen);
    },
    []
  );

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

  const handleExitSubscreen = useCallback(() => {
    engineRef.current?.setMenuScreen('start');
  }, []);

  const handleBuyVillageItem = useCallback((id: VillageItemId): boolean => {
    return engineRef.current?.buyVillageItem(id) ?? false;
  }, []);

  const handleBuyDestination = useCallback((id: DestinationId): boolean => {
    return engineRef.current?.buyDestination(id) ?? false;
  }, []);

  const handleSelectDestination = useCallback((id: DestinationId): boolean => {
    return engineRef.current?.selectDestination(id) ?? false;
  }, []);

  const handlePlayDestination = useCallback((id: DestinationId) => {
    engineRef.current?.selectDestination(id);
    engineRef.current?.start();
  }, []);

  const handleBuyOrEquipSkin = useCallback((id: PenguinSkinId): boolean => {
    return engineRef.current?.buyOrEquipSkin(id) ?? false;
  }, []);

  const handleBuyOrEquipEquipment = useCallback((id: EquipmentId): boolean => {
    return engineRef.current?.buyOrEquipEquipment(id) ?? false;
  }, []);

  const handleUnequipSlot = useCallback((slot: EquipmentSlot) => {
    engineRef.current?.unequipEquipmentSlot(slot);
  }, []);

  const handlePreviewSkin = useCallback((skinId?: PenguinSkinId) => {
    if (!skinId) {
      engineRef.current?.previewAppearanceTemporary(undefined);
    } else {
      engineRef.current?.previewAppearanceTemporary({ skinId });
    }
  }, []);

  const handlePreviewEquipment = useCallback(
    (options?: {
      head?: HeadAccessoryId;
      scarf?: ScarfAccessoryId;
      gear?: GearAccessoryId;
      trail?: TrailEffectId;
    }) => {
      engineRef.current?.previewAppearanceTemporary(options);
    },
    []
  );

  const handleSetPreviewPose = useCallback((pose: PreviewPose) => {
    engineRef.current?.setPreviewPose(pose);
  }, []);

  const handleRotatePreview = useCallback((dxPixels: number) => {
    engineRef.current?.addPreviewYawDelta(dxPixels);
  }, []);

  const handleSetPreviewYaw = useCallback((yawRadians: number) => {
    engineRef.current?.setPreviewYaw(yawRadians);
  }, []);

  const handleResetPreviewYaw = useCallback(() => {
    engineRef.current?.resetPreviewYaw();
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
    } else if (phase === 'gameover') {
      engineRef.current?.restart();
    }
  }, [phase, showJourneyModal, showSettingsModal]);

  const isMenuAtmosphere =
    phase === 'start' ||
    phase === 'map' ||
    phase === 'characters' ||
    phase === 'equipment' ||
    phase === 'shop' ||
    phase === 'village';

  return (
    <main className="relative w-screen h-dvh overflow-hidden bg-[#0b2440] select-none">
      <GameCanvas
        engineRef={engineRef}
        phase={phase}
        onPhaseChange={setPhase}
        onStatsUpdate={setStats}
        onVillageUpdate={setVillage}
        onContextLost={setContextLost}
        onTogglePause={handleTogglePause}
        onStartOrRestart={handleStartOrRestart}
        onExitVillage={handleExitSubscreen}
      />

      {isMenuAtmosphere && <IceCrystalParticles />}

      {phase === 'start' && !showJourneyModal && !showSettingsModal && (
        <StartOverlay
          village={village}
          onPlay={handlePlay}
          onOpenMap={() => handleOpenMenuScreen('map')}
          onOpenCharacters={() => handleOpenMenuScreen('characters')}
          onOpenEquipment={() => handleOpenMenuScreen('equipment')}
          onOpenShop={() => handleOpenMenuScreen('shop')}
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenJourney={() => setShowJourneyModal(true)}
          onRotatePreview={handleRotatePreview}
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

      {phase === 'map' && (
        <WorldMapScreen
          village={village}
          onBack={handleExitSubscreen}
          onBuyDestination={handleBuyDestination}
          onSelectDestination={handleSelectDestination}
          onPlayDestination={handlePlayDestination}
        />
      )}

      {phase === 'characters' && (
        <CharactersScreen
          village={village}
          onBack={handleExitSubscreen}
          onBuyOrEquipSkin={handleBuyOrEquipSkin}
          onPreviewSkin={handlePreviewSkin}
          onSetPose={handleSetPreviewPose}
          onRotatePreview={handleRotatePreview}
          onResetPreviewYaw={handleResetPreviewYaw}
        />
      )}

      {phase === 'equipment' && (
        <EquipmentScreen
          village={village}
          onBack={handleExitSubscreen}
          onBuyOrEquip={handleBuyOrEquipEquipment}
          onUnequipSlot={handleUnequipSlot}
          onPreviewEquipment={handlePreviewEquipment}
          onSetPose={handleSetPreviewPose}
          onRotatePreview={handleRotatePreview}
          onSetPreviewYaw={handleSetPreviewYaw}
        />
      )}

      {(phase === 'village' || phase === 'shop') && (
        <VillageScreen
          village={village}
          onBack={handleExitSubscreen}
          onOpenEquipment={() => handleOpenMenuScreen('equipment')}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051224]/90 p-6 text-center">
          <div className="max-w-sm crystal-panel rounded-3xl p-6 text-white">
            <h2 className="font-display text-xl font-bold">Graphics Context Paused</h2>
            <p className="mt-2 text-sm text-[#cbd5e1]">
              WebGL rendering was interrupted by the browser. Reload the page to continue running.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
