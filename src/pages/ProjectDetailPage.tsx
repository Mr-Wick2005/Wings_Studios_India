import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { getProjectBySlug } from "@/lib/content";
import type { ProjectDetailPayload } from "@/types/content";
import { STUDIO } from "@/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaVideoPlayer } from "@/components/blocks/CinemaVideoPlayer";
import { CameraHud, CinemaButton, SectionLabel } from "@/components/cinema";
import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { Skeleton } from "@/components/ui/skeleton";
import { SmartImage } from "@/components/ui/smart-image";
import { ProjectorCtaSection } from "@/sections";

export default function ProjectDetailPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { settings } = useSiteContext();

  const [payload, setPayload] = useState<
    ProjectDetailPayload | null | undefined
  >(undefined);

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
      <section className="surface-ink pt-32 pb-24">
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-5 sm:px-10 lg:px-14">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-16 w-2/3" />
          <Skeleton className="aspect-video w-full" />
        </div>
      </section>
    );
  }

  if (payload === null) {
    return (
      <section className="surface-ink py-36 text-center">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-5">
          <SectionLabel label="SLATE 404" tone="ink" />
          <h1 className="type-display-lg text-paper">
            REEL <span className="text-signal">UNAVAILABLE</span>.
          </h1>
          <p className="type-body text-paper/85">
            That URL does not match any released production in the{" "}
            {STUDIO.studioName} archive.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <CinemaButton to="/work" variant="red" size="md" icon="arrow">
              BROWSE ALL FILMS
            </CinemaButton>
            <CinemaButton to="/" variant="ghost-dark" size="md" icon="arrow">
              RETURN HOME
            </CinemaButton>
          </div>
        </div>
      </section>
    );
  }

  const { project, previous, next } = payload;
  const isVerticalPoster =
    project.aspectRatio === "4/5" || project.slug === "lankasur";
  const hasNarrative = Boolean(
    project.brief || project.concept || project.approach || project.outcome,
  );

  return (
    <>
      {/* 1. TRANSPARENT SCREENING HEADER */}
      <section className="surface-ink relative pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-10 px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/16 pb-6">
            <CameraHud
              sceneCode="01"
              label={project.categoryLabel.toUpperCase()}
              breadcrumb={`WORK / ${project.title.toUpperCase()}`}
              offsetSeconds={3410}
            />

            <Link
              to="/work"
              className="glass-chip inline-flex items-center gap-2 rounded-[2px] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/90 transition-colors hover:border-signal/60 hover:text-signal-text"
            >
              <ArrowLeft className="size-3.5" />
              <span>BACK TO ALL FILMS</span>
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h1 className="lg:col-span-7 type-display-hero text-paper">
              {project.title.toUpperCase()}
              <span className="text-signal">.</span>
            </h1>
            {project.overview && (
              <p className="lg:col-span-5 type-body text-paper/85 text-glass-shadow">
                {project.overview}
              </p>
            )}
          </div>

          {/* Primary Cinema Media Stage */}
          {isVerticalPoster && project.videoUrl ? (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
              <div className="glass-panel lg:col-span-4 overflow-hidden rounded-[6px] p-1.5">
                <div className="overflow-hidden rounded-[4px]">
                  <SmartImage
                    src={project.coverImage}
                    alt={project.coverImageAlt || `${project.title} key poster`}
                    aspectRatio="native"
                    priority
                  />
                </div>
              </div>
              <div className="lg:col-span-8 flex flex-col justify-between gap-4">
                <div className="glass-panel overflow-hidden rounded-[6px] p-1.5">
                  <div className="overflow-hidden rounded-[4px] bg-black/50">
                    <CinemaVideoPlayer
                      src={project.videoUrl}
                      poster={project.coverImage}
                      title={`${project.title} — Motion Preview`}
                      aspectRatio="16/9"
                    />
                  </div>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-film-amber">
                  OFFICIAL KEY ART &amp; MOTION REEL ·{" "}
                  {STUDIO.studioName.toUpperCase()}
                </span>
              </div>
            </div>
          ) : project.videoUrl ? (
            <div className="glass-panel overflow-hidden rounded-[6px] p-1.5">
              <div className="overflow-hidden rounded-[4px] bg-black/50">
                <CinemaVideoPlayer
                  src={project.videoUrl}
                  poster={project.coverImage}
                  title={project.title}
                  aspectRatio="16/9"
                />
              </div>
            </div>
          ) : (
            <div className="glass-panel overflow-hidden rounded-[6px] p-1.5">
              <div className="overflow-hidden rounded-[4px]">
                <SmartImage
                  src={project.coverImage}
                  alt={project.coverImageAlt || `${project.title} master frame`}
                  aspectRatio="native"
                  priority
                />
              </div>
            </div>
          )}

          {/* Callsheet Metadata Strip */}
          <dl className="glass-panel grid grid-cols-2 gap-6 rounded-[6px] p-6 lg:grid-cols-4">
            <div className="flex flex-col gap-1">
              <dt className="type-mono-label text-paper/75">PRODUCTION TYPE</dt>
              <dd className="font-sans text-sm font-medium text-paper">
                {project.client || project.categoryLabel}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="type-mono-label text-paper/75">YEAR</dt>
              <dd className="font-mono text-sm text-paper">{project.year}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="type-mono-label text-paper/75">FORMAT</dt>
              <dd className="font-sans text-sm text-paper">
                {project.duration}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="type-mono-label text-paper/75">STUDIO ORIGIN</dt>
              <dd className="font-mono text-sm text-paper">MUMBAI, INDIA</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. FROSTED GLASS CASE BREAKDOWN & DELIVERABLES */}
      {(hasNarrative || project.deliverables.length > 0) && (
        <section className="surface-paper py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
            <div className="glass-panel grid gap-14 rounded-[6px] p-6 sm:p-10 lg:grid-cols-12">
              {hasNarrative && (
                <div className="lg:col-span-8 flex flex-col gap-10">
                  <SectionLabel label="PRODUCTION NOTES" tone="ink" />

                  {project.brief && (
                    <div className="grid gap-3 sm:grid-cols-12">
                      <span className="sm:col-span-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal-text pt-1">
                        01 // BRIEF
                      </span>
                      <p className="sm:col-span-9 type-body text-paper/90">
                        {project.brief}
                      </p>
                    </div>
                  )}

                  {project.concept && (
                    <div className="grid gap-3 border-t border-white/16 pt-8 sm:grid-cols-12">
                      <span className="sm:col-span-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal-text pt-1">
                        02 // DIRECTION
                      </span>
                      <p className="sm:col-span-9 type-body text-paper/90">
                        {project.concept}
                      </p>
                    </div>
                  )}

                  {project.approach && (
                    <div className="grid gap-3 border-t border-white/16 pt-8 sm:grid-cols-12">
                      <span className="sm:col-span-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal-text pt-1">
                        03 // EXECUTION
                      </span>
                      <p className="sm:col-span-9 type-body text-paper/90">
                        {project.approach}
                      </p>
                    </div>
                  )}

                  {project.outcome && (
                    <div className="grid gap-3 border-t border-white/16 pt-8 sm:grid-cols-12">
                      <span className="sm:col-span-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal-text pt-1">
                        04 // DELIVERY
                      </span>
                      <p className="sm:col-span-9 type-body text-paper/90">
                        {project.outcome}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {project.deliverables.length > 0 && (
                <aside className="lg:col-span-4 border-t border-white/16 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                  <div className="flex flex-col gap-5">
                    <SectionLabel label="MASTER DELIVERABLES" tone="ink" />
                    <ul className="divide-y divide-white/16 border-y border-white/16">
                      {project.deliverables.map((item) => (
                        <li
                          key={item}
                          className="py-3.5 font-sans text-sm font-medium text-paper/90"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2">
                      <CinemaButton
                        to={`/contact?project=${encodeURIComponent(project.title)}`}
                        variant="red"
                        size="sm"
                        icon="play"
                      >
                        COMMISSION SIMILAR SLATE
                      </CinemaButton>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3. ARCHIVE STILLS & CREDITS & ADJACENT SLATES */}
      <section className="surface-ink py-20 sm:py-24">
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-16 px-5 sm:px-10 lg:px-14">
          {project.gallery.length > 0 && (
            <div className="flex flex-col gap-8">
              <SectionLabel label="GRADED MASTER PLATES" tone="ink" />
              <div
                className={
                  project.gallery.length === 1
                    ? "max-w-4xl"
                    : "grid gap-8 md:grid-cols-2"
                }
              >
                {project.gallery.map((item) => (
                  <figure key={item.id} className="flex flex-col gap-3">
                    <div className="glass-panel overflow-hidden rounded-[6px] p-1.5">
                      <div className="overflow-hidden rounded-[4px] bg-black/45">
                        {item.type === "video" ? (
                          item.url ? (
                            <CinemaVideoPlayer
                              src={item.url}
                              poster={item.posterUrl || project.coverImage}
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
                    </div>
                    {item.caption && (
                      <figcaption className="font-mono text-[11px] uppercase tracking-[0.12em] text-film-amber">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          )}

          {project.credits.length > 0 && (
            <div className="flex flex-col gap-6 border-t border-white/16 pt-12">
              <SectionLabel label="PRODUCTION CREDITS" tone="ink" />
              <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {project.credits.map((credit) => (
                  <div
                    key={`${credit.role}-${credit.name}`}
                    className="glass-panel flex flex-col gap-1 rounded-[4px] p-4"
                  >
                    <dt className="type-mono-label text-paper/75">
                      {credit.role}
                    </dt>
                    <dd className="font-display text-2xl text-paper">
                      {credit.name.toUpperCase()}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {(previous || next) && (
            <div className="grid gap-6 border-t border-white/16 pt-12 md:grid-cols-2">
              {previous ? (
                <Link
                  to={`/work/${previous.slug}`}
                  className="glass-panel group flex items-center justify-between gap-4 rounded-[6px] p-6 transition-colors hover:border-signal"
                >
                  <div className="flex items-center gap-4">
                    <ArrowLeft className="size-5 shrink-0 text-signal-text transition-transform group-hover:-translate-x-1" />
                    <div>
                      <span className="type-mono-label text-paper/75">
                        PREVIOUS SLATE
                      </span>
                      <p className="font-display text-2xl text-paper">
                        {previous.title.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/75">
                    {previous.categoryLabel}
                  </span>
                </Link>
              ) : (
                <div className="hidden md:block" />
              )}

              {next && (
                <Link
                  to={`/work/${next.slug}`}
                  className="glass-panel group flex items-center justify-between gap-4 rounded-[6px] p-6 text-right transition-colors hover:border-signal"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/75">
                    {next.categoryLabel}
                  </span>
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="type-mono-label text-paper/75">
                        NEXT SLATE
                      </span>
                      <p className="font-display text-2xl text-paper">
                        {next.title.toUpperCase()}
                      </p>
                    </div>
                    <ArrowRight className="size-5 shrink-0 text-signal-text transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      <ProjectorCtaSection />
    </>
  );
}
