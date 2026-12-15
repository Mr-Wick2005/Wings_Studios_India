import { useEffect, useRef } from "react";

import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";

interface GlobalVideoBackdropProps {
  videoUrl: string;
}

/**
 * Persistent Full-Viewport Cinema Background Video
 * Plays the Studio Reel background video directly over the dark obsidian canvas
 * with zero intermediate poster flash. Respects `prefers-reduced-motion` and tab visibility.
 */
export function GlobalVideoBackdrop({ videoUrl }: GlobalVideoBackdropProps) {
  const { reducedMotion } = useMotionPreferences();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncPlayback = () => {
      if (reducedMotion || document.visibilityState === "hidden") {
        video.pause();
      } else {
        video.play().catch(() => undefined);
      }
    };

    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [reducedMotion, videoUrl]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-[100lvh] w-full overflow-hidden bg-[#050608]"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        autoPlay={!reducedMotion}
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={(e) => {
          if (!reducedMotion && document.visibilityState !== "hidden") {
            e.currentTarget.play().catch(() => undefined);
          }
        }}
        className="size-full object-cover object-center scale-[1.03] brightness-[0.88] contrast-[1.05] saturate-[1.08]"
      />

      {/* Balanced translucent cinema veil — keeps video vivid while preserving WCAG text legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6, 7, 10, 0.36) 0%, rgba(6, 7, 10, 0.22) 48%, rgba(6, 7, 10, 0.44) 100%)",
        }}
      />

      {/* Subtle warm edge vignette so floating glass panes catch depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, transparent 42%, rgba(4, 5, 8, 0.52) 100%)",
        }}
      />
    </div>
  );
}
