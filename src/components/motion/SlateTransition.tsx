import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { getRouteSlateMeta } from "@/content";
import { useLenis } from "@/hooks/useLenis";
import {
  ensureGsapRegistered,
  killAllScrollTriggers,
} from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "./RouteTransitionContext";

/**
 * Signature Clapper/Slate Page Transition (Translucent Frosted Glass Slate):
 * 1. Immediately kills ALL ScrollTriggers (reverting pins cleanly) on route change
 *    and suspends new ScrollTrigger creation while the transition runs.
 * 2. Plays the full-screen frosted glass slate cover & reveal (or quick fade under reduced motion).
 * 3. On completion, unlocks scroll and increments `transitionEpoch` so all sections
 *    on the destination route cleanly recreate and refresh their ScrollTriggers.
 */
export function SlateTransition() {
  const location = useLocation();
  const { reducedMotion } = useMotionPreferences();
  const { lenis, stop, start } = useLenis();
  const { beginTransition, completeTransition } = useRouteTransition();

  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLSpanElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const isInitialRef = useRef(true);
  const takeCounterRef = useRef(1);

  const [slateState, setSlateState] = useState(() => ({
    scene: "01",
    take: 1,
    title: getRouteSlateMeta(location.pathname).title,
  }));

  // Step 1: Synchronously kill every ScrollTrigger BEFORE the incoming route paints
  useLayoutEffect(() => {
    if (isInitialRef.current) return;
    beginTransition();
    killAllScrollTriggers();
    stop();
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, beginTransition, stop]);

  // Step 2: Animate the slate cover and recreate ScrollTriggers after completion
  useEffect(() => {
    if (isInitialRef.current) {
      isInitialRef.current = false;
      return;
    }

    const panel = panelRef.current;
    const title = titleRef.current;
    const meta = metaRef.current;

    const finishTransition = () => {
      if (panel) {
        const { gsap } = ensureGsapRegistered();
        gsap.set(panel, { pointerEvents: "none", autoAlpha: 0 });
      }
      start();
      completeTransition();
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          lenis?.resize();
          const { ScrollTrigger } = ensureGsapRegistered();
          ScrollTrigger.refresh(true);
        });
      });
    };

    if (!panel || !title || !meta) {
      finishTransition();
      return;
    }

    const routeMeta = getRouteSlateMeta(location.pathname);
    takeCounterRef.current += 1;

    setSlateState({
      scene: String(takeCounterRef.current).padStart(2, "0"),
      take: 1,
      title: routeMeta.title,
    });

    const { gsap } = ensureGsapRegistered();

    if (reducedMotion) {
      const tl = gsap.timeline({
        onComplete: finishTransition,
      });
      tl.set(panel, { yPercent: 0, autoAlpha: 0, pointerEvents: "none" })
        .to(panel, { autoAlpha: 0.92, duration: 0.14, ease: "power1.out" })
        .to(panel, { autoAlpha: 0, duration: 0.18, ease: "power1.in" });
      return () => {
        tl.kill();
      };
    }

    const tl = gsap.timeline({
      onComplete: finishTransition,
    });

    tl.set(panel, {
      yPercent: 100,
      autoAlpha: 1,
      pointerEvents: "auto",
    })
      .set(title, { yPercent: 110 })
      .set(meta, { opacity: 0, y: 10 })
      .to(panel, {
        yPercent: 0,
        duration: 0.44,
        ease: "power3.inOut",
      })
      .to(
        meta,
        {
          opacity: 1,
          y: 0,
          duration: 0.24,
          ease: "expo.out",
        },
        "-=0.12",
      )
      .to(
        title,
        {
          yPercent: 0,
          duration: 0.38,
          ease: "expo.out",
        },
        "-=0.2",
      )
      .to({}, { duration: 0.28 })
      .to(panel, {
        yPercent: -100,
        duration: 0.44,
        ease: "power3.inOut",
      });

    return () => {
      tl.kill();
    };
  }, [location.pathname, reducedMotion, lenis, start, completeTransition]);

  return (
    <div
      ref={panelRef}
      aria-hidden="true"
      style={{ opacity: 0, pointerEvents: "none" }}
      className="fixed inset-0 z-slate flex flex-col items-center justify-center bg-black/62 backdrop-blur-2xl text-paper select-none"
    >
      {/* Subtle clapper stripe accent at very top edge */}
      <div className="clapper-stripes absolute top-0 left-0 right-0 h-3 opacity-80" />

      <div
        ref={metaRef}
        className="mb-4 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/80"
      >
        <span className="inline-block size-2 rounded-full bg-signal" />
        <span>
          SCENE {slateState.scene} | TAKE {slateState.take}
        </span>
      </div>

      <div className="overflow-hidden px-4 text-center">
        <span
          ref={titleRef}
          className="block font-display text-[clamp(4rem,13vw,12rem)] leading-[0.9] tracking-[-0.02em] text-paper text-glass-shadow"
        >
          {slateState.title}
        </span>
      </div>

      <div className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/75">
        WINGS STUDIOS INDIA · MUMBAI
      </div>
    </div>
  );
}
