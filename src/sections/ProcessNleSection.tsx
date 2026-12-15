import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useLenis } from "@/hooks/useLenis";
import { formatTimecodeFromFrames } from "@/hooks/useTimecode";
import { ensureGsapRegistered, type ScrollTrigger } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaHeadline, SectionLabel } from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

const TOTAL_TIMELINE_FRAMES = 24 * 450; // 07:30 @ 24fps
const RULER_TICKS = [
  "00:00",
  "01:27",
  "02:55",
  "04:18",
  "05:32",
  "06:40",
  "07:30",
];

const WAVE_A1 = Array.from({ length: 76 }, (_, i) => {
  const v = Math.abs(Math.sin(i * 0.65) * 0.65 + Math.cos(i * 1.4) * 0.35);
  return Math.max(18, Math.round(v * 92));
});
const WAVE_A2 = Array.from({ length: 76 }, (_, i) => {
  const v = Math.abs(Math.cos(i * 0.42) * 0.6 + Math.sin(i * 1.1) * 0.4);
  return Math.max(22, Math.round(v * 86));
});

/**
 * Process as a Video-Editing NLE Timeline (Frosted Crystal Glass Slide + Smoked Glass NLE Console)
 */
export function ProcessNleSection() {
  const { cms } = useSiteContext();
  const stages = cms.processStages;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const { scrollTo } = useLenis();
  const [progress, setProgress] = useState(0.08);
  const [isDragging, setIsDragging] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const tracksAreaRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const clipBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeStageIndex = useMemo(() => {
    const pct = progress * 100;
    const idx = stages.findIndex(
      (s) => pct >= s.startPct && pct <= s.startPct + s.widthPct,
    );
    return idx === -1 ? Math.max(0, stages.length - 1) : idx;
  }, [progress, stages]);

  const activeStage = stages[activeStageIndex] ?? stages[0];
  const playheadTimecode = formatTimecodeFromFrames(
    Math.round(progress * TOTAL_TIMELINE_FRAMES),
  );

  const selectStage = useCallback(
    (idx: number, syncPinScroll = true) => {
      const clamped = Math.max(0, Math.min(stages.length - 1, idx));
      const stage = stages[clamped];
      if (!stage) return;
      const ratio = (stage.startPct + stage.widthPct / 2) / 100;
      setProgress(ratio);

      const st = triggerRef.current;
      if (syncPinScroll && st && st.end > st.start) {
        const targetY = Math.round(st.start + (st.end - st.start) * ratio);
        scrollTo(targetY, { duration: 0.4 });
      }
    },
    [stages, scrollTo],
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || isTransitioning) {
      triggerRef.current = null;
      return;
    }

    const { gsap, ScrollTrigger } = ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px) and (min-height: 600px)", () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=1700",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });

      triggerRef.current = trigger;

      return () => {
        triggerRef.current = null;
        trigger.kill(true);
      };
    });

    return () => {
      triggerRef.current = null;
      mm.revert();
    };
  }, [reducedMotion, isTransitioning, transitionEpoch, stages.length]);

  const scrubFromClientX = useCallback((clientX: number) => {
    const area = tracksAreaRef.current;
    if (!area) return;
    const rect = area.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    setProgress(Math.max(0, Math.min(1, ratio)));
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => scrubFromClientX(e.clientX);
    const onUp = () => setIsDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [isDragging, scrubFromClientX]);

  const handleClipKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = Math.min(stages.length - 1, idx + 1);
      selectStage(next, true);
      clipBtnRefs.current[next]?.focus({ preventScroll: true });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = Math.max(0, idx - 1);
      selectStage(prev, true);
      clipBtnRefs.current[prev]?.focus({ preventScroll: true });
    }
  };

  if (!activeStage) return null;

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-label="Production Pipeline NLE Timeline"
      className="surface-paper scroll-mt-20 relative flex min-h-screen min-h-[100svh] flex-col justify-center py-12 md:py-5 lg:py-6"
    >
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-5 md:gap-4 lg:gap-5 px-5 sm:px-10 lg:px-14">
        <div className="grid gap-3 md:grid-cols-12 md:items-end md:gap-6">
          <div className="md:col-span-8 flex flex-col gap-2">
            <SectionLabel
              label={
                cms.content["home.process.eyebrow"] || "PRODUCTION PIPELINE"
              }
              tone="ink"
            />
            <CinemaHeadline
              as="h2"
              size="lg"
              prefix="FROM TREATMENT TO FINAL "
              accent="CUT"
              className="text-paper"
            />
          </div>

          <div className="md:col-span-4 md:pb-1">
            <p className="font-sans text-sm lg:text-[15px] leading-snug text-paper/85 text-glass-shadow max-w-[40ch] md:ml-auto">
              {cms.content["home.process.subcopy"] ||
                "Every Wings Studios India production moves through locked editorial gates—scrub the timeline, select a clip, or drag the red playhead to inspect each phase."}
            </p>
          </div>
        </div>

        {/* Translucent Smoked Glass NLE Suite */}
        <div className="glass-panel-strong overflow-hidden rounded-[8px] text-paper">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/14 bg-white/[0.05] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/85">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-paper">
                <span className="size-2 rounded-full bg-signal animate-rec-pulse" />
                PROGRAM MONITOR
              </span>
              <span className="hidden sm:inline text-paper/75">
                WINGS_MASTER_SEQ_24FPS.DRP
              </span>
            </div>
            <div className="flex items-center gap-4 tabular-nums">
              <span className="text-signal-text font-medium">
                {playheadTimecode}
              </span>
              <span className="hidden sm:inline text-paper/80">
                3840×2160 · REC.709
              </span>
            </div>
          </div>

          <div className="grid gap-4 border-b border-white/14 p-4 sm:p-5 md:grid-cols-12 md:items-center lg:gap-6">
            <div className="md:col-span-5 relative w-full overflow-hidden rounded-[4px] border border-white/20 bg-black/45 aspect-[16/9] md:max-h-[clamp(170px,31svh,290px)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStage.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="size-full"
                >
                  <SmartImage
                    src={activeStage.imageUrl}
                    alt={activeStage.title}
                    aspectRatio="fill"
                    className="size-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute top-3 left-3 rounded-[2px] bg-black/65 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/90 backdrop-blur-sm">
                PROGRAM
              </div>
              <div className="pointer-events-none absolute bottom-3 right-3 rounded-[2px] bg-black/65 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-subtitle-gold tabular-nums backdrop-blur-sm">
                {playheadTimecode}
              </div>
            </div>

            <div
              className="md:col-span-7 flex flex-col gap-2.5 md:pl-2 lg:pl-4 md:min-h-[clamp(170px,31svh,290px)] md:justify-center"
              aria-live="polite"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStage.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-2.5 lg:gap-3"
                >
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="text-signal-text font-medium">
                      {activeStage.index}
                    </span>
                    <span aria-hidden="true" className="text-paper/55">
                      ·
                    </span>
                    <span className="text-paper/85">
                      {activeStage.timelineRange}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl lg:text-[2.5rem] xl:text-5xl leading-[0.94] text-paper text-glass-shadow">
                    {activeStage.title}
                  </h3>

                  <p className="font-sans text-sm lg:text-[15px] leading-relaxed text-paper/85 max-w-[54ch]">
                    {activeStage.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-0.5">
                    {activeStage.deliverables.map((item) => (
                      <span
                        key={item}
                        className="rounded-[2px] border border-white/20 bg-white/[0.08] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-paper/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex md:hidden gap-2 overflow-x-auto border-b border-white/14 px-4 py-3 no-scrollbar strip-touch-scroll">
            {stages.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                aria-pressed={idx === activeStageIndex}
                onClick={() => selectStage(idx, false)}
                className={cn(
                  "shrink-0 rounded-[2px] border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer",
                  idx === activeStageIndex
                    ? "border-signal bg-signal text-white"
                    : "border-white/22 bg-white/[0.07] text-paper/85",
                )}
              >
                0{idx + 1} · {stage.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-[52px_1fr] sm:grid-cols-[72px_1fr] bg-black/30">
            <div className="flex flex-col border-r border-white/14 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/80 select-none">
              <div className="h-7 border-b border-white/12 flex items-center justify-center text-[9px]">
                TC
              </div>
              <div className="h-8 border-b border-white/12 flex items-center justify-center text-purple-200">
                V2
              </div>
              <div className="h-12 border-b border-white/12 flex items-center justify-center text-paper font-medium">
                V1
              </div>
              <div className="h-7 lg:h-8 border-b border-white/12 flex items-center justify-center text-emerald-300">
                A1
              </div>
              <div className="h-7 lg:h-8 flex items-center justify-center text-emerald-300">
                A2
              </div>
            </div>

            <div
              ref={tracksAreaRef}
              onPointerDown={(e) => {
                setIsDragging(true);
                scrubFromClientX(e.clientX);
              }}
              data-cursor="drag"
              className="relative select-none overflow-hidden touch-none"
            >
              <div className="relative flex h-7 items-end justify-between border-b border-white/12 bg-white/[0.04] px-2 pb-1 font-mono text-[9px] tracking-[0.1em] text-paper/80 tabular-nums">
                {RULER_TICKS.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>

              <div
                aria-hidden="true"
                className="relative h-8 border-b border-white/12 bg-white/[0.02]"
              >
                {stages.map((stage, idx) => (
                  <div
                    key={`${stage.id}-v2`}
                    style={{
                      left: `${stage.startPct + 0.5}%`,
                      width: `${stage.widthPct - 1}%`,
                    }}
                    className={cn(
                      "absolute top-1 bottom-1 flex items-center overflow-hidden rounded-[2px] bg-[#5B3587]/85 px-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white backdrop-blur-sm",
                      idx === activeStageIndex && "ring-1 ring-white/90",
                    )}
                  >
                    <span className="truncate">{stage.v2Title}</span>
                  </div>
                ))}
              </div>

              <div
                role="group"
                aria-label="Production pipeline stages — use Left and Right arrows to inspect"
                className="relative h-12 border-b border-white/12 bg-black/20"
              >
                {stages.map((stage, idx) => {
                  const isActive = idx === activeStageIndex;
                  return (
                    <button
                      key={stage.id}
                      ref={(node) => {
                        clipBtnRefs.current[idx] = node;
                      }}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`Stage 0${idx + 1}: ${stage.label} (${stage.timelineRange})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectStage(idx, true);
                      }}
                      onFocus={() => selectStage(idx, true)}
                      onKeyDown={(e) => handleClipKeyDown(e, idx)}
                      style={{
                        left: `${stage.startPct + 0.35}%`,
                        width: `${stage.widthPct - 0.7}%`,
                        backgroundColor: stage.clipColor,
                      }}
                      className={cn(
                        "absolute top-1 bottom-1 flex flex-col justify-between overflow-hidden rounded-[2px] px-2 py-1 text-left transition-[filter,box-shadow] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal focus-visible:z-20",
                        isActive
                          ? "ring-2 ring-white brightness-110 z-10 shadow-md"
                          : "opacity-85 hover:opacity-100",
                      )}
                    >
                      <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-white/95">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-white truncate">
                        {stage.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                aria-hidden="true"
                className="relative flex h-7 lg:h-8 items-center gap-[2px] border-b border-white/12 bg-emerald-950/25 px-1"
              >
                {WAVE_A1.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${h}%`,
                      animationDelay: `${(i % 7) * 0.22}s`,
                    }}
                    className="animate-wave-bar flex-1 rounded-[1px] bg-emerald-400/70"
                  />
                ))}
              </div>

              <div
                aria-hidden="true"
                className="relative flex h-7 lg:h-8 items-center gap-[2px] bg-emerald-950/18 px-1"
              >
                {WAVE_A2.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${h}%`,
                      animationDelay: `${(i % 5) * 0.3}s`,
                    }}
                    className="animate-wave-bar flex-1 rounded-[1px] bg-emerald-300/55"
                  />
                ))}
              </div>

              <div
                aria-hidden="true"
                style={{ left: `${progress * 100}%` }}
                className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] -translate-x-1/2 bg-signal shadow-[0_0_12px_rgba(214,42,47,0.85)]"
              >
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 border-x-[6px] border-t-[9px] border-x-transparent border-t-signal" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
