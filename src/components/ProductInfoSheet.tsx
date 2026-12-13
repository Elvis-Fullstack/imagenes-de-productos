'use client';

import { useEffect, useRef, useState } from 'react';
import type { ProductItem } from '@/data/products';
import {
  ArrowReturnIcon,
  CloseIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '@/components/Icons';

interface ProductInfoSheetProps {
  product: ProductItem | null;
  isOpen: boolean;
  onCloseInfo: () => void;
  onDescendProduct: () => void;
}

const ZOOM_STEPS = [1, 1.5, 2.1] as const;

export function ProductInfoSheet({
  product,
  isOpen,
  onCloseInfo,
  onDescendProduct,
}: ProductInfoSheetProps) {
  const sheetRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const [zoomIndex, setZoomIndex] = useState(0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  // Reinicia el zoom al cambiar de producto o cerrar el panel
  useEffect(() => {
    setZoomIndex(0);
    setPanOffset({ x: 0, y: 0 });
  }, [product?.id, isOpen]);

  // Guarda el disparador previo al abrir y restaura el foco al cerrar el diálogo
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const id = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(id);
    }

    if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      const previousTrigger = previousFocusRef.current;
      previousFocusRef.current = null;
      window.requestAnimationFrame(() => {
        if (
          previousTrigger &&
          previousTrigger.isConnected &&
          !previousTrigger.closest('[inert], [aria-hidden="true"]')
        ) {
          previousTrigger.focus();
        } else {
          document.getElementById('escena-principal')?.focus();
        }
      });
    }
  }, [isOpen]);

  if (!product) {
    return null;
  }

  const zoomScale = ZOOM_STEPS[zoomIndex] ?? 1;
  const isZoomed = zoomScale > 1;
  const infoImage = product.media.infoSheetImage;

  const handleCycleZoom = () => {
    setZoomIndex((prev) => (prev + 1) % ZOOM_STEPS.length);
    if (zoomIndex === ZOOM_STEPS.length - 1) {
      setPanOffset({ x: 0, y: 0 });
    }
  };

  const handleZoomIn = () => {
    setZoomIndex((prev) => Math.min(ZOOM_STEPS.length - 1, prev + 1));
  };

  const handleZoomOut = () => {
    setZoomIndex((prev) => {
      const next = Math.max(0, prev - 1);
      if (next === 0) {
        setPanOffset({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isZoomed) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    const maxShift = (zoomScale - 1) * 42;
    setPanOffset({
      x: Number((-relX * maxShift).toFixed(2)),
      y: Number((-relY * maxShift).toFixed(2)),
    });
  };

  // Mantiene el foco contenido dentro del diálogo mientras permanece abierto
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!isOpen || event.key !== 'Tab' || !sheetRef.current) {
      return;
    }
    const focusableSelectors =
      'button:not([disabled]):not([tabindex="-1"]), [href]:not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';
    const focusableElements = Array.from(
      sheetRef.current.querySelectorAll<HTMLElement>(focusableSelectors)
    ).filter((el) => el.offsetParent !== null);

    if (focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    const activeElement = document.activeElement;

    if (event.shiftKey) {
      if (
        activeElement === firstElement ||
        !sheetRef.current.contains(activeElement)
      ) {
        event.preventDefault();
        lastElement?.focus();
      }
    } else if (
      activeElement === lastElement ||
      !sheetRef.current.contains(activeElement)
    ) {
      event.preventDefault();
      firstElement?.focus();
    }
  };

  return (
    <aside
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha técnica de ${product.name}`}
      aria-hidden={!isOpen}
      inert={!isOpen}
      onKeyDown={handleKeyDown}
      className={`ui-surface-motion fixed top-20 right-4 bottom-24 z-50 flex w-[min(440px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#181818]/92 text-white shadow-[0_28px_72px_rgba(0,0,0,0.46)] backdrop-blur-2xl transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:top-6 md:right-6 md:bottom-28 ${
        isOpen
          ? 'pointer-events-auto translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-8 opacity-0'
      }`}
    >
      {/* Cabecera de la ficha lateral */}
      <div className="flex items-start justify-between gap-3 border-b border-white/10 p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="caption-4 rounded-lg bg-[#272727] px-2 py-1 text-zinc-300">
              {product.category}
            </span>
            <span className="caption-3 font-mono text-zinc-200">
              {product.price}
            </span>
          </div>
          <h2 className="heading-6 mt-2 text-balance text-white">
            {product.name}
          </h2>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          tabIndex={isOpen ? 0 : -1}
          onClick={onCloseInfo}
          aria-label="Cerrar ficha técnica"
          className="ui-interactive-motion flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#272727] text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#313131] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Contenido desplazable sin romper la conexión con la escena de fondo */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {infoImage ? (
          <div className="rounded-lg border border-white/10 bg-[#1F1F1F] p-2">
            <div
              onClick={handleCycleZoom}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setPanOffset({ x: 0, y: 0 })}
              role="button"
              tabIndex={isOpen ? 0 : -1}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleCycleZoom();
                }
              }}
              aria-label={`Inspeccionar lámina de detalle de ${product.name}, aumento actual ${zoomScale}x`}
              className={`relative aspect-video w-full overflow-hidden rounded-lg bg-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={infoImage}
                alt={`Vista de detalle de ${product.name}`}
                style={{
                  transform: `translate3d(${panOffset.x}%, ${panOffset.y}%, 0) scale(${zoomScale})`,
                }}
                className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <span className="caption-5 text-zinc-400">
                Haz clic o mueve el puntero para inspeccionar
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  disabled={zoomIndex === 0}
                  onClick={handleZoomOut}
                  aria-label="Reducir ampliación"
                  className="ui-interactive-motion flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#272727] text-zinc-200 transition-[opacity,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#313131] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  <ZoomOutIcon className="h-4 w-4" />
                </button>
                <span className="caption-4 min-w-12 text-center font-mono text-zinc-200">
                  {zoomScale.toFixed(1)}x
                </span>
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  onClick={handleZoomIn}
                  aria-label="Ampliar lámina"
                  className="ui-interactive-motion flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#272727] text-zinc-200 transition-[opacity,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#313131] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  <ZoomInIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-white/10 bg-[#1F1F1F] p-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#181818]">
              <img
                src={product.media.poster}
                alt={`Encuadre de estudio de ${product.name}`}
                style={{ objectPosition: product.media.posterFocus }}
                className="h-full w-full scale-110 object-cover"
              />
            </div>
          </div>
        )}

        {/* Descripción general */}
        <div className="space-y-2">
          <p className="title-4 text-balance text-white">{product.tagline}</p>
          <p className="body-6 text-pretty text-zinc-300">
            {product.description}
          </p>
        </div>

        {/* Cuadrícula uniforme de especificaciones técnicas */}
        <div className="grid grid-cols-2 gap-2">
          {product.specs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-lg border border-white/10 bg-[#1F1F1F] p-3"
            >
              <p className="caption-5 text-zinc-400">{spec.label}</p>
              <p className="title-3 mt-1 font-mono text-white">{spec.value}</p>
              <p className="caption-5 mt-1 text-pretty text-zinc-400">
                {spec.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Puntos clave de ingeniería */}
        <div className="rounded-lg border border-white/10 bg-[#1F1F1F] p-4">
          <p className="caption-3 text-zinc-200">Detalles de ingeniería</p>
          <ul className="mt-2 space-y-2">
            {product.highlights.map((item) => (
              <li
                key={item}
                className="body-6 flex items-start gap-2 text-pretty text-zinc-300"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Pie del panel con retorno a la vista elevada o descenso a la escena */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 p-4">
        <button
          type="button"
          tabIndex={isOpen ? 0 : -1}
          onClick={onCloseInfo}
          className="button-sm ui-interactive-motion flex-1 cursor-pointer rounded-lg border border-white/15 bg-[#272727] px-3 py-2 text-zinc-200 transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#313131] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          Seguir viendo producto
        </button>
        <button
          type="button"
          tabIndex={isOpen ? 0 : -1}
          onClick={onDescendProduct}
          className="button-sm ui-interactive-motion flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white px-3 py-2 text-[#181818] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ArrowReturnIcon className="h-4 w-4 shrink-0" />
          <span>Volver a mesa</span>
        </button>
      </div>
    </aside>
  );
}
