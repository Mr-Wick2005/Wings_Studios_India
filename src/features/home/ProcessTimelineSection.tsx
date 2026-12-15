import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { Button, Container, Section } from "@/components/ui";
import { loadGsap } from "@/lib/motion/gsap";
import { REDUCED_MOTION_QUERY } from "@/lib/motion/use-motion-preferences";
import type { ProcessStep, SiteContent } from "@/types/content";

/* ==========================================================================
   SECTION 06 — OUR PROCESS
   Cinematic 5-stage production timeline:
     01 — Discovery & Creative Brief
     02 — Script, Storyboard & AI Previsualization
     03 — Principal Photography
     04 — Editorial, VFX & Colour Grading
     05 — Final Master Delivery
   Horizontal architectural track on desktop with GSAP scroll-scrubbed progress
   bar; vertical chronological rail on mobile. 100% readable without animation.
   ========================================================================== */

interface ProcessTimelineSectionProps {
  steps: ProcessStep[];
  content: SiteContent;
}

export function ProcessTimelineSection({
  steps,
  content,
}: ProcessTimelineSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const fillLineRef = useRef<HTMLDivElement>(null);
  const mobileFillRef = useRef<HTMLDivElement>(null);

  const ordered = [...steps].sort((a, b) => a.order - b.order);

  useEffect(() => {
    const scope = sectionRef.current;
    if (!scope || typeof window === "undefined") return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (disposed) return;

        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: scope,
            start: "top 75%",
            end: "bottom 45%",
            onUpdate: (self) => {
              const p = self.progress.toFixed(3);
              if (fillLineRef.current) {
                fillLineRef.current.style.transform = `scaleX(${p})`;
              }
              if (mobileFillRef.current) {
                mobileFillRef.current.style.transform = `scaleY(${p})`;
              }
            },
          });
        }, scope);

        teardown = () => ctx.revert();
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [ordered.length]);

  if (ordered.length === 0) return null;

  return (
    <Section spacing="lg" tone="obsidian" divider="bottom">
      <div ref={sectionRef}>
        <Container className="flex flex-col gap-14 lg:gap-20">
          {/* Header */}
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-3 max-w-2xl">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                05 // {content["home.process.eyebrow"] || "Our Process"}
              </span>
              <h2 className="font-display text-editorial-chapter font-semibold text-foreground">
                From First Brief to Final Master
              </h2>
              <p className="font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {content["home.process.subcopy"] ||
                  "Every commission moves through five transparent production gates with clear creative sign-offs and technical QC."}
              </p>
            </div>

            <Button variant="outline" asChild>
              <Link to="/process">
                Inspect Gate Deliverables
                <ArrowRight />
              </Link>
            </Button>
          </div>

          {/* Desktop Horizontal Timeline + Mobile Vertical Progression */}
          <div className="relative">
            {/* Desktop Horizontal Track Bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative mb-10 hidden h-px w-full bg-border lg:block"
            >
              <div
                ref={fillLineRef}
                className="h-full w-full origin-left scale-x-100 bg-primary transition-transform duration-75"
                style={{ transform: "scaleX(0.2)" }}
              />
            </div>

            {/* Mobile Vertical Rail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-3.5 top-3 w-px bg-border lg:hidden"
            >
              <div
                ref={mobileFillRef}
                className="h-full w-full origin-top bg-primary transition-transform duration-75"
                style={{ transform: "scaleY(0.2)" }}
              />
            </div>

            <ol className="grid gap-10 lg:grid-cols-5 lg:gap-7">
              {ordered.map((step) => (
                <li
                  key={step.id}
                  className="relative flex flex-col gap-4 pl-10 lg:pl-0"
                >
                  {/* Node Marker */}
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="absolute left-2 top-1.5 size-3 rounded-full border-2 border-primary bg-obsidian lg:static lg:-mt-[2.85rem]"
                    />
                    <span className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                      {step.number}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase">
                      {step.durationBadge.split("·")[1]?.trim() || "GATE"}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-foreground">
                    {step.title}
                  </h3>

                  <p className="font-sans text-sm leading-relaxed text-ink-secondary">
                    {step.description || step.subtitle}
                  </p>

                  {step.deliverables.length > 0 && (
                    <ul className="mt-auto flex flex-col gap-1.5 border-t border-border-subtle pt-3.5 font-mono text-[11px] text-ink-muted">
                      {step.deliverables.slice(0, 2).map((d) => (
                        <li key={d} className="leading-relaxed">
                          — {d}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </div>
    </Section>
  );
}
