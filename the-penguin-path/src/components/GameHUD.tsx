import { AlertTriangle, Fish, Pause, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GameStats } from '../types/game';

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
        {/* Top-Left Compact Soft Dark-Blue Translucent Card */}
        <div className="pointer-events-auto bg-[#112640]/84 border border-white/18 rounded-2xl px-4 py-3 shadow-lg text-white min-w-[152px]">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight">
              {score.toLocaleString()}
            </span>
            <span className="text-xs text-[#a8cce8] font-medium">pts</span>
            {multiplier > 1 && (
              <span className="ml-auto px-1.5 py-0.5 rounded-md bg-[#34d399]/25 border border-[#34d399]/50 text-[#6ee7b7] text-[11px] font-bold">
                {multiplier}x
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-4 text-xs sm:text-sm text-[#dbeeff]">
            <span className="font-mono-tabular">{distance}m</span>
            <span className="text-white/25" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
              <Fish className="w-4 h-4 text-[#f59e0b]" aria-hidden="true" />
              <span>{fishCount}</span>
            </span>
          </div>

          {/* Aurora Energy Gauge */}
          <div className="mt-2.5 flex items-center gap-2">
            <Sparkles
              className={`w-3.5 h-3.5 shrink-0 ${
                isDashActive || isDashReady ? 'text-[#5eead4]' : 'text-[#7bcdf2]'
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

          {/* Shark Proximity Bar (only visible during underwater shark chase) */}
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

        {/* Top-Right Sound & Pause Buttons */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute sound' : 'Mute sound'}
            className="h-11 w-11 flex items-center justify-center rounded-full bg-[#112640]/84 border border-white/18 text-white hover:bg-[#193556] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7bcdf2] cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            title="Pause (P)"
            className="h-11 px-4 flex items-center gap-2 rounded-full bg-[#112640]/84 border border-white/18 text-white hover:bg-[#193556] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7bcdf2] cursor-pointer"
          >
            <Pause className="w-4 h-4" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>

      {/* Bottom-Right Aurora Dash Trigger (appears when charged or active) */}
      {(isDashReady || isDashActive) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onAuroraDash}
            disabled={isDashActive}
            aria-label="Activate Aurora Dash"
            className={`pointer-events-auto h-12 px-5 flex items-center gap-2.5 rounded-full font-display font-bold text-sm shadow-lg border transition-transform active:scale-95 whitespace-nowrap cursor-pointer ${
              isDashActive
                ? 'bg-[#0f2b3c]/90 border-[#34d399]/60 text-[#6ee7b7] cursor-default'
                : 'bg-gradient-to-r from-[#34d399] via-[#22d3ee] to-[#818cf8] border-white/40 text-[#0b1b30] hover:brightness-105'
            }`}
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{isDashActive ? 'Aurora Dash' : 'Aurora Dash'}</span>
            {!isDashActive && (
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#0b1b30]/18 text-[11px] font-mono-tabular">
                E
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
