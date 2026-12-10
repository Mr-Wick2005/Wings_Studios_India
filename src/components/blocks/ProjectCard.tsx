import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import type { Project } from "@/types/content";
import { Card, SmartImage, Tag } from "@/components/ui";
import { useRichPointer } from "@/lib/motion/use-motion-preferences";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  aspectRatio?: "16/9" | "4/5" | "2.39/1";
  priority?: boolean;
  className?: string;
}

/** Only self-hosted/direct files can preview inline (not YouTube/Vimeo pages). */
const DIRECT_VIDEO = /\.(mp4|webm|m4v|mov)(\?.*)?$/i;

function getPreviewVideo(project: Project): string | null {
  return project.videoUrl && DIRECT_VIDEO.test(project.videoUrl) ? project.videoUrl : null;
}

/* --------------------------------------------------------------------------
   Hover preview: rendered only when a direct video exists and the visitor has
   a fine pointer with motion allowed. The <video> element is mounted lazily on
   first hover (preload none until then), plays muted while hovered, and is
   force-paused whenever the card leaves the viewport or the tab is hidden.
   -------------------------------------------------------------------------- */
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
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.15,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const shouldPlay = hovered && onScreen && document.visibilityState === "visible";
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
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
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
  aspectRatio = "16/9",
  priority = false,
  className,
}: ProjectCardProps) {
  const richPointer = useRichPointer();
  const previewSrc = richPointer ? getPreviewVideo(project) : null;
  const preview = useHoverPreview(previewSrc);

  const imageSrc =
    aspectRatio === "4/5" && project.portraitImage
      ? project.portraitImage
      : project.cardImage ?? project.coverImage;

  const imageAlt =
    project.cardImageAlt ||
    project.coverImageAlt ||
    `${project.title} — ${project.categoryLabel}`;

  return (
    <Card
      variant="interactive"
      className={cn("group overflow-hidden gap-0 p-0", className)}
    >
      <Link
        to={`/work/${project.slug}`}
        data-cursor="project"
        data-cursor-label="View"
        onPointerEnter={previewSrc ? preview.onEnter : undefined}
        onPointerLeave={previewSrc ? preview.onLeave : undefined}
        className="flex h-full flex-col outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div ref={preview.containerRef} className="relative overflow-hidden border-b border-border">
          <SmartImage
            src={imageSrc}
            alt={imageAlt}
            aspectRatio={aspectRatio}
            priority={priority}
            placeholderLabel="Project frame coming soon"
            className="transition-transform duration-reveal ease-cinematic group-hover:scale-[1.03]"
          />
          {previewSrc && preview.armed && (
            <video
              ref={preview.videoRef}
              src={previewSrc}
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
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent opacity-60 transition-opacity duration-ui group-hover:opacity-40" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <Tag
              variant="gold"
              className="bg-obsidian/88 text-gold-300 border-border-strong backdrop-blur-xs"
            >
              {project.categoryLabel}
            </Tag>
            {project.duration && (
              <Tag
                variant="muted"
                mono
                className="bg-obsidian/88 text-ink-primary border-border backdrop-blur-xs"
              >
                {project.duration}
              </Tag>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.015em] text-foreground transition-colors duration-micro group-hover:text-primary">
                {project.title}
              </h3>
              <ArrowUpRight
                aria-hidden="true"
                className="size-5 shrink-0 text-ink-muted transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              />
            </div>

            {project.overview && (
              <p className="font-sans text-sm leading-relaxed text-ink-secondary line-clamp-2">
                {project.overview}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 font-sans text-xs text-ink-muted">
            <span className="truncate">{project.client}</span>
            <span className="font-mono">{project.year}</span>
          </div>
        </div>
      </Link>
    </Card>
  );
}
