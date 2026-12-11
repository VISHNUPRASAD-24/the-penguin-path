import { Home, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface PauseOverlayProps {
  muted: boolean;
  onToggleMute: () => void;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export function PauseOverlay({
  muted,
  onToggleMute,
  onResume,
  onRestart,
  onHome,
}: PauseOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#0b1b30]/65">
      <div className="w-full max-w-sm bg-[#112640]/92 border border-white/20 rounded-3xl p-6 sm:p-7 text-center shadow-2xl text-white">
        <h2 className="font-display text-2xl font-bold">Paused</h2>
        <p className="mt-1.5 text-sm text-[#b8d4ec]">
          Take a quiet moment in the snow.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#f59247] hover:bg-[#f8a15e] text-[#12263d] font-display font-bold text-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Main Menu</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0c1c31]/80 hover:bg-[#0c1c31] border border-white/12 text-[#dbeeff] font-medium text-sm transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'Sound: Off' : 'Sound: On'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
