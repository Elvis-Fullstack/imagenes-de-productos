'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ProductId } from '@/data/products';

// Máquina de estados finitos del escenario interactivo
export type StagePhase =
  | 'idle'
  | 'entering'
  | 'playing'
  | 'ended'
  | 'reversing';

interface CapturedFrame {
  readonly time: number;
  readonly bitmap: ImageBitmap;
}

// Resolución acotada (16:9) para mantener el consumo de RAM controlado en cache de reversa
const CAPTURE_WIDTH = 1280;
const CAPTURE_HEIGHT = 720;
const MAX_CACHED_FRAMES = 140;
const MIN_BITMAPS_FOR_CANVAS_REVERSE = 8;

export interface ShowcaseStageController {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  reverseCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  phase: StagePhase;
  activeProductId: ProductId | null;
  targetProductId: ProductId | null;
  hoveredProductId: ProductId | null;
  preloadedProductId: ProductId | null;
  playbackKey: number;
  isInfoOpen: boolean;
  isVideoVisible: boolean;
  isReverseCanvasVisible: boolean;
  isReverseFadingOut: boolean;
  hasVideoError: boolean;
  prefersReducedMotion: boolean;
  setHoveredProductId: (id: ProductId | null) => void;
  preloadProduct: (id: ProductId) => void;
  selectProduct: (id: ProductId) => void;
  closeActiveProduct: () => void;
  retryActiveProduct: () => void;
  openInfoSheet: () => void;
  closeInfoSheet: () => void;
  handleVideoCanPlay: () => void;
  handleVideoEnded: () => void;
  handleVideoError: () => void;
}

