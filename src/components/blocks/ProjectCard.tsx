import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import type { Project } from "@/types/content";
import { SmartImage } from "@/components/ui/smart-image";
import { resolveVideoPosterUrl } from "@/lib/assets/manifest";
import { useRichPointer } from "@/lib/motion/use-motion-preferences";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  aspectRatio?: "16/9" | "4/5" | "2.39/1" | "native";
  index?: number;
  priority?: boolean;
  className?: string;
}

const DIRECT_VIDEO = /\.(mp4|webm|m4v|mov)(\?.*)?$/i;

function getPreviewVideo(project: Project): string | null {
  return project.videoUrl && DIRECT_VIDEO.test(project.videoUrl)
    ? project.videoUrl
    : null;
}

function useHoverPreview(src: string | null) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!src || !element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const shouldPlay =
      hovered && onScreen && document.visibilityState === "visible";
    if (shouldPlay) {
      video.play().catch(() => setPlaying(false));
    } else {
      video.pause();
    }
  }, [hovered, onScreen, armed]);

  useEffect(() => {
    if (!armed) return;
    const pauseWhenHidden = () => {
      if (document.visibilityState === "hidden") videoRef.current?.pause();
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () =>
      document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [armed]);

  return {
    containerRef,
    videoRef,
    armed,
    playing,
    setPlaying,
    onEnter: () => {
      setArmed(true);
      setHovered(true);
    },
    onLeave: () => setHovered(false),
  };
}

export function ProjectCard({
  project,
  aspectRatio = "native",
  index,
  priority = false,
  className,
}: ProjectCardProps) {
  const richPointer = useRichPointer();
  const previewSrc = richPointer ? getPreviewVideo(project) : null;
  const preview = useHoverPreview(previewSrc);

  const imageSrc =
    aspectRatio === "4/5" && project.portraitImage
      ? project.portraitImage
      : project.cardImage || project.coverImage;

  const imageAlt =
    project.cardImageAlt ||
    project.coverImageAlt ||
    `${project.title} — ${project.categoryLabel}`;

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link
        to={`/work/${project.slug}`}
        data-cursor="project"
        data-cursor-label="View"
        onPointerEnter={previewSrc ? preview.onEnter : undefined}
        onPointerLeave={previewSrc ? preview.onLeave : undefined}
        onFocus={previewSrc ? preview.onEnter : undefined}
        onBlur={previewSrc ? preview.onLeave : undefined}
        className="flex flex-col gap-5 rounded-[2px]"
      >
        <div
          ref={preview.containerRef}
          className="relative overflow-hidden border border-border bg-surface-1"
        >
          <SmartImage
            src={imageSrc}
            alt={imageAlt}
            aspectRatio={aspectRatio}
            priority={priority}
            placeholderLabel="Archive plate reserved"
            className="transition-transform duration-editorial ease-cinematic group-hover:scale-[1.03]"
          />
          {previewSrc && preview.armed && (
            <video
              ref={preview.videoRef}
              src={previewSrc}
              poster={resolveVideoPosterUrl(imageSrc) || undefined}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => preview.setPlaying(true)}
              onPause={() => preview.setPlaying(false)}
              className={cn(
                "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-ui ease-cinematic",
                preview.playing ? "opacity-100" : "opacity-0",
              )}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent opacity-60 transition-opacity duration-ui group-hover:opacity-25" />

          {project.duration && (
            <span className="pointer-events-none absolute bottom-3 left-3 border border-border bg-obsidian/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-ink-secondary uppercase backdrop-blur-xs">
              {project.duration}
            </span>
          )}
        </div>

        {/* Unboxed Editorial Campaign Metadata */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4 font-mono text-xs tracking-[0.15em] text-ink-muted uppercase">
            <span>
              {typeof index === "number"
                ? `${String(index + 1).padStart(2, "0")} // `
                : ""}
              <span className="text-signal-text">{project.categoryLabel}</span>
            </span>
            <span>{project.year}</span>
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground transition-colors duration-micro group-hover:text-signal-text">
              {project.title}
            </h3>
            <span className="inline-flex shrink-0 items-center gap-1 font-sans text-xs font-medium text-ink-secondary transition-colors group-hover:text-signal-text">
              <span>Inspect</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </div>

          {project.overview && (
            <p className="max-w-[58ch] font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
              {project.overview}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
