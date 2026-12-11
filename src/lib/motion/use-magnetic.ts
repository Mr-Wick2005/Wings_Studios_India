import { useCallback, type PointerEvent } from "react";
import { useMotionValue, useSpring, type MotionValue } from "motion/react";

import { useRichPointer } from "./use-motion-preferences";

/* ==========================================================================
   useMagnetic — restrained pointer pull for primary buttons and nav links.
   Displacement = offset-from-centre × strength, hard-clamped to ±maxOffset px
   and smoothed with the SPRING_MAGNET token. Inert on touch / coarse
   pointers and under prefers-reduced-motion.
   ========================================================================== */

/** Blueprint SPRING_MAGNET token. */
export const SPRING_MAGNET = { stiffness: 240, damping: 22, mass: 0.6 } as const;

export interface MagneticOptions {
  enabled?: boolean;
  /** Fraction of the pointer's offset from centre applied as pull. */
  strength?: number;
  /** Hard movement limit in px on each axis. */
  maxOffset?: number;
}

export interface MagneticBinding {
  x: MotionValue<number>;
  y: MotionValue<number>;
  active: boolean;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
}

export function useMagnetic({
  enabled = true,
  strength = 0.28,
  maxOffset = 10,
}: MagneticOptions = {}): MagneticBinding {
  const richPointer = useRichPointer();
  const active = enabled && richPointer;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_MAGNET);
  const y = useSpring(rawY, SPRING_MAGNET);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!active || event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-maxOffset, Math.min(maxOffset, value));
      rawX.set(clamp((event.clientX - (rect.left + rect.width / 2)) * strength));
      rawY.set(clamp((event.clientY - (rect.top + rect.height / 2)) * strength));
    },
    [active, maxOffset, strength, rawX, rawY],
  );

  const onPointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return { x, y, active, onPointerMove, onPointerLeave };
}
