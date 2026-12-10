import { useEffect, type RefObject } from "react";

import { loadGsap } from "./gsap";
import { REDUCED_MOTION_QUERY } from "./use-motion-preferences";

/* ==========================================================================
   useScrollReveals — the ONE shared GSAP ScrollTrigger reveal setup.
   Mounted once per page by <PageTransition>, scoped to that page's DOM and
   fully reverted on unmount (route change) via gsap.context().

   - Opt in with `data-reveal` (every <Section> has it by default).
   - Only elements below the fold are hidden, so above-the-fold content never
     flashes or waits on JS; if GSAP fails to load nothing is ever hidden.
   - Late content (async data) is picked up via a MutationObserver, and
     ScrollTrigger positions are refreshed when the page height changes.
   - Skipped entirely under prefers-reduced-motion.
   ========================================================================== */

const REVEAL_SELECTOR = "[data-reveal]";
const FOLD_RATIO = 0.92;

function debounce(fn: () => void, ms: number) {
  let timer = 0;
  const run = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(fn, ms);
  };
  run.cancel = () => window.clearTimeout(timer);
  return run;
}

export function useScrollReveals(scopeRef: RefObject<HTMLElement>): void {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (disposed) return;

        const seen = new WeakSet<Element>();
        const ctx = gsap.context(() => undefined, scope);

        const register = () =>
          ctx.add(() => {
            const fresh = gsap.utils
              .toArray<HTMLElement>(REVEAL_SELECTOR, scope)
              .filter((element) => !seen.has(element));
            if (fresh.length === 0) return;
            fresh.forEach((element) => seen.add(element));

            const fold = window.innerHeight * FOLD_RATIO;
            const belowFold = fresh.filter((element) => element.getBoundingClientRect().top > fold);
            if (belowFold.length === 0) return;

            gsap.set(belowFold, { autoAlpha: 0, y: 28 });
            ScrollTrigger.batch(belowFold, {
              start: "top 90%",
              once: true,
              batchMax: 6, // 6 × 75ms stagger caps total delay at 450ms
              onEnter: (batch) =>
                gsap.to(batch, {
                  autoAlpha: 1,
                  y: 0,
                  duration: 0.78,
                  ease: "expo.out",
                  stagger: 0.075,
                  overwrite: true,
                  clearProps: "transform",
                }),
            });
          });

        register();

        const scheduleRegister = debounce(register, 80);
        const scheduleRefresh = debounce(() => ScrollTrigger.refresh(), 160);
        const mutations = new MutationObserver(scheduleRegister);
        mutations.observe(scope, { childList: true, subtree: true });
        const resizes = new ResizeObserver(scheduleRefresh);
        resizes.observe(scope);

        teardown = () => {
          scheduleRegister.cancel();
          scheduleRefresh.cancel();
          mutations.disconnect();
          resizes.disconnect();
          ctx.revert(); // kills triggers + restores inline styles
        };
      })
      .catch(() => {
        // Reveals are progressive enhancement; content stays visible.
      });

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [scopeRef]);
}
