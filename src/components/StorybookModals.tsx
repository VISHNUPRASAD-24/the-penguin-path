import { Award, Check, Footprints, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { ACHIEVEMENTS, GameStats, ScarfColor, VillageProgress } from '../types/game';
import { FishCoinIcon } from './CrystalIcons';

interface MyJourneyModalProps {
  stats: GameStats;
  village: VillageProgress;
  onClose: () => void;
}

export function MyJourneyModal({ stats, village, onClose }: MyJourneyModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#041020]/78"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-journey-title"
    >
      <div className="w-full max-w-lg crystal-panel crystal-bevel p-6 sm:p-7 text-white max-h-[90dvh] overflow-y-auto crystal-scroll">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="my-journey-title" className="font-display text-2xl font-bold tracking-tight">
              My Journey
            </h2>
            <p className="text-xs text-[#93c5fd] mt-0.5">
              Personal Antarctic records &amp; coin achievements
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close My Journey"
            className="h-10 w-10 flex items-center justify-center rounded-2xl crystal-btn text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#93c5fd]">
              <Trophy className="w-3.5 h-3.5 text-[#fcd34d]" aria-hidden="true" />
              <span>Personal Best</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold">
              {stats.highScore.toLocaleString()}
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#93c5fd]">
              <Footprints className="w-3.5 h-3.5 text-[#67e8f9]" aria-hidden="true" />
              <span>Longest Run</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#67e8f9]">
              {stats.bestDistance}m
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#93c5fd]">
              <FishCoinIcon className="w-3.5 h-3.5" />
              <span>Best Fish Run</span>
            </div>
            <div className="mt-1 font-mono-tabular text-xl font-bold text-[#fef3c7]">
              {stats.bestFish}
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#93c5fd]">
              <Award className="w-3.5 h-3.5 text-[#fcd34d]" aria-hidden="true" />
              <span>Total Runs</span>
            </div>
            <div className="mt-1 font-mono-tabular text-xl font-bold">
              {village.totalRuns}
            </div>
          </div>
        </div>

        <div className="mt-5 crystal-subcard rounded-2xl p-4">
          <div className="text-xs font-semibold text-[#67e8f9]">
            Coin Achievements · {village.unlockedAchievements.length}/{ACHIEVEMENTS.length}
          </div>
          <div className="mt-3 flex flex-col gap-2.5">
            {ACHIEVEMENTS.map((ach) => {
              const done = village.unlockedAchievements.includes(ach.id);
              return (
                <div key={ach.id} className="flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className={done ? 'font-semibold text-white' : 'text-[#94a3b8]'}>
                      {ach.title}
                    </div>
                    <div className="text-[11px] text-[#7dd3fc]/75">{ach.description}</div>
                  </div>
                  {done ? (
                    <span className="h-6 w-6 rounded-xl bg-[#34d399]/20 border border-[#34d399]/45 text-[#6ee7b7] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-semibold text-[#fcd34d] shrink-0">
                      <FishCoinIcon className="w-3 h-3" />
                      <span>+{ach.rewardCoins}</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-11 w-full crystal-btn-primary crystal-bevel font-display font-extrabold text-sm cursor-pointer"
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  muted: boolean;
  scarfColor: ScarfColor;
  onToggleMute: () => void;
  onChangeScarfColor: (color: ScarfColor) => void;
  onClose: () => void;
}

export function SettingsModal({
  muted,
  scarfColor,
  onToggleMute,
  onChangeScarfColor,
  onClose,
}: SettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#041020]/78"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-lg crystal-panel crystal-bevel p-6 sm:p-7 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="settings-title" className="font-display text-2xl font-bold tracking-tight">
              Settings
            </h2>
            <p className="text-xs text-[#93c5fd] mt-0.5">
              Audio preferences, quick scarf color, and controls
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="h-10 w-10 flex items-center justify-center rounded-2xl crystal-btn text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <div className="flex items-center justify-between crystal-subcard rounded-2xl p-4">
            <div className="flex items-center gap-3">
              {muted ? (
                <VolumeX className="w-5 h-5 text-[#93c5fd]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#67e8f9]" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-semibold">Sound Effects</div>
                <div className="text-xs text-[#93c5fd]">Footsteps, jumps, and chimes</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              className={`h-9 px-4 rounded-xl text-xs font-bold cursor-pointer ${
                muted ? 'crystal-btn text-[#cbd5e1]' : 'crystal-btn-primary'
              }`}
            >
              {muted ? 'Off' : 'On'}
            </button>
          </div>

          <div className="crystal-subcard rounded-2xl p-4">
            <div className="text-sm font-semibold">Starter Scarf Color</div>
            <div className="text-xs text-[#93c5fd] mt-0.5">
              More scarves and gear are available in Equipment
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeScarfColor('red')}
                className={`h-11 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer ${
                  scarfColor === 'red'
                    ? 'crystal-subcard-active text-white'
                    : 'crystal-subcard text-[#cbd5e1] hover:border-[#67e8f9]/50'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#dc4c4c] border border-white/40" />
                <span>Crimson Red</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeScarfColor('mustard')}
                className={`h-11 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer ${
                  scarfColor === 'mustard'
                    ? 'crystal-subcard-active text-white'
                    : 'crystal-subcard text-[#cbd5e1] hover:border-[#67e8f9]/50'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#eab308] border border-white/40" />
                <span>Mustard Gold</span>
              </button>
            </div>
          </div>

          <div className="crystal-subcard rounded-2xl p-4 text-xs text-[#cbd5e1] leading-relaxed">
            <div className="font-semibold text-white mb-1">Controls</div>
            <div>
              Desktop: A / D or Left / Right to steer · W / Up / Space to jump, glide, or swim up · S / Down to slide or dive · E / Shift for Aurora Dash
            </div>
            <div className="mt-1">Mobile: Swipe left, right, up, or down · Tap Aurora Dash when charged</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-11 w-full crystal-btn-primary crystal-bevel font-display font-extrabold text-sm cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
