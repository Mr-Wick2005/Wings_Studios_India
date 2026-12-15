import { useCallback, useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { SmartImage } from "@/components/ui/smart-image";
import { resolveVideoPosterUrl } from "@/lib/assets/manifest";
import { cn } from "@/lib/utils";

/* ==========================================================================
   CINEMA VIDEO PLAYER — Custom Studio Screening Player
   - Optional poster frame rendered via <SmartImage> AND native HTML `<video poster=...>`
     only when an explicit poster URL is supplied
   - `preload="metadata"` on every `<video>`
   - Custom Play/Pause, scrubbable timeline, live timecode, Mute/Unmute, Fullscreen
   - Automatically pauses via IntersectionObserver when scrolled off-screen
     or when the browser tab becomes hidden. Never autoplays with audio unprompted.
   ========================================================================== */

export interface CinemaVideoPlayerProps {
  src?: string | null;
  poster?: string | null;
  title: string;
  aspectRatio?: "16/9" | "2.39/1";
  autoPlayMuted?: boolean;
  startPlayingWithSound?: boolean;
  onClose?: () => void;
  className?: string;
}

function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CinemaVideoPlayer({
  src,
  poster,
  title,
  aspectRatio = "16/9",
  autoPlayMuted = false,
  startPlayingWithSound = false,
  className,
}: CinemaVideoPlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [hasStarted, setHasStarted] = useState(
    () => autoPlayMuted || startPlayingWithSound,
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(() => !startPlayingWithSound);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const cleanSrc = typeof src === "string" ? src.trim() : "";
  const resolvedPoster = resolveVideoPosterUrl(poster);

  // Start playback when explicitly launched by a user gesture (e.g. modal or inline reveal)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !cleanSrc || videoFailed) return;
    if (startPlayingWithSound) {
      video.muted = false;
      setMuted(false);
      setHasStarted(true);
      video.play().catch(() => {
        video.muted = true;
        setMuted(true);
        video.play().catch(() => setPlaying(false));
      });
    } else if (autoPlayMuted) {
      video.muted = true;
      setMuted(true);
      video.play().catch(() => setPlaying(false));
    }
  }, [cleanSrc, autoPlayMuted, startPlayingWithSound, videoFailed]);

  // Pause automatically when scrolled off-screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !cleanSrc) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cleanSrc]);

  // Pause when browser tab is backgrounded
  useEffect(() => {
    const handleVis = () => {
      if (document.visibilityState === "hidden") {
        videoRef.current?.pause();
      }
    };
    document.addEventListener("visibilitychange", handleVis);
    return () => document.removeEventListener("visibilitychange", handleVis);
  }, []);

  useEffect(() => {
    const handleFs = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFs);
    return () => document.removeEventListener("fullscreenchange", handleFs);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    if (video.paused) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setMuted(next);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const container = stageRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }, []);

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const nextTime = Number(e.target.value);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === " " || e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      toggleMute();
    } else if (e.key.toLowerCase() === "f") {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  if (!cleanSrc || videoFailed) {
    return (
      <MediaPlaceholder
        aspectRatio={aspectRatio}
        label="Master video stream unavailable"
        className={className}
      />
    );
  }

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      role="region"
      aria-label={`${title} video player`}
      onKeyDown={handleKeyDown}
      style={{ aspectRatio: aspectRatio.replace(":", "/") }}
      className={cn(
        "group relative w-full overflow-hidden bg-obsidian-deep select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal",
        className,
      )}
    >
      {/* Poster layer visible prior to first playback (only when an explicit poster exists) */}
      {!hasStarted && resolvedPoster && (
        <div className="pointer-events-none absolute inset-0 z-raised">
          <SmartImage
            src={resolvedPoster}
            alt={title}
            aspectRatio="fill"
            wrapperClassName="size-full"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-obsidian/45" />
        </div>
      )}

      <video
        ref={videoRef}
        src={cleanSrc}
        poster={resolvedPoster || undefined}
        muted={muted}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          setHasStarted(true);
        }}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onError={() => setVideoFailed(true)}
        className="size-full cursor-pointer object-cover"
      />

      {/* Center Play Overlay when paused */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          data-cursor="play"
          data-cursor-label="PLAY"
          className="absolute inset-0 z-raised flex items-center justify-center bg-obsidian/30 transition-colors duration-ui hover:bg-obsidian/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-signal"
        >
          <span className="flex size-16 sm:size-20 items-center justify-center rounded-full border border-foreground/35 bg-obsidian/85 text-foreground shadow-cinema backdrop-blur-sm transition-transform duration-ui ease-cinematic group-hover:scale-105 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <Play className="ml-0.5 size-6 sm:size-7 fill-current" />
          </span>
        </button>
      )}

      {/* Custom Cinema Control Bar */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-sticky flex flex-col gap-2.5 bg-gradient-to-t from-obsidian/95 via-obsidian/75 to-transparent px-4 pb-3.5 pt-8 transition-opacity duration-ui sm:px-6 sm:pb-4",
          playing
            ? "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
            : "opacity-100",
        )}
      >
        {/* Scrubbable Progress Track */}
        <div className="relative flex items-center">
          <div className="pointer-events-none h-1 w-full overflow-hidden bg-foreground/25">
            <div
              className="h-full bg-primary transition-[width] duration-75"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            aria-label="Seek video timeline"
            className="absolute inset-0 h-4 w-full cursor-pointer opacity-0 focus-visible:opacity-100"
          />
        </div>

        {/* Transport Controls & Monospace Timecode */}
        <div className="flex items-center justify-between gap-4 text-xs text-foreground">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause video" : "Play video"}
              className="inline-flex size-8 items-center justify-center rounded-xs border border-border bg-surface-1/85 text-foreground transition-colors hover:border-primary hover:text-signal-text cursor-pointer"
            >
              {playing ? (
                <Pause className="size-3.5 fill-current" />
              ) : (
                <Play className="ml-0.5 size-3.5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              className="inline-flex size-8 items-center justify-center rounded-xs border border-border bg-surface-1/85 text-foreground transition-colors hover:border-primary hover:text-signal-text cursor-pointer"
            >
              {muted ? (
                <VolumeX className="size-3.5" />
              ) : (
                <Volume2 className="size-3.5" />
              )}
            </button>

            <span className="font-mono text-[11px] tracking-[0.12em] text-paper/85">
              {formatTimecode(currentTime)}{" "}
              <span className="text-paper/65">/</span>{" "}
              {formatTimecode(duration)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[10px] tracking-[0.16em] text-paper/75 uppercase sm:inline">
              {title}
            </span>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="inline-flex size-8 items-center justify-center rounded-xs border border-border bg-surface-1/85 text-foreground transition-colors hover:border-primary hover:text-signal-text cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="size-3.5" />
              ) : (
                <Maximize2 className="size-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
