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
              02 // {content["home.showreel.eyebrow"] || "Studio Showreel"}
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
              RUNTIME {showreel.duration} · {showreel.year} · MUMBAI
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
                <Button variant="ghost" size="sm" onClick={onOpenModal}>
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
                  className="pointer-events-none absolute inset-0 size-full object-cover opacity-90 transition-opacity duration-ui"
                />
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/35 to-obsidian/25 transition-opacity duration-ui group-hover:opacity-75" />

              <div className="pointer-events-none absolute inset-x-6 top-5 hidden items-center justify-between font-mono text-[11px] tracking-[0.18em] text-ink-secondary/80 uppercase sm:flex">
                <span>REC // WINGS STUDIOS SHOWREEL</span>
                <span>24 FPS · STEREO MASTER</span>
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <span className="flex size-20 sm:size-24 items-center justify-center rounded-full border border-foreground/35 bg-obsidian/80 text-foreground shadow-cinema backdrop-blur-sm transition-all duration-ui ease-cinematic group-hover:scale-105 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                  <Play className="ml-1 size-7 sm:size-8 fill-current" />
                </span>
                <span className="font-mono text-xs tracking-[0.2em] text-foreground uppercase">
                  Play Studio Showreel · {showreel.duration}
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-6 bottom-5 hidden items-end justify-between gap-6 sm:flex">
                <p className="max-w-xl font-sans text-sm text-ink-secondary">
                  {showreel.caption}
                </p>
                <span className="font-mono text-[11px] tracking-[0.16em] text-primary uppercase">
                  Click for Audio &amp; Controls
                </span>
              </div>
            </button>
          )}
        </div>
      </Container>
    </section>
  );
}
