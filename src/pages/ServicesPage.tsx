import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { getServices } from "@/lib/content";
import type { Service } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import {
  Button,
  Container,
  Section,
  Skeleton,
  SmartImage,
} from "@/components/ui";
import { cn } from "@/lib/utils";

export default function ServicesPage() {
  const { settings, content } = useSiteContext();
  const [services, setServices] = useState<Service[] | null>(null);

  useEffect(() => {
    document.title = `Capabilities — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    let active = true;
    getServices().then((rows) => {
      if (active) setServices(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  const editorialImageFor = (index: number, fallback: string) =>
    [
      "/assets/generated/previs-desk.png",
      "/assets/generated/soundstage-wide.png",
      "/assets/generated/post-suite.png",
      "/assets/ai-film.png",
    ][index] || fallback;

  return (
    <>
      {/* Editorial Header */}
      <Section spacing="md" tone="obsidian" divider="bottom" grain>
        <Container className="flex flex-col gap-10">
          <div className="flex flex-col gap-4 max-w-3xl">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              {content["services.eyebrow"] || "Our Capabilities"} // Mumbai
            </span>
            <h1 className="font-display text-editorial-hero font-semibold text-foreground">
              {content["services.headline"] || "End-to-End Film Production"}
            </h1>
            <p className="max-w-[60ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
              {content["services.subcopy"] ||
                "From concept treatments and AI previsualization to principal photography, VFX compositing, colour grading, and final master delivery."}
            </p>
          </div>

          {services && services.length > 0 && (
            <nav
              aria-label="Service units"
              className="flex flex-wrap items-center gap-3 border-t border-border pt-6"
            >
              {services.map((srv) => (
                <a
                  key={srv.id}
                  href={`#${srv.slug}`}
                  className="inline-flex items-center gap-2.5 border border-border bg-surface-1 px-4 py-2 font-mono text-xs tracking-[0.14em] text-ink-secondary uppercase transition-colors hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="text-primary">{srv.number}</span>
                  <span>{srv.title}</span>
                </a>
              ))}
            </nav>
          )}
        </Container>
      </Section>

      {/* Editorial Capability Chapters */}
      {!services ? (
        <Section spacing="md">
          <Container className="flex flex-col gap-10">
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
          </Container>
        </Section>
      ) : (
        services.length > 0 && (
          <Section spacing="lg" tone="obsidian" divider="bottom">
            <Container className="divide-y divide-border">
              {services.map((service, index) => {
                const isReversed = index % 2 === 1;
                return (
                  <article
                    key={service.id}
                    id={service.slug}
                    className={cn(
                      "layout-grid scroll-mt-28 lg:items-center",
                      index === 0 ? "pb-12 lg:pb-16" : "py-12 lg:py-16",
                    )}
                  >
                    <div
                      className={cn(
                        "lg:col-span-6 overflow-hidden border border-border bg-surface-1",
                        isReversed && "lg:order-2",
                      )}
                    >
                      <SmartImage
                        src={editorialImageFor(index, service.coverImage)}
                        alt={service.title}
                        aspectRatio={index === 1 ? "3/2" : "4/3"}
                        priority={index === 0}
                        className="transition-transform duration-editorial ease-cinematic hover:scale-[1.02]"
                      />
                    </div>

                    <div
                      className={cn(
                        "lg:col-span-6 flex flex-col items-start gap-6 border-l-2 border-primary pl-6",
                        isReversed ? "lg:order-1 lg:pr-10" : "lg:pl-10",
                      )}
                    >
                      <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                        UNIT {service.number} // WINGS STUDIOS
                      </span>

                      <h2 className="font-display text-editorial-chapter font-semibold text-foreground">
                        {service.title}
                      </h2>

                      <p className="max-w-[56ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                        {service.description}
                      </p>

                      {service.deliverables.length > 0 && (
                        <ul className="grid w-full gap-3 border-t border-border pt-5 sm:grid-cols-2">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-center gap-2.5 font-sans text-sm text-foreground/90"
                            >
                              <span
                                aria-hidden="true"
                                className="size-1.5 shrink-0 rounded-full bg-primary"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="pt-2">
                        <Button variant="outline" asChild>
                          <Link
                            to={`/contact?service=${encodeURIComponent(service.title)}`}
                          >
                            Commission {service.title}
                            <ArrowRight />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </Container>
          </Section>
        )
      )}

      {/* Hybrid AI-Assisted Filmmaking & Engagement Architecture */}
      {content["services.ai.headline"] && (
        <Section spacing="lg" tone="elevated" divider="bottom">
          <Container className="layout-grid lg:items-start">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="font-mono text-xs tracking-[0.18em] text-cinema-blue-light uppercase">
                {content["services.ai.eyebrow"] || "Hybrid Filmmaking"}
              </span>
              <h2 className="font-display text-editorial-statement font-semibold text-foreground text-balance">
                {content["services.ai.headline"]}
              </h2>
              <p className="max-w-[58ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {content["services.ai.body"]}
              </p>
            </div>

            <div className="lg:col-span-5 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase block mb-5">
                Engagement Models
              </span>
              <div className="divide-y divide-border-subtle">
                <div className="pb-4">
                  <strong className="font-display text-lg font-medium text-foreground block">
                    01 · Turnkey Film &amp; Series Production
                  </strong>
                  <span className="font-sans text-sm text-ink-secondary">
                    Script development through final graded broadcast/OTT master.
                  </span>
                </div>
                <div className="py-4">
                  <strong className="font-display text-lg font-medium text-foreground block">
                    02 · Mumbai Line Production &amp; Floor Partner
                  </strong>
                  <span className="font-sans text-sm text-ink-secondary">
                    Crew, cinema camera packages, lighting grip, and local execution.
                  </span>
                </div>
                <div className="pt-4">
                  <strong className="font-display text-lg font-medium text-foreground block">
                    03 · Dedicated Post, VFX &amp; AI Previs Unit
                  </strong>
                  <span className="font-sans text-sm text-ink-secondary">
                    Editorial, compositing, colour finishing, or pre-shoot animatics.
                  </span>
                </div>
              </div>
            </div>
          </Container>
        </Section>
      )}

      <EnquiryCtaSection content={content} settings={settings} />
    </>
  );
}
