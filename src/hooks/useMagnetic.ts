import { useEffect, type RefObject } from "react";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";

/**
 * Subtle magnetic cursor pull (Part 2: max 8px toward cursor).
 * Active only on desktop fine-pointer devices with reduced-motion disabled.
 */
export function useMagnetic<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { enabled = true, maxOffset = 8 }: { enabled?: boolean; maxOffset?: number } = {},
) {
  const { reducedMotion, isFinePointer } = useMotionPreferences();

  useEffect(() => {
    const node = ref.current;
    if (!enabled || reducedMotion || !isFinePointer || !node) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let active = false;

    const animate = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (
        active ||
        Math.abs(targetX - currentX) > 0.08 ||
        Math.abs(targetY - currentY) > 0.08
      ) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        node.style.transform = "";
        rafId = 0;
      }
    };

    const handleMove = (e: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      targetX = Math.max(-1, Math.min(1, relX)) * maxOffset;
      targetY = Math.max(-1, Math.min(1, relY)) * maxOffset;
      active = true;
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
      active = false;
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    node.addEventListener("mousemove", handleMove);
    node.addEventListener("mouseleave", handleLeave);

    return () => {
      node.removeEventListener("mousemove", handleMove);
      node.removeEventListener("mouseleave", handleLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      node.style.transform = "";
    };
  }, [ref, enabled, maxOffset, reducedMotion, isFinePointer]);
}
