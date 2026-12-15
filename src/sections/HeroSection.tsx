import { useEffect, useRef } from "react";

import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaButton, ViewfinderBracket } from "@/components/cinema";

interface HeroSectionProps {
  onWatchReel: () => void;
}

/**
 * Transparent Glassmorphic Cinema Hero:
 * - Floats directly above the global looping About/Studio Reel background video
 * - Clean editorial display headline, studio manifesto, and primary CTAs
 */
export function HeroSection({ onWatchReel }: HeroSectionProps) {
  const { cms } = useSiteContext();
  const { hero } = cms;
  const { reducedMotion, isFinePointer } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();

  const sectionRef = useRef<HTMLElement | null>(null);
  const bracketLeftRef = useRef<HTMLDivElement | null>(null);
  const bracketRightRef = useRef<HTMLDivElement | null>(null);
  const letterboxTopRef = useRef<HTMLDivElement | null>(null);
  const letterboxBottomRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);

  // Initial load sequence: translucent glass shutters -> SplitText headline lines
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || isTransitioning) return;
    const { gsap, SplitText } = ensureGsapRegistered();

    if (reducedMotion) {
      if (letterboxTopRef.current)
        letterboxTopRef.current.style.display = "none";
      if (letterboxBottomRef.current)
        letterboxBottomRef.current.style.display = "none";
      return;
    }

    let cancelled = false;
    let split: SplitText | null = null;
    let ctx: ReturnType<typeof gsap.context> | null = null;

    const runIntro = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        tl.fromTo(
          [letterboxTopRef.current, letterboxBottomRef.current],
          { scaleY: 1 },
          { scaleY: 0, duration: 0.7, ease: "power3.inOut" },
          0,
        );

        if (headlineRef.current) {
          split = SplitText.create(headlineRef.current, {
            type: "lines",
            mask: "lines",
          });
          tl.fromTo(
            split.lines,
            { yPercent: 108 },
            { yPercent: 0, duration: 0.9, stagger: 0.07 },
            0.18,
          );
        }
      }, section);
    };

    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(runIntro);
    } else {
      runIntro();
    }

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, [reducedMotion, isTransitioning, transitionEpoch]);

  // Mouse parallax on floating viewfinder brackets
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || !isFinePointer) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const tick = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;

      if (bracketLeftRef.current) {
        bracketLeftRef.current.style.transform = `translate3d(${(cx * 24).toFixed(2)}px, ${(cy * 24).toFixed(2)}px, 0)`;
      }
      if (bracketRightRef.current) {
        bracketRightRef.current.style.transform = `translate3d(${(cx * -20).toFixed(2)}px, ${(cy * 18).toFixed(2)}px, 0)`;
      }

      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    section.addEventListener("mousemove", onMove, { passive: true });
    section.addEventListener("mouseleave", onLeave);
    return () => {
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, isFinePointer]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Wings Studios India Hero Showcase"
      className="surface-clear relative flex min-h-screen min-h-[100svh] w-full flex-col justify-end overflow-hidden border-b border-white/14 pt-24 sm:pt-28 pb-12 sm:pb-16 lg:pb-20"
    >
      {/* Translucent frosted letterbox reveal shutters */}
      <div
        ref={letterboxTopRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 z-30 h-[9svh] origin-top bg-black/55 backdrop-blur-xl"
      />
      <div
        ref={letterboxBottomRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 h-[9svh] origin-bottom bg-black/55 backdrop-blur-xl"
      />

      {/* Floating Viewfinder Brackets (desktop) */}
      <div
        ref={bracketLeftRef}
        className="pointer-events-none absolute left-[18%] top-[24%] z-10 hidden lg:block will-change-transform"
      >
        <ViewfinderBracket offsetSeconds={3920} tag="IRIS T2.0" />
      </div>
      <div
        ref={bracketRightRef}
        className="pointer-events-none absolute right-[16%] top-[22%] z-10 hidden xl:block will-change-transform"
      >
        <ViewfinderBracket offsetSeconds={8140} tag="24.00 FPS" />
      </div>

      {/* Bottom-Left Editorial Stage: Display Headline + Manifesto + CTAs */}
      <div className="relative z-10 mx-auto w-full max-w-[96rem] px-5 pt-16 sm:px-10 lg:px-14">
        <div className="flex max-w-4xl flex-col items-start gap-6">
          <h1 ref={headlineRef} className="type-display-hero text-paper">
            {hero.headlinePrefix}
            <span className="text-signal">{hero.headlineAccent}</span>
            {hero.headlinePunctuation}
          </h1>

          <p className="type-body max-w-[48ch] text-paper/90 text-glass-shadow">
            {hero.subcopy}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <CinemaButton
              variant="red"
              size="lg"
              magnetic
              icon="play"
              onClick={onWatchReel}
            >
              {hero.primaryCta}
            </CinemaButton>

            <CinemaButton
              to="/contact"
              variant="ghost-dark"
              size="lg"
              magnetic
              icon="arrow"
            >
              {hero.secondaryCta}
            </CinemaButton>
          </div>
        </div>
      </div>
    </section>
  );
}
