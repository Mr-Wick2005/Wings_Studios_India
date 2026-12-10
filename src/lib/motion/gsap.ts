/* ==========================================================================
   Lazy GSAP loader — single shared promise so every consumer (hero scroll
   choreography, scroll reveals) downloads GSAP + ScrollTrigger exactly once
   and keeps it out of the main chunk.
   ========================================================================== */

import type { gsap as GsapInstance } from "gsap";
import type { ScrollTrigger as ScrollTriggerClass } from "gsap/ScrollTrigger";

export interface GsapModules {
  gsap: typeof GsapInstance;
  ScrollTrigger: typeof ScrollTriggerClass;
}

let pending: Promise<GsapModules> | null = null;

export function loadGsap(): Promise<GsapModules> {
  if (!pending) {
    pending = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        gsapModule.gsap.registerPlugin(scrollTriggerModule.ScrollTrigger);
        return { gsap: gsapModule.gsap, ScrollTrigger: scrollTriggerModule.ScrollTrigger };
      },
    );
    // Allow a retry on the next call if the chunk failed to load (e.g. offline).
    pending.catch(() => {
      pending = null;
    });
  }
  return pending;
}
