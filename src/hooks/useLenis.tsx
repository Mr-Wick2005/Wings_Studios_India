import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";

import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";

interface LenisContextValue {
  lenis: Lenis | null;
  scrollTo: (
    target: number | string | HTMLElement,
    options?: { duration?: number; offset?: number; immediate?: boolean },
  ) => void;
  scrollToTop: (duration?: number) => void;
  stop: () => void;
  start: () => void;
}

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  scrollTo: () => {},
  scrollToTop: () => {},
  stop: () => {},
  start: () => {},
});

/**
 * Resolves the accurate scroll Y coordinate for an element even when GSAP
 * ScrollTrigger pin-spacers exist at or above the target.
 */
export function resolvePinSafeScrollTop(
  element: HTMLElement,
  offset = 0,
): number {
  const { ScrollTrigger } = ensureGsapRegistered();
  const triggers = ScrollTrigger.getAll();

  // If the target element itself is pinned (or lives inside a pinned trigger),
  // jump cleanly to that trigger's calibrated `start` position.
  for (const st of triggers) {
    const trig = st.trigger;
    if (
      trig instanceof HTMLElement &&
      (trig === element || (st.pin && trig.contains(element)))
    ) {
      return Math.max(0, Math.round(st.start + offset));
    }
  }

  const rect = element.getBoundingClientRect();
  return Math.max(0, Math.round(rect.top + window.scrollY + offset));
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const { reducedMotion } = useMotionPreferences();
  const lenisRef = useRef<Lenis | null>(null);
  const [lenisState, setLenisState] = useState<Lenis | null>(null);

  useEffect(() => {
    const { gsap, ScrollTrigger } = ensureGsapRegistered();

    if (reducedMotion || typeof window === "undefined") {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      setLenisState(null);
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenisRef.current = lenis;
    setLenisState(lenis);

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger measurements once self-hosted fonts finish loading
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) {
        lenis.resize();
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      setLenisState(null);
    };
  }, [reducedMotion]);

  const scrollTo = useCallback(
    (
      target: number | string | HTMLElement,
      options?: { duration?: number; offset?: number; immediate?: boolean },
    ) => {
      const offset = options?.offset ?? 0;
      const immediate = options?.immediate ?? false;
      const duration = options?.duration ?? 1.15;

      let resolvedY: number | null = null;
      if (typeof target === "number") {
        resolvedY = Math.max(0, target + offset);
      } else {
        const el =
          typeof target === "string"
            ? document.querySelector<HTMLElement>(target)
            : target;
        if (el) {
          resolvedY = resolvePinSafeScrollTop(el, offset);
        }
      }

      if (resolvedY === null) return;

      const instance = lenisRef.current;
      if (instance) {
        instance.scrollTo(resolvedY, {
          duration,
          immediate,
        });
        return;
      }

      window.scrollTo({
        top: resolvedY,
        behavior: immediate ? "instant" : "smooth",
      });
    },
    [],
  );

  const scrollToTop = useCallback(
    (duration = 1.2) => {
      scrollTo(0, { duration });
    },
    [scrollTo],
  );

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return (
    <LenisContext.Provider
      value={{
        lenis: lenisState,
        scrollTo,
        scrollToTop,
        stop,
        start,
      }}
    >
      {children}
    </LenisContext.Provider>
  );
}

export function useLenis() {
  return useContext(LenisContext);
}
