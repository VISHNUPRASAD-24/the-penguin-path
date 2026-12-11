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
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#051224]/70">
      <div className="w-full max-w-sm crystal-panel rounded-3xl p-6 sm:p-7 text-center text-white">
        <h2 className="font-display text-2xl font-bold">Paused</h2>
        <p className="mt-1.5 text-sm text-[#93c5fd]">
          Take a quiet moment on the ice.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="h-12 w-full inline-flex items-center justify-center gap-2 rounded-2xl crystal-btn-primary font-display font-extrabold text-sm whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Resume Run</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-2xl crystal-btn text-white font-semibold text-sm whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-2xl crystal-btn text-white font-semibold text-sm whitespace-nowrap cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Main Menu</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="h-11 w-full inline-flex items-center justify-center gap-2 rounded-2xl crystal-subcard text-[#dbeeff] font-medium text-sm whitespace-nowrap cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'Sound: Off' : 'Sound: On'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
