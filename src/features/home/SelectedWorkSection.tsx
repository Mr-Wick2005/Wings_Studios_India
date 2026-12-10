import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Button, Container, Section, SmartImage } from "@/components/ui";
import { useRichPointer } from "@/lib/motion/use-motion-preferences";
import { cn } from "@/lib/utils";
import type { Project, SiteContent } from "@/types/content";

/* ==========================================================================
   SECTION 04 — SELECTED WORK
   Replaces generic 2-column card grids with an art-directed campaign showcase:
     1. Lead Theatrical Feature (Lankasur): True vertical poster (731x1280) +
        widescreen motion preview stage & directorial dossier.
     2. Asymmetric Staggered Campaign Pair (Beanies Coffee 7-col + Flexy 5-col offset).
     3. Panoramic 2.15:1 Anamorphic Feature Banner (Mussc).
   ========================================================================== */

const DIRECT_VIDEO = /\.(mp4|webm|m4v|mov)(\?.*)?$/i;

function CampaignMotionPlate({
  project,
  aspectRatio,
  priority = false,
  className,
}: {
  project: Project;
  aspectRatio: string;
  priority?: boolean;
  className?: string;
}) {
  const richPointer = useRichPointer();
  const videoSrc =
    richPointer && project.videoUrl && DIRECT_VIDEO.test(project.videoUrl)
      ? project.videoUrl
      : null;

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!videoSrc || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [videoSrc]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (hovered && inView && document.visibilityState === "visible") {
      vid.play().catch(() => setPlaying(false));
    } else {
      vid.pause();
    }
  }, [hovered, inView, armed]);

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => {
        if (videoSrc) setArmed(true);
        setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      className={cn(
        "relative overflow-hidden border border-border bg-surface-1",
        className,
      )}
    >
      <SmartImage
        src={project.coverImage}
        alt={project.coverImageAlt || `${project.title} — ${project.categoryLabel}`}
        aspectRatio={aspectRatio}
        priority={priority}
        className="transition-transform duration-editorial ease-cinematic group-hover:scale-[1.03]"
      />
      {videoSrc && armed && (
        <video
          ref={videoRef}
          src={videoSrc}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className={cn(
            "pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-ui ease-cinematic",
            playing ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </div>
  );
}

interface SelectedWorkSectionProps {
  projects: Project[];
  content: SiteContent;
}

export function SelectedWorkSection({
  projects,
  content,
}: SelectedWorkSectionProps) {
  if (projects.length === 0) return null;

  const leadProject =
    projects.find((p) => p.slug === "lankasur") ?? projects[0];
  const remaining = projects.filter((p) => p.id !== leadProject.id);
  const secondProject = remaining[0];
  const thirdProject = remaining[1];
  const fourthProject = remaining[2];
  const extraProjects = remaining.slice(3);

  return (
    <Section spacing="lg" tone="obsidian" divider="bottom">
      <Container className="flex flex-col gap-16 lg:gap-28">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-border pb-8">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              03 // {content["home.work.eyebrow"] || "Selected Work"}
            </span>
            <h2 className="font-display text-editorial-chapter font-semibold text-foreground">
              {content["home.work.headline"] || "Campaigns & Narrative Slates"}
            </h2>
            <p className="font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
              {content["home.work.subcopy"] ||
                "Original episodic drama, commercial tabletop cinematography, and brand films crafted in Mumbai."}
            </p>
          </div>

          <Button variant="outline" size="lg" asChild>
            <Link to="/work">
              Full Portfolio Archive
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* 1. LEAD FEATURE EXHIBITION (Honors vertical key poster + live motion reel) */}
        <article className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <Link
            to={`/work/${leadProject.slug}`}
            data-cursor="project"
            data-cursor-label="Inspect"
            className="group lg:col-span-5 mx-auto w-full max-w-md lg:max-w-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="relative overflow-hidden border border-border bg-surface-1">
              <SmartImage
                src={leadProject.portraitImage || leadProject.coverImage}
                alt={`${leadProject.title} official key poster`}
                aspectRatio="native"
                priority
                className="transition-transform duration-editorial ease-cinematic group-hover:scale-[1.025]"
              />
              <div className="pointer-events-none absolute bottom-3 left-3 border border-border bg-obsidian/88 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-ink-secondary uppercase backdrop-blur-xs">
                KEY ART · {leadProject.year}
              </div>
            </div>
          </Link>

          <div className="lg:col-span-7 flex flex-col gap-7 lg:pl-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.15em] uppercase">
              <span className="text-primary">SLATE 01</span>
              <span className="text-ink-subtle">/</span>
              <span className="text-foreground">{leadProject.categoryLabel}</span>
              {leadProject.year && (
                <>
                  <span className="text-ink-subtle">/</span>
                  <span className="text-ink-muted">{leadProject.year}</span>
                </>
              )}
              {leadProject.duration && (
                <>
                  <span className="text-ink-subtle">/</span>
                  <span className="text-cinema-blue-light">{leadProject.duration}</span>
                </>
              )}
            </div>

            <Link
              to={`/work/${leadProject.slug}`}
              data-cursor="project"
              data-cursor-label="View"
              className="group flex flex-col gap-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <h3 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] text-foreground transition-colors group-hover:text-primary">
                {leadProject.title}
              </h3>
              <p className="max-w-[54ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {leadProject.overview}
              </p>
            </Link>

            {leadProject.videoUrl && DIRECT_VIDEO.test(leadProject.videoUrl) && (
              <Link
                to={`/work/${leadProject.slug}`}
                data-cursor="media"
                data-cursor-label="Preview"
                aria-label={`View ${leadProject.title} motion reel and case study`}
                className="group relative block overflow-hidden border border-border bg-surface-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <video
                  src={leadProject.videoUrl}
                  muted
                  loop
                  playsInline
                  autoPlay
                  preload="metadata"
                  aria-hidden="true"
                  className="aspect-[21/9] w-full object-cover opacity-85 transition-all duration-reveal group-hover:scale-[1.02] group-hover:opacity-100"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian/65 via-transparent to-obsidian/45" />
                <span className="pointer-events-none absolute bottom-3 left-4 font-mono text-[11px] tracking-[0.16em] text-foreground uppercase">
                  ATMOSPHERIC MOTION PLATE · 2.39:1
                </span>
              </Link>
            )}

            {leadProject.deliverables.length > 0 && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-5 font-mono text-xs text-ink-muted">
                {leadProject.deliverables.slice(0, 4).map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
            )}

            <div>
              <Link
                to={`/work/${leadProject.slug}`}
                className="group inline-flex items-center gap-2 border-b border-primary pb-1.5 font-sans text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>View Case Study</span>
                <ArrowUpRight className="size-4 text-primary transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </article>

        {/* 2. ASYMMETRIC STAGGERED CAMPAIGN PAIR (7-col wide + 5-col offset) */}
        {(secondProject || thirdProject) && (
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {secondProject && (
              <article className="lg:col-span-7">
                <Link
                  to={`/work/${secondProject.slug}`}
                  data-cursor="project"
                  data-cursor-label="View"
                  className="group flex flex-col gap-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CampaignMotionPlate
                    project={secondProject}
                    aspectRatio="native"
                    priority
                  />
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center justify-between gap-4 font-mono text-xs tracking-[0.14em] text-ink-muted uppercase">
                      <span>
                        02 // {secondProject.categoryLabel}
                        {secondProject.duration ? ` · ${secondProject.duration}` : ""}
                      </span>
                      <span>{secondProject.year}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-editorial-poster font-semibold text-foreground transition-colors group-hover:text-primary">
                        {secondProject.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-ink-secondary group-hover:text-primary">
                        Case Study
                        <ArrowUpRight className="size-4 transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                    <p className="max-w-[56ch] font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
                      {secondProject.overview}
                    </p>
                  </div>
                </Link>
              </article>
            )}

            {thirdProject && (
              <article className="lg:col-span-5 lg:mt-24">
                <Link
                  to={`/work/${thirdProject.slug}`}
                  data-cursor="project"
                  data-cursor-label="View"
                  className="group flex flex-col gap-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CampaignMotionPlate
                    project={thirdProject}
                    aspectRatio="native"
                  />
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center justify-between gap-4 font-mono text-xs tracking-[0.14em] text-ink-muted uppercase">
                      <span>
                        03 // {thirdProject.categoryLabel}
                        {thirdProject.duration ? ` · ${thirdProject.duration}` : ""}
                      </span>
                      <span>{thirdProject.year}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-editorial-poster font-semibold text-foreground transition-colors group-hover:text-primary">
                        {thirdProject.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-ink-secondary group-hover:text-primary">
                        Case Study
                        <ArrowUpRight className="size-4 transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                    <p className="font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
                      {thirdProject.overview}
                    </p>
                  </div>
                </Link>
              </article>
            )}
          </div>
        )}

        {/* 3. FULL-WIDTH PANORAMIC WIDESCREEN SPOTLIGHT (Mussc 2.15:1) */}
        {fourthProject && (
          <article className="border-t border-border pt-12 lg:pt-16">
            <Link
              to={`/work/${fourthProject.slug}`}
              data-cursor="project"
              data-cursor-label="View"
              className="group flex flex-col gap-6 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <CampaignMotionPlate
                project={fourthProject}
                aspectRatio="native"
              />
              <div className="grid gap-6 md:grid-cols-12 md:items-end">
                <div className="md:col-span-5 flex flex-col gap-1.5">
                  <span className="font-mono text-xs tracking-[0.15em] text-primary uppercase">
                    04 // {fourthProject.categoryLabel} · {fourthProject.year}
                  </span>
                  <h3 className="font-display text-editorial-poster font-semibold text-foreground transition-colors group-hover:text-primary">
                    {fourthProject.title}
                  </h3>
                </div>
                <p className="md:col-span-5 font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
                  {fourthProject.overview}
                </p>
                <div className="md:col-span-2 md:text-right">
                  <span className="inline-flex items-center gap-1.5 border-b border-primary/70 pb-1 font-sans text-sm font-medium text-foreground group-hover:text-primary">
                    <span>View Project</span>
                    <ArrowUpRight className="size-4 text-primary transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </article>
        )}

        {/* Any additional featured slates */}
        {extraProjects.length > 0 && (
          <div className="grid gap-10 md:grid-cols-2 border-t border-border pt-12">
            {extraProjects.map((proj, idx) => (
              <Link
                key={proj.id}
                to={`/work/${proj.slug}`}
                data-cursor="project"
                data-cursor-label="View"
                className="group flex flex-col gap-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CampaignMotionPlate project={proj} aspectRatio="16/9" />
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-semibold text-foreground group-hover:text-primary">
                    0{idx + 5} · {proj.title}
                  </h3>
                  <span className="font-mono text-xs text-ink-muted">
                    {proj.categoryLabel} · {proj.year}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
}
