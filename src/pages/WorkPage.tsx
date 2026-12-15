import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import { resolveVideoPosterUrl } from "@/lib/assets/manifest";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  CinemaButton,
  PageHead,
  SectionLabel,
} from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";
import { ProjectorCtaSection } from "@/sections";
import { cn } from "@/lib/utils";

/**
 * Work Index Page (Transparent Frosted Glass Slides) — 100% live from /admin/projects & /admin/categories
 */
export default function WorkPage() {
  const { cms } = useSiteContext();
  const { films, categories, settings, content } = cms;
  const { reducedMotion } = useMotionPreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "all";

  const filteredFilms = useMemo(() => {
    if (activeCategory === "all") return films;
    return films.filter((f) => f.categorySlug === activeCategory);
  }, [activeCategory, films]);

  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [previewSlug, setPreviewSlug] = useState<string>(
    filteredFilms[0]?.slug ?? films[0]?.slug ?? "",
  );

  useEffect(() => {
    document.title = `Selected Work — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    if (
      filteredFilms.length > 0 &&
      !filteredFilms.some((f) => f.slug === previewSlug)
    ) {
      setPreviewSlug(filteredFilms[0].slug);
    }
  }, [filteredFilms, previewSlug]);

  const activePreview =
    filteredFilms.find((f) => f.slug === previewSlug) ??
    filteredFilms[0] ??
    films[0];

  const selectCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug === "all") next.delete("category");
    else next.set("category", slug);
    setSearchParams(next);
  };

  return (
    <>
      <PageHead
        numeral="01"
        frameCaption="FRAME 01 · ARCHIVE"
        breadcrumb="WORK"
        hudLabel="WORK"
        headlinePrefix="FILMS WE "
        headlineAccent="MADE"
        intro={
          content["work.subcopy"] ||
          "Original episodic drama, macro tabletop commercials, hardware product films, and AI previsualization studies crafted out of Andheri East, Mumbai."
        }
        stats={[
          {
            label: "FILMS & SLATES",
            value: String(films.length).padStart(2, "0"),
          },
          { label: "STUDIO UNITS", value: "04" },
          { label: "INDUSTRY TENURE", value: "15+ YRS" },
        ]}
        offsetSeconds={7956}
      />

      <section
        aria-label="Selected Film Catalogue"
        className="surface-ink relative py-16 sm:py-24"
      >
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-12 px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/16 pb-6">
            <SectionLabel label="FILTER SLATE" tone="ink" />

            <div
              role="toolbar"
              aria-label="Filter films by category"
              className="flex flex-wrap gap-2"
            >
              {[
                { slug: "all", label: "ALL", count: films.length },
                ...categories.map((cat) => ({
                  slug: cat.slug,
                  label: cat.label.toUpperCase(),
                  count: films.filter((f) => f.categorySlug === cat.slug)
                    .length,
                })),
              ].map((tab) => {
                const selected = activeCategory === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectCategory(tab.slug)}
                    className={cn(
                      "rounded-[2px] border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] backdrop-blur-md transition-colors cursor-pointer",
                      selected
                        ? "border-signal bg-signal text-white"
                        : "border-white/25 bg-white/[0.06] text-paper/85 hover:border-white/60 hover:text-paper",
                    )}
                  >
                    {tab.label} {String(tab.count).padStart(2, "0")}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredFilms.length === 0 || !activePreview ? (
            <div className="glass-panel flex flex-col items-center gap-5 rounded-[6px] p-12 text-center">
              <p className="font-display text-3xl text-paper">
                SLATE IN DEVELOPMENT.
              </p>
              <p className="type-body max-w-md text-paper/85">
                Productions in this format are currently in active development
                or under embargo. Browse all released slates or contact our
                Mumbai desk for a private screener.
              </p>
              <div className="flex flex-wrap gap-3">
                <CinemaButton
                  variant="red"
                  size="sm"
                  onClick={() => selectCategory("all")}
                >
                  SHOW ALL FILMS
                </CinemaButton>
                <CinemaButton to="/contact" variant="ghost-dark" size="sm">
                  REQUEST PRIVATE SCREENER
                </CinemaButton>
              </div>
            </div>
          ) : (
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div
                className="glass-panel lg:col-span-7 flex flex-col divide-y divide-white/14 rounded-[6px] px-5 sm:px-7"
                onMouseLeave={() => setHoveredSlug(null)}
                onBlur={(e) => {
                  if (
                    !e.currentTarget.contains(e.relatedTarget as Node | null)
                  ) {
                    setHoveredSlug(null);
                  }
                }}
              >
                {filteredFilms.map((film) => {
                  const isHovered = hoveredSlug === film.slug;
                  const isDimmed = hoveredSlug !== null && !isHovered;
                  const isSelectedPreview = activePreview.slug === film.slug;

                  return (
                    <Link
                      key={film.id}
                      to={`/work/${film.slug}`}
                      onMouseEnter={() => {
                        setHoveredSlug(film.slug);
                        setPreviewSlug(film.slug);
                      }}
                      onFocus={() => {
                        setHoveredSlug(film.slug);
                        setPreviewSlug(film.slug);
                      }}
                      className={cn(
                        "group flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 rounded-[2px] px-1 py-6 sm:py-7 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isHovered && "translate-x-3 opacity-100",
                        isDimmed && "opacity-60",
                        !hoveredSlug &&
                          (isSelectedPreview ? "opacity-100" : "opacity-85"),
                      )}
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span
                          className={cn(
                            "font-mono text-xs tracking-[0.14em] tabular-nums transition-colors duration-200",
                            isHovered || isSelectedPreview
                              ? "text-signal-text"
                              : "text-paper/75",
                          )}
                        >
                          {film.indexLabel}
                        </span>
                        <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[0.92] text-paper text-glass-shadow">
                          {film.title.toUpperCase()}
                        </h2>
                      </div>

                      <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1 pl-8 sm:pl-0 font-mono text-[10px] uppercase tracking-[0.12em]">
                        <span className="text-paper/85">{film.formatTag}</span>
                        <span className="text-paper/75">
                          {film.director} · {film.year}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <aside className="lg:col-span-5 lg:sticky lg:top-28">
                <div className="glass-panel overflow-hidden rounded-[6px]">
                  <div className="flex items-center justify-between border-b border-white/14 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-2 text-paper/90">
                      <span className="size-2 rounded-full bg-signal animate-rec-pulse" />
                      NOW PREVIEWING
                    </span>
                    <span className="text-paper/80 tabular-nums">
                      {activePreview.year}
                    </span>
                  </div>

                  <Link
                    to={`/work/${activePreview.slug}`}
                    data-cursor="play"
                    data-cursor-label="OPEN"
                    aria-label={`Open ${activePreview.title} case study`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-black/40"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activePreview.slug}
                        initial={{ opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="size-full"
                      >
                        {activePreview.videoUrl ? (
                          <video
                            src={activePreview.videoUrl}
                            poster={resolveVideoPosterUrl(
                              activePreview.coverImage,
                            ) || undefined}
                            autoPlay={!reducedMotion}
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className="size-full object-cover"
                          />
                        ) : (
                          <SmartImage
                            src={activePreview.coverImage}
                            alt={activePreview.title}
                            aspectRatio="fill"
                          />
                        )}
                      </motion.div>
                    </AnimatePresence>

                    <div className="pointer-events-none absolute bottom-3 left-3 rounded-[2px] bg-black/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-film-amber backdrop-blur-md">
                      {activePreview.filmCode} • {activePreview.cameraSpec} •{" "}
                      {activePreview.aspectLabel}
                    </div>
                  </Link>

                  <div className="flex flex-col gap-5 p-5 sm:p-6">
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal-text">
                        {activePreview.categoryLabel} · {activePreview.client}
                      </span>
                      <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-paper/85">
                        {activePreview.synopsis}
                      </p>
                    </div>

                    <CinemaButton
                      to={`/work/${activePreview.slug}`}
                      variant="red"
                      size="sm"
                      icon="play"
                      className="w-full justify-between"
                    >
                      OPEN CASE STUDY
                    </CinemaButton>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      <ProjectorCtaSection />
    </>
  );
}
