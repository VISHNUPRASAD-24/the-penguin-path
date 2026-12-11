import { Award, Check, Home, RotateCcw, Share2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { DESTINATIONS, GameStats } from '../types/game';
import { FishCoinIcon } from './CrystalIcons';

interface GameOverOverlayProps {
  stats: GameStats;
  onRestart: () => void;
  onHome: () => void;
}

function getMotivationalMessage(stats: GameStats): string {
  if (stats.isNewBest && stats.distance >= 200) {
    return 'A brand new record across the sunlit snowfields!';
  }
  if (stats.distance >= 400) {
    return 'Calm persistence carried you deep into the winter horizon.';
  }
  if (stats.fishCount >= 20) {
    return 'A generous harvest and nimble steps along the path.';
  }
  if (stats.distance >= 120) {
    return 'Every stride on the ice brings steadier grace and joy.';
  }
  return 'Not every penguin follows the same path—keep exploring!';
}

function downloadStorybookShareCard(stats: GameStats, message: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 0, 460);
  bg.addColorStop(0, '#0a2540');
  bg.addColorStop(0.55, '#134066');
  bg.addColorStop(1, '#092038');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 860, 460);

  ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 820, 420);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('THE PENGUIN PATH', 48, 78);

  ctx.fillStyle = '#bae6fd';
  ctx.font = 'italic 18px system-ui, sans-serif';
  ctx.fillText(`"${message}"`, 48, 114);

  const metrics = [
    { label: 'FINAL SCORE', value: stats.score.toLocaleString(), color: '#ffffff' },
    { label: 'DISTANCE', value: `${stats.distance}m`, color: '#67e8f9' },
    { label: 'FISH COINS', value: String(stats.fishCount + stats.achievementBonusCoins), color: '#fcd34d' },
    { label: 'PERSONAL BEST', value: stats.highScore.toLocaleString(), color: '#ffffff' },
  ];

  metrics.forEach((m, idx) => {
    const x = 48 + idx * 195;
    const y = 166;
    ctx.fillStyle = 'rgba(13, 40, 70, 0.9)';
    ctx.fillRect(x, y, 178, 128);

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(m.label, x + 16, y + 34);

    ctx.fillStyle = m.color;
    ctx.font = 'bold 34px monospace';
    ctx.fillText(m.value, x + 16, y + 88);
  });

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('Not every penguin follows the same path.', 48, 370);

  const link = document.createElement('a');
  link.download = `penguin-path-${stats.score}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function GameOverOverlay({
  stats,
  onRestart,
  onHome,
}: GameOverOverlayProps) {
  const [shared, setShared] = useState(false);
  const message = getMotivationalMessage(stats);
  const destName =
    DESTINATIONS.find((d) => d.id === stats.selectedDestination)?.name ?? 'Antarctic Home';
  const totalEarnedCoins = stats.fishCount + stats.achievementBonusCoins;

  const handleShareJourney = async () => {
    downloadStorybookShareCard(stats, message);
    const text = `The Penguin Path (${destName}) — Score: ${stats.score.toLocaleString()} | Distance: ${stats.distance}m | Fish Coins: +${totalEarnedCoins} | Best: ${stats.highScore.toLocaleString()}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard denial
    }
    setShared(true);
    setTimeout(() => setShared(false), 2400);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#051224]/70 overflow-y-auto crystal-scroll">
      <div className="w-full max-w-md crystal-panel rounded-3xl p-6 sm:p-7 text-center text-white my-auto">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#67e8f9]">
          {destName}
        </div>

        {stats.isNewBest && (
          <div className="mt-1.5 inline-flex items-center gap-1.5 text-[#fcd34d] text-xs font-bold tracking-wide">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            <span>New Personal Best</span>
          </div>
        )}

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
          Journey Complete
        </h2>
        <p className="mt-1.5 text-sm text-[#cbd5e1] leading-relaxed">
          {stats.lastCrashReason ?? message}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 text-left">
          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="text-xs text-[#93c5fd]">Final Score</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-white">
              {stats.score.toLocaleString()}
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="text-xs text-[#93c5fd]">Distance</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#67e8f9]">
              {stats.distance}m
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="text-xs text-[#93c5fd] flex items-center gap-1.5">
              <FishCoinIcon className="w-3.5 h-3.5" />
              <span>Fish Coins Earned</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#fef3c7]">
              +{totalEarnedCoins}
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="text-xs text-[#93c5fd] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#fcd34d]" aria-hidden="true" />
              <span>Personal Best</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#fcd34d]">
              {stats.highScore.toLocaleString()}
            </div>
          </div>
        </div>

        {stats.newlyUnlockedAchievements.length > 0 && (
          <div className="mt-4 crystal-subcard-active rounded-2xl p-3.5 text-left space-y-2">
            <div className="text-xs font-bold text-[#67e8f9] inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#fcd34d]" aria-hidden="true" />
              <span>Achievement Bonus Unlocked</span>
            </div>
            {stats.newlyUnlockedAchievements.map((ach) => (
              <div key={ach.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-white font-medium">{ach.title}</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#fcd34d] shrink-0">
                  <FishCoinIcon className="w-3.5 h-3.5" />
                  <span>+{ach.rewardCoins}</span>
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRestart}
            className="h-12 w-full inline-flex items-center justify-center gap-2 rounded-2xl crystal-btn-primary font-display font-extrabold text-sm sm:text-base whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>PLAY AGAIN</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onHome}
              className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-2xl crystal-btn text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
            >
              <Home className="w-4 h-4 text-[#67e8f9]" aria-hidden="true" />
              <span>MAIN MENU</span>
            </button>

            <button
              type="button"
              onClick={handleShareJourney}
              className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-2xl crystal-btn text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
            >
              {shared ? (
                <Check className="w-4 h-4 text-[#6ee7b7]" aria-hidden="true" />
              ) : (
                <Share2 className="w-4 h-4 text-[#fcd34d]" aria-hidden="true" />
              )}
              <span>{shared ? 'CARD SAVED' : 'SHARE JOURNEY'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
