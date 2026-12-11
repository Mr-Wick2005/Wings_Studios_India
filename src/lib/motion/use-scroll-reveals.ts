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

const REVEAL_SELECTOR =
  '[data-reveal], main section:not(:first-child) h2, main section article, main section [data-slot="smart-image"]';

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
            for (const entry of entries) {
              if (entry.isIntersecting && entry.target instanceof HTMLElement) {
                observer.unobserve(entry.target);
                const element = entry.target;
                const reveal = element.dataset.reveal;
                const isMedia = element.dataset.slot === "smart-image";
                const isArticle = element.tagName === "ARTICLE";
                const articleIndex = isArticle
                  ? Array.from(scope.querySelectorAll("article")).indexOf(element)
                  : 0;

                if (isMedia || reveal === "media") {
                  gsap.fromTo(
                    element,
                    { clipPath: "inset(0 0 100% 0)", scale: 1.035 },
                    {
                      clipPath: "inset(0 0 0% 0)",
                      scale: 1,
                      duration: 1.05,
                      ease: "power4.out",
                      overwrite: true,
                      clearProps: "clipPath,transform",
                    },
                  );
                  continue;
                }

                const explicitX =
                  reveal === "slide-left"
                    ? -64
                    : reveal === "slide-right"
                      ? 64
                      : isArticle
                        ? articleIndex % 2 === 0
                          ? -36
                          : 36
                        : 0;

                gsap.fromTo(
                  element,
                  { x: explicitX, y: explicitX ? 0 : 30, opacity: 0 },
                  {
                    x: 0,
                    y: 0,
                    opacity: 1,
                    duration: explicitX ? 0.95 : 0.8,
                    ease: "power4.out",
                    overwrite: true,
                    clearProps: "opacity,transform",
                  },
                );
              }
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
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
