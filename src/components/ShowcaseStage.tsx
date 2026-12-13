'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PRODUCTS, PRODUCT_BY_ID, type ProductId } from '@/data/products';
import { useShowcaseStage } from '@/hooks/useShowcaseStage';
import { ElevatedOverlay } from '@/components/ElevatedOverlay';
import { FloatingDock } from '@/components/FloatingDock';
import { HotspotLayer } from '@/components/HotspotLayer';
import { ArrowReturnIcon } from '@/components/Icons';
import { ProductInfoSheet } from '@/components/ProductInfoSheet';
import { StageHeader } from '@/components/StageHeader';

// Sincroniza ?debug=hotspots de forma aislada dentro de Suspense para SSR/SSG
function SearchParamsDebugSync({
  onDetectDebugParam,
}: {
  onDetectDebugParam: (enabled: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const debugValue = searchParams.get('debug');

  useEffect(() => {
    onDetectDebugParam(debugValue === 'hotspots');
  }, [debugValue, onDetectDebugParam]);

  return null;
}

export function ShowcaseStage() {
  const stage = useShowcaseStage();
  const [isDebugHotspots, setIsDebugHotspots] = useState(false);

  const hotspotLayerRef = useRef<HTMLDivElement | null>(null);
  const elevatedFocusRef = useRef<HTMLDivElement | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);
  const wasHotspotFocusedOnSelectRef = useRef(false);

  const {
    phase,
    activeProductId,
    targetProductId,
    hoveredProductId,
    preloadedProductId,
    playbackKey,
    isInfoOpen,
    isVideoVisible,
    isReverseCanvasVisible,
    isReverseFadingOut,
    hasVideoError,
    setHoveredProductId,
    preloadProduct,
    selectProduct,
    closeActiveProduct,
    retryActiveProduct,
    openInfoSheet,
    closeInfoSheet,
    handleVideoCanPlay,
    handleVideoEnded,
    handleVideoError,
  } = stage;

  const activeProduct = activeProductId ? PRODUCT_BY_ID[activeProductId] : null;
  const preloadedProduct = preloadedProductId
    ? PRODUCT_BY_ID[preloadedProductId]
    : null;
  const isInfoSheetOpen = isInfoOpen && phase === 'ended';

  const handleToggleDebug = useCallback(() => {
    setIsDebugHotspots((prev) => !prev);
  }, []);

  const handleSelectFromHotspot = useCallback(
    (id: ProductId) => {
      const activeElement = document.activeElement;
      wasHotspotFocusedOnSelectRef.current = Boolean(
        activeElement && hotspotLayerRef.current?.contains(activeElement)
      );
      selectProduct(id);
    },
    [selectProduct]
  );

  // Precarga silenciosa de pósteres y recortes PNG al montar el escenario
  useEffect(() => {
    for (const product of PRODUCTS) {
      const posterImg = new Image();
      posterImg.src = product.media.poster;

      if (product.media.cutoutImage) {
        const cutoutImg = new Image();
        cutoutImg.src = product.media.cutoutImage;
      }
      if (product.media.infoSheetImage) {
        const infoImg = new Image();
        infoImg.src = product.media.infoSheetImage;
      }
    }
  }, []);

  // Traslada el foco fuera de HotspotLayer al activar un hotspot antes de marcarlo inert
  useEffect(() => {
    if (phase === 'idle' || !wasHotspotFocusedOnSelectRef.current) {
      return;
    }
    wasHotspotFocusedOnSelectRef.current = false;

    if (hasVideoError && errorAlertRef.current) {
      errorAlertRef.current.focus({ preventScroll: true });
      return;
    }
    if (elevatedFocusRef.current) {
      elevatedFocusRef.current.focus({ preventScroll: true });
      return;
    }
    document.getElementById('escena-principal')?.focus({ preventScroll: true });
  }, [phase, hasVideoError]);

  // Atajos globales de teclado: Escape para cerrar ficha o descender; flechas para cambiar producto
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isInfoOpen) {
          event.preventDefault();
          closeInfoSheet();
          return;
        }
        if (phase !== 'idle' && phase !== 'reversing') {
          event.preventDefault();
          closeActiveProduct();
        }
        return;
      }

      if (isInfoOpen) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          event.shiftKey
        ) {
          return;
        }
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const currentIndex = targetProductId
          ? PRODUCTS.findIndex((item) => item.id === targetProductId)
          : -1;
        const nextIndex =
          currentIndex === -1
            ? direction === 1
              ? 0
              : PRODUCTS.length - 1
            : (currentIndex + direction + PRODUCTS.length) % PRODUCTS.length;
        const nextProduct = PRODUCTS[nextIndex];
        if (nextProduct) {
          event.preventDefault();
          selectProduct(nextProduct.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    closeActiveProduct,
    closeInfoSheet,
    isInfoOpen,
    phase,
    selectProduct,
    targetProductId,
  ]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#E8E7E3] select-none">
      <Suspense fallback={null}>
        <SearchParamsDebugSync onDetectDebugParam={setIsDebugHotspots} />
      </Suspense>

      <div
        className="relative h-full w-full"
        inert={isInfoSheetOpen}
        aria-hidden={isInfoSheetOpen}
      >
        {/* Cabecera minimalista flotante */}
        <StageHeader
          phase={phase}
          isDebugHotspots={isDebugHotspots}
          onToggleDebug={handleToggleDebug}
        />

        {/* Título discreto de contexto en estado de reposo */}
        <div
          className={`ui-surface-motion pointer-events-none fixed top-24 right-4 left-4 z-30 max-w-[680px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:top-24 md:right-auto md:left-6 ${
            phase === 'idle'
              ? 'translate-y-0 opacity-100'
              : '-translate-y-2 opacity-0'
          }`}
        >
          <p className="caption-4 text-zinc-600">Colección de estudio</p>
          <h1 className="heading-6 mt-1 text-balance text-[#181818]">
            Selecciona un dispositivo sobre la mesa para elevarlo
          </h1>
        </div>

        {/* Escenario 16:9 sincronizado espacialmente con scene-background.jpg */}
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
          <div className="stage-frame relative overflow-hidden bg-[#E8E7E3]">
            {/* Capa base fija: fotografía del estudio */}
            <img
              src="/assets/scene-background.jpg?v=2720"
              alt="Escena de estudio con cuatro dispositivos tecnológicos dispuestos sobre la mesa"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
            />

            {/* Capa de video activo con reproducción hacia adelante sin bucle ni controles */}
            {activeProduct && (
              <video
                key={`${activeProduct.id}-${playbackKey}`}
                ref={stage.videoRef}
                aria-hidden="true"
                playsInline
                muted
                preload="auto"
                poster={activeProduct.media.poster}
                onCanPlay={handleVideoCanPlay}
                onEnded={handleVideoEnded}
                onError={handleVideoError}
                className={`pointer-events-none absolute inset-0 z-10 h-full w-full object-cover object-center transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isVideoVisible && !isReverseCanvasVisible
                    ? 'opacity-100'
                    : 'opacity-0'
                }`}
              >
                <source src={activeProduct.media.webm} type="video/webm" />
                <source
                  src={activeProduct.media.mp4}
                  type="video/mp4"
                  onError={handleVideoError}
                />
              </video>
            )}

            {/* Lienzo de retorno en reversa a 60fps para evitar tirones entre keyframes */}
            <canvas
              ref={stage.reverseCanvasRef}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-20 h-full w-full object-cover object-center transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isReverseCanvasVisible
                  ? isReverseFadingOut
                    ? 'opacity-0'
                    : 'opacity-100'
                  : 'opacity-0'
              }`}
            />

            {/* Zonas interactivas sincronizadas 1:1 con el encuadre 16:9 */}
            <HotspotLayer
              products={PRODUCTS}
              phase={phase}
              hoveredProductId={hoveredProductId}
              isDebugHotspots={isDebugHotspots}
              containerRef={hotspotLayerRef}
              onHoverProduct={setHoveredProductId}
              onPreloadProduct={preloadProduct}
              onSelectProduct={handleSelectFromHotspot}
            />
          </div>
        </div>

        {/* Aviso flotante recuperable cuando falla la carga o reproducción del video */}
        {hasVideoError && activeProduct && (
          <div className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center md:inset-x-6 md:bottom-28">
            <div
              ref={errorAlertRef}
              role="alert"
              aria-live="assertive"
              tabIndex={-1}
              className="pointer-events-auto flex max-w-md flex-col gap-3 rounded-3xl border border-white/15 bg-[#181818]/92 p-4 text-white shadow-[0_24px_60px_rgba(0,0,0,0.4)] outline-none backdrop-blur-xl"
            >
              <div className="space-y-1">
                <p className="title-4 text-white">
                  No se pudo reproducir el video
                </p>
                <p className="body-6 text-pretty text-zinc-300">
                  Comprueba tu conexión o vuelve a intentarlo para elevar{' '}
                  {activeProduct.name}.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeActiveProduct}
                  className="button-sm ui-interactive-motion flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#272727] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#313131] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  <ArrowReturnIcon className="h-4 w-4 shrink-0" />
                  <span>Volver a la escena</span>
                </button>
                <button
                  type="button"
                  onClick={retryActiveProduct}
                  className="button-sm ui-interactive-motion cursor-pointer rounded-lg border border-white/20 bg-white px-3 py-2 text-[#181818] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Reintentar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Controles contextuales cuando el producto termina de elevarse */}
        <ElevatedOverlay
          product={activeProduct}
          phase={phase}
          isInfoOpen={isInfoOpen}
          hasVideoError={hasVideoError}
          focusContainerRef={elevatedFocusRef}
          onOpenInfo={openInfoSheet}
          onCloseProduct={closeActiveProduct}
        />

        {/* Dock inferior flotante con acceso rápido y soporte táctil */}
        <FloatingDock
          products={PRODUCTS}
          activeProductId={activeProductId}
          hoveredProductId={hoveredProductId}
          phase={phase}
          onHoverProduct={setHoveredProductId}
          onPreloadProduct={preloadProduct}
          onSelectProduct={selectProduct}
        />
      </div>

      {/* Panel lateral glassmorphism con lámina de detalle o especificaciones */}
      <ProductInfoSheet
        product={activeProduct}
        isOpen={isInfoSheetOpen}
        onCloseInfo={closeInfoSheet}
        onDescendProduct={closeActiveProduct}
      />

      {/* Elemento oculto para precargar el video del producto enfocado antes del clic */}
      {preloadedProduct && preloadedProduct.id !== activeProductId && (
        <video
          key={`preload-${preloadedProduct.id}`}
          preload="auto"
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 h-px w-px opacity-0"
        >
          <source src={preloadedProduct.media.webm} type="video/webm" />
          <source src={preloadedProduct.media.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
