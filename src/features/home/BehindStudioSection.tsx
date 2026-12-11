import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { Button, Container, Section, SmartImage } from "@/components/ui";
import type { SiteContent, TeamMember } from "@/types/content";

/* ==========================================================================
   SECTION 07 — FOUNDER & CREATIVE DIRECTOR
   Dedicated founder-led editorial presentation. Zero team grids or cards.
   ========================================================================== */

interface BehindStudioSectionProps {
  founder: TeamMember | null;
  content: SiteContent;
}

export function BehindStudioSection({
  founder,
  content,
}: BehindStudioSectionProps) {
  if (!founder) return null;

  return (
    <Section spacing="lg" tone="elevated" divider="bottom">
      <Container className="flex flex-col gap-12 lg:gap-16">
        {/* Section Header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between border-b border-border pb-8">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              06 // Founder &amp; Creative Director
            </span>
            <h2 className="font-display text-editorial-chapter font-semibold text-foreground">
              {content["home.studio.headline"] ||
                "Tradition on Set. Precision in the Suite."}
            </h2>
          </div>

          <Button variant="ghost" asChild>
            <Link to="/about">
              Studio Story
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* Dedicated Founder Editorial Presentation */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-md overflow-hidden border border-border bg-obsidian shadow-cinema lg:mx-0">
              <SmartImage
                src={founder.photoUrl}
                alt={`${founder.name} — Founder & Creative Director`}
                aspectRatio="4/5"
                className="transition-transform duration-editorial ease-cinematic hover:scale-[1.02]"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-6 lg:pl-4">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              FOUNDER &amp; CREATIVE DIRECTOR
            </span>

            <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] text-foreground">
              {founder.name}
            </h3>

            {founder.bio && (
              <p className="max-w-[54ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {founder.bio}
              </p>
            )}

            <blockquote className="mt-2 max-w-[50ch] border-l-2 border-primary pl-5 font-display text-lg sm:text-xl font-normal leading-snug text-foreground/95">
              &ldquo;
              {content["about.visionQuote"] ||
                "To build a future-ready film studio where classical cinematography and emerging visual tools serve the story first."}
              &rdquo;
            </blockquote>
          </div>
        </div>
      </Container>
    </Section>
  );
}
