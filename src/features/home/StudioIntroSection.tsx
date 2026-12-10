import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { Container, Section, SmartImage } from "@/components/ui";
import type { SiteContent, SiteSettings, StudioStat } from "@/types/content";

/* ==========================================================================
   SECTION 02 — STUDIO INTRODUCTION
   Editorial broadsheet composition: narrow left studio index paired with a
   monumental statement, asymmetric studio photography, and verified facts.
   ========================================================================== */

interface StudioIntroSectionProps {
  content: SiteContent;
  settings: SiteSettings;
  stats: StudioStat[];
}

export function StudioIntroSection({
  content,
  settings,
  stats,
}: StudioIntroSectionProps) {
  const statement =
    "From the first frame of an idea to the final master on screen—we craft commercial films, episodic series, and visual worlds engineered to hold attention.";

  return (
    <Section spacing="lg" tone="obsidian" divider="bottom">
      <Container className="flex flex-col gap-16 lg:gap-24">
        {/* Asymmetric 12-column editorial manifesto */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 flex flex-col justify-between gap-8 lg:border-r lg:border-border lg:pr-8">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                01 // Studio Introduction
              </span>
              <span className="font-sans text-sm text-ink-muted">
                {settings.city} · Production &amp; Post House
              </span>
            </div>

            <p className="max-w-[34ch] font-sans text-sm leading-relaxed text-ink-muted">
              Operating out of Andheri East, Mumbai&apos;s film production corridor,
              Wings Studios India brings pre-production, principal photography,
              editorial, VFX, and AI-assisted visual planning together as one unit.
            </p>
          </div>

          <div className="lg:col-span-8 lg:pl-6 flex flex-col gap-10">
            <h2 className="font-display text-editorial-statement font-medium text-foreground text-balance">
              {statement}
            </h2>

            <div className="grid gap-8 sm:grid-cols-2 pt-2">
              <p className="font-sans text-base leading-relaxed text-ink-secondary">
                {content["about.storyParagraph1"] ||
                  "We partner with brands, advertising agencies, film producers, and streaming platforms to execute visually ambitious stories without fragmented handoffs between vendors."}
              </p>
              <div className="flex flex-col justify-between gap-6">
                <p className="font-sans text-base leading-relaxed text-ink-secondary">
                  {content["about.storyParagraph2"] ||
                    "Classical filmmaking discipline—lens selection, lighting ratios, and editorial pacing—meets modern VFX compositing and rapid AI look-development."}
                </p>
                <Link
                  to="/about"
                  className="group inline-flex w-fit items-center gap-2 border-b border-primary/60 pb-1 font-sans text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>Inside the Mumbai Studio</span>
                  <ArrowUpRight className="size-4 text-primary transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric Visual + Verified Facts Ledger */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 overflow-hidden border border-border bg-surface-1">
            <SmartImage
              src="/assets/whoweare-section.png"
              alt="Wings Studios India cinematography and studio production setup"
              aspectRatio="16/9"
              className="transition-transform duration-editorial ease-cinematic hover:scale-[1.02]"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:pl-4">
            {stats.length > 0 && (
              <dl className="divide-y divide-border border-y border-border">
                {stats.map((stat) => (
                  <div
                    key={stat.id}
                    className="flex items-baseline justify-between gap-4 py-5"
                  >
                    <dt className="font-sans text-xs sm:text-sm tracking-[0.06em] text-ink-muted uppercase">
                      {stat.label}
                    </dt>
                    <dd className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <p className="font-mono text-xs tracking-[0.12em] text-cinema-blue-light uppercase">
              ACME PLAZA · ANDHERI KURLA ROAD · MUMBAI
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
