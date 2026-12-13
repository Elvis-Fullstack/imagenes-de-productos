'use client';

import type { ProductId, ProductItem } from '@/data/products';
import type { StagePhase } from '@/hooks/useShowcaseStage';

interface HotspotLayerProps {
  products: readonly ProductItem[];
  phase: StagePhase;
  hoveredProductId: ProductId | null;
  isDebugHotspots: boolean;
  containerRef?: React.RefObject<HTMLDivElement | null>;
  onHoverProduct: (id: ProductId | null) => void;
  onPreloadProduct: (id: ProductId) => void;
  onSelectProduct: (id: ProductId) => void;
}

export function HotspotLayer({
  products,
  phase,
  hoveredProductId,
  isDebugHotspots,
  containerRef,
  onHoverProduct,
  onPreloadProduct,
  onSelectProduct,
}: HotspotLayerProps) {
  const isIdle = phase === 'idle';

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 z-20 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isIdle ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isIdle}
      inert={!isIdle}
    >
      {products.map((product) => {
        const isHovered = hoveredProductId === product.id;
        const { hotspot, media } = product;

        // Desplaza la tarjeta flotante hacia el centro en los extremos izquierdo y derecho
        const previewAlignmentClass =
          hotspot.left < 15
            ? 'left-0 translate-x-0'
            : hotspot.left > 70
              ? 'right-0 translate-x-0'
              : 'left-1/2 -translate-x-1/2';

        // Si el hotspot está en el tercio superior (Smartphone o iPhone Duo), evita recorte superior
        const previewVerticalClass =
          hotspot.top < 35 ? 'top-2' : '-top-24 md:-top-28';

        return (
          <div
            key={product.id}
            style={{
              top: `${hotspot.top}%`,
              left: `${hotspot.left}%`,
              width: `${hotspot.width}%`,
              height: `${hotspot.height}%`,
              zIndex: isHovered ? 50 : hotspot.zIndex,
            }}
            className="absolute"
          >
            <button
              type="button"
              tabIndex={isIdle ? 0 : -1}
              aria-label={`Explorar ${product.name}, ${product.category}`}
              onClick={() => onSelectProduct(product.id)}
              onMouseEnter={() => {
                onHoverProduct(product.id);
                onPreloadProduct(product.id);
              }}
              onMouseLeave={() => onHoverProduct(null)}
              onFocus={() => {
                onHoverProduct(product.id);
                onPreloadProduct(product.id);
              }}
              onBlur={() => onHoverProduct(null)}
              className={`group relative h-full w-full cursor-pointer rounded-2xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#181818] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E8E7E3] ${
                isDebugHotspots
                  ? 'border border-cyan-500 bg-cyan-400/15'
                  : 'border border-transparent'
              }`}
            >
              {/* Modo de calibración ?debug=hotspots con coordenadas porcentuales */}
              {isDebugHotspots && (
                <span className="caption-5 pointer-events-none absolute top-2 left-2 z-40 rounded-lg border border-cyan-400/60 bg-[#181818]/90 px-2 py-1 font-mono text-cyan-200 shadow-sm">
                  {product.shortName} · Sup:{hotspot.top}% Izq:{hotspot.left}%
                  An:{hotspot.width}% Al:{hotspot.height}%
                </span>
              )}
            </button>

            {/* Contenedor de posicionamiento separado para preservar centrado bajo reduced-motion */}
            <div
              aria-hidden={!isHovered}
              className={`pointer-events-none absolute ${previewVerticalClass} ${previewAlignmentClass} z-50 w-40 md:w-56`}
            >
              <div
                className={`ui-surface-motion rounded-2xl border border-white/15 bg-[#181818]/88 p-2 text-white shadow-[0_20px_48px_rgba(0,0,0,0.34)] backdrop-blur-xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHovered
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-2 opacity-0'
                }`}
              >
                <div className="relative mb-2 h-16 w-full overflow-hidden rounded-lg border border-white/10 bg-[#272727] md:h-24">
                  {media.cutoutImage ? (
                    <img
                      src={media.cutoutImage}
                      alt=""
                      className="cutout-levitate h-full w-full object-cover object-center"
                    />
                  ) : (
                    <img
                      src={media.poster}
                      alt=""
                      style={{ objectPosition: media.posterFocus }}
                      className="cutout-levitate h-full w-full scale-125 object-cover"
                    />
                  )}
                </div>
                <div className="px-1 pb-1">
                  <p className="caption-5 text-zinc-400">{product.category}</p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <p className="title-4 text-white">{product.name}</p>
                    <span className="caption-3 font-mono text-zinc-200">
                      {product.price}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
