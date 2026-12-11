import { BookOpen, Play, Settings } from 'lucide-react';

interface StartOverlayProps {
  onPlay: () => void;
  onOpenJourney: () => void;
  onOpenSettings: () => void;
}

export function StartOverlay({
  onPlay,
  onOpenJourney,
  onOpenSettings,
}: StartOverlayProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between px-5 py-8 sm:py-12 pointer-events-none">
      {/* Storybook Title & Subtitle Header */}
      <header className="text-center max-w-xl mx-auto">
        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#14304d] drop-shadow-[0_2px_10px_rgba(255,255,255,0.85)]">
          THE PENGUIN PATH
        </h1>
        <p className="mt-2.5 text-base sm:text-lg font-medium italic text-[#2a4c6e] drop-shadow-[0_1px_6px_rgba(255,255,255,0.9)]">
          &ldquo;Not every penguin follows the same path.&rdquo;
        </p>
      </header>

      {/* Bottom Action Bar keeping foreground penguin & snow path unobstructed */}
      <div className="mx-auto w-full max-w-lg flex flex-col items-center gap-3 pointer-events-auto">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlay}
            className="h-13 px-9 inline-flex items-center justify-center gap-2.5 rounded-full bg-[#f59247] hover:bg-[#f8a15e] active:bg-[#e57d32] text-[#12263d] font-display font-extrabold text-base tracking-wide shadow-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>PLAY</span>
          </button>

          <button
            type="button"
            onClick={onOpenJourney}
            className="h-12 px-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#132a46]/88 hover:bg-[#193556] border border-white/20 text-white font-display font-bold text-sm tracking-wide shadow-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7bcdf2] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#8be0f7]" aria-hidden="true" />
            <span>MY JOURNEY</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="h-12 px-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#132a46]/88 hover:bg-[#193556] border border-white/20 text-white font-display font-bold text-sm tracking-wide shadow-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7bcdf2] cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#f4c752]" aria-hidden="true" />
            <span>SETTINGS</span>
          </button>
        </div>
      </div>
    </div>
  );
}
