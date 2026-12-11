/* ==========================================================================
   Shared scalar helpers for the hero optical world.
   Pure functions only — safe to call inside useFrame without allocations.
   ========================================================================== */

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Hermite-smoothed 0→1 ramp of `p` across [start, end]. */
export function smoothRange(p: number, start: number, end: number): number {
  const t = clamp01((p - start) / (end - start));
  return t * t * (3 - 2 * t);
}

/** Frame-rate independent exponential damping toward `target`. */
export function damp(
  current: number,
  target: number,
  lambda: number,
  delta: number,
): number {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

/** Deterministic PRNG (mulberry32) so procedural layouts are stable per mount. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* --------------------------------------------------------------------------
   Optical bench layout constants shared by every object so beams, particles
   and neural paths agree on where the glass and the cinema gate sit.
   -------------------------------------------------------------------------- */
export const OPTICS = {
  rearZ: -0.9,
  frontZ: 0.95,
  gateZ: 2.2,
  gateWidth: 2.5,
  /** 2.39:1 widescreen gate. */
  gateHeight: 2.5 / 2.39,
} as const;
