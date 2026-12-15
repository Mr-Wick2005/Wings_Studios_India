import { useEffect, type RefObject } from "react";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";

export interface UseRevealOptions {
  /** Split lines with mask slide-up (default: true). Set false for simple block reveal. */
  splitLines?: boolean;
  /** Delay before animation starts (seconds). */
  delay?: number;
  /** Animation duration (seconds). Global spec: 0.9–1.4s. */
  duration?: number;
  /** Line stagger (seconds). Global spec: 0.08s. */
  stagger?: number;
  /** Trigger immediately on mount rather than waiting for ScrollTrigger. */
  immediate?: boolean;
  /** ScrollTrigger start position. */
  start?: string;
}

/**
 * Global line-by-line mask slide-up reveal (GSAP SplitText + ScrollTrigger).
 * - Waits for `document.fonts.ready` so SplitText never calculates lines before Anton loads.
 * - Suspends during route transitions and recreates cleanly after `SlateTransition` completes.
 * - Automatically degrades to a fast opacity fade under `prefers-reduced-motion`.
 */
export function useReveal(
  ref: RefObject<HTMLElement | null>,
  options: UseRevealOptions = {},
) {
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const {
    splitLines = true,
    delay = 0,
    duration = 1.05,
    stagger = 0.08,
    immediate = false,
    start = "top 86%",
  } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined" || isTransitioning) return;

    const { gsap, SplitText, ScrollTrigger } = ensureGsapRegistered();
    let cancelled = false;
    let split: SplitText | null = null;
    let ctx: ReturnType<typeof gsap.context> | null = null;

    const init = () => {
      if (cancelled || !ref.current) return;

      if (reducedMotion) {
        ctx = gsap.context(() => {
          gsap.fromTo(
            el,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.3,
              delay,
              ease: "power1.out",
              scrollTrigger: immediate
                ? undefined
                : { trigger: el, start, once: true },
            },
          );
        }, el);
        return;
      }

      ctx = gsap.context(() => {
        if (splitLines) {
          split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: false,
          });

          gsap.fromTo(
            split.lines,
            { yPercent: 112, opacity: 0.001 },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              delay,
              stagger,
              ease: "expo.out",
              clearProps: "transform",
              scrollTrigger: immediate
                ? undefined
                : { trigger: el, start, once: true },
            },
          );
        } else {
          gsap.fromTo(
            el,
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration,
              delay,
              ease: "expo.out",
              clearProps: "transform",
              scrollTrigger: immediate
                ? undefined
                : { trigger: el, start, once: true },
            },
          );
        }
      }, el);

      if (!immediate) {
        ScrollTrigger.refresh();
      }
    };

    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(init);
    } else {
      init();
    }

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, [
    ref,
    reducedMotion,
    isTransitioning,
    transitionEpoch,
    splitLines,
    delay,
    duration,
    stagger,
    immediate,
    start,
  ]);
}
