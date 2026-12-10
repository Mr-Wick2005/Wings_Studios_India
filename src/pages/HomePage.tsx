import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";

import {
  getFeaturedProjects,
  getProcessSteps,
  getServices,
  getShowreel,
  getStudioPillars,
  getStudioStats,
} from "@/lib/content";
import type {
  ProcessStep,
  Project,
  Service,
  Showreel,
  StudioPillar,
  StudioStat,
} from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import { ProjectCard } from "@/components/blocks/ProjectCard";
import { ShowreelModal } from "@/components/blocks/ShowreelModal";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Section,
  Skeleton,
  SmartImage,
  Tag,
} from "@/components/ui";

interface HomeData {
  showreel: Showreel | null;
  featuredProjects: Project[];
  services: Service[];
  processSteps: ProcessStep[];
  stats: StudioStat[];
  pillars: StudioPillar[];
}

export default function HomePage() {
  const { settings, content } = useSiteContext();
  const [data, setData] = useState<HomeData | null>(null);
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    document.title = `${settings.studioName} — ${settings.tagline}`;
  }, [settings.studioName, settings.tagline]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getShowreel(),
      getFeaturedProjects(),
      getServices(),
      getProcessSteps(),
      getStudioStats(),
      getStudioPillars(),
    ]).then(
      ([
        showreel,
        featuredProjects,
        services,
        processSteps,
        stats,
        pillars,
      ]) => {
        if (active) {
          setData({
            showreel,
            featuredProjects,
            services,
            processSteps,
            stats,
            pillars,
          });
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const heroHeadline = content["home.hero.headline"];
  const positioningStatement = content["home.positioning.statement"];

  return (
    <>
      {/* 1. STATIC CINEMATIC GRADIENT HERO (3D World deferred to next phase) */}
      {heroHeadline && (
        <section
          aria-label="Studio Hero"
          className="film-grain-subtle relative flex min-h-[calc(100svh-5rem)] items-center overflow-hidden border-b border-border bg-obsidian py-16 sm:py-24"
        >
          {/* Layered Anamorphic Optical Light-Cone Gradients */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_72%_38%,_rgba(201,162,77,0.20)_0%,_rgba(201,162,77,0.06)_38%,_transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_85%,_rgba(93,139,184,0.07)_0%,_transparent_50%)]"
          />
          {/* Subtle Horizontal Anamorphic Flare Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[42%] h-px bg-gradient-to-r from-transparent via-gold-400/25 to-transparent"
          />

          <Container className="relative z-raised">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8 flex flex-col items-start gap-6">
                {settings.availabilityBadge && (
                  <Badge variant="gold" dot>
                    {settings.availabilityBadge}
                  </Badge>
                )}

                <Heading
                  as="h1"
                  size="display-xl"
                  eyebrow={content["home.hero.eyebrow"]}
                  lead={content["home.hero.subcopy"]}
                >
                  {heroHeadline}
                </Heading>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  {data?.showreel && (
                    <Button
                      variant="primary"
                      size="lg"
                      magnetic
                      onClick={() => setReelOpen(true)}
                    >
                      <Play />
                      {content["home.hero.primaryCta"] || "Watch Showreel"}
                    </Button>
                  )}

                  <Button variant="outline" size="lg" magnetic asChild>
                    <Link to="/work">
                      {content["home.hero.secondaryCta"] || "Explore Selected Work"}
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Optical Frame Specification Slate */}
              <div className="lg:col-span-4">
                <Card
                  variant="framed"
                  className="bg-surface-1/75 backdrop-blur-sm p-6 gap-4"
                >
                  <div className="flex items-center justify-between">
                    <Tag variant="gold" mono>
                      MUMBAI · EST. 2020
                    </Tag>
                    <span className="font-mono text-xs text-ink-muted">
                      2.39:1 // 4K
                    </span>
                  </div>
                  <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                    End-to-end narrative series, brand commercials, VFX finishing,
                    and AI-assisted previsualization under one studio roof.
                  </p>
                  <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-ink-muted">
                    <span>Andheri East, Mumbai</span>
                    <Link
                      to="/contact"
                      className="font-medium text-primary hover:text-gold-300 transition-colors"
                    >
                      Book a Discovery Call
                    </Link>
                  </div>
                </Card>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* 2. POSITIONING STATEMENT + KPI COUNTERS */}
      {(positioningStatement || (data && data.stats.length > 0)) && (
        <Section spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-10">
            {positioningStatement && (
              <div className="max-w-4xl flex flex-col gap-3">
                {content["home.positioning.eyebrow"] && (
                  <span className="inline-flex items-center gap-2 font-sans text-xs font-medium tracking-[0.14em] text-primary uppercase">
                    <span className="h-px w-5 bg-primary/70" aria-hidden="true" />
                    {content["home.positioning.eyebrow"]}
                  </span>
                )}
                <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium leading-[1.22] tracking-[-0.02em] text-foreground text-balance">
                  {positioningStatement}
                </p>
              </div>
            )}

            {data && data.stats.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-border pt-8">
                {data.stats.map((stat) => (
                  <div
                    key={stat.id}
                    className="flex flex-col gap-1 border-l-2 border-primary pl-4"
                  >
                    <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-primary">
                      {stat.value}
                    </span>
                    <span className="font-sans text-xs sm:text-sm tracking-[0.06em] text-ink-secondary uppercase">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Container>
        </Section>
      )}

      {/* 3. SHOWREEL BLOCK */}
      {data?.showreel && (
        <Section spacing="md" tone="obsidian" divider="bottom">
          <Container className="flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <Heading
                eyebrow={content["home.showreel.eyebrow"]}
                size="h1"
                lead={content["home.showreel.subcopy"]}
              >
                {content["home.showreel.headline"] || data.showreel.title}
              </Heading>
              <Tag variant="outline" mono>
                REEL · {data.showreel.duration} · {data.showreel.year}
              </Tag>
            </div>

            <Card variant="framed" className="overflow-hidden p-2 sm:p-3">
              <button
                type="button"
                onClick={() => setReelOpen(true)}
                aria-label={`Play ${data.showreel.title}`}
                className="group relative block w-full overflow-hidden rounded-xs text-left outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <SmartImage
                  src={data.showreel.posterUrl}
                  alt={data.showreel.title}
                  aspectRatio="16/9"
                  placeholderLabel="Showreel preview frame coming soon"
                  className="transition-transform duration-editorial ease-cinematic group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/35 to-obsidian/20 transition-opacity duration-ui group-hover:opacity-80" />

                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <span className="inline-flex size-16 sm:size-20 items-center justify-center rounded-full border border-gold-300/70 bg-obsidian/80 text-primary shadow-gold-glow transition-transform duration-ui ease-cinematic group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Play className="size-6 sm:size-7 fill-current ml-0.5" />
                  </span>
                  <span className="font-display text-base sm:text-lg font-medium text-foreground">
                    Play Full Showreel ({data.showreel.duration})
                  </span>
                </div>
              </button>
            </Card>
          </Container>
        </Section>
      )}

      {/* 4. FEATURED WORK */}
      {!data ? (
        <Section spacing="md" divider="bottom">
          <Container className="grid md:grid-cols-2 gap-6">
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="aspect-video w-full" />
          </Container>
        </Section>
      ) : (
        data.featuredProjects.length > 0 && (
          <Section spacing="md" tone="obsidian" divider="bottom">
            <Container className="flex flex-col gap-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <Heading
                  eyebrow={content["home.work.eyebrow"]}
                  size="h1"
                  lead={content["home.work.subcopy"]}
                >
                  {content["home.work.headline"] || "Selected Work"}
                </Heading>

                <Button variant="outline" asChild>
                  <Link to="/work">
                    View All Work
                    <ArrowRight />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {data.featuredProjects.map((project, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    priority={index < 2}
                  />
                ))}
              </div>
            </Container>
          </Section>
        )
      )}

      {/* 5. SERVICES SNAPSHOT */}
      {data && data.services.length > 0 && (
        <Section spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <Heading
                eyebrow={content["home.services.eyebrow"]}
                size="h1"
                lead={content["home.services.subcopy"]}
              >
                {content["home.services.headline"] || "Capabilities"}
              </Heading>

              <Button variant="ghost" asChild>
                <Link to="/services">
                  Explore All Services
                  <ArrowRight />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.services.map((service) => (
                <Card
                  key={service.id}
                  variant="interactive"
                  className="overflow-hidden gap-0 p-0"
                >
                  <Link
                    to={`/services#${service.slug}`}
                    className="group flex h-full flex-col sm:flex-row outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <div className="sm:w-2/5 shrink-0 border-b sm:border-b-0 sm:border-r border-border">
                      <SmartImage
                        src={service.coverImage}
                        alt={service.title}
                        aspectRatio="4/3"
                        wrapperClassName="h-full"
                        placeholderLabel="Service frame coming soon"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                      <div className="flex flex-col gap-2">
                        <span className="font-mono text-xs text-primary">
                          UNIT {service.number}
                        </span>
                        <h3 className="font-display text-xl font-medium text-foreground group-hover:text-primary transition-colors">
                          {service.title}
                        </h3>
                        <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                          {service.summary}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-primary">
                        Inspect Deliverables
                        <ArrowRight className="size-3.5 transition-transform duration-micro group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Card>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 6. PROCESS STRIP */}
      {data && data.processSteps.length > 0 && (
        <Section spacing="md" tone="obsidian" divider="bottom">
          <Container className="flex flex-col gap-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <Heading
                eyebrow={content["home.process.eyebrow"]}
                size="h1"
                lead={content["home.process.subcopy"]}
              >
                {content["home.process.headline"] || "Production Pipeline"}
              </Heading>

              <Button variant="outline" asChild>
                <Link to="/process">
                  See Full Pipeline
                  <ArrowRight />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {data.processSteps.map((step) => (
                <Card key={step.id} variant="default" className="gap-3 p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-primary">
                      {step.number}
                    </span>
                    <Tag variant="outline" mono>
                      {step.durationBadge.split("·")[0]?.trim() || step.number}
                    </Tag>
                  </div>
                  <h3 className="font-display text-base font-medium text-foreground">
                    {step.title}
                  </h3>
                  <p className="font-sans text-xs leading-relaxed text-ink-muted">
                    {step.subtitle}
                  </p>
                </Card>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 7. STUDIO INTRO & CORE PILLARS */}
      {(content["home.studio.headline"] || (data && data.pillars.length > 0)) && (
        <Section spacing="md" tone="elevated">
          <Container className="flex flex-col gap-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 flex flex-col items-start gap-6">
                <Heading
                  eyebrow={content["home.studio.eyebrow"]}
                  size="h1"
                  lead={content["home.studio.body"]}
                >
                  {content["home.studio.headline"] || "About Wings Studios India"}
                </Heading>

                <Button variant="outline" asChild>
                  <Link to="/about">
                    Meet the Founder & Team
                    <ArrowRight />
                  </Link>
                </Button>
              </div>

              <div className="lg:col-span-6">
                <Card variant="framed" className="overflow-hidden p-2">
                  <SmartImage
                    src="/assets/whoweare-section.png"
                    alt="Wings Studios India production floor"
                    aspectRatio="16/9"
                    placeholderLabel="Studio photograph coming soon"
                  />
                </Card>
              </div>
            </div>

            {data && data.pillars.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {data.pillars.map((pillar) => (
                  <Card key={pillar.id} variant="default">
                    <CardHeader>
                      <CardTitle>{pillar.title}</CardTitle>
                      <CardDescription>{pillar.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="h-0.5 w-10 bg-primary" aria-hidden="true" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </Container>
        </Section>
      )}

      {/* 8. ENQUIRY CTA */}
      <EnquiryCtaSection content={content} settings={settings} />

      {/* Showreel Cinema Modal */}
      <ShowreelModal
        showreel={data?.showreel ?? null}
        open={reelOpen}
        onOpenChange={setReelOpen}
      />
    </>
  );
}
