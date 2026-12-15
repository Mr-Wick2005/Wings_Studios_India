import { useMemo, useSyncExternalStore } from "react";

/* ==========================================================================
   Live media-query preferences shared by cursor, magnetic and reveal logic.
   Re-render only when a preference actually flips (e.g. OS reduced-motion
   toggled, mouse plugged into a tablet).
   ========================================================================== */

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** A precise, hover-capable primary pointer (mouse / trackpad / pen). */
export const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeTo(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}

export function useMediaQuery(query: string): boolean {
  const subscribe = useMemo(() => subscribeTo(query), [query]);
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}

/** True only for fine, hover-capable pointers with motion allowed. */
export function useRichPointer(): boolean {
  const fine = useMediaQuery(FINE_POINTER_QUERY);
  const reduced = usePrefersReducedMotion();
  return fine && !reduced;
}

/** Unified motion-preferences tuple used by cinema sections & hooks. */
export function useMotionPreferences(): {
  reducedMotion: boolean;
  isFinePointer: boolean;
} {
  const reducedMotion = usePrefersReducedMotion();
  const isFinePointer = useMediaQuery(FINE_POINTER_QUERY);
  return { reducedMotion, isFinePointer };
}
