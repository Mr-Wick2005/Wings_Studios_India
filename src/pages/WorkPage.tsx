import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, Film, Play, RotateCcw } from "lucide-react";

import { getCategories, getProjects, getShowreel } from "@/lib/content";
import type { Category, Project, Showreel } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import { ProjectCard } from "@/components/blocks/ProjectCard";
import { ShowreelModal } from "@/components/blocks/ShowreelModal";
import {
  Button,
  Card,
  CardContent,
  Container,
  Heading,
  Section,
  Skeleton,
  Tag,
} from "@/components/ui";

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
    document.title = `Work — ${settings.studioName}`;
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

  return (
    <>
      {/* Header */}
      <Section spacing="md" tone="gradient" divider="bottom" grain>
        <Container className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <Heading
            as="h1"
            size="display-lg"
            eyebrow={content["work.eyebrow"]}
            lead={content["work.subcopy"]}
          >
            {content["work.headline"] || "Selected Work"}
          </Heading>

          {showreel && (
            <div className="shrink-0">
              <Button
                variant="outline"
                size="lg"
                magnetic
                onClick={() => setReelOpen(true)}
              >
                <Play />
                Play Studio Showreel ({showreel.duration})
              </Button>
            </div>
          )}
        </Container>
      </Section>

      {/* Filter Bar + States + Grid */}
      <Section spacing="md" tone="obsidian">
        <Container className="flex flex-col gap-10">
          {/* Category Filter Bar */}
          {categories.length > 0 && (
            <div
              role="toolbar"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-2 border-b border-border pb-6"
            >
              <Tag
                variant="interactive"
                selected={activeCategory === "all"}
                onClick={() => handleSelectCategory("all")}
              >
                All Work
              </Tag>
              {categories.map((cat) => (
                <Tag
                  key={cat.id}
                  variant="interactive"
                  selected={activeCategory === cat.slug}
                  onClick={() => handleSelectCategory(cat.slug)}
                >
                  {cat.label}
                </Tag>
              ))}
            </div>
          )}

          {/* 1. LOADING STATE */}
          {status === "loading" && (
            <div
              aria-live="polite"
              aria-busy="true"
              className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
            >
              {[0, 1, 2, 3].map((idx) => (
                <Card key={idx} className="overflow-hidden gap-0 p-0">
                  <Skeleton className="aspect-video w-full rounded-none border-0" />
                  <div className="flex flex-col gap-3 p-6">
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* 2. ERROR STATE */}
          {status === "error" && (
            <Card
              role="alert"
              variant="framed"
              className="mx-auto max-w-xl text-center"
            >
              <CardContent className="flex flex-col items-center gap-4 py-10">
                <div className="flex size-12 items-center justify-center rounded-full border border-destructive/40 bg-destructive-muted text-destructive">
                  <AlertCircle className="size-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-display text-xl font-medium text-foreground">
                    Could Not Load Productions
                  </h2>
                  <p className="font-sans text-sm text-ink-secondary">
                    {errorMessage}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Button variant="primary" onClick={handleRetry}>
                    <RotateCcw />
                    Try Again
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/contact">Contact Production Desk</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 3. EMPTY FILTER STATE */}
          {status === "ready" && projects.length === 0 && (
            <Card
              variant="framed"
              className="mx-auto w-full max-w-2xl text-center"
            >
              <CardContent className="flex flex-col items-center gap-4 py-12">
                <div className="flex size-12 items-center justify-center rounded-full border border-border-strong bg-accent-muted text-primary">
                  <Film className="size-5" />
                </div>
                <div className="flex flex-col gap-1.5 max-w-md">
                  <h2 className="font-display text-xl font-medium text-foreground">
                    No Published Reels in &ldquo;{activeCategoryLabel}&rdquo; Yet
                  </h2>
                  <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                    Productions in this format are currently in post-production or
                    under client embargo. Browse all released work or request a
                    private screening link.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Button
                    variant="primary"
                    onClick={() => handleSelectCategory("all")}
                  >
                    Show All Work
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to={`/contact?type=${encodeURIComponent(activeCategoryLabel)}`}>
                      Request Private Reel
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 4. READY GRID */}
          {status === "ready" && projects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {projects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  priority={index < 2}
                />
              ))}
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
