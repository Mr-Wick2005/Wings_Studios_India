import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { getProjectBySlug } from "@/lib/content";
import type { ProjectDetailPayload } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaVideoPlayer } from "@/components/blocks/CinemaVideoPlayer";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import {
  Button,
  Container,
  MediaPlaceholder,
  Section,
  Skeleton,
  SmartImage,
} from "@/components/ui";

export default function ProjectDetailPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { settings, content } = useSiteContext();

  const [payload, setPayload] = useState<ProjectDetailPayload | null | undefined>(
    undefined,
  );

  useEffect(() => {
    let active = true;
    setPayload(undefined);

    getProjectBySlug(slug).then((result) => {
      if (active) {
        setPayload(result);
        document.title = result
          ? result.project.seoTitle ||
            `${result.project.title} — ${settings.studioName}`
          : `Slate Not Found — ${settings.studioName}`;
      }
    });

    return () => {
      active = false;
    };
  }, [slug, settings.studioName]);

  if (payload === undefined) {
    return (
      <Section spacing="md">
        <Container className="flex flex-col gap-8">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-14 w-2/3" />
          <Skeleton className="aspect-video w-full" />
        </Container>
      </Section>
    );
  }

  if (payload === null) {
    return (
      <Section spacing="lg" tone="obsidian" grain>
        <Container size="narrow" className="flex flex-col items-center gap-6 text-center">
          <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
            SLATE // 404
          </span>
          <h1 className="font-display text-editorial-chapter font-semibold text-foreground">
            Production Reel Unavailable
          </h1>
          <p className="max-w-md font-sans text-base text-ink-secondary">
            That case study URL does not match any released production in the
            Wings Studios India archive.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button variant="primary" asChild>
              <Link to="/work">
                <ArrowLeft />
                Browse Selected Work
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">Return Home</Link>
            </Button>
          </div>
        </Container>
      </Section>
    );
  }

  const { project, previous, next } = payload;
  const isVerticalPoster = project.aspectRatio === "4/5" || project.slug === "lankasur";
  const galleryItems = isVerticalPoster
    ? project.gallery.filter((item) => item.type !== "video")
    : project.gallery;
  const hasNarrative = Boolean(
    project.brief || project.concept || project.approach || project.outcome,
  );

  return (
    <>
      {/* 1. CASE STUDY HEADER & HERO MEDIA */}
      <Section spacing="md" tone="obsidian" divider="bottom" grain>
        <Container className="flex flex-col gap-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
            <Link
              to="/work"
              className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-ink-secondary uppercase transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" />
              <span>Portfolio Index</span>
            </Link>

            <div className="flex flex-wrap items-center gap-4 font-mono text-xs tracking-[0.15em] uppercase">
              <span className="text-primary">{project.categoryLabel}</span>
              <span className="text-ink-subtle">/</span>
              <span className="text-ink-secondary">{project.year}</span>
              {project.isConcept && (
                <>
                  <span className="text-ink-subtle">/</span>
                  <span className="text-cinema-blue-light">STUDIO R&amp;D STUDY</span>
                </>
              )}
            </div>
          </div>

          {/* Title & Overview */}
          <div className="layout-grid lg:items-end">
            <h1 className="lg:col-span-7 font-display text-editorial-hero font-semibold text-foreground">
              {project.title}
            </h1>
            {project.overview && (
              <p className="lg:col-span-5 font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {project.overview}
              </p>
            )}
          </div>

          {/* Primary Cinema Media Stage (respects vertical theatrical posters vs widescreen reels) */}
          {isVerticalPoster ? (
            <div className="layout-grid lg:items-center">
              <div className="film-frame mx-auto w-full max-w-md overflow-hidden border border-border bg-surface-1 lg:col-span-5">
                <SmartImage
                  src={project.coverImage}
                  alt={project.coverImageAlt || `${project.title} key poster`}
                  aspectRatio="native"
                  priority
                />
              </div>
              <div className="flex flex-col gap-6 lg:col-span-7 lg:pl-8">
                <span className="font-mono text-xs tracking-[0.14em] text-primary uppercase">
                  Official key art · Static archive plate
                </span>
                <p className="max-w-[48ch] font-display text-2xl leading-snug text-foreground sm:text-3xl">
                  A theatrical presentation built around story, key art, and
                  production notes—without decorative autoplay.
                </p>
                <div className="grid grid-cols-2 gap-px border border-border bg-border">
                  <SmartImage
                    src="/assets/generated/soundstage-wide.png"
                    alt=""
                    aspectRatio="16/9"
                  />
                  <SmartImage
                    src="/assets/generated/previs-desk.png"
                    alt=""
                    aspectRatio="16/9"
                  />
                </div>
              </div>
            </div>
          ) : project.videoUrl ? (
            <div className="overflow-hidden border border-border bg-obsidian-deep">
              <CinemaVideoPlayer
                src={project.videoUrl}
                poster={project.coverImage}
                title={project.title}
                aspectRatio="16/9"
              />
            </div>
          ) : (
            <div className="overflow-hidden border border-border bg-surface-1">
              <SmartImage
                src={project.coverImage}
                alt={project.coverImageAlt || `${project.title} master frame`}
                aspectRatio="native"
                priority
              />
            </div>
          )}

          {/* Production Callsheet Metadata Strip */}
          <dl className="grid grid-cols-2 gap-6 border-y border-border py-6 lg:grid-cols-4">
            <div className="flex flex-col gap-1">
              <dt className="font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
                Production Type
              </dt>
              <dd className="font-sans text-sm font-medium text-foreground">
                {project.client || project.categoryLabel}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
                Release Year
              </dt>
              <dd className="font-mono text-sm text-foreground">{project.year}</dd>
            </div>
            {project.duration && (
              <div className="flex flex-col gap-1">
                <dt className="font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
                  Format
                </dt>
                <dd className="font-sans text-sm text-foreground">{project.duration}</dd>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <dt className="font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
                Studio Origin
              </dt>
              <dd className="font-mono text-sm text-foreground">Mumbai, India</dd>
            </div>
          </dl>
        </Container>
      </Section>

      {/* 2. EDITORIAL CASE BREAKDOWN & DELIVERABLES */}
      {(hasNarrative || project.deliverables.length > 0) && (
        <Section spacing="lg" tone="obsidian" divider="bottom">
          <Container className="layout-grid">
            {hasNarrative && (
              <div className="lg:col-span-8 flex flex-col gap-10">
                {project.brief && (
                  <div className="grid gap-3 sm:grid-cols-12">
                    <span className="sm:col-span-3 font-mono text-xs tracking-[0.16em] text-primary uppercase pt-1">
                      01 // Brief
                    </span>
                    <p className="sm:col-span-9 font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.brief}
                    </p>
                  </div>
                )}

                {project.concept && (
                  <div className="grid gap-3 border-t border-border-subtle pt-8 sm:grid-cols-12">
                    <span className="sm:col-span-3 font-mono text-xs tracking-[0.16em] text-primary uppercase pt-1">
                      02 // Direction
                    </span>
                    <p className="sm:col-span-9 font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.concept}
                    </p>
                  </div>
                )}

                {project.approach && (
                  <div className="grid gap-3 border-t border-border-subtle pt-8 sm:grid-cols-12">
                    <span className="sm:col-span-3 font-mono text-xs tracking-[0.16em] text-primary uppercase pt-1">
                      03 // Execution
                    </span>
                    <p className="sm:col-span-9 font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.approach}
                    </p>
                  </div>
                )}

                {project.outcome && (
                  <div className="grid gap-3 border-t border-border-subtle pt-8 sm:grid-cols-12">
                    <span className="sm:col-span-3 font-mono text-xs tracking-[0.16em] text-primary uppercase pt-1">
                      04 // Delivery
                    </span>
                    <p className="sm:col-span-9 font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.outcome}
                    </p>
                  </div>
                )}
              </div>
            )}

            {project.deliverables.length > 0 && (
              <aside className="lg:col-span-4 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                <div className="flex flex-col gap-5">
                  <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                    Master Deliverables
                  </span>
                  <ul className="divide-y divide-border-subtle border-y border-border-subtle">
                    {project.deliverables.map((item) => (
                      <li
                        key={item}
                        className="py-3.5 font-sans text-sm text-foreground/90"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            )}
          </Container>
        </Section>
      )}

      {/* 3. GRADED PRODUCTION PLATES */}
      {galleryItems.length > 0 && (
        <Section spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-10">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                Archive Stills
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground">
                Graded Master Plates
              </h2>
            </div>

            <div
              className={
                galleryItems.length === 1
                  ? "max-w-4xl"
                  : "grid gap-8 md:grid-cols-2"
              }
            >
              {galleryItems.map((item) => (
                <figure key={item.id} className="flex flex-col gap-3">
                  <div className="overflow-hidden border border-border bg-obsidian">
                    {item.type === "video" ? (
                      item.url ? (
                        <CinemaVideoPlayer
                          src={item.url}
                          poster={item.posterUrl}
                          title={item.caption || project.title}
                        />
                      ) : (
                        <MediaPlaceholder
                          aspectRatio={item.aspectRatio}
                          label="Video plate reserved"
                        />
                      )
                    ) : (
                      <SmartImage
                        src={item.url}
                        alt={item.altText || item.caption || project.title}
                        aspectRatio="native"
                      />
                    )}
                  </div>
                  {item.caption && (
                    <figcaption className="font-mono text-xs text-ink-muted">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 4. PRODUCTION CREDITS ROLL */}
      {project.credits.length > 0 && (
        <Section spacing="sm" tone="obsidian" divider="bottom">
          <Container className="flex flex-col gap-8">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              Production Credits
            </span>

            <dl className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {project.credits.map((credit) => (
                <div key={`${credit.role}-${credit.name}`} className="flex flex-col gap-1">
                  <dt className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
                    {credit.role}
                  </dt>
                  <dd className="font-display text-lg font-medium text-foreground">
                    {credit.name}
                  </dd>
                </div>
              ))}
            </dl>
          </Container>
        </Section>
      )}

      {/* 5. PREVIOUS / NEXT SLATE NAVIGATION */}
      {(previous || next) && (
        <Section spacing="sm" tone="obsidian">
          <Container className="grid gap-6 md:grid-cols-2">
            {previous ? (
              <Link
                to={`/work/${previous.slug}`}
                className="group flex items-center justify-between gap-4 border border-border bg-surface-1 p-6 transition-colors hover:border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center gap-4">
                  <ArrowLeft className="size-5 shrink-0 text-primary transition-transform group-hover:-translate-x-1" />
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.15em] text-ink-muted uppercase">
                      Previous Slate
                    </span>
                    <p className="font-display text-xl font-semibold text-foreground">
                      {previous.title}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-ink-muted">
                  {previous.categoryLabel}
                </span>
              </Link>
            ) : (
              <div className="hidden md:block" />
            )}

            {next && (
              <Link
                to={`/work/${next.slug}`}
                className="group flex items-center justify-between gap-4 border border-border bg-surface-1 p-6 text-right transition-colors hover:border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-mono text-xs text-ink-muted">
                  {next.categoryLabel}
                </span>
                <div className="flex items-center gap-4">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.15em] text-ink-muted uppercase">
                      Next Slate
                    </span>
                    <p className="font-display text-xl font-semibold text-foreground">
                      {next.title}
                    </p>
                  </div>
                  <ArrowRight className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            )}
          </Container>
        </Section>
      )}

      <EnquiryCtaSection
        content={content}
        settings={settings}
        scopedQuery={`project=${encodeURIComponent(project.title)}`}
      />
    </>
  );
}
