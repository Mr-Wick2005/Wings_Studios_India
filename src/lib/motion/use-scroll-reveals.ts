import { useEffect, type RefObject } from "react";

import { loadGsap } from "./gsap";
import { REDUCED_MOTION_QUERY } from "./use-motion-preferences";

/* ==========================================================================
   useScrollReveals — IntersectionObserver-driven GSAP editorial reveals.
   - Uses native IntersectionObserver instead of ScrollTrigger.batch so async
     CMS hydration and sticky hero runways never strand headings at low opacity.
   - Elements remain 100% legible (`opacity: 1`) by default and execute a crisp
     upward settle (`y: 16 -> 0`) as they enter the viewport.
   ========================================================================== */

const REVEAL_SELECTOR = "[data-reveal], section h2, section article";

export function useScrollReveals(scopeRef: RefObject<HTMLElement>): void {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    loadGsap()
      .then(({ gsap }) => {
        if (disposed) return;

        const seen = new WeakSet<Element>();
        const observer = new IntersectionObserver(
          (entries) => {
            const entering: HTMLElement[] = [];
            for (const entry of entries) {
              if (entry.isIntersecting && entry.target instanceof HTMLElement) {
                observer.unobserve(entry.target);
                entering.push(entry.target);
              }
            }
            if (entering.length > 0) {
              gsap.fromTo(
                entering,
                { y: 16, opacity: 0.35 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.52,
                  ease: "power3.out",
                  stagger: 0.045,
                  overwrite: true,
                  clearProps: "opacity,transform",
                },
              );
            }
          },
          { rootMargin: "0px 0px -4% 0px", threshold: 0.04 },
        );

        const scan = () => {
          const fold = window.innerHeight * 0.96;
          const candidates = scope.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
          candidates.forEach((el) => {
            if (seen.has(el)) return;
            seen.add(el);
            if (el.getBoundingClientRect().top > fold) {
              observer.observe(el);
            }
          });
        };

        scan();
        const mutations = new MutationObserver(scan);
        mutations.observe(scope, { childList: true, subtree: true });

        teardown = () => {
          mutations.disconnect();
          observer.disconnect();
        };
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [scopeRef]);
}
