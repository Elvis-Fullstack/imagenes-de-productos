'use client';

import type { ProductId, ProductItem } from '@/data/products';
import type { StagePhase } from '@/hooks/useShowcaseStage';
import { ProductIcon } from '@/components/Icons';

interface FloatingDockProps {
  products: readonly ProductItem[];
  activeProductId: ProductId | null;
  hoveredProductId: ProductId | null;
  phase: StagePhase;
  onHoverProduct: (id: ProductId | null) => void;
  onPreloadProduct: (id: ProductId) => void;
  onSelectProduct: (id: ProductId) => void;
}

export function FloatingDock({
  products,
  activeProductId,
  hoveredProductId,
  phase,
  onHoverProduct,
  onPreloadProduct,
  onSelectProduct,
}: FloatingDockProps) {
  return (
    <nav
      aria-label="Selector rápido de productos"
      className="pointer-events-none fixed inset-x-3 bottom-4 z-40 flex justify-center md:bottom-6"
    >
      <div className="pointer-events-auto flex max-w-full items-center gap-2 overflow-x-auto rounded-2xl border border-white/15 bg-[#181818]/86 p-2 text-white shadow-[0_20px_56px_rgba(0,0,0,0.35)] backdrop-blur-xl">
        {products.map((product) => {
          const isActive = activeProductId === product.id && phase !== 'idle';
          const isHovered = hoveredProductId === product.id;

          return (
            <button
              key={product.id}
              type="button"
              aria-pressed={isActive}
              aria-label={`${product.shortName} · ${product.name}`}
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
              className={`button-sm ui-interactive-motion relative flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-[transform,background-color,color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                isActive
                  ? 'border-white/25 bg-white text-[#181818]'
                  : isHovered
                    ? 'border-white/15 bg-[#272727] text-white'
                    : 'border-transparent bg-[#1F1F1F]/70 text-zinc-300 hover:bg-[#272727] hover:text-white'
              }`}
            >
              <ProductIcon productId={product.id} className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{product.shortName}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
