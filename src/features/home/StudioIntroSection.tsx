import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { Container, Section, SmartImage } from "@/components/ui";
import type { SiteContent, SiteSettings, StudioStat } from "@/types/content";

/* ==========================================================================
   SECTION 02 — STUDIO INTRODUCTION
   Balanced two-column editorial layout pairing a proportionate studio
   introduction on the left with studio cinematography imagery & verified facts.
   ========================================================================== */

interface StudioIntroSectionProps {
  content: SiteContent;
  settings?: SiteSettings;
  stats: StudioStat[];
}

export function StudioIntroSection({
  content,
  stats,
}: StudioIntroSectionProps) {
  const headline =
    content["home.positioning.statement"] ||
    "From the first frame of an idea to the final master on screen.";

  return (
    <Section spacing="lg" tone="obsidian" divider="bottom">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col gap-7">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                01 // Studio Introduction
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground text-balance">
                {headline}
              </h2>
            </div>

            <div className="flex flex-col gap-4 max-w-[56ch] font-sans text-base leading-relaxed text-ink-secondary">
              <p>
                {content["about.storyParagraph1"] ||
                  "Operating out of Mumbai's core production corridor, we partner with brands, advertising agencies, and producers to craft visual work that endures."}
              </p>
              <p>
                {content["about.storyParagraph2"] ||
                  "Our pipeline bridges classical filmmaking discipline—script craft, lighting design, lens selection, and editorial rhythm—with modern VFX compositing and AI-assisted previsualization."}
              </p>
            </div>

            {stats.length > 0 && (
              <dl className="grid grid-cols-3 gap-6 border-y border-border py-5">
                {stats.map((stat) => (
                  <div key={stat.id} className="flex flex-col gap-1">
                    <dt className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                      {stat.value}
                    </dt>
                    <dd className="font-sans text-xs leading-snug text-ink-muted">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div>
              <Link
                to="/about"
                className="group inline-flex w-fit items-center gap-2 border-b border-primary/60 pb-1 font-sans text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Inside the Studio</span>
                <ArrowUpRight className="size-4 text-primary transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          {/* Right Studio Visual Column */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden border border-border bg-surface-1 shadow-cinema">
              <SmartImage
                src="/assets/whoweare-section.png"
                alt="Wings Studios India cinematography and studio production setup"
                aspectRatio="4/3"
                className="transition-transform duration-editorial ease-cinematic hover:scale-[1.025]"
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
