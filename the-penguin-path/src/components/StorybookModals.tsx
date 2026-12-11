import { Award, Check, Fish, Footprints, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { GameStats, ScarfColor, VillageProgress } from '../types/game';

interface MyJourneyModalProps {
  stats: GameStats;
  village: VillageProgress;
  onClose: () => void;
}

export function MyJourneyModal({ stats, village, onClose }: MyJourneyModalProps) {
  const milestones = [
    {
      label: 'First Steps on Ice',
      desc: 'Travel 150m in a single journey',
      done: stats.bestDistance >= 150,
    },
    {
      label: 'Glacier Explorer',
      desc: 'Travel 400m across the snow path',
      done: stats.bestDistance >= 400,
    },
    {
      label: 'Warm Pocket',
      desc: 'Collect 25 fish in one journey',
      done: stats.bestFish >= 25,
    },
    {
      label: 'Snowbound Legend',
      desc: 'Reach a personal best of 1,500 points',
      done: stats.highScore >= 1500,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b1b30]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-journey-title"
    >
      <div className="w-full max-w-md bg-[#112640]/95 border border-white/20 rounded-3xl p-6 sm:p-7 shadow-2xl text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="my-journey-title" className="font-display text-2xl font-bold tracking-tight">
              My Journey
            </h2>
            <p className="text-xs text-[#b8d4ec] mt-0.5">
              Your personal Antarctic storybook log
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close My Journey"
            className="h-10 w-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#9dc4e4]">
              <Trophy className="w-3.5 h-3.5 text-[#f4c752]" aria-hidden="true" />
              <span>Personal Best</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold">
              {stats.highScore.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#9dc4e4]">
              <Footprints className="w-3.5 h-3.5 text-[#7bcdf2]" aria-hidden="true" />
              <span>Longest Walk</span>
            </div>
            <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#9be2fb]">
              {stats.bestDistance}m
            </div>
          </div>

          <div className="bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#9dc4e4]">
              <Fish className="w-3.5 h-3.5 text-[#7bcdf2]" aria-hidden="true" />
              <span>Best Fish Run</span>
            </div>
            <div className="mt-1 font-mono-tabular text-xl font-bold">
              {stats.bestFish}
            </div>
          </div>

          <div className="bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-[#9dc4e4]">
              <Award className="w-3.5 h-3.5 text-[#f4c752]" aria-hidden="true" />
              <span>Total Runs</span>
            </div>
            <div className="mt-1 font-mono-tabular text-xl font-bold">
              {village.totalRuns}
            </div>
          </div>
        </div>

        <div className="mt-5 bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-4">
          <div className="text-xs font-semibold tracking-wide text-[#9dc4e4]">
            Storybook Milestones
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            {milestones.map((m) => (
              <div key={m.label} className="flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className={m.done ? 'font-semibold text-white' : 'text-[#8db0cf]'}>
                    {m.label}
                  </div>
                  <div className="text-[11px] text-[#7598b8]">{m.desc}</div>
                </div>
                {m.done ? (
                  <span className="h-6 w-6 rounded-full bg-[#34d399]/20 text-[#6ee7b7] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="text-[11px] text-[#7598b8] shrink-0">Locked</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-11 w-full rounded-full bg-[#f5a94c] hover:bg-[#f7b867] text-[#112640] font-display font-bold text-sm transition-colors cursor-pointer"
        >
          Back to Path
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
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b1b30]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-md bg-[#112640]/95 border border-white/20 rounded-3xl p-6 sm:p-7 shadow-2xl text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="settings-title" className="font-display text-2xl font-bold tracking-tight">
              Settings
            </h2>
            <p className="text-xs text-[#b8d4ec] mt-0.5">
              Customize audio and winter attire
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="h-10 w-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          {/* Audio Toggle */}
          <div className="flex items-center justify-between bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              {muted ? (
                <VolumeX className="w-5 h-5 text-[#9dc4e4]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#7bcdf2]" aria-hidden="true" />
              )}
              <div>
                <div className="text-sm font-semibold">Sound Effects</div>
                <div className="text-xs text-[#8db0cf]">Footsteps, jumps, and chimes</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              className={`h-9 px-4 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                muted
                  ? 'bg-white/10 text-[#b8d4ec] hover:bg-white/20'
                  : 'bg-[#7bcdf2] text-[#0f233c] hover:bg-[#99daf6]'
              }`}
            >
              {muted ? 'Off' : 'On'}
            </button>
          </div>

          {/* Scarf Color Picker */}
          <div className="bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-4">
            <div className="text-sm font-semibold">Winter Scarf Color</div>
            <div className="text-xs text-[#8db0cf] mt-0.5">
              Pick your penguin&apos;s knitted scarf
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeScarfColor('red')}
                className={`h-11 px-3 rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                  scarfColor === 'red'
                    ? 'border-[#f08080] bg-[#dc4c4c]/25 text-white'
                    : 'border-white/12 bg-white/5 text-[#b8d4ec] hover:bg-white/10'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#dc4c4c] border border-white/40" />
                <span>Crimson Red</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeScarfColor('mustard')}
                className={`h-11 px-3 rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                  scarfColor === 'mustard'
                    ? 'border-[#f4d35e] bg-[#eab308]/25 text-white'
                    : 'border-white/12 bg-white/5 text-[#b8d4ec] hover:bg-white/10'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#eab308] border border-white/40" />
                <span>Mustard Gold</span>
              </button>
            </div>
          </div>

          {/* Controls Summary */}
          <div className="bg-[#0c1c31]/80 border border-white/12 rounded-2xl p-4 text-xs text-[#b8d4ec] leading-relaxed">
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
          className="mt-5 h-11 w-full rounded-full bg-[#f5a94c] hover:bg-[#f7b867] text-[#112640] font-display font-bold text-sm transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
