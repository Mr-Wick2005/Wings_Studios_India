import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

import { getProcessSteps, getStudioPillars } from "@/lib/content";
import type { ProcessStep, StudioPillar } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import {
  Card,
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

export default function ProcessPage() {
  const { settings, content } = useSiteContext();
  const [steps, setSteps] = useState<ProcessStep[] | null>(null);
  const [pillars, setPillars] = useState<StudioPillar[]>([]);

  useEffect(() => {
    document.title = `Process — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    let active = true;
    Promise.all([getProcessSteps(), getStudioPillars()]).then(
      ([loadedSteps, loadedPillars]) => {
        if (active) {
          setSteps(loadedSteps);
          setPillars(loadedPillars);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Header */}
      <Section spacing="md" tone="gradient" divider="bottom" grain>
        <Container>
          <Heading
            as="h1"
            size="display-lg"
            eyebrow={content["process.eyebrow"]}
            lead={content["process.subcopy"]}
          >
            {content["process.headline"] || "Production Pipeline"}
          </Heading>
        </Container>
      </Section>

      {/* 5-Stage Timeline */}
      {!steps ? (
        <Section spacing="md">
          <Container className="flex flex-col gap-6">
            <Skeleton className="h-56 w-full" />
            <Skeleton className="h-56 w-full" />
          </Container>
        </Section>
      ) : (
        steps.length > 0 && (
          <Section spacing="md" tone="obsidian" divider="bottom">
            <Container className="flex flex-col gap-8">
              {steps.map((step, index) => (
                <Card
                  key={step.id}
                  variant="framed"
                  className="overflow-hidden p-6 sm:p-8"
                >
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7 flex flex-col gap-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Tag variant="gold" mono>
                          STAGE {step.number}
                        </Tag>
                        <Tag variant="outline" mono>
                          {step.durationBadge}
                        </Tag>
                      </div>

                      <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-medium text-foreground">
                          {step.title}
                        </h2>
                        {step.subtitle && (
                          <p className="mt-1 font-sans text-sm text-primary">
                            {step.subtitle}
                          </p>
                        )}
                      </div>

                      <p className="font-sans text-base leading-relaxed text-ink-secondary">
                        {step.description}
                      </p>

                      {step.deliverables.length > 0 && (
                        <div className="border-t border-border-subtle pt-4">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted block mb-2.5">
                            Gate Sign-Off Deliverables
                          </span>
                          <ul className="grid sm:grid-cols-2 gap-2">
                            {step.deliverables.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 font-sans text-sm text-ink-secondary"
                              >
                                <CheckCircle2 className="size-4 shrink-0 text-primary mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5">
                      <SmartImage
                        src={step.imageUrl ?? ""}
                        alt={`${step.title} stage frame`}
                        aspectRatio="16/9"
                        priority={index === 0}
                        placeholderLabel={`Stage ${step.number} visual coming soon`}
                        wrapperClassName="rounded-sm border border-border"
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </Container>
          </Section>
        )
      )}

      {/* Operational Guarantees */}
      {pillars.length > 0 && (
        <Section spacing="md" tone="elevated">
          <Container className="flex flex-col gap-8">
            <Heading eyebrow="Studio Discipline" size="h1">
              Operational Commitments
            </Heading>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pillars.map((pillar) => (
                <Card key={pillar.id}>
                  <CardHeader>
                    <CardTitle>{pillar.title}</CardTitle>
                    <CardDescription>{pillar.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <EnquiryCtaSection content={content} settings={settings} />
    </>
  );
}
