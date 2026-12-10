import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowUpRight, Film, Play, RotateCcw } from "lucide-react";

import { getCategories, getProjects, getShowreel } from "@/lib/content";
import type { Category, Project, Showreel } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import { ProjectCard } from "@/components/blocks/ProjectCard";
import { ShowreelModal } from "@/components/blocks/ShowreelModal";
import {
  Button,
  Container,
  Section,
  Skeleton,
  SmartImage,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type FetchState = "loading" | "ready" | "error";

export default function WorkPage() {
  const { settings, content } = useSiteContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get("category") || "all";
  const simulateError = searchParams.get("simulateError") === "1";

  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showreel, setShowreel] = useState<Showreel | null>(null);
  const [status, setStatus] = useState<FetchState>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    document.title = `Selected Work — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    let active = true;
    Promise.all([getCategories(), getShowreel()]).then(([cats, reel]) => {
      if (active) {
        setCategories(cats);
        setShowreel(reel);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const loadProjects = useCallback(
    async (categorySlug: string, forceError: boolean) => {
      setStatus("loading");
      setErrorMessage("");
      try {
        const rows = await getProjects({
          categorySlug,
          simulateError: forceError,
        });
        setProjects(rows);
        setStatus("ready");
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not load the portfolio catalogue.",
        );
        setStatus("error");
      }
    },
    [],
  );

  useEffect(() => {
    void loadProjects(activeCategory, simulateError);
  }, [activeCategory, simulateError, loadProjects]);

  const handleSelectCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete("simulateError");
    if (slug === "all") {
      next.delete("category");
    } else {
      next.set("category", slug);
    }
    setSearchParams(next);
  };

  const handleRetry = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("simulateError");
    setSearchParams(next);
    void loadProjects(activeCategory, false);
  };

  const activeCategoryLabel =
    activeCategory === "all"
      ? "All Productions"
      : categories.find((c) => c.slug === activeCategory)?.label ||
        activeCategory;

  const rawSubcopy = content["work.subcopy"] || "";
  const cleanSubcopy =
    rawSubcopy.includes("sample production notes") || !rawSubcopy
      ? "Original episodic series, commercial brand films, and visual-effects-driven productions crafted by Wings Studios India."
      : rawSubcopy;

  const verticalFeature = projects.find(
    (p) => p.slug === "lankasur" || p.aspectRatio === "4/5",
  );
  const widescreenSlates = verticalFeature
    ? projects.filter((p) => p.id !== verticalFeature.id)
    : projects;

  return (
    <>
      {/* Editorial Portfolio Header */}
      <Section spacing="md" tone="obsidian" divider="bottom" grain>
        <Container className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4 max-w-3xl">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              Portfolio Index // Mumbai
            </span>
            <h1 className="font-display text-editorial-hero font-semibold text-foreground">
              {content["work.headline"] || "Selected Work"}
            </h1>
            <p className="max-w-[58ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
              {cleanSubcopy}
            </p>
          </div>

          {showreel && (
            <div className="shrink-0">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setReelOpen(true)}
              >
                <Play className="fill-current" />
                Watch Showreel ({showreel.duration})
              </Button>
            </div>
          )}
        </Container>
      </Section>

      {/* Filter Bar + Art-Directed Campaign Exhibition */}
      <Section spacing="lg" tone="obsidian">
        <Container className="flex flex-col gap-16">
          {categories.length > 0 && (
            <div
              role="toolbar"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-2 border-b border-border pb-6"
            >
              {[
                { id: "all", slug: "all", label: "All Slates" },
                ...categories,
              ].map((cat) => {
                const selected = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectCategory(cat.slug)}
                    className={cn(
                      "px-4 py-2 font-mono text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border border-primary bg-accent-muted text-foreground"
                        : "border border-border bg-surface-1 text-ink-muted hover:border-foreground/30 hover:text-foreground",
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* 1. LOADING STATE */}
          {status === "loading" && (
            <div
              aria-live="polite"
              aria-busy="true"
              className="grid gap-12 md:grid-cols-12"
            >
              <div className="md:col-span-5 flex flex-col gap-4">
                <Skeleton className="aspect-[4/5] w-full" />
                <Skeleton className="h-7 w-2/3" />
              </div>
              <div className="md:col-span-7 flex flex-col gap-4">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-7 w-1/2" />
              </div>
            </div>
          )}

          {/* 2. ERROR STATE */}
          {status === "error" && (
            <div
              role="alert"
              className="mx-auto flex max-w-xl flex-col items-center gap-5 border border-border bg-surface-1 p-10 text-center"
            >
              <div className="flex size-12 items-center justify-center rounded-full border border-destructive/40 bg-destructive-muted text-destructive">
                <AlertCircle className="size-6" />
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Could Not Load Productions
                </h2>
                <p className="font-sans text-sm text-ink-secondary">
                  {errorMessage}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button variant="primary" onClick={handleRetry}>
                  <RotateCcw />
                  Retry
                </Button>
                <Button variant="ghost" asChild>
                  <Link to="/contact">Contact Production Desk</Link>
                </Button>
              </div>
            </div>
          )}

          {/* 3. EMPTY FILTER STATE */}
          {status === "ready" && projects.length === 0 && (
            <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-5 border border-border bg-surface-1 p-12 text-center">
              <div className="flex size-12 items-center justify-center rounded-full border border-primary/40 bg-accent-muted text-primary">
                <Film className="size-5" />
              </div>
              <div className="flex flex-col gap-2 max-w-md">
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  No Released Slates in &ldquo;{activeCategoryLabel}&rdquo;
                </h2>
                <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                  Productions in this format are currently in active development
                  or under client embargo. Browse all released slates or request
                  a private screening link from our Mumbai producer desk.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  variant="primary"
                  onClick={() => handleSelectCategory("all")}
                >
                  Show All Slates
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/contact?type=${encodeURIComponent(activeCategoryLabel)}`}>
                    Request Private Screening
                  </Link>
                </Button>
              </div>
            </div>
          )}

          {/* 4. EDITORIAL EXHIBITION: Dedicated Flagship Row for Vertical Poster + Balanced Asymmetric Widescreen Catalogue */}
          {status === "ready" && projects.length > 0 && (
            <div className="flex flex-col gap-20">
              {verticalFeature && (
                <article className="grid gap-10 border-b border-border pb-16 lg:grid-cols-12 lg:items-center">
                  <Link
                    to={`/work/${verticalFeature.slug}`}
                    data-cursor="project"
                    data-cursor-label="Inspect"
                    className="group lg:col-span-5 mx-auto w-full max-w-md lg:max-w-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="overflow-hidden border border-border bg-surface-1">
                      <SmartImage
                        src={verticalFeature.portraitImage || verticalFeature.coverImage}
                        alt={`${verticalFeature.title} key poster`}
                        aspectRatio="native"
                        priority
                        className="transition-transform duration-editorial ease-cinematic group-hover:scale-[1.025]"
                      />
                    </div>
                  </Link>

                  <div className="lg:col-span-7 flex flex-col gap-6 lg:pl-8">
                    <div className="flex items-center gap-3 font-mono text-xs tracking-[0.16em] uppercase">
                      <span className="text-primary">01 // {verticalFeature.categoryLabel}</span>
                      <span className="text-ink-subtle">/</span>
                      <span className="text-ink-muted">{verticalFeature.year}</span>
                      {verticalFeature.duration && (
                        <>
                          <span className="text-ink-subtle">/</span>
                          <span className="text-cinema-blue-light">{verticalFeature.duration}</span>
                        </>
                      )}
                    </div>

                    <Link
                      to={`/work/${verticalFeature.slug}`}
                      className="group flex flex-col gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] text-foreground transition-colors group-hover:text-primary">
                        {verticalFeature.title}
                      </h2>
                      <p className="max-w-[56ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                        {verticalFeature.overview}
                      </p>
                    </Link>

                    {verticalFeature.deliverables.length > 0 && (
                      <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border-subtle pt-4 font-mono text-xs text-ink-muted">
                        {verticalFeature.deliverables.map((d) => (
                          <span key={d}>{d}</span>
                        ))}
                      </div>
                    )}

                    <div>
                      <Link
                        to={`/work/${verticalFeature.slug}`}
                        className="group inline-flex items-center gap-2 border-b border-primary pb-1 font-sans text-sm font-medium text-foreground transition-colors hover:text-primary"
                      >
                        <span>View Case Study</span>
                        <ArrowUpRight className="size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {widescreenSlates.length > 0 && (
                <div className="grid gap-y-16 gap-x-10 md:grid-cols-12 md:items-start">
                  {widescreenSlates.map((project, idx) => {
                    const displayIdx = verticalFeature ? idx + 1 : idx;
                    const isPanoramic = project.slug === "mussc";
                    const colClass = isPanoramic
                      ? "md:col-span-12"
                      : idx % 2 === 0
                        ? "md:col-span-7"
                        : "md:col-span-5 md:mt-16";

                    return (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={displayIdx}
                        aspectRatio="16/9"
                        priority={idx < 2}
                        className={colClass}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </Container>
      </Section>

      <EnquiryCtaSection content={content} settings={settings} />

      <ShowreelModal
        showreel={showreel}
        open={reelOpen}
        onOpenChange={setReelOpen}
      />
    </>
  );
}
