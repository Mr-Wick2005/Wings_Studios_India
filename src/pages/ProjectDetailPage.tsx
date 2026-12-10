import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

import { getProjectBySlug } from "@/lib/content";
import type { ProjectDetailPayload } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  MediaPlaceholder,
  Section,
  Skeleton,
  SmartImage,
  Tag,
} from "@/components/ui";

export default function ProjectDetailPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { settings, content } = useSiteContext();

  const [payload, setPayload] = useState<ProjectDetailPayload | null | undefined>(
    undefined,
  );
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setPayload(undefined);
    setVideoFailed(false);

    getProjectBySlug(slug).then((result) => {
      if (active) {
        setPayload(result);
        document.title = result
          ? result.project.seoTitle ||
            `${result.project.title} — ${settings.studioName}`
          : `Project Not Found — ${settings.studioName}`;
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
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="aspect-video w-full" />
        </Container>
      </Section>
    );
  }

  if (payload === null) {
    return (
      <Section spacing="lg" tone="gradient" grain>
        <Container size="narrow" className="text-center flex flex-col items-center gap-6">
          <Tag variant="gold" mono>
            SLATE NOT FOUND
          </Tag>
          <Heading
            as="h1"
            size="display-lg"
            align="center"
            lead="That case study URL does not match any published production in our archive."
          >
            Production Reel Unavailable
          </Heading>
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
  const hasNarrative = Boolean(
    project.brief || project.concept || project.approach || project.outcome,
  );

  return (
    <>
      {/* 1. COVER & OVERVIEW */}
      <Section spacing="md" tone="gradient" divider="bottom" grain>
        <Container className="flex flex-col gap-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/work">
                <ArrowLeft />
                All Productions
              </Link>
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              <Tag variant="gold">{project.categoryLabel}</Tag>
              <Tag variant="outline" mono>
                {project.aspectRatio}
              </Tag>
              {project.isConcept && (
                <Badge variant="info">Concept / R&amp;D Study</Badge>
              )}
              {project.isSampleNarrative && !project.isConcept && (
                <Badge variant="secondary">Sample Case Notes</Badge>
              )}
            </div>
          </div>

          <Heading
            as="h1"
            size="display-xl"
            lead={project.overview || undefined}
          >
            {project.title}
          </Heading>

          <Card variant="framed" className="overflow-hidden p-2 sm:p-3">
            {project.videoUrl && !videoFailed ? (
              <video
                key={project.videoUrl}
                src={project.videoUrl}
                poster={project.coverImage || undefined}
                controls
                playsInline
                onError={() => setVideoFailed(true)}
                className="aspect-video w-full rounded-xs bg-obsidian object-cover"
              />
            ) : (
              <SmartImage
                src={project.coverImage}
                alt={project.coverImageAlt || `${project.title} master cover frame`}
                aspectRatio="16/9"
                priority
                placeholderLabel="Master project frame coming soon"
                wrapperClassName="rounded-xs"
              />
            )}
          </Card>

          {/* Metadata Callsheet Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 rounded-md border border-border bg-surface-1 p-5 sm:p-6">
            {project.client && (
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  Client / Slate
                </span>
                <span className="font-sans text-sm font-medium text-foreground">
                  {project.client}
                </span>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                Year
              </span>
              <span className="font-mono text-sm text-foreground">
                {project.year}
              </span>
            </div>
            {project.duration && (
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                  Format & Runtime
                </span>
                <span className="font-sans text-sm text-foreground">
                  {project.duration}
                </span>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
                Framing
              </span>
              <span className="font-mono text-sm text-foreground">
                {project.aspectRatio}
              </span>
            </div>
          </div>
        </Container>
      </Section>

      {/* 2. BRIEF, CONCEPT, APPROACH, OUTCOME & DELIVERABLES */}
      {(hasNarrative || project.deliverables.length > 0) && (
        <Section spacing="md" tone="obsidian" divider="bottom">
          <Container className="grid gap-10 lg:grid-cols-12">
            {hasNarrative && (
              <div className="lg:col-span-8 flex flex-col gap-8">
                {project.brief && (
                  <div className="flex flex-col gap-2.5">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-primary">
                      01 · The Brief
                    </span>
                    <p className="font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.brief}
                    </p>
                  </div>
                )}

                {project.concept && (
                  <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-primary">
                      02 · Creative Concept
                    </span>
                    <p className="font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.concept}
                    </p>
                  </div>
                )}

                {project.approach && (
                  <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-primary">
                      03 · Production & Post Approach
                    </span>
                    <p className="font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.approach}
                    </p>
                  </div>
                )}

                {project.outcome && (
                  <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-primary">
                      04 · Outcome
                    </span>
                    <p className="font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                      {project.outcome}
                    </p>
                  </div>
                )}
              </div>
            )}

            {project.deliverables.length > 0 && (
              <div className="lg:col-span-4">
                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle>Deliverables</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex flex-col gap-3">
                      {project.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 font-sans text-sm text-ink-secondary"
                        >
                          <CheckCircle2 className="size-4 shrink-0 text-primary mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            )}
          </Container>
        </Section>
      )}

      {/* 3. GALLERY / VIDEO STILLS */}
      {project.gallery.length > 0 && (
        <Section spacing="md" tone="elevated" divider="bottom">
          <Container className="flex flex-col gap-8">
            <Heading
              eyebrow="Frames & Production Plates"
              size="h2"
              lead="Selected graded stills and behind-the-scenes production slots."
            >
              Visual Breakdown
            </Heading>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.gallery.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col gap-2.5 overflow-hidden rounded-md border border-border bg-background p-2.5"
                >
                  {item.type === "video" ? (
                    item.url ? (
                      <video
                        src={item.url}
                        poster={item.posterUrl}
                        controls
                        playsInline
                        className="aspect-video w-full rounded-xs bg-obsidian object-cover"
                      />
                    ) : (
                      <MediaPlaceholder
                        aspectRatio={item.aspectRatio}
                        label="Video clip coming soon"
                      />
                    )
                  ) : (
                    <SmartImage
                      src={item.url}
                      alt={item.altText || item.caption || project.title}
                      aspectRatio={item.aspectRatio}
                      placeholderLabel="Image coming soon"
                      wrapperClassName="rounded-xs"
                    />
                  )}
                  {item.caption && (
                    <figcaption className="px-1.5 pb-1 font-sans text-xs text-ink-muted">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 4. CREDITS */}
      {project.credits.length > 0 && (
        <Section spacing="sm" tone="obsidian" divider="bottom">
          <Container className="flex flex-col gap-6">
            <Heading eyebrow="Production Roll" size="h2">
              Credits
            </Heading>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {project.credits.map((credit) => (
                <div
                  key={`${credit.role}-${credit.name}`}
                  className="rounded-sm border border-border bg-surface-1 p-4"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-primary">
                    {credit.role}
                  </dt>
                  <dd className="mt-1 font-display text-base font-medium text-foreground">
                    {credit.name}
                  </dd>
                </div>
              ))}
            </dl>
          </Container>
        </Section>
      )}

      {/* 5. PREVIOUS / NEXT NAVIGATION */}
      {(previous || next) && (
        <Section spacing="sm" tone="elevated">
          <Container className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {previous ? (
              <Card variant="interactive" className="p-0">
                <Link
                  to={`/work/${previous.slug}`}
                  className="flex items-center justify-between gap-4 p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center gap-3">
                    <ArrowLeft className="size-5 text-primary shrink-0" />
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                        Previous Production
                      </span>
                      <p className="font-display text-lg font-medium text-foreground">
                        {previous.title}
                      </p>
                    </div>
                  </div>
                  <Tag variant="outline">{previous.categoryLabel}</Tag>
                </Link>
              </Card>
            ) : (
              <div className="hidden md:block" />
            )}

            {next && (
              <Card variant="interactive" className="p-0">
                <Link
                  to={`/work/${next.slug}`}
                  className="flex items-center justify-between gap-4 p-6 text-right outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Tag variant="outline">{next.categoryLabel}</Tag>
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                        Next Production
                      </span>
                      <p className="font-display text-lg font-medium text-foreground">
                        {next.title}
                      </p>
                    </div>
                    <ArrowRight className="size-5 text-primary shrink-0" />
                  </div>
                </Link>
              </Card>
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
