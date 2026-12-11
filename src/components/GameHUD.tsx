import { AlertTriangle, Pause, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GameStats } from '../types/game';
import { FishCoinIcon } from './CrystalIcons';

interface GameHUDProps {
  stats: GameStats;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onAuroraDash: () => void;
}

export function GameHUD({
  stats,
  muted,
  onToggleMute,
  onPause,
  onAuroraDash,
}: GameHUDProps) {
  const {
    score,
    distance,
    fishCount,
    multiplier,
    auroraEnergy,
    auroraDashRemaining,
    sharkDanger,
  } = stats;
  const isDashActive = auroraDashRemaining > 0;
  const isDashReady = auroraEnergy >= 100 && !isDashActive;
  const barPercent = isDashActive
    ? Math.max(0, Math.min(100, (auroraDashRemaining / 2.8) * 100))
    : Math.max(0, Math.min(100, auroraEnergy));
  const sharkPercent = Math.max(0, Math.min(100, Math.round(sharkDanger * 100)));

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      <div className="flex items-start justify-between">
        <div className="pointer-events-auto crystal-panel rounded-2xl px-4 py-3 text-white min-w-[162px]">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight">
              {score.toLocaleString()}
            </span>
            <span className="text-xs text-[#93c5fd] font-medium">pts</span>
            {multiplier > 1 && (
              <span className="ml-auto px-1.5 py-0.5 rounded-md bg-[#34d399]/25 border border-[#34d399]/50 text-[#6ee7b7] text-[11px] font-bold">
                {multiplier}x
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-3.5 text-xs sm:text-sm text-[#dbeeff]">
            <span className="font-mono-tabular">{distance}m</span>
            <span className="text-white/25" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[#fef3c7]">
              <FishCoinIcon className="w-4 h-4" />
              <span>{fishCount}</span>
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <Sparkles
              className={`w-3.5 h-3.5 shrink-0 ${
                isDashActive || isDashReady ? 'text-[#5eead4]' : 'text-[#67e8f9]'
              }`}
              aria-hidden="true"
            />
            <div className="h-1.5 flex-1 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-150 bg-gradient-to-r from-[#34d399] via-[#22d3ee] to-[#a855f7]"
                style={{ width: `${barPercent}%` }}
              />
            </div>
          </div>

          {sharkDanger > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#fb7185]" aria-hidden="true" />
              <div className="h-1.5 flex-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-150 bg-gradient-to-r from-[#fbbf24] via-[#fb7185] to-[#e11d48]"
                  style={{ width: `${sharkPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute sound' : 'Mute sound'}
            className="h-11 w-11 flex items-center justify-center rounded-2xl crystal-btn text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            title="Pause (P)"
            className="h-11 px-4 flex items-center gap-2 rounded-2xl crystal-btn text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-4 h-4" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>

      {(isDashReady || isDashActive) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onAuroraDash}
            disabled={isDashActive}
            aria-label="Activate Aurora Dash"
            className={`pointer-events-auto h-12 px-5 flex items-center gap-2.5 rounded-2xl font-display font-bold text-sm shadow-lg border transition-transform active:scale-95 whitespace-nowrap cursor-pointer ${
              isDashActive
                ? 'bg-[#0f2b3c]/92 border-[#34d399]/60 text-[#6ee7b7] cursor-default'
                : 'crystal-btn-primary'
            }`}
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Aurora Dash</span>
            {!isDashActive && (
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#062038]/20 text-[11px] font-mono-tabular">
                E
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
