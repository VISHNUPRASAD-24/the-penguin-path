import { Check, Fish, Home, RotateCcw, Share2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { GameStats } from '../types/game';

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

  // Pastel storybook sky-to-snow gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 460);
  bg.addColorStop(0, '#a6d4f0');
  bg.addColorStop(0.55, '#d8eef9');
  bg.addColorStop(1, '#fcfaf5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 860, 460);

  // Soft golden sun glow
  const glow = ctx.createRadialGradient(700, 95, 16, 700, 95, 220);
  glow.addColorStop(0, 'rgba(255, 241, 185, 0.85)');
  glow.addColorStop(1, 'rgba(255, 241, 185, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 860, 460);

  // Storybook frame
  ctx.strokeStyle = 'rgba(20, 48, 77, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 820, 420);

  // Title & Quote
  ctx.fillStyle = '#14304d';
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('THE PENGUIN PATH', 48, 78);

  ctx.fillStyle = '#2e5578';
  ctx.font = 'italic 18px system-ui, sans-serif';
  ctx.fillText(`"${message}"`, 48, 114);

  // Metrics
  const metrics = [
    { label: 'FINAL SCORE', value: stats.score.toLocaleString(), color: '#ffffff' },
    { label: 'DISTANCE', value: `${stats.distance}m`, color: '#9be2fb' },
    { label: 'FISH COLLECTED', value: String(stats.fishCount), color: '#f8d568' },
    { label: 'PERSONAL BEST', value: stats.highScore.toLocaleString(), color: '#ffffff' },
  ];

  metrics.forEach((m, idx) => {
    const x = 48 + idx * 195;
    const y = 166;
    ctx.fillStyle = 'rgba(17, 38, 64, 0.88)';
    ctx.fillRect(x, y, 178, 128);

    ctx.fillStyle = '#a8cce8';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(m.label, x + 16, y + 34);

    ctx.fillStyle = m.color;
    ctx.font = 'bold 34px monospace';
    ctx.fillText(m.value, x + 16, y + 88);
  });

  ctx.fillStyle = '#2a4c6e';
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

  const handleShareJourney = async () => {
    downloadStorybookShareCard(stats, message);
    const text = `The Penguin Path — Score: ${stats.score.toLocaleString()} | Distance: ${stats.distance}m | Fish: ${stats.fishCount} | Best: ${stats.highScore.toLocaleString()}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard denial
    }
    setShared(true);
    setTimeout(() => setShared(false), 2400);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#0b1b30]/60 overflow-y-auto">
      <div className="w-full max-w-md bg-[#112640]/94 border border-white/20 rounded-3xl p-6 sm:p-8 text-center shadow-2xl text-white my-auto">
        {stats.isNewBest && (
          <div className="mb-2 inline-flex items-center gap-1.5 text-[#f4c752] text-xs font-bold tracking-wide">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            <span>New Personal Best</span>
          </div>
        )}

        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
          Journey Complete
        </h2>
        <p className="mt-2 text-sm text-[#cde4f7] leading-relaxed">
          {message}
        </p>

        {/* Core 4 Results Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          <div className="bg-[#0c1c31]/85 border border-white/12 rounded-2xl p-4">
            <div className="text-xs text-[#9dc4e4]">Final Score</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-white">
              {stats.score.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0c1c31]/85 border border-white/12 rounded-2xl p-4">
            <div className="text-xs text-[#9dc4e4]">Distance</div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#9be2fb]">
              {stats.distance}m
            </div>
          </div>

          <div className="bg-[#0c1c31]/85 border border-white/12 rounded-2xl p-4">
            <div className="text-xs text-[#9dc4e4] flex items-center gap-1.5">
              <Fish className="w-3.5 h-3.5 text-[#7bcdf2]" aria-hidden="true" />
              <span>Fish Collected</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-white">
              {stats.fishCount}
            </div>
          </div>

          <div className="bg-[#0c1c31]/85 border border-white/12 rounded-2xl p-4">
            <div className="text-xs text-[#9dc4e4] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#f4c752]" aria-hidden="true" />
              <span>Personal Best</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#f8d568]">
              {stats.highScore.toLocaleString()}
            </div>
          </div>
        </div>

        {/* 3 Clean Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRestart}
            className="h-12 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#f59247] hover:bg-[#f8a15e] active:bg-[#e57d32] text-[#12263d] font-display font-extrabold text-base transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>PLAY AGAIN</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onHome}
              className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <Home className="w-4 h-4 text-[#9be2fb]" aria-hidden="true" />
              <span>MAIN MENU</span>
            </button>

            <button
              type="button"
              onClick={handleShareJourney}
              className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              {shared ? (
                <Check className="w-4 h-4 text-[#6ee7b7]" aria-hidden="true" />
              ) : (
                <Share2 className="w-4 h-4 text-[#f4c752]" aria-hidden="true" />
              )}
              <span>{shared ? 'CARD SAVED' : 'SHARE JOURNEY'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
