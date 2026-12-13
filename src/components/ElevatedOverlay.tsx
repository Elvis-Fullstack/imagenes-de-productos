'use client';

import type { ProductItem } from '@/data/products';
import type { StagePhase } from '@/hooks/useShowcaseStage';
import { ArrowReturnIcon, CloseIcon, SpecsIcon } from '@/components/Icons';

interface ElevatedOverlayProps {
  product: ProductItem | null;
  phase: StagePhase;
  isInfoOpen: boolean;
  hasVideoError?: boolean;
  focusContainerRef?: React.RefObject<HTMLDivElement | null>;
  onOpenInfo: () => void;
  onCloseProduct: () => void;
}

export function ElevatedOverlay({
  product,
  phase,
  isInfoOpen,
  hasVideoError = false,
  focusContainerRef,
  onOpenInfo,
  onCloseProduct,
}: ElevatedOverlayProps) {
  if (!product || phase === 'idle') {
    return null;
  }

  const isEnded = phase === 'ended';
  const isReversing = phase === 'reversing';
  const isTopActionActive = !isReversing && !isInfoOpen && !hasVideoError;
  const isBottomControlsActive = isEnded && !isInfoOpen && !hasVideoError;

  return (
    <>
      {/* Botón superior derecho único para regresar a la escena base */}
      <div
        ref={focusContainerRef}
        tabIndex={-1}
        inert={!isTopActionActive}
        aria-hidden={!isTopActionActive}
        className={`ui-surface-motion fixed top-4 right-4 z-40 outline-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:top-6 md:right-6 ${
          isTopActionActive
            ? 'scale-100 opacity-100'
            : 'pointer-events-none scale-95 opacity-0'
        }`}
      >
        <button
          type="button"
          tabIndex={isTopActionActive ? 0 : -1}
          onClick={onCloseProduct}
          aria-label={`Volver a la escena desde ${product.name}`}
          className="button-sm ui-interactive-motion flex cursor-pointer items-center gap-2 rounded-2xl border border-white/15 bg-[#181818]/85 px-3 py-2 text-white shadow-[0_16px_40px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <CloseIcon className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Volver a la escena</span>
        </button>
      </div>

      {/* Controles contextuales cuando el producto termina de elevarse ('ended') */}
      <div
        inert={!isBottomControlsActive}
        aria-hidden={!isBottomControlsActive}
        className={`ui-surface-motion pointer-events-none fixed inset-x-4 bottom-24 z-30 flex justify-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:inset-x-6 md:bottom-28 ${
          isBottomControlsActive
            ? 'translate-y-0 opacity-100'
            : 'translate-y-4 opacity-0'
        }`}
      >
        <div
          className={`flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#181818]/88 p-2 pl-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.36)] backdrop-blur-xl ${
            isBottomControlsActive
              ? 'pointer-events-auto'
              : 'pointer-events-none'
          }`}
        >
          <div className="min-w-0 pr-2">
            <div className="flex items-center gap-2">
              <span className="caption-4 text-zinc-400">
                {product.category}
              </span>
              <span className="caption-3 font-mono text-zinc-200">
                {product.price}
              </span>
            </div>
            <h2 className="title-2 text-balance text-white">{product.name}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              tabIndex={isBottomControlsActive ? 0 : -1}
              onClick={onCloseProduct}
              aria-label={`Descender ${product.name} a la escena`}
              className="button-sm ui-interactive-motion flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#272727] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#313131] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <ArrowReturnIcon className="h-4 w-4 shrink-0" />
              <span>Descender</span>
            </button>

            <button
              type="button"
              tabIndex={isBottomControlsActive ? 0 : -1}
              onClick={onOpenInfo}
              aria-label={`Ver especificaciones de ${product.name}`}
              className="button-sm ui-interactive-motion flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white px-3 py-2 text-[#181818] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <SpecsIcon className="h-4 w-4 shrink-0" />
              <span>Ver especificaciones</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
