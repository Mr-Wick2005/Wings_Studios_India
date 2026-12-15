import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { ArrowUpRight } from "lucide-react";

import type { FilmSlate } from "@/content";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

export interface FilmNegativeStripProps {
  films: FilmSlate[];
  activeIndex: number;
  onActiveChange: (index: number) => void;
  onOpenFilm?: (film: FilmSlate) => void;
  paused?: boolean;
  /** Incrementing token + direction lets parent Prev/Next buttons smoothly step the strip */
  stepSignal?: { seq: number; delta: number };
  className?: string;
}

const FRAME_GAP_PX = 4;
const AUTO_SCROLL_PX_PER_SEC = 44;
const REPEAT_CYCLES = 3;

function SprocketRail({
  count,
  compact = false,
}: {
  count: number;
  compact?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="w-0 min-w-full overflow-hidden select-none"
    >
      <div
        className={cn(
          "flex w-max flex-nowrap items-center justify-start",
          compact
            ? "gap-[14px] py-[6px] pl-[6px]"
            : "gap-[16px] py-[8px] pl-[8px]",
        )}
      >
        {Array.from({ length: count }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "shrink-0 rounded-[2px] bg-[var(--film-negative-dot)] shadow-[0_0_6px_rgba(250,245,234,0.28)]",
              compact ? "size-[10px]" : "size-[12px]",
            )}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Film Negative Horizontal Scroll Gallery
 * Directly inspired by Framer's "Film Negative" component:
 *  - Authentic 35mm celluloid frame with crisp 12x12px rounded-2px top & bottom sprocket rails
 *  - Edge-to-edge tightly packed 4px-gapped 4:3 frames filling 100% viewport width
 *  - Seamless infinite horizontal scroll loop (smooth RAF glide + drag inertia + trackpad wheel)
 *  - Translucent frosted glass film carrier allowing the global background video to shimmer through
 */
export function FilmNegativeStrip({
  films,
  activeIndex,
  onActiveChange,
  onOpenFilm,
  paused = false,
  stepSignal,
  className,
}: FilmNegativeStripProps) {
  const { reducedMotion } = useMotionPreferences();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstCycleRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const cycleWidthRef = useRef(0);
  const isHoveringRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragDidMoveRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const scrollBoostRef = useRef(0);

  const dragStartRef = useRef({
    pointerId: -1,
    x: 0,
    y: 0,
    lastX: 0,
    lastTime: 0,
    lockedAxis: null as "x" | "y" | null,
  });

  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [hoveredCycleKey, setHoveredCycleKey] = useState<string | null>(null);

  // Measure one complete cycle width (films.length * frameWidth + gaps)
  const measureCycleWidth = useCallback(() => {
    const cycleEl = firstCycleRef.current;
    if (!cycleEl) return;
    const width = cycleEl.offsetWidth + FRAME_GAP_PX;
    if (width > 0) {
      cycleWidthRef.current = width;
    }
  }, []);

  useEffect(() => {
    measureCycleWidth();
    const ro = new ResizeObserver(measureCycleWidth);
    if (firstCycleRef.current) ro.observe(firstCycleRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, [measureCycleWidth, films.length]);

  // Subtle velocity nudge from page vertical scroll (makes the film roll feel alive on scroll)
  useEffect(() => {
    if (reducedMotion) return;
    lastScrollYRef.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      lastScrollYRef.current = y;
      scrollBoostRef.current = Math.max(
        -260,
        Math.min(260, scrollBoostRef.current + dy * 1.4),
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  // Smooth step when parent Prev / Next buttons are clicked
  useEffect(() => {
    if (!stepSignal || stepSignal.seq === 0) return;
    const cycleW = cycleWidthRef.current;
    const stepW =
      films.length > 0 && cycleW > 0 ? cycleW / films.length : 416;
    velocityRef.current += -stepSignal.delta * stepW * 4.2;
  }, [stepSignal, films.length]);

  const wrapOffset = useCallback((val: number) => {
    const cycleW = cycleWidthRef.current;
    if (cycleW <= 0) return val;
    let wrapped = val % cycleW;
    if (wrapped > 0) wrapped -= cycleW;
    return wrapped;
  }, []);

  // Main GPU-composited horizontal motion loop
  useEffect(() => {
    if (films.length === 0) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const shouldAutoRoll =
        !reducedMotion &&
        !paused &&
        !isHoveringRef.current &&
        !isFocusedRef.current &&
        !isDraggingRef.current;

      scrollBoostRef.current *= Math.pow(0.06, dt);
      if (Math.abs(scrollBoostRef.current) < 0.25) scrollBoostRef.current = 0;

      if (!isDraggingRef.current) {
        velocityRef.current *= Math.pow(0.035, dt);
        if (Math.abs(velocityRef.current) < 0.4) velocityRef.current = 0;
      }

      const autoDelta = shouldAutoRoll
        ? -(AUTO_SCROLL_PX_PER_SEC + Math.abs(scrollBoostRef.current) * 0.45) * dt
        : 0;
      const inertiaDelta = !isDraggingRef.current
        ? velocityRef.current * dt
        : 0;

      if (autoDelta !== 0 || inertiaDelta !== 0) {
        offsetRef.current = wrapOffset(
          offsetRef.current + autoDelta + inertiaDelta,
        );
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [films.length, paused, reducedMotion, wrapOffset]);

  // Pointer drag / swipe handlers (horizontal axis lock preserves vertical mobile scroll)
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDraggingRef.current = true;
    dragDidMoveRef.current = false;
    velocityRef.current = 0;
    dragStartRef.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      lockedAxis: null,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (
      !isDraggingRef.current ||
      e.pointerId !== dragStartRef.current.pointerId
    ) {
      return;
    }

    const totalDx = e.clientX - dragStartRef.current.x;
    const totalDy = e.clientY - dragStartRef.current.y;

    if (!dragStartRef.current.lockedAxis) {
      if (Math.abs(totalDx) < 5 && Math.abs(totalDy) < 5) return;
      if (Math.abs(totalDy) > Math.abs(totalDx) && e.pointerType !== "mouse") {
        isDraggingRef.current = false;
        setIsDraggingUI(false);
        return;
      }
      dragStartRef.current.lockedAxis = "x";
      setIsDraggingUI(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture unavailable
      }
    }

    const now = performance.now();
    const dx = e.clientX - dragStartRef.current.lastX;
    const dt = Math.max(8, now - dragStartRef.current.lastTime) / 1000;

    if (Math.abs(totalDx) > 6) {
      dragDidMoveRef.current = true;
    }

    offsetRef.current = wrapOffset(offsetRef.current + dx);
    velocityRef.current = Math.max(-1800, Math.min(1800, dx / dt));
    dragStartRef.current.lastX = e.clientX;
    dragStartRef.current.lastTime = now;

    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
    }
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingUI(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  // Horizontal wheel / trackpad gesture support
  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    const useHorizontal = absX > absY || (e.shiftKey && absY > 0);
    if (!useHorizontal) return;
    const delta = absX > absY ? e.deltaX : e.deltaY;
    offsetRef.current = wrapOffset(offsetRef.current - delta);
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
    }
  };

  const handleCellKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % films.length;
      onActiveChange(next);
      velocityRef.current -= 900;
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + films.length) % films.length;
      onActiveChange(prev);
      velocityRef.current += 900;
    }
  };

  // Generous perforation count clipped cleanly to exact frames-row width
  const sprocketCount = useMemo(
    () => Math.max(120, films.length * 24),
    [films.length],
  );

  if (films.length === 0) return null;

  return (
    <div
      ref={viewportRef}
      data-cursor="drag"
      role="region"
      aria-roledescription="carousel"
      aria-label="35mm Film Negative Project Strip — drag, swipe, or use Left and Right arrows to browse"
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        setHoveredCycleKey(null);
      }}
      onFocus={() => {
        isFocusedRef.current = true;
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          isFocusedRef.current = false;
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={handleWheel}
      className={cn(
        "film-negative-carrier relative w-full overflow-hidden select-none touch-pan-y",
        isDraggingUI ? "cursor-grabbing" : "cursor-grab",
        className,
      )}
    >
      {/* Seamless 3-cycle film strip track (top sprockets + tight 4px frames + bottom sprockets move as one celluloid roll) */}
      <div
        ref={trackRef}
        className="flex w-max flex-nowrap will-change-transform"
        style={{ gap: `${FRAME_GAP_PX}px` }}
      >
        {Array.from({ length: REPEAT_CYCLES }).map((_, cycleIdx) => {
          const isPrimaryCycle = cycleIdx === 0;
          return (
            <div
              key={cycleIdx}
              ref={isPrimaryCycle ? firstCycleRef : undefined}
              aria-hidden={cycleIdx > 0 ? true : undefined}
              className="flex flex-none flex-col"
            >
              {/* Top Film Negative Sprocket Perforations */}
              <div className="hidden sm:block">
                <SprocketRail count={sprocketCount} />
              </div>
              <div className="block sm:hidden">
                <SprocketRail count={sprocketCount} compact />
              </div>

              {/* Tightly Packed Film Negative Frames Row (Framer 4px gap, 4:3 frame aspect) */}
              <div
                className="flex flex-none flex-nowrap items-stretch"
                style={{ gap: `${FRAME_GAP_PX}px` }}
              >
                {films.map((film, idx) => {
                  const isActive = idx === activeIndex;
                  const cellKey = `${cycleIdx}-${film.id}`;
                  const isHoveredCell = hoveredCycleKey === cellKey;

                  return (
                    <button
                      key={cellKey}
                      type="button"
                      tabIndex={isPrimaryCycle ? 0 : -1}
                      aria-pressed={isPrimaryCycle ? isActive : undefined}
                      aria-label={
                        isPrimaryCycle
                          ? `${film.title} — ${film.formatTag}, ${film.year}. Press Enter to inspect or open film.`
                          : undefined
                      }
                      onMouseEnter={() => {
                        setHoveredCycleKey(cellKey);
                        onActiveChange(idx);
                      }}
                      onFocus={() => {
                        if (isPrimaryCycle) onActiveChange(idx);
                      }}
                      onKeyDown={(e) => {
                        if (isPrimaryCycle) handleCellKeyDown(e, idx);
                      }}
                      onClick={() => {
                        if (dragDidMoveRef.current) return;
                        if (isActive && onOpenFilm) {
                          onOpenFilm(film);
                        } else {
                          onActiveChange(idx);
                        }
                      }}
                      className={cn(
                        "group/cell relative h-[225px] w-[300px] sm:h-[296px] sm:w-[400px] lg:h-[315px] lg:w-[424px] shrink-0 overflow-hidden bg-black/45 text-left transition-[filter,box-shadow,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:z-20 cursor-pointer",
                        isActive || isHoveredCell
                          ? "brightness-105 contrast-[1.04] ring-1 ring-inset ring-paper/65"
                          : "brightness-[0.82] saturate-[0.9] hover:brightness-105 hover:saturate-100",
                      )}
                    >
                      <SmartImage
                        src={film.coverImage}
                        alt={isPrimaryCycle ? film.title : ""}
                        aspectRatio="fill"
                        className={cn(
                          "size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive || isHoveredCell
                            ? "scale-[1.03]"
                            : "scale-100 group-hover/cell:scale-[1.04]",
                        )}
                      />

                      {/* Subtle top/bottom vignette for crisp film edge-code legibility */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/78 via-black/10 to-black/35 transition-opacity duration-300"
                      />

                      {/* Active red cinema gate hairline along top edge */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-signal transition-opacity duration-300",
                          isActive ? "opacity-100" : "opacity-0",
                        )}
                      />

                      {/* Top film-frame index & aspect pill */}
                      <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                        <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-black/50 px-2 py-0.5 text-film-amber backdrop-blur-md">
                          <span>{film.filmCode}</span>
                          <span className="text-paper/45">•</span>
                          <span className="text-paper/85">
                            {film.aspectLabel}
                          </span>
                        </span>

                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] backdrop-blur-md transition-all duration-300",
                            isActive
                              ? "bg-signal text-white opacity-100"
                              : "bg-black/45 text-paper/80 opacity-0 group-hover/cell:opacity-100",
                          )}
                        >
                          <span>OPEN</span>
                          <ArrowUpRight className="size-3" />
                        </span>
                      </div>

                      {/* Bottom edge-code + title strip */}
                      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-film-amber/95 truncate">
                            {film.indexLabel} · {film.cameraSpec}
                          </span>
                          <span className="block font-display text-xl sm:text-2xl leading-none tracking-[-0.01em] text-paper truncate mt-0.5">
                            {film.title.toUpperCase()}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/75">
                          {film.year}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Film Negative Sprocket Perforations */}
              <div className="hidden sm:block">
                <SprocketRail count={sprocketCount} />
              </div>
              <div className="block sm:hidden">
                <SprocketRail count={sprocketCount} compact />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
