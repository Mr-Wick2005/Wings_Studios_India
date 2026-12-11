import { useEffect, useState } from "react";

import { getProcessSteps, getStudioPillars } from "@/lib/content";
import { getDisplayProcessSteps } from "@/lib/content/process-display";
import type { ProcessStep, StudioPillar } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import { WhyWingsSection } from "@/features/home/WhyWingsSection";
import {
  Container,
  Section,
  Skeleton,
  SmartImage,
} from "@/components/ui";

export default function ProcessPage() {
  const { settings, content } = useSiteContext();
  const [steps, setSteps] = useState<ProcessStep[] | null>(null);
  const [pillars, setPillars] = useState<StudioPillar[]>([]);
  const displaySteps = steps ? getDisplayProcessSteps(steps) : null;

  useEffect(() => {
    document.title = `Our Process — ${settings.studioName}`;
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
      {/* Editorial Header */}
      <Section spacing="md" tone="obsidian" divider="bottom" grain>
        <Container className="flex flex-col gap-4 max-w-3xl mr-auto">
          <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
            {content["process.eyebrow"] || "Production Pipeline"} // 06 Stages
          </span>
          <h1 className="font-display text-editorial-hero font-semibold text-foreground">
            {content["process.headline"] || "From First Brief to Final Master"}
          </h1>
          <p className="max-w-[58ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
            Every production moves through six transparent stages with concrete
            deliverables, timecoded review cuts, and technical QC.
          </p>
        </Container>
      </Section>

      {/* 6-Stage Editorial Chapters */}
      {!displaySteps ? (
        <Section spacing="md">
          <Container className="flex flex-col gap-8">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </Container>
        </Section>
      ) : (
        displaySteps.length > 0 && (
          <Section spacing="lg" tone="obsidian" divider="bottom">
            <Container className="divide-y divide-border">
              {displaySteps.map((step, index) => (
                <article
                  key={step.id}
                  className={
                    index === 0
                      ? "layout-grid pb-12 lg:items-center"
                      : "layout-grid py-12 lg:items-center"
                  }
                >
                  <div className="lg:col-span-2 flex flex-col gap-1">
                    <span className="font-display text-5xl sm:text-6xl font-semibold tracking-[-0.04em] text-primary">
                      {step.number}
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.15em] text-ink-muted uppercase">
                      {step.durationBadge}
                    </span>
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
                      {step.title}
                    </h2>
                    <p className="font-sans text-base leading-relaxed text-ink-secondary">
                      {step.description}
                    </p>

                    {step.deliverables.length > 0 && (
                      <ul className="flex flex-col gap-2 border-t border-border-subtle pt-4 font-mono text-xs text-foreground/90">
                        {step.deliverables.map((item) => (
                          <li key={item}>— {item}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="lg:col-span-5 overflow-hidden border border-border bg-surface-1">
                    <SmartImage
                      src={
                        index === 0
                          ? "/assets/generated/previs-desk.png"
                          : index === 2
                            ? "/assets/generated/soundstage-wide.png"
                            : index >= 3
                              ? "/assets/generated/post-suite.png"
                              : step.imageUrl ?? ""
                      }
                      alt={`${step.title} stage visual`}
                      aspectRatio="16/9"
                      priority={index === 0}
                      className="transition-transform duration-editorial ease-cinematic hover:scale-[1.02]"
                    />
                  </div>
                </article>
              ))}
            </Container>
          </Section>
        )
      )}

      {pillars.length > 0 && <WhyWingsSection pillars={pillars} />}

      <EnquiryCtaSection content={content} settings={settings} />
    </>
  );
}
