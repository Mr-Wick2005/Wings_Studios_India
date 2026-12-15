import { useEffect, useRef, useState } from "react";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";

const FPS = 24;
const FRAME_MS = 1000 / FPS;

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, "0");
}

export function formatTimecodeFromFrames(totalFrames: number): string {
  const safe = Math.max(0, Math.floor(totalFrames));
  const frames = safe % FPS;
  const totalSeconds = Math.floor(safe / FPS);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60) % 24;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}:${pad2(frames)}`;
}

/**
 * Live 24 fps SMPTE timecode driven by requestAnimationFrame (frames 00–23).
 * Pass an optional initial offset in seconds so different slates feel distinct.
 */
export function useTimecode(offsetSeconds = 7356): string {
  const { reducedMotion } = useMotionPreferences();
  const baseFramesRef = useRef(Math.floor(offsetSeconds * FPS));
  const [timecode, setTimecode] = useState(() =>
    formatTimecodeFromFrames(baseFramesRef.current),
  );

  useEffect(() => {
    baseFramesRef.current = Math.floor(offsetSeconds * FPS);
    setTimecode(formatTimecodeFromFrames(baseFramesRef.current));

    if (reducedMotion || typeof window === "undefined") {
      return;
    }

    let rafId = 0;
    const startTs = performance.now();
    let lastFrameIdx = -1;

    const loop = (now: number) => {
      const elapsedFrames = Math.floor((now - startTs) / FRAME_MS);
      if (elapsedFrames !== lastFrameIdx) {
        lastFrameIdx = elapsedFrames;
        setTimecode(
          formatTimecodeFromFrames(baseFramesRef.current + elapsedFrames),
        );
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [offsetSeconds, reducedMotion]);

  return timecode;
}

/**
 * Live local Mumbai (IST) HH:MM clock for the End Credits footer.
 */
export function useCityClock(timeZone = "Asia/Kolkata"): string {
  const formatNow = () => {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone,
      }).format(new Date());
    } catch {
      const d = new Date();
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }
  };

  const [clock, setClock] = useState<string>(formatNow);

  useEffect(() => {
    setClock(formatNow());
    const id = window.setInterval(() => setClock(formatNow()), 15_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return clock;
}
