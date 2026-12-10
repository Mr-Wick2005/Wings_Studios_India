import { useEffect, useState } from "react";

import {
  getStudioPillars,
  getStudioStats,
  getTeamMembers,
} from "@/lib/content";
import type { StudioPillar, StudioStat, TeamMember } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import {
  Card,
  CardContent,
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
      {/* 1. STUDIO ORIGIN & MANIFESTO */}
      <Section spacing="md" tone="gradient" divider="bottom" grain>
        <Container className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <Heading
              as="h1"
              size="display-lg"
              eyebrow={content["about.eyebrow"]}
              lead={content["about.lead"]}
            >
              {content["about.headline"] || settings.studioName}
            </Heading>

            <div className="flex flex-col gap-4 max-w-[65ch] font-sans text-base leading-relaxed text-ink-secondary">
              {content["about.storyParagraph1"] && (
                <p>{content["about.storyParagraph1"]}</p>
              )}
              {content["about.storyParagraph2"] && (
                <p>{content["about.storyParagraph2"]}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card variant="framed" className="overflow-hidden p-2">
              <SmartImage
                src="/assets/whoweare-section.png"
                alt="Wings Studios India team and studio"
                aspectRatio="4/3"
                priority
                placeholderLabel="Studio frame coming soon"
              />
            </Card>
          </div>
        </Container>
      </Section>

      {/* 2. KPI COUNTERS */}
      {data && data.stats.length > 0 && (
        <Section spacing="sm" tone="elevated" divider="bottom">
          <Container>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {data.stats.map((stat) => (
                <div
                  key={stat.id}
                  className="flex flex-col gap-1 border-l-2 border-primary pl-5"
                >
                  <span className="font-display text-4xl sm:text-5xl font-semibold text-primary">
                    {stat.value}
                  </span>
                  <span className="font-sans text-xs sm:text-sm tracking-[0.06em] text-ink-secondary uppercase">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 3. CORE PRINCIPLES (PILLARS) */}
      {data && data.pillars.length > 0 && (
        <Section spacing="md" tone="obsidian" divider="bottom">
          <Container className="flex flex-col gap-10">
            <Heading eyebrow="What Defines Us" size="h1">
              Our Core Principles
            </Heading>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.pillars.map((pillar, idx) => (
                <Card key={pillar.id} variant="elevated">
                  <CardHeader>
                    <Tag variant="gold" mono className="w-fit mb-2">
                      0{idx + 1}
                    </Tag>
                    <CardTitle className="text-xl">{pillar.title}</CardTitle>
                    <CardDescription>{pillar.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* 4. VISION QUOTE */}
      {content["about.visionQuote"] && (
        <Section spacing="md" tone="elevated" divider="bottom">
          <Container size="narrow" className="text-center flex flex-col items-center gap-6">
            {content["about.visionEyebrow"] && (
              <Tag variant="gold" mono>
                {content["about.visionEyebrow"]}
              </Tag>
            )}
            <blockquote className="font-display text-2xl sm:text-4xl lg:text-5xl font-medium leading-[1.18] tracking-[-0.02em] text-foreground text-balance">
              &ldquo;{content["about.visionQuote"]}&rdquo;
            </blockquote>
            {content["about.visionSubtext"] && (
              <p className="max-w-2xl font-sans text-base leading-relaxed text-ink-secondary">
                {content["about.visionSubtext"]}
              </p>
            )}
          </Container>
        </Section>
      )}

      {/* 5. FOUNDER SPOTLIGHT */}
      {!data ? (
        <Section spacing="md">
          <Container className="grid md:grid-cols-3 gap-6">
            <Skeleton className="aspect-[4/5] w-full" />
            <Skeleton className="aspect-[4/5] w-full" />
            <Skeleton className="aspect-[4/5] w-full" />
          </Container>
        </Section>
      ) : (
        data.founder && (
          <Section spacing="md" tone="obsidian" divider="bottom">
            <Container className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 max-w-sm">
                <Card variant="framed" className="overflow-hidden p-2">
                  <SmartImage
                    src={data.founder.photoUrl}
                    alt={data.founder.name}
                    aspectRatio="4/5"
                    placeholderLabel="Founder portrait coming soon"
                  />
                </Card>
              </div>

              <div className="lg:col-span-7 flex flex-col items-start gap-5">
                <Heading
                  eyebrow={content["about.founderEyebrow"] || "Founder"}
                  size="h1"
                >
                  {data.founder.name}
                </Heading>
                {data.founder.role && (
                  <Tag variant="gold">{data.founder.role}</Tag>
                )}
                {data.founder.bio && (
                  <p className="max-w-[62ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                    {data.founder.bio}
                  </p>
                )}
              </div>
            </Container>
          </Section>
        )
      )}

      {/* 6. CORE TEAM GRID */}
      {data && data.members.length > 0 && (
        <Section spacing="md" tone="elevated">
          <Container className="flex flex-col gap-10">
            <Heading
              eyebrow={content["about.teamEyebrow"] || "Core Team"}
              size="h1"
            >
              {content["about.teamHeadline"] || "The People Behind the Frame"}
            </Heading>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {data.members.map((member) => (
                <Card
                  key={member.id}
                  variant="default"
                  className="overflow-hidden gap-0 p-0"
                >
                  <div className="border-b border-border">
                    <SmartImage
                      src={member.photoUrl}
                      alt={member.name}
                      aspectRatio="4/5"
                      placeholderLabel="Portrait coming soon"
                    />
                  </div>
                  <CardContent className="flex flex-col gap-1.5 p-5">
                    <h3 className="font-display text-xl font-medium text-foreground">
                      {member.name}
                    </h3>
                    <span className="font-mono text-xs uppercase tracking-wider text-primary">
                      {member.role}
                    </span>
                    {member.bio && (
                      <p className="pt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                        {member.bio}
                      </p>
                    )}
                  </CardContent>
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
