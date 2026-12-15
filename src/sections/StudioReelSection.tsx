import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import { useLenis } from "@/hooks/useLenis";
import { resolveVideoPosterUrl } from "@/lib/assets/manifest";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  CinemaButton,
  SectionLabel,
  TimecodeText,
} from "@/components/cinema";
import { CinemaVideoPlayer } from "@/components/blocks/CinemaVideoPlayer";

interface StudioReelSectionProps {
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

interface StudioReelLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Standalone fullscreen Showreel Lightbox modal — allows the Hero CTA to launch
 * the showreel cleanly without rendering an inline Studio Reel section.
 */
export function StudioReelLightbox({
  open,
  onOpenChange,
}: StudioReelLightboxProps) {
  const { cms } = useSiteContext();
  const { reel } = cms;
  const { stop, start } = useLenis();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const posterUrl = resolveVideoPosterUrl(reel.posterUrl);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      stop();
      const raf = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onOpenChange(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKey);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      start();
    }
    return undefined;
  }, [open, onOpenChange, stop, start]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Wings Studios India Showreel Player"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-modal flex items-center justify-center bg-black/75 p-4 sm:p-8 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative flex w-full max-w-6xl flex-col overflow-hidden rounded-[8px] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/16 px-5 py-3.5">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/90">
                <span className="size-2 rounded-full bg-signal animate-rec-pulse" />
                <span>{reel.title}</span>
                <span className="hidden sm:inline text-paper/75">
                  · {reel.duration}
                </span>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close showreel player"
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-white/[0.06] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper transition-colors hover:border-signal hover:bg-signal cursor-pointer"
              >
                <span>ESC</span>
                <X className="size-3.5" />
              </button>
            </div>

            <CinemaVideoPlayer
              src={reel.videoUrl}
              poster={posterUrl || undefined}
              title={reel.title}
              aspectRatio="16/9"
              startPlayingWithSound
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Studio Reel / Video Section (Frosted Crystal Glass Slide) — 100% live-editable via /admin
 * Lightbox modal renders outside the blurred section so `position: fixed` covers 100% viewport.
 */
