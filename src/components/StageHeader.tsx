'use client';

import type { StagePhase } from '@/hooks/useShowcaseStage';
import { TargetDebugIcon } from '@/components/Icons';

interface StageHeaderProps {
  phase: StagePhase;
  isDebugHotspots: boolean;
  onToggleDebug: () => void;
}

const PHASE_LABELS: Record<StagePhase, string> = {
  idle: 'Escena activa',
  entering: 'Preparando vista',
  playing: 'Elevando producto',
  ended: 'Vista en detalle',
  reversing: 'Retornando a la mesa',
};

export function StageHeader({
  phase,
  isDebugHotspots,
  onToggleDebug,
}: StageHeaderProps) {
  const isElevated = phase !== 'idle';

  return (
    <header
      className={`pointer-events-none fixed top-4 left-4 z-40 md:top-6 md:left-6 md:max-w-none ${
        isElevated ? 'max-w-[calc(100vw-5.5rem)]' : 'max-w-[calc(100vw-2rem)]'
      }`}
    >
      <div className="pointer-events-auto flex flex-nowrap items-center gap-2 rounded-2xl border border-white/15 bg-[#181818]/85 p-2 text-white shadow-[0_16px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl">
        {/* Identidad del estudio */}
        <div className="flex shrink-0 items-center gap-2 rounded-lg bg-[#272727] px-2 py-2 sm:px-3">
          <span
            className="h-2 w-2 rounded-full bg-white"
            aria-hidden="true"
          />
          <span className="title-4 whitespace-nowrap tracking-tight text-white">
            Aura Studio
          </span>
        </div>

        {/* Estado actual de la máquina de estados anunciado de forma no intrusiva */}
        <span
          role="status"
          aria-live="polite"
          className="caption-4 min-w-0 truncate rounded-lg border border-white/10 bg-[#1F1F1F] px-2 py-2 text-zinc-300 sm:px-3"
        >
          {PHASE_LABELS[phase]}
        </span>

        {/* Botón rápido de calibración de zonas interactivas */}
        <button
          type="button"
          onClick={onToggleDebug}
          aria-pressed={isDebugHotspots}
          aria-label={
            isDebugHotspots
              ? 'Ocultar calibración de zonas interactivas'
              : 'Mostrar calibración de zonas interactivas'
          }
          className={`button-xsm ui-interactive-motion flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-2 transition-[transform,opacity,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:gap-2 sm:px-3 ${
            isDebugHotspots
              ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
              : 'border-white/10 bg-[#1F1F1F] text-zinc-300 hover:bg-[#272727] hover:text-white'
          }`}
        >
          <TargetDebugIcon className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">Calibrar</span>
        </button>
      </div>
    </header>
  );
}
