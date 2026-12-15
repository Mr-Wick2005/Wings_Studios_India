import { useEffect, useRef, useState } from "react";
import { Maximize2, Play, X } from "lucide-react";

import { CinemaVideoPlayer } from "@/components/blocks/CinemaVideoPlayer";
import { Button, Container, SmartImage } from "@/components/ui";
import { useRichPointer } from "@/lib/motion/use-motion-preferences";
import type { Showreel, SiteContent } from "@/types/content";

interface ShowreelSectionProps {
  showreel: Showreel;
  content: SiteContent;
  onOpenModal?: () => void;
}

export function ShowreelSection({
  showreel,
  content,
  onOpenModal,
}: ShowreelSectionProps) {
  const [inlineActive, setInlineActive] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const richPointer = useRichPointer();

  const hasDirectVideo = Boolean(
    showreel.videoUrl && /\.(mp4|webm|m4v|mov)(\?.*)?$/i.test(showreel.videoUrl),
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const vid = previewVideoRef.current;
    if (!vid || inlineActive) return;
    if (hovered && inView && richPointer) {
      vid.play().catch(() => undefined);
    } else {
      vid.pause();
    }
  }, [hovered, inView, richPointer, inlineActive]);

  return (
    <section
      aria-labelledby="home-showreel-heading"
      className="relative border-b border-border bg-surface-1 py-16 sm:py-24 lg:py-28"
    >
      <Container size="wide" className="flex flex-col gap-8 lg:gap-10">
        {/* Editorial Header Bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              02 // {content["home.showreel.eyebrow"] || "Motion Reel"}
            </span>
            <h2
              id="home-showreel-heading"
              className="font-display text-editorial-chapter font-semibold text-foreground"
            >
              {content["home.showreel.headline"] || "Selected Frames in Motion"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs tracking-[0.14em] text-ink-muted uppercase">
              {showreel.duration} · {showreel.year}
            </span>
            {inlineActive ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInlineActive(false)}
              >
                <X />
                Close Screening
              </Button>
            ) : (
              onOpenModal && (
                <Button variant="outline" size="sm" onClick={onOpenModal}>
                  <Maximize2 />
                  Theater View
                </Button>
              )
            )}
          </div>
        </div>

        {/* Full-Bleed Cinema Screening Stage */}
        <div
          ref={stageRef}
          className="relative w-full overflow-hidden border border-border bg-obsidian-deep shadow-cinema"
        >
          {inlineActive ? (
            <CinemaVideoPlayer
              src={showreel.videoUrl}
              poster={showreel.posterUrl}
              title={showreel.title}
              aspectRatio="16/9"
              startPlayingWithSound
            />
          ) : (
            <button
              type="button"
              onClick={() => setInlineActive(true)}
              onPointerEnter={() => setHovered(true)}
              onPointerLeave={() => setHovered(false)}
              aria-label={`Play ${showreel.title} (${showreel.duration})`}
              data-cursor="media"
              data-cursor-label="Play Reel"
              className="group relative block aspect-video lg:aspect-[21/9] w-full overflow-hidden text-left outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <SmartImage
                src={showreel.posterUrl}
                alt={showreel.title}
                aspectRatio="fill"
                wrapperClassName="size-full"
                className="size-full object-cover transition-transform duration-editorial ease-cinematic group-hover:scale-[1.025]"
              />

              {/* Mount preview video lazily on hover so dual <video> range streams never collide */}
              {richPointer && hasDirectVideo && hovered && (
                <video
                  ref={previewVideoRef}
                  src={showreel.videoUrl}
                  muted
                  loop
                  autoPlay
                  playsInline
                  aria-hidden="true"
                  tabIndex={-1}
                  className="pointer-events-none absolute inset-0 size-full object-cover opacity-95 transition-opacity duration-ui"
                />
              )}

              {/* Subtle bottom gradient scrim — keeps artwork bright and clear */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/70 via-obsidian/15 to-transparent transition-opacity duration-ui group-hover:opacity-60" />

              {/* Center Cinema Play Button */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <span className="flex size-18 sm:size-22 items-center justify-center rounded-full border border-foreground/45 bg-obsidian/70 text-foreground shadow-cinema backdrop-blur-md transition-all duration-ui ease-cinematic group-hover:scale-108 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <Play className="ml-1 size-7 sm:size-8 fill-current" />
                </span>
                <span className="font-mono text-xs tracking-[0.2em] text-foreground/90 uppercase drop-shadow">
                  Play Showreel
                </span>
              </div>

              {showreel.caption && (
                <div className="pointer-events-none absolute inset-x-6 bottom-5 hidden items-end justify-between gap-6 sm:flex">
                  <p className="max-w-xl font-sans text-sm text-foreground/85 drop-shadow">
                    {showreel.caption}
                  </p>
                </div>
              )}
            </button>
          )}
        </div>
      </Container>
    </section>
  );
}