export function StudioReelSection({
  externalOpen,
  onExternalOpenChange,
}: StudioReelSectionProps) {
  const { cms } = useSiteContext();
  const { reel } = cms;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const { stop, start } = useLenis();

  const [internalOpen, setInternalOpen] = useState(false);
  const [cueIndex, setCueIndex] = useState(0);
  const [dashProgress, setDashProgress] = useState(0);
  const [videoArmed, setVideoArmed] = useState(false);
  const [sectionInView, setSectionInView] = useState(false);

  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onExternalOpenChange?.(next);
  };

  const sectionRef = useRef<HTMLElement | null>(null);
  const frameWrapRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const cues =
    reel.subtitles.length > 0
      ? reel.subtitles
      : [{ timecode: "00:00:00:00", text: reel.title }];
  const activeCue = cues[cueIndex % cues.length] ?? cues[0];
  const DASH_COUNT = 8;
  const posterUrl = resolveVideoPosterUrl(reel.posterUrl);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const armObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVideoArmed(true);
          armObserver.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    armObserver.observe(section);

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        setSectionInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.15 },
    );
    viewObserver.observe(section);

    return () => {
      armObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const video = previewVideoRef.current;
    if (!video || !videoArmed) return;
    if (!reducedMotion && sectionInView && !isOpen) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [videoArmed, sectionInView, reducedMotion, isOpen]);

  useEffect(() => {
    if (reducedMotion || !sectionInView) return;
    const stepMs = 400;
    const id = window.setInterval(() => {
      setDashProgress((prev) => {
        if (prev + 1 >= DASH_COUNT) {
          setCueIndex((c) => (c + 1) % cues.length);
          return 0;
        }
        return prev + 1;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [cues.length, reducedMotion, sectionInView]);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameWrapRef.current;
    const inner = mediaInnerRef.current;
    if (!section || !frame || !inner || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        frame,
        { width: "74%" },
        {
          width: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "top 18%",
            scrub: 0.7,
          },
        },
      );

      gsap.fromTo(
        inner,
        { scale: 1.12 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "top 15%",
            scrub: 0.7,
          },
        },
      );
    });

    return () => mm.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch]);

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      stop();
      const raf = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKey);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      start();
      triggerBtnRef.current?.focus();
    }
    return undefined;
  }, [isOpen, stop, start]);

  return (
    <>
      <section
        id="reel"
        ref={sectionRef}
        aria-label="Wings Studios India Showreel"
        className="surface-paper scroll-mt-20 relative py-20 sm:py-28 lg:py-32"
      >
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-16 px-5 sm:px-10 lg:px-14">
          <div className="flex w-full justify-center">
            <div ref={frameWrapRef} className="w-full">
              <motion.button
                ref={triggerBtnRef}
                type="button"
                layoutId="studio-reel-cinema-frame"
                onClick={() => setOpen(true)}
                data-cursor="play"
                data-cursor-label="REEL"
                aria-label="Play Studio Showreel in fullscreen"
                className="glass-panel group relative block w-full overflow-hidden rounded-[16px] sm:rounded-[22px] p-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal cursor-pointer"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] sm:rounded-[16px] bg-black/40">
                  <div
                    ref={mediaInnerRef}
                    className="size-full will-change-transform"
                  >
                    <video
                      ref={previewVideoRef}
                      src={videoArmed ? reel.videoUrl : undefined}
                      poster={posterUrl || undefined}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="size-full object-cover"
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 45%, rgba(10,10,14,0.1) 0%, rgba(10,10,14,0.58) 100%)",
                    }}
                  />

                  <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/95">
                    <span className="glass-chip inline-flex items-center gap-2 rounded-[2px] px-2.5 py-1">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-signal animate-rec-pulse"
                      />
                      REC · {reel.hudLabel}
                    </span>
                    <span className="glass-chip rounded-[2px] px-2.5 py-1 tabular-nums">
                      <TimecodeText offsetSeconds={114} /> · {reel.duration}
                    </span>
                  </div>

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="flex size-16 sm:size-20 items-center justify-center rounded-full border border-white/45 bg-white/12 text-paper backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:border-signal group-hover:bg-signal group-focus-visible:scale-110 group-focus-visible:border-signal group-focus-visible:bg-signal">
                      <svg
                        width="16"
                        height="18"
                        viewBox="0 0 16 18"
                        fill="none"
                        aria-hidden="true"
                        className="translate-x-0.5"
                      >
                        <path
                          d="M1.5 1.5L14.5 9L1.5 16.5V1.5Z"
                          fill="currentColor"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 sm:bottom-7 sm:left-8 sm:right-8 flex flex-col items-center gap-2.5 text-center">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeCue.timecode + activeCue.text}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{
                          duration: 0.35,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="flex flex-col items-center gap-1 rounded-[4px] border border-white/18 bg-black/55 px-4 py-2 backdrop-blur-xl"
                      >
                        <span className="font-mono text-[10px] tracking-[0.16em] text-paper/80 tabular-nums">
                          {activeCue.timecode}
                        </span>
                        <p className="font-sans text-sm sm:text-base md:text-lg font-medium text-subtitle-gold drop-shadow-sm">
                          {activeCue.text}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div aria-hidden="true" className="flex items-center gap-1.5">
                      {Array.from({ length: DASH_COUNT }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-[3px] w-4 sm:w-5 rounded-[1px] transition-colors duration-200 ${
                            i <= dashProgress ? "bg-signal" : "bg-paper/35"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.button>
            </div>
          </div>

          <div className="glass-panel grid gap-8 rounded-[6px] p-6 sm:p-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <SectionLabel label={reel.sectionLabel} tone="ink" />
            </div>

            <div className="lg:col-span-8 flex flex-col items-start gap-7">
              <p className="font-sans text-xl sm:text-2xl leading-[1.45] text-paper text-glass-shadow max-w-[56ch]">
                {reel.studioParagraph}
              </p>

              <CinemaButton
                to={reel.ctaTo || "/about"}
                variant="ghost-dark"
                size="md"
                icon="arrow"
              >
                {reel.ctaLabel}
              </CinemaButton>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Wings Studios India Showreel Player"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-modal flex items-center justify-center bg-black/75 p-4 sm:p-8 backdrop-blur-2xl"
          >
            <motion.div
              layoutId="studio-reel-cinema-frame"
              onClick={(e) => e.stopPropagation()}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel-strong relative flex w-full max-w-6xl flex-col overflow-hidden rounded-[8px] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/16 px-5 py-3.5">
                <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/90">
                  <span className="size-2 rounded-full bg-signal animate-rec-pulse" />
                  <span>{reel.title}</span>
                  <span className="hidden sm:inline text-paper/75">
                    · {reel.duration}
                  </span>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close showreel player"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-white/[0.06] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper transition-colors hover:border-signal hover:bg-signal cursor-pointer"
                >
                  <span>ESC</span>
                  <X className="size-3.5" />
                </button>
              </div>

              <CinemaVideoPlayer
                src={reel.videoUrl}
                poster={posterUrl || undefined}
                title={reel.title}
                aspectRatio="16/9"
                startPlayingWithSound
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
