import { useEffect, useRef } from "react";

import { formatTimecodeFromFrames } from "@/hooks/useTimecode";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { cn } from "@/lib/utils";

const FPS = 24;
const FRAME_MS = 1000 / FPS;

interface TimecodeTextProps {
  offsetSeconds?: number;
  className?: string;
}

/**
 * Ref-driven 24fps SMPTE timecode readout.
 * Updates textContent directly on the DOM node (0 React re-renders per second)
 * and pauses automatically when off-screen or when the browser tab is hidden.
 */
export function TimecodeText({
  offsetSeconds = 7356,
  className,
}: TimecodeTextProps) {
  const { reducedMotion } = useMotionPreferences();
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const initialText = formatTimecodeFromFrames(Math.floor(offsetSeconds * FPS));

  useEffect(() => {
    const node = spanRef.current;
    if (!node) return;

    const baseFrames = Math.floor(offsetSeconds * FPS);
    node.textContent = formatTimecodeFromFrames(baseFrames);

    if (reducedMotion || typeof window === "undefined") {
      return;
    }

    let rafId = 0;
    let inView = true;
    let tabVisible = document.visibilityState !== "hidden";
    const startTs = performance.now();
    let lastFrameIdx = -1;

    const tick = (now: number) => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }
      const elapsedFrames = Math.floor((now - startTs) / FRAME_MS);
      if (elapsedFrames !== lastFrameIdx) {
        lastFrameIdx = elapsedFrames;
        node.textContent = formatTimecodeFromFrames(baseFrames + elapsedFrames);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (inView && tabVisible) {
        if (!rafId) rafId = window.requestAnimationFrame(tick);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0 },
    );
    io.observe(node);

    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    syncLoop();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [offsetSeconds, reducedMotion]);

  return (
    <span ref={spanRef} className={cn("tabular-nums", className)}>
      {initialText}
    </span>
  );
}
