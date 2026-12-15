/* ==========================================================================
   GSAP & PLUGINS — SINGLE REGISTERED INSTANCE
   Registers only the plugins actively used by Wings Studios India:
   ScrollTrigger, SplitText, ScrambleTextPlugin, Draggable, and InertiaPlugin.
   ========================================================================== */

import {
  gsap,
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  Draggable,
  InertiaPlugin,
} from "gsap/all";

let registered = false;

export function ensureGsapRegistered() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(
      ScrollTrigger,
      SplitText,
      ScrambleTextPlugin,
      Draggable,
      InertiaPlugin,
    );
    gsap.defaults({
      ease: "expo.out",
    });
    registered = true;
  }
  return {
    gsap,
    ScrollTrigger,
    SplitText,
    ScrambleTextPlugin,
    Draggable,
    InertiaPlugin,
  };
}

/**
 * Kills every active ScrollTrigger instance (reverting pin spacers cleanly)
 * and clears cached scroll positions prior to a route transition.
 */
export function killAllScrollTriggers() {
  if (typeof window === "undefined") return;
  const { ScrollTrigger: ST } = ensureGsapRegistered();
  ST.getAll().forEach((trigger) => trigger.kill(true));
  ST.clearScrollMemory();
}

export interface GsapModules {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
}

export async function loadGsap(): Promise<GsapModules> {
  const mods = ensureGsapRegistered();
  return { gsap: mods.gsap, ScrollTrigger: mods.ScrollTrigger };
}

export {
  gsap,
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  Draggable,
  InertiaPlugin,
};