export function useShowcaseStage(): ShowcaseStageController {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reverseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<StagePhase>('idle');
  const [activeProductId, setActiveProductId] = useState<ProductId | null>(null);
  const [queuedProductId, setQueuedProductId] = useState<ProductId | null>(null);
  const [hoveredProductId, setHoveredProductId] = useState<ProductId | null>(
    null
  );
  const [preloadedProductId, setPreloadedProductId] =
    useState<ProductId | null>(null);
  const [playbackKey, setPlaybackKey] = useState(0);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const [isReverseCanvasVisible, setIsReverseCanvasVisible] = useState(false);
  const [isReverseFadingOut, setIsReverseFadingOut] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Referencias mutables para evitar cierres obsoletos en requestAnimationFrame y eventos
  const phaseRef = useRef<StagePhase>('idle');
  const activeProductIdRef = useRef<ProductId | null>(null);
  const queuedProductIdRef = useRef<ProductId | null>(null);
  const hasVideoErrorRef = useRef(false);
  const prefersReducedMotionRef = useRef(false);
  const sessionIdRef = useRef(0);
  const framesRef = useRef<CapturedFrame[]>([]);
  const lastCaptureTimeRef = useRef(-1);
  const capturePendingRef = useRef(false);
  const captureRafRef = useRef<number | null>(null);
  const reverseRafRef = useRef<number | null>(null);
  const timerIdsRef = useRef<number[]>([]);
  const hasStartedPlaybackRef = useRef(false);

  const updatePhase = useCallback((nextPhase: StagePhase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  const updateQueuedProductId = useCallback((nextId: ProductId | null) => {
    queuedProductIdRef.current = nextId;
    setQueuedProductId(nextId);
  }, []);

  const updateHasVideoError = useCallback((nextError: boolean) => {
    hasVideoErrorRef.current = nextError;
    setHasVideoError(nextError);
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const timerId of timerIdsRef.current) {
      window.clearTimeout(timerId);
    }
    timerIdsRef.current = [];
  }, []);

  const registerTimer = useCallback((callback: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timerIdsRef.current = timerIdsRef.current.filter((item) => item !== id);
      callback();
    }, delayMs);
    timerIdsRef.current.push(id);
    return id;
  }, []);

  const cancelAnimationLoops = useCallback(() => {
    if (captureRafRef.current !== null) {
      window.cancelAnimationFrame(captureRafRef.current);
      captureRafRef.current = null;
    }
    if (reverseRafRef.current !== null) {
      window.cancelAnimationFrame(reverseRafRef.current);
      reverseRafRef.current = null;
    }
  }, []);

  // Libera explícitamente la memoria de cada ImageBitmap almacenado
  const releaseCapturedFrames = useCallback(() => {
    for (const frame of framesRef.current) {
      try {
        frame.bitmap.close();
      } catch {
        // Ignora bitmaps ya cerrados por el navegador
      }
    }
    framesRef.current = [];
    lastCaptureTimeRef.current = -1;
    capturePendingRef.current = false;
  }, []);

  // Sincroniza prefers-reduced-motion con las preferencias del sistema operativo
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = mediaQuery.matches;
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = event.matches;
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Limpieza obligatoria al desmontar el escenario
  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      cancelAnimationLoops();
      clearAllTimers();
      releaseCapturedFrames();
    };
  }, [cancelAnimationLoops, clearAllTimers, releaseCapturedFrames]);

  const getOffscreenContext = useCallback((): {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
  } | null => {
    if (typeof document === 'undefined') {
      return null;
    }
    if (!offscreenCanvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = CAPTURE_WIDTH;
      canvas.height = CAPTURE_HEIGHT;
      offscreenCanvasRef.current = canvas;
    }
    const canvas = offscreenCanvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      return null;
    }
    return { canvas, ctx };
  }, []);

  const captureCurrentVideoFrame = useCallback(
    (expectedSessionId: number, force = false) => {
      if (prefersReducedMotionRef.current) {
        return;
      }
      const video = videoRef.current;
      if (
        !video ||
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        capturePendingRef.current ||
        typeof createImageBitmap !== 'function'
      ) {
        return;
      }

      const currentMediaTime = video.currentTime;
      const duration =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : 6;
      const minInterval = Math.max(0.042, duration / MAX_CACHED_FRAMES);

      if (
        !force &&
        lastCaptureTimeRef.current >= 0 &&
        currentMediaTime - lastCaptureTimeRef.current < minInterval
      ) {
        return;
      }

      if (framesRef.current.length >= MAX_CACHED_FRAMES && !force) {
        return;
      }

      const offscreen = getOffscreenContext();
      if (!offscreen) {
        return;
      }

      offscreen.ctx.drawImage(video, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
      lastCaptureTimeRef.current = currentMediaTime;
      capturePendingRef.current = true;

      createImageBitmap(offscreen.canvas)
        .then((bitmap) => {
          // Valida la sesión antes de liberar capturePendingRef para no interferir con sesiones nuevas
          if (sessionIdRef.current !== expectedSessionId) {
            bitmap.close();
            return;
          }
          capturePendingRef.current = false;
          framesRef.current.push({
            time: currentMediaTime,
            bitmap,
          });
        })
        .catch(() => {
          if (sessionIdRef.current === expectedSessionId) {
            capturePendingRef.current = false;
          }
        });
    },
    [getOffscreenContext]
  );

  // Muestrea fotogramas continuamente mientras el video avanza
  const startFrameCaptureLoop = useCallback(
    (expectedSessionId: number) => {
      if (prefersReducedMotionRef.current) {
        return;
      }
      if (captureRafRef.current !== null) {
        window.cancelAnimationFrame(captureRafRef.current);
      }

      const tick = () => {
        if (
          prefersReducedMotionRef.current ||
          sessionIdRef.current !== expectedSessionId ||
          phaseRef.current !== 'playing'
        ) {
          captureRafRef.current = null;
          return;
        }
        captureCurrentVideoFrame(expectedSessionId, false);
        captureRafRef.current = window.requestAnimationFrame(tick);
      };

      captureRafRef.current = window.requestAnimationFrame(tick);
    },
    [captureCurrentVideoFrame]
  );

  const beginForwardEntry = useCallback(
    (productId: ProductId) => {
      cancelAnimationLoops();
      clearAllTimers();
      releaseCapturedFrames();

      const nextSessionId = sessionIdRef.current + 1;
      sessionIdRef.current = nextSessionId;
      hasStartedPlaybackRef.current = false;
      updateQueuedProductId(null);
      updateHasVideoError(false);

      activeProductIdRef.current = productId;
      setActiveProductId(productId);
      setPlaybackKey((prev) => prev + 1);
      setIsInfoOpen(false);
      setIsVideoVisible(false);
      setIsReverseCanvasVisible(false);
      setIsReverseFadingOut(false);
      updatePhase('entering');
    },
    [
      cancelAnimationLoops,
      clearAllTimers,
      releaseCapturedFrames,
      updateHasVideoError,
      updatePhase,
      updateQueuedProductId,
    ]
  );

  const finishReturnToIdle = useCallback(
    (expectedSessionId: number) => {
      if (sessionIdRef.current !== expectedSessionId) {
        return;
      }
      cancelAnimationLoops();
      clearAllTimers();
      releaseCapturedFrames();

      const queuedId = queuedProductIdRef.current;
      updateQueuedProductId(null);
      updateHasVideoError(false);

      setIsReverseCanvasVisible(false);
      setIsReverseFadingOut(false);
      setIsVideoVisible(false);
      setIsInfoOpen(false);
      activeProductIdRef.current = null;
      setActiveProductId(null);
      updatePhase('idle');

      if (queuedId) {
        beginForwardEntry(queuedId);
      }
    },
    [
      beginForwardEntry,
      cancelAnimationLoops,
      clearAllTimers,
      releaseCapturedFrames,
      updateHasVideoError,
      updatePhase,
      updateQueuedProductId,
    ]
  );

  const runVideoFallbackReverse = useCallback(
    (expectedSessionId: number, speed: number) => {
      const video = videoRef.current;
      if (!video) {
        finishReturnToIdle(expectedSessionId);
        return;
      }

      const startTime = video.currentTime;
      if (startTime <= 0.05) {
        setIsReverseFadingOut(true);
        setIsVideoVisible(false);
        registerTimer(() => finishReturnToIdle(expectedSessionId), 200);
        return;
      }

      const startWallMs = performance.now();
      let lastStepMs = startWallMs;
      let fadingStarted = false;

      const stepBack = (now: number) => {
        if (sessionIdRef.current !== expectedSessionId) {
          return;
        }
        const elapsedFromStartSec = (now - startWallMs) / 1000;
        const targetTime = Math.max(0, startTime - elapsedFromStartSec * speed);

        if (targetTime <= 0.22 && !fadingStarted) {
          fadingStarted = true;
          setIsReverseFadingOut(true);
          setIsVideoVisible(false);
        }

        if (targetTime <= 0.02) {
          setIsVideoVisible(false);
          registerTimer(() => finishReturnToIdle(expectedSessionId), 200);
          return;
        }

        // Evita reasignar currentTime mientras el decodificador siga haciendo seek
        if (now - lastStepMs >= 32 && !video.seeking) {
          lastStepMs = now;
          try {
            video.currentTime = targetTime;
          } catch {
            // Si el video no admite seek inmediato, completa con crossfade
            setIsReverseFadingOut(true);
            setIsVideoVisible(false);
            registerTimer(() => finishReturnToIdle(expectedSessionId), 200);
            return;
          }
        }

        reverseRafRef.current = window.requestAnimationFrame(stepBack);
      };

      reverseRafRef.current = window.requestAnimationFrame(stepBack);
    },
    [finishReturnToIdle, registerTimer]
  );

  const startReverse = useCallback(
    (speed: number) => {
      const currentProduct = activeProductIdRef.current;
      if (!currentProduct) {
        return;
      }

      cancelAnimationLoops();
      clearAllTimers();

      const reverseSessionId = sessionIdRef.current + 1;
      sessionIdRef.current = reverseSessionId;

      updateHasVideoError(false);
      setIsInfoOpen(false);
      updatePhase('reversing');

      const video = videoRef.current;
      if (video) {
        video.pause();
      }

      // Respeta prefers-reduced-motion con transición directa de opacidad (200ms mínimo)
      if (prefersReducedMotion) {
        setIsVideoVisible(false);
        setIsReverseCanvasVisible(false);
        setIsReverseFadingOut(true);
        registerTimer(() => finishReturnToIdle(reverseSessionId), 200);
        return;
      }

      const cachedFrames = framesRef.current;
      const reverseCanvas = reverseCanvasRef.current;
      const lastFrame = cachedFrames[cachedFrames.length - 1];

      // Estrategia principal: reproducción en reversa sobre <canvas> desde ImageBitmap[]
      if (
        reverseCanvas &&
        cachedFrames.length >= MIN_BITMAPS_FOR_CANVAS_REVERSE &&
        lastFrame
      ) {
        reverseCanvas.width = CAPTURE_WIDTH;
        reverseCanvas.height = CAPTURE_HEIGHT;
        const ctx = reverseCanvas.getContext('2d', { alpha: false });

        if (ctx) {
          ctx.drawImage(lastFrame.bitmap, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
          setIsReverseCanvasVisible(true);
          setIsReverseFadingOut(false);
          setIsVideoVisible(false);

          const startMediaTime =
            lastFrame.time > 0 ? lastFrame.time : video?.currentTime ?? 0;
          const startWallMs = performance.now();
          let lastPaintedIndex = cachedFrames.length - 1;
          let fadeTriggered = false;

          const renderReverseFrame = (now: number) => {
            if (sessionIdRef.current !== reverseSessionId) {
              return;
            }
            const elapsedSec = (now - startWallMs) / 1000;
            const targetTime = Math.max(0, startMediaTime - elapsedSec * speed);

            // Búsqueda del fotograma más cercano al tiempo objetivo
            let bestIndex = 0;
            let bestDiff = Infinity;
            for (let i = 0; i < cachedFrames.length; i += 1) {
              const candidate = cachedFrames[i];
              if (!candidate) continue;
              const diff = Math.abs(candidate.time - targetTime);
              if (diff <= bestDiff) {
                bestDiff = diff;
                bestIndex = i;
              }
            }

            if (bestIndex !== lastPaintedIndex) {
              const frameToDraw = cachedFrames[bestIndex];
              if (frameToDraw) {
                ctx.drawImage(
                  frameToDraw.bitmap,
                  0,
                  0,
                  CAPTURE_WIDTH,
                  CAPTURE_HEIGHT
                );
                lastPaintedIndex = bestIndex;
              }
            }

            if (targetTime <= 0.16 && !fadeTriggered) {
              fadeTriggered = true;
              setIsReverseFadingOut(true);
            }

            if (targetTime <= 0) {
              if (!fadeTriggered) {
                setIsReverseFadingOut(true);
              }
              registerTimer(() => finishReturnToIdle(reverseSessionId), 185);
              return;
            }

            reverseRafRef.current =
              window.requestAnimationFrame(renderReverseFrame);
          };

          reverseRafRef.current =
            window.requestAnimationFrame(renderReverseFrame);
          return;
        }
      }

      // Estrategia de respaldo si se cerró antes de reunir suficientes fotogramas
      runVideoFallbackReverse(reverseSessionId, speed);
    },
    [
      cancelAnimationLoops,
      clearAllTimers,
      finishReturnToIdle,
      prefersReducedMotion,
      registerTimer,
      runVideoFallbackReverse,
      updateHasVideoError,
      updatePhase,
    ]
  );

  // Activa la reproducción hacia adelante cuando el <video> alcanza readyState >= 3
  const triggerPlaybackIfReady = useCallback(() => {
    const video = videoRef.current;
    if (
      !video ||
      phaseRef.current !== 'entering' ||
      hasStartedPlaybackRef.current ||
      hasVideoErrorRef.current ||
      video.readyState < 3
    ) {
      return;
    }

    hasStartedPlaybackRef.current = true;
    const enteringSessionId = sessionIdRef.current;

    try {
      video.currentTime = 0;
    } catch {
      // Ignora si el navegador aún no permite fijar currentTime antes de play
    }

    const startPlayPromise = video.play();

    const finalizeEntering = () => {
      if (sessionIdRef.current !== enteringSessionId) {
        return;
      }
      updateHasVideoError(false);
      setIsVideoVisible(true);

      // Captura inmediata del primer fotograma (t ≈ 0) si el usuario admite movimiento completo
      if (!prefersReducedMotionRef.current) {
        captureCurrentVideoFrame(enteringSessionId, true);
      }

      registerTimer(() => {
        if (sessionIdRef.current !== enteringSessionId) {
          return;
        }
        if (phaseRef.current === 'entering') {
          updatePhase('playing');
          if (!prefersReducedMotionRef.current) {
            startFrameCaptureLoop(enteringSessionId);
          }
        }
      }, 175);
    };

    if (startPlayPromise && typeof startPlayPromise.then === 'function') {
      startPlayPromise
        .then(() => {
          finalizeEntering();
        })
        .catch(() => {
          // Si play() falla o queda bloqueado, muestra estado de error recuperable
          if (sessionIdRef.current === enteringSessionId) {
            setIsVideoVisible(false);
            updateHasVideoError(true);
          }
        });
    } else {
      finalizeEntering();
    }
  }, [
    captureCurrentVideoFrame,
    registerTimer,
    startFrameCaptureLoop,
    updateHasVideoError,
    updatePhase,
  ]);

  // Al remontar <video> con un playbackKey nuevo, verifica si ya está listo en caché
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeProductId) {
      return;
    }
    if (video.readyState >= 3) {
      triggerPlaybackIfReady();
    }
  }, [activeProductId, playbackKey, triggerPlaybackIfReady]);

  const handleVideoCanPlay = useCallback(() => {
    triggerPlaybackIfReady();
  }, [triggerPlaybackIfReady]);

  const handleVideoEnded = useCallback(() => {
    const currentSessionId = sessionIdRef.current;
    if (
      phaseRef.current !== 'playing' &&
      phaseRef.current !== 'entering'
    ) {
      return;
    }
    if (!prefersReducedMotionRef.current) {
      // Asegura guardar el último fotograma congelado para iniciar la reversa sin salto
      captureCurrentVideoFrame(currentSessionId, true);
    }
    if (captureRafRef.current !== null) {
      window.cancelAnimationFrame(captureRafRef.current);
      captureRafRef.current = null;
    }
    updatePhase('ended');
  }, [captureCurrentVideoFrame, updatePhase]);

  const handleVideoError = useCallback(() => {
    if (phaseRef.current === 'idle' || phaseRef.current === 'reversing') {
      return;
    }
    cancelAnimationLoops();
    clearAllTimers();
    setIsVideoVisible(false);
    updateHasVideoError(true);
  }, [cancelAnimationLoops, clearAllTimers, updateHasVideoError]);

  const selectProduct = useCallback(
    (id: ProductId) => {
      const currentPhase = phaseRef.current;
      const currentActive = activeProductIdRef.current;

      if (currentPhase === 'idle' || currentActive === null) {
        beginForwardEntry(id);
        return;
      }

      if (hasVideoErrorRef.current) {
        beginForwardEntry(id);
        return;
      }

      if (currentActive === id) {
        if (currentPhase === 'ended') {
          setIsInfoOpen(true);
        } else if (currentPhase === 'reversing') {
          updateQueuedProductId(null);
          beginForwardEntry(id);
        }
        return;
      }

      // Cambio rápido desde otro producto: retorno acelerado (1.8x) encadenado
      updateQueuedProductId(id);
      if (currentPhase !== 'reversing') {
        startReverse(1.8);
      }
    },
    [beginForwardEntry, startReverse, updateQueuedProductId]
  );

  const closeActiveProduct = useCallback(() => {
    if (phaseRef.current === 'idle' || phaseRef.current === 'reversing') {
      updateQueuedProductId(null);
      return;
    }
    updateQueuedProductId(null);
    if (hasVideoErrorRef.current) {
      finishReturnToIdle(sessionIdRef.current);
      return;
    }
    startReverse(1.35);
  }, [finishReturnToIdle, startReverse, updateQueuedProductId]);

  const retryActiveProduct = useCallback(() => {
    const currentActive = activeProductIdRef.current;
    if (!currentActive) {
      return;
    }
    beginForwardEntry(currentActive);
  }, [beginForwardEntry]);

  const preloadProduct = useCallback((id: ProductId) => {
    setPreloadedProductId((prev) => (prev === id ? prev : id));
  }, []);

  const openInfoSheet = useCallback(() => {
    if (phaseRef.current === 'ended') {
      setIsInfoOpen(true);
    }
  }, []);

  const closeInfoSheet = useCallback(() => {
    setIsInfoOpen(false);
  }, []);

  const targetProductId = queuedProductId ?? activeProductId;

  return useMemo(
    () => ({
      videoRef,
      reverseCanvasRef,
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
      prefersReducedMotion,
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
    }),
    [
      activeProductId,
      closeActiveProduct,
      closeInfoSheet,
      handleVideoCanPlay,
      handleVideoEnded,
      handleVideoError,
      hasVideoError,
      hoveredProductId,
      isInfoOpen,
      isReverseCanvasVisible,
      isReverseFadingOut,
      isVideoVisible,
      phase,
      playbackKey,
      prefersReducedMotion,
      preloadProduct,
      preloadedProductId,
      retryActiveProduct,
      selectProduct,
      targetProductId,
      openInfoSheet,
    ]
  );
}
