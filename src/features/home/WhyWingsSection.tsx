import { Container, Section } from "@/components/ui";
import type { StudioPillar } from "@/types/content";

/* ==========================================================================
   SECTION 08 — WHY WINGS STUDIOS
   Asymmetric architectural ledger presenting the studio's 5 differentiators
   through strong typographic contrast and fine hairlines (zero 3-card boxes).
   ========================================================================== */

interface WhyWingsSectionProps {
  pillars: StudioPillar[];
}

export function WhyWingsSection({ pillars }: WhyWingsSectionProps) {
  if (pillars.length === 0) return null;

  return (
    <Section spacing="lg" tone="obsidian" divider="bottom">
      <Container className="grid gap-12 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Thesis */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-5 lg:pr-8">
          <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
            07 // Why Wings Studios
          </span>
          <h2 className="font-display text-editorial-chapter font-semibold text-foreground text-balance">
            Built for Producers Who Refuse Generic Frames.
          </h2>
          <p className="max-w-[44ch] font-sans text-base leading-relaxed text-ink-secondary">
            Commercials and episodic series succeed when creative vision, set
            engineering, and post-production finishing speak the exact same
            language from day one.
          </p>
        </div>

        {/* Right Architectural Chapters */}
        <div className="lg:col-span-7 divide-y divide-border border-y border-border">
          {pillars.map((pillar, idx) => (
            <article
              key={pillar.id}
              className="group grid gap-4 py-8 sm:grid-cols-12 sm:items-baseline sm:gap-6 transition-colors"
            >
              <span className="sm:col-span-2 font-mono text-xs tracking-[0.18em] text-primary">
                0{idx + 1}
              </span>
              <div className="sm:col-span-10 flex flex-col gap-2.5">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground transition-colors group-hover:text-primary">
                  {pillar.title}
                </h3>
                <p className="max-w-[54ch] font-sans text-base leading-relaxed text-ink-secondary">
                  {pillar.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
