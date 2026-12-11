import { useEffect, useState } from "react";

import {
  getStudioPillars,
  getStudioStats,
  getTeamMembers,
} from "@/lib/content";
import type { StudioPillar, StudioStat, TeamMember } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import { BehindStudioSection } from "@/features/home/BehindStudioSection";
import { WhyWingsSection } from "@/features/home/WhyWingsSection";
import {
  Container,
  Section,
  SmartImage,
} from "@/components/ui";

interface AboutData {
  founder: TeamMember | null;
  members: TeamMember[];
  stats: StudioStat[];
  pillars: StudioPillar[];
}

export default function AboutPage() {
  const { settings, content } = useSiteContext();
  const [data, setData] = useState<AboutData | null>(null);

  useEffect(() => {
    document.title = `About — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getTeamMembers(),
      getStudioStats(),
      getStudioPillars(),
    ]).then(([team, stats, pillars]) => {
      if (active) {
        setData({
          founder: team.founder,
          members: team.members,
          stats,
          pillars,
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* 1. EDITORIAL STUDIO MANIFESTO */}
      <Section
        spacing="lg"
        tone="elevated"
        divider="bottom"
        grain
      >
        <Container className="layout-grid lg:items-end">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              {content["about.eyebrow"] || "About Wings Studios India"}
            </span>
            <h1 className="font-display text-editorial-hero font-semibold text-foreground text-balance">
              {content["about.headline"] || settings.studioName}
            </h1>
            <p className="max-w-[58ch] font-sans text-lg leading-relaxed text-foreground/90">
              {content["about.lead"]}
            </p>
            <div className="flex flex-col gap-4 max-w-[60ch] font-sans text-base leading-relaxed text-ink-secondary">
              {content["about.storyParagraph1"] && (
                <p>{content["about.storyParagraph1"]}</p>
              )}
              {content["about.storyParagraph2"] && (
                <p>{content["about.storyParagraph2"]}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="overflow-hidden border border-border bg-surface-1">
              <SmartImage
                src="/assets/whoweare-section.png"
                alt="Wings Studios India production studio in Mumbai"
                aspectRatio="4/3"
                priority
              />
            </div>

            {data && data.stats.length > 0 && (
              <dl className="divide-y divide-border border-y border-border">
                {data.stats.map((stat) => (
                  <div
                    key={stat.id}
                    className="flex items-baseline justify-between gap-4 py-4"
                  >
                    <dt className="font-mono text-xs tracking-[0.12em] text-ink-muted uppercase">
                      {stat.label}
                    </dt>
                    <dd className="font-display text-2xl font-semibold text-foreground">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </Container>
      </Section>

      {/* 2. FOUNDER & CORE CREW */}
      {data && (
        <BehindStudioSection
          founder={data.founder}
          content={content}
        />
      )}

      {/* 3. CORE CREW */}
      {data && data.members.length > 0 && (
        <Section spacing="md" tone="obsidian" divider="bottom">
          <Container className="flex flex-col gap-10">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                Core crew // Mumbai
              </span>
              <h2 className="max-w-[14ch] font-display text-editorial-chapter font-semibold text-foreground">
                Built around the people behind the frame.
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.members.map((member, index) => (
                <article
                  key={member.id}
                  className="group border border-border bg-surface-1 p-3"
                >
                  <div className="film-frame overflow-hidden">
                    <SmartImage
                      src={member.photoUrl}
                      alt={`${member.name} — ${member.role}`}
                      aspectRatio="4/5"
                      className="grayscale transition-all duration-editorial ease-cinematic group-hover:scale-[1.02] group-hover:grayscale-0"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-4 px-1 pb-2 pt-4">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-foreground">
                        {member.name}
                      </h3>
                      <p className="mt-1 font-sans text-sm text-ink-muted">
                        {member.role}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-primary">
                      0{index + 1}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 4. DIFFERENTIATORS */}
      {data && data.pillars.length > 0 && (
        <WhyWingsSection pillars={data.pillars} />
      )}

      <EnquiryCtaSection content={content} settings={settings} />
    </>
  );
}
