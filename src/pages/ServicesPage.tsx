import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

import { getServices } from "@/lib/content";
import type { Service } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import {
  Button,
  Card,
  Container,
  Heading,
  Section,
  Skeleton,
  SmartImage,
  Tag,
} from "@/components/ui";
import { cn } from "@/lib/utils";

export default function ServicesPage() {
  const { settings, content } = useSiteContext();
  const [services, setServices] = useState<Service[] | null>(null);

  useEffect(() => {
    document.title = `Services — ${settings.studioName}`;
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

  return (
    <>
      {/* Header */}
      <Section spacing="md" tone="gradient" divider="bottom" grain>
        <Container className="flex flex-col gap-8">
          <Heading
            as="h1"
            size="display-lg"
            eyebrow={content["services.eyebrow"]}
            lead={content["services.subcopy"]}
          >
            {content["services.headline"] || "End-to-End Production"}
          </Heading>

          {services && services.length > 0 && (
            <nav
              aria-label="Service units"
              className="flex flex-wrap items-center gap-2 pt-2"
            >
              {services.map((srv) => (
                <a
                  key={srv.id}
                  href={`#${srv.slug}`}
                  className="inline-flex items-center gap-2 rounded-xs border border-border bg-surface-1 px-3 py-1.5 font-sans text-xs font-medium text-ink-secondary transition-colors duration-micro hover:border-border-strong hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="font-mono text-primary">{srv.number}</span>
                  <span>{srv.title}</span>
                </a>
              ))}
            </nav>
          )}
        </Container>
      </Section>

      {/* Service Chapters */}
      {!services ? (
        <Section spacing="md">
          <Container className="flex flex-col gap-8">
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-72 w-full" />
          </Container>
        </Section>
      ) : (
        services.length > 0 && (
          <Section spacing="md" tone="obsidian" divider="bottom">
            <Container className="flex flex-col gap-16 lg:gap-24">
              {services.map((service, index) => {
                const isReversed = index % 2 === 1;
                return (
                  <article
                    key={service.id}
                    id={service.slug}
                    className="scroll-mt-28 grid gap-8 lg:grid-cols-12 lg:items-center"
                  >
                    <div
                      className={cn(
                        "lg:col-span-6",
                        isReversed && "lg:order-2",
                      )}
                    >
                      <Card variant="framed" className="overflow-hidden p-2">
                        <SmartImage
                          src={service.coverImage}
                          alt={service.title}
                          aspectRatio="16/9"
                          priority={index === 0}
                          placeholderLabel="Service still coming soon"
                        />
                      </Card>
                    </div>

                    <div
                      className={cn(
                        "lg:col-span-6 flex flex-col items-start gap-5",
                        isReversed && "lg:order-1",
                      )}
                    >
                      <Tag variant="gold" mono>
                        UNIT {service.number}
                      </Tag>

                      <Heading
                        as="h2"
                        size="h1"
                        lead={service.description}
                      >
                        {service.title}
                      </Heading>

                      {service.deliverables.length > 0 && (
                        <ul className="grid sm:grid-cols-2 gap-3 w-full border-t border-border-subtle pt-4">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 font-sans text-sm text-ink-secondary"
                            >
                              <CheckCircle2 className="size-4 shrink-0 text-primary mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {service.workflowHighlights &&
                        service.workflowHighlights.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {service.workflowHighlights.map((hl) => (
                              <Tag key={hl} variant="muted">
                                {hl}
                              </Tag>
                            ))}
                          </div>
                        )}

                      <div className="pt-2">
                        <Button variant="outline" asChild>
                          <Link
                            to={`/contact?service=${encodeURIComponent(service.title)}`}
                          >
                            Scope {service.title}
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

      {/* AI-Assisted Filmmaking Editorial Architecture */}
      {content["services.ai.headline"] && (
        <Section spacing="md" tone="elevated">
          <Container>
            <Card variant="framed" className="p-6 sm:p-10 lg:p-12">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7 flex flex-col items-start gap-4">
                  <div className="inline-flex items-center gap-2 text-primary text-xs font-medium tracking-[0.12em] uppercase">
                    <Sparkles className="size-4" />
                    <span>{content["services.ai.eyebrow"] || "Hybrid Pipeline"}</span>
                  </div>
                  <Heading
                    as="h2"
                    size="h1"
                    lead={content["services.ai.body"]}
                  >
                    {content["services.ai.headline"]}
                  </Heading>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-3 rounded-sm border border-border bg-obsidian p-6">
                  <span className="font-mono text-xs text-primary uppercase">
                    Engagement Models
                  </span>
                  <div className="flex flex-col gap-3 text-sm text-ink-secondary">
                    <div className="border-b border-border-subtle pb-2.5">
                      <strong className="text-foreground block font-display">
                        Turnkey Film & Series Production
                      </strong>
                      Concept through final graded master.
                    </div>
                    <div className="border-b border-border-subtle pb-2.5">
                      <strong className="text-foreground block font-display">
                        Line Production & Mumbai Set Partner
                      </strong>
                      Crew, studio floor, camera packages, and local execution.
                    </div>
                    <div>
                      <strong className="text-foreground block font-display">
                        Post-Production, VFX & AI Previs Unit
                      </strong>
                      Dedicated editorial, compositing, or pre-shoot animatics.
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Container>
        </Section>
      )}

      <EnquiryCtaSection content={content} settings={settings} />
    </>
  );
}
