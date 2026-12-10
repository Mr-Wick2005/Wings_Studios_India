import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { Button, Container, Section, SmartImage } from "@/components/ui";
import type { SiteContent, TeamMember } from "@/types/content";

/* ==========================================================================
   SECTION 07 — BEHIND THE STUDIO
   Authentic editorial portrait & studio spread introducing verified founder
   Gali Muralidhar and the verified core production crew — zero fabricated bios.
   ========================================================================== */

interface BehindStudioSectionProps {
  founder: TeamMember | null;
  members: TeamMember[];
  content: SiteContent;
}

export function BehindStudioSection({
  founder,
  members,
  content,
}: BehindStudioSectionProps) {
  if (!founder && members.length === 0) return null;

  return (
    <Section spacing="lg" tone="elevated" divider="bottom">
      <Container className="flex flex-col gap-16 lg:gap-24">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-border pb-8">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              06 // {content["home.studio.eyebrow"] || "Behind the Studio"}
            </span>
            <h2 className="font-display text-editorial-chapter font-semibold text-foreground">
              {content["home.studio.headline"] ||
                "Tradition on Set. Precision in the Suite."}
            </h2>
          </div>

          <Button variant="ghost" asChild>
            <Link to="/about">
              Full Studio Story
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* Founder Editorial Feature */}
        {founder && (
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-md overflow-hidden border border-border bg-obsidian lg:mx-0">
                <SmartImage
                  src={founder.photoUrl}
                  alt={founder.name}
                  aspectRatio="4/5"
                  className="grayscale-[20%] transition-all duration-reveal ease-cinematic hover:grayscale-0"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-6 lg:pl-8">
              <div className="flex items-center gap-3 font-mono text-xs tracking-[0.16em] text-primary uppercase">
                <span>FOUNDER &amp; CREATIVE DIRECTOR</span>
                <span className="h-px w-8 bg-primary/60" />
                <span className="text-ink-muted">MUMBAI</span>
              </div>

              <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] text-foreground">
                {founder.name}
              </h3>

              {founder.bio && (
                <p className="max-w-[56ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                  {founder.bio}
                </p>
              )}

              <blockquote className="max-w-[52ch] border-l-2 border-primary pl-5 font-display text-lg sm:text-xl font-normal leading-snug text-foreground/90">
                &ldquo;
                {content["about.visionQuote"] ||
                  "To build a future-ready creative studio blending cinematic tradition with emerging technology."}
                &rdquo;
              </blockquote>
            </div>
          </div>
        )}

        {/* Core Production Crew Strip */}
        {members.length > 0 && (
          <div className="flex flex-col gap-8 border-t border-border pt-12">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
                CORE PRODUCTION &amp; VFX TEAM
              </span>
              <span className="font-mono text-xs text-ink-subtle">
                ANDHERI EAST, MUMBAI
              </span>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member) => (
                <article key={member.id} className="group flex flex-col gap-4">
                  <div className="overflow-hidden border border-border bg-obsidian">
                    <SmartImage
                      src={member.photoUrl}
                      alt={member.name}
                      aspectRatio="4/5"
                      className="grayscale-[35%] transition-all duration-reveal ease-cinematic group-hover:scale-[1.02] group-hover:grayscale-0"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-display text-xl font-semibold tracking-[-0.015em] text-foreground">
                      {member.name}
                    </h4>
                    <span className="font-mono text-xs tracking-[0.12em] text-primary uppercase">
                      {member.role}
                    </span>
                    {member.bio && (
                      <p className="pt-1.5 font-sans text-sm leading-relaxed text-ink-secondary">
                        {member.bio}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </Container>
    </Section>
  );
}
