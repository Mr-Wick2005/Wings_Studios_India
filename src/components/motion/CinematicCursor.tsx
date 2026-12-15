import { useEffect, useRef, useState } from "react";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";

/**
 * Part 1 Cursor:
 * - Preserves default system cursor everywhere
 * - Over [data-cursor="drag"] strips: native grab/grabbing hand via CSS
 * - Over [data-cursor="play"] video/preview tiles: small circular PLAY follower
 *   that trails smoothly via requestAnimationFrame lerp (0.15).
 */
export function CinematicCursor() {
  const { reducedMotion, isFinePointer } = useMotionPreferences();
  const followerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState("PLAY");

  useEffect(() => {
    if (reducedMotion || !isFinePointer || typeof window === "undefined") {
      return;
    }

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let isActive = false;

    const tick = () => {
      curX += (targetX - curX) * 0.15;
      curY += (targetY - curY) * 0.15;
      if (followerRef.current) {
        followerRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      if (
        isActive ||
        Math.abs(targetX - curX) > 0.5 ||
        Math.abs(targetY - curY) > 0.5
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor="play"]',
      );

      if (el) {
        if (!isActive) {
          curX = targetX;
          curY = targetY;
          isActive = true;
          setVisible(true);
        }
        setLabel(el.dataset.cursorLabel || "PLAY");
      } else if (isActive) {
        isActive = false;
        setVisible(false);
      }

      if (!rafId && isActive) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onLeave = () => {
      isActive = false;
      setVisible(false);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, isFinePointer]);

  if (reducedMotion || !isFinePointer) return null;

  return (
    <div
      ref={followerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-cursor flex size-[74px] items-center justify-center rounded-full border border-signal bg-signal/95 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-[0_12px_32px_rgba(214,42,47,0.45)] transition-opacity duration-200 will-change-transform ${
        visible ? "opacity-100 scale-100" : "opacity-0 scale-90"
      }`}
    >
      <span className="inline-flex items-center gap-1">
        <span className="text-[8px]">▶</span>
        {label}
      </span>
    </div>
  );
}
