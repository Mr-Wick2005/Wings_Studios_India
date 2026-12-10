import { useEffect, useState } from "react";

import {
  getFeaturedProjects,
  getProcessSteps,
  getServices,
  getShowreel,
  getStudioPillars,
  getStudioStats,
  getTeamMembers,
} from "@/lib/content";
import type {
  ProcessStep,
  Project,
  Service,
  Showreel,
  StudioPillar,
  StudioStat,
  TeamMember,
} from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { EnquiryCtaSection } from "@/components/blocks/EnquiryCtaSection";
import { ShowreelModal } from "@/components/blocks/ShowreelModal";
import { BehindStudioSection } from "@/features/home/BehindStudioSection";
import { CapabilitiesSection } from "@/features/home/CapabilitiesSection";
import { HeroSection } from "@/features/home/HeroSection";
import { ProcessTimelineSection } from "@/features/home/ProcessTimelineSection";
import { SelectedWorkSection } from "@/features/home/SelectedWorkSection";
import { ShowreelSection } from "@/features/home/ShowreelSection";
import { StudioIntroSection } from "@/features/home/StudioIntroSection";
import { WhyWingsSection } from "@/features/home/WhyWingsSection";
import { Container, Section, Skeleton } from "@/components/ui";

interface HomeData {
  showreel: Showreel | null;
  featuredProjects: Project[];
  services: Service[];
  processSteps: ProcessStep[];
  stats: StudioStat[];
  pillars: StudioPillar[];
  founder: TeamMember | null;
  teamMembers: TeamMember[];
}

export default function HomePage() {
  const { settings, content } = useSiteContext();
  const [data, setData] = useState<HomeData | null>(null);
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    document.title = `${settings.studioName} — Mumbai Film & Digital Production House`;
  }, [settings.studioName]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getShowreel(),
      getFeaturedProjects(),
      getServices(),
      getProcessSteps(),
      getStudioStats(),
      getStudioPillars(),
      getTeamMembers(),
    ]).then(
      ([
        showreel,
        featuredProjects,
        services,
        processSteps,
        stats,
        pillars,
        team,
      ]) => {
        if (active) {
          setData({
            showreel,
            featuredProjects,
            services,
            processSteps,
            stats,
            pillars,
            founder: team.founder,
            teamMembers: team.members,
          });
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* SECTION 01 — CINEMATIC HERO & 3D STUDIO CINEMA CAMERA */}
      <HeroSection
        content={content}
        settings={settings}
        onPlayReel={data && !data.showreel ? undefined : () => setReelOpen(true)}
      />

      {/* SECTION 02 — STUDIO INTRODUCTION */}
      <StudioIntroSection
        content={content}
        settings={settings}
        stats={data?.stats ?? []}
      />

      {/* SECTION 03 — SHOWREEL EXPERIENCE */}
      {data?.showreel && (
        <ShowreelSection
          showreel={data.showreel}
          content={content}
          onOpenModal={() => setReelOpen(true)}
        />
      )}

      {/* SECTION 04 — SELECTED WORK */}
      {!data ? (
        <Section spacing="lg" divider="bottom">
          <Container className="grid gap-10 lg:grid-cols-12">
            <Skeleton className="lg:col-span-5 aspect-[4/5] w-full" />
            <Skeleton className="lg:col-span-7 aspect-video w-full" />
          </Container>
        </Section>
      ) : (
        <SelectedWorkSection
          projects={data.featuredProjects}
          content={content}
        />
      )}

      {/* SECTION 05 — OUR CAPABILITIES */}
      {data && data.services.length > 0 && (
        <CapabilitiesSection services={data.services} content={content} />
      )}

      {/* SECTION 06 — OUR PROCESS */}
      {data && data.processSteps.length > 0 && (
        <ProcessTimelineSection steps={data.processSteps} content={content} />
      )}

      {/* SECTION 07 — BEHIND THE STUDIO */}
      {data && (
        <BehindStudioSection
          founder={data.founder}
          members={data.teamMembers}
          content={content}
        />
      )}

      {/* SECTION 08 — WHY WINGS STUDIOS */}
      {data && data.pillars.length > 0 && (
        <WhyWingsSection pillars={data.pillars} />
      )}

      {/* SECTION 09 — PROJECT ENQUIRY */}
      <EnquiryCtaSection content={content} settings={settings} />

      {/* Showreel Theater Modal */}
      <ShowreelModal
        showreel={data?.showreel ?? null}
        open={reelOpen}
        onOpenChange={setReelOpen}
      />
    </>
  );
}
