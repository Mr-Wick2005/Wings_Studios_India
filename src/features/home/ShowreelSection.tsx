import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { Container, Section, SmartImage } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Showreel, SiteContent } from "@/types/content";

interface ShowreelSectionProps {
  showreel: Showreel;
  content: SiteContent;
}

const FRAMES = [
  {
    src: "/assets/generated/soundstage-wide.png",
    label: "Principal photography",
    timecode: "01:04:12",
    position: "Soundstage / Mumbai",
  },
  {
    src: "/assets/generated/contact-sheet-source.png",
    label: "Camera, light, action",
    timecode: "02:18:07",
    position: "Unit diary / Exterior",
  },
  {
    src: "/assets/generated/previs-desk.png",
    label: "Previsualisation",
    timecode: "03:11:24",
    position: "Treatment room / Look-dev",
  },
  {
    src: "/assets/generated/post-suite.png",
    label: "Final colour",
    timecode: "04:22:16",
    position: "Post suite / Mastering",
  },
] as const;

export function ShowreelSection({ showreel, content }: ShowreelSectionProps) {
  const [active, setActive] = useState(0);
  const frame = FRAMES[active] ?? FRAMES[0];

  return (
    <Section
      aria-labelledby="home-showreel-heading"
      spacing="md"
      tone="elevated"
      divider="bottom"
    >
      <Container size="wide" className="layout-grid">
        <div className="flex flex-col gap-8 lg:col-span-4">
          <div className="flex flex-col gap-4">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              02 // Production notebook
            </span>
            <h2
              id="home-showreel-heading"
              className="max-w-[10ch] font-display text-editorial-chapter font-semibold text-foreground"
            >
              Frames from the floor.
            </h2>
            <p className="max-w-[42ch] font-sans text-base leading-relaxed text-ink-secondary">
              {content["home.showreel.headline"] || showreel.title} becomes a
              still-image field note: camera, crew, previsualisation, and final
              colour without autoplay or decorative playback.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-px border border-border bg-border">
            <div className="bg-obsidian p-4">
              <span className="block font-mono text-xs tracking-[0.16em] text-ink-muted uppercase">
                Archive
              </span>
              <span className="mt-1 block font-display text-lg text-foreground">
                {showreel.year}
              </span>
            </div>
            <div className="bg-obsidian p-4">
              <span className="block font-mono text-xs tracking-[0.16em] text-ink-muted uppercase">
                Selected plates
              </span>
              <span className="mt-1 block font-display text-lg text-foreground">
                04 / 24
              </span>
            </div>
          </div>
        </div>

        <div data-reveal="slide-right" className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <div className="film-frame relative aspect-[16/10] overflow-hidden border border-border bg-obsidian-deep">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={frame.src}
                initial={{ opacity: 0, scale: 1.025 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <SmartImage
                  src={frame.src}
                  alt={frame.label}
                  aspectRatio="fill"
                  wrapperClassName="size-full"
                  className="size-full object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 z-raised flex items-end justify-between gap-4 bg-gradient-to-t from-obsidian via-obsidian/55 to-transparent p-5 sm:p-7">
              <div>
                <p className="font-display text-xl font-medium text-foreground sm:text-2xl">
                  {frame.label}
                </p>
                <p className="mt-1 font-mono text-xs tracking-[0.14em] text-ink-secondary uppercase">
                  {frame.position}
                </p>
              </div>
              <span className="font-mono text-xs tracking-[0.12em] text-primary">
                TC {frame.timecode}
              </span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Select a production notebook frame"
            className="grid grid-cols-4 gap-2 sm:gap-3"
          >
            {FRAMES.map((item, index) => (
              <button
                key={item.src}
                type="button"
                role="tab"
                aria-selected={active === index}
                aria-label={`Show frame ${index + 1}: ${item.label}`}
                onClick={() => setActive(index)}
                className={cn(
                  "group relative aspect-[4/3] overflow-hidden border bg-obsidian outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active === index
                    ? "border-primary"
                    : "border-border hover:border-foreground/40",
                )}
              >
                <SmartImage
                  src={item.src}
                  alt=""
                  aspectRatio="fill"
                  wrapperClassName="size-full"
                  className={cn(
                    "size-full object-cover transition-all duration-ui",
                    active === index
                      ? "opacity-100"
                      : "opacity-55 grayscale group-hover:opacity-85 group-hover:grayscale-0",
                  )}
                />
                <span className="absolute left-2 top-2 font-mono text-xs text-foreground">
                  0{index + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
