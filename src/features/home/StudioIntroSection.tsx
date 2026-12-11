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
  stats,
}: StudioIntroSectionProps) {
  const headline =
    "From the first frame of an idea to the final master on screen.";

  return (
    <Section spacing="md" tone="bone" divider="bottom">
      <Container>
        <div className="layout-grid lg:items-end">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col gap-7">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                01 // Studio Introduction
              </span>
              <h2 className="max-w-[18ch] font-display text-3xl font-semibold leading-[1.02] tracking-[-0.04em] text-obsidian text-balance sm:text-4xl lg:text-5xl">
                {headline}
              </h2>
            </div>

            <div className="flex max-w-[60ch] flex-col gap-4 font-sans text-base leading-relaxed text-obsidian/72">
              <p>
                Operating from ACME Plaza on Andheri Kurla Road, Mumbai&apos;s
                core production corridor, we partner with brands, advertising
                agencies, and producers to craft visual work that endures.
              </p>
            </div>

            {stats.length > 0 && (
              <dl className="grid grid-cols-3 gap-3 border-y border-obsidian/20 py-5">
                {stats.map((stat) => (
                  <div key={stat.id} className="flex flex-col gap-1 border-l border-obsidian/15 pl-3 first:border-0 first:pl-0">
                    <dt className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-obsidian">
                      {stat.value}
                    </dt>
                    <dd className="font-sans text-xs leading-snug text-obsidian/60">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div>
              <Link
                to="/about"
                className="group inline-flex w-fit items-center gap-2 border-b border-primary pb-1 font-sans text-sm font-semibold text-obsidian transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Inside the Studio</span>
                <ArrowUpRight className="size-4 text-primary transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          {/* Right Studio Visual Column */}
          <div className="lg:col-span-6">
            <div className="film-frame overflow-hidden border border-border bg-obsidian shadow-cinema">
              <SmartImage
                src="/assets/generated/soundstage-wide.png"
                alt="Wings Studios India cinematography and studio production setup"
                aspectRatio="3/2"
                className="transition-transform duration-editorial ease-cinematic hover:scale-[1.025]"
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
