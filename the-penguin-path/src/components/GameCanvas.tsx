import { useEffect, useRef } from 'react';
import { PenguinGameEngine } from '../game/PenguinGameEngine';
import { GamePhase, GameStats, InputAction, VillageProgress } from '../types/game';

interface GameCanvasProps {
  engineRef: React.MutableRefObject<PenguinGameEngine | null>;
  phase: GamePhase;
  onPhaseChange: (phase: GamePhase) => void;
  onStatsUpdate: (stats: GameStats) => void;
  onVillageUpdate: (progress: VillageProgress) => void;
  onContextLost: (lost: boolean) => void;
  onTogglePause: () => void;
  onStartOrRestart: () => void;
  onExitVillage: () => void;
}

export function GameCanvas({
  engineRef,
  phase,
  onPhaseChange,
  onStatsUpdate,
  onVillageUpdate,
  onContextLost,
  onTogglePause,
  onStartOrRestart,
  onExitVillage,
}: GameCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<GamePhase>(phase);
  const callbacksRef = useRef({
    onPhaseChange,
    onStatsUpdate,
    onVillageUpdate,
    onContextLost,
    onTogglePause,
    onStartOrRestart,
    onExitVillage,
  });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    callbacksRef.current = {
      onPhaseChange,
      onStatsUpdate,
      onVillageUpdate,
      onContextLost,
      onTogglePause,
      onStartOrRestart,
      onExitVillage,
    };
  }, [
    onPhaseChange,
    onStatsUpdate,
    onVillageUpdate,
    onContextLost,
    onTogglePause,
    onStartOrRestart,
    onExitVillage,
  ]);

  // Mount Three.js engine once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new PenguinGameEngine(container, {
      onPhaseChange: (nextPhase) => callbacksRef.current.onPhaseChange(nextPhase),
      onStatsUpdate: (nextStats) => callbacksRef.current.onStatsUpdate(nextStats),
      onVillageUpdate: (nextVillage) => callbacksRef.current.onVillageUpdate(nextVillage),
      onContextLost: (lost) => callbacksRef.current.onContextLost(lost),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [engineRef]);

  // Keyboard controls (Arrows / WASD / Space / P / Escape / R + continuous swim hold)
  useEffect(() => {
    const heldKeys = new Set<string>();
    const syncHeld = (engine: PenguinGameEngine | null) => {
      if (!engine) return;
      const active = phaseRef.current === 'playing';
      engine.setUnderwaterHeldInput({
        left: active && (heldKeys.has('arrowleft') || heldKeys.has('a')),
        right: active && (heldKeys.has('arrowright') || heldKeys.has('d')),
        up: active && (heldKeys.has('arrowup') || heldKeys.has('w')),
        down: active && (heldKeys.has('arrowdown') || heldKeys.has('s')),
        surge: active && heldKeys.has(' '),
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      const key = e.key.toLowerCase();
      heldKeys.add(key);
      syncHeld(engine);

      if (e.repeat || !engine) return;
      const currentPhase = phaseRef.current;

      if (key === 'escape' && currentPhase === 'village') {
        e.preventDefault();
        callbacksRef.current.onExitVillage();
        return;
      }

      if (key === 'p' || key === 'escape') {
        if (currentPhase === 'playing' || currentPhase === 'paused') {
          e.preventDefault();
          callbacksRef.current.onTogglePause();
        }
        return;
      }

      if (key === 'enter' || key === ' ') {
        if (currentPhase === 'start' || currentPhase === 'gameover') {
          e.preventDefault();
          callbacksRef.current.onStartOrRestart();
          return;
        }
      }

      if (key === 'r' && (currentPhase === 'gameover' || currentPhase === 'paused')) {
        e.preventDefault();
        callbacksRef.current.onStartOrRestart();
        return;
      }

      if (currentPhase !== 'playing') return;

      let action: InputAction | null = null;
      if (e.key === 'ArrowLeft' || key === 'a') action = 'left';
      else if (e.key === 'ArrowRight' || key === 'd') action = 'right';
      else if (e.key === 'ArrowUp' || key === 'w' || key === ' ') action = 'jump';
      else if (e.key === 'ArrowDown' || key === 's') action = 'slide';
      else if (key === 'e' || e.key === 'Shift') action = 'aurora_dash';

      if (action) {
        e.preventDefault();
        engine.handleAction(action);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.key.toLowerCase());
      syncHeld(engineRef.current);
    };

    const onBlur = () => {
      heldKeys.clear();
      syncHeld(engineRef.current);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [engineRef]);

  // Touch swipe controls for mobile
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let swipeHandled = false;
    const THRESHOLD = 26;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swipeHandled = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (swipeHandled || phaseRef.current !== 'playing' || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      if (Math.abs(dx) < THRESHOLD && Math.abs(dy) < THRESHOLD) return;

      const engine = engineRef.current;
      if (!engine) return;

      swipeHandled = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        engine.handleAction(dx > 0 ? 'right' : 'left');
      } else {
        engine.handleAction(dy < 0 ? 'jump' : 'slide');
      }
    };

    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
    };
  }, [engineRef]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full z-0"
      aria-label="3D Antarctic Penguin Runner Viewport"
    />
  );
}
