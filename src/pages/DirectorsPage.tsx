import { useEffect } from "react";

import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaButton, PageHead, SectionLabel } from "@/components/cinema";
import { FounderSpotlightSection, ProjectorCtaSection } from "@/sections";

/**
 * Founder & Creative Direction Page (/directors & /founder)
 * Dedicated single-founder spotlight & studio direction dossier — translucent glass slides.
 */
export default function DirectorsPage() {
  const { cms } = useSiteContext();
  const { founder, settings, about } = cms;

  useEffect(() => {
    document.title = `${founder.name} — Founder · ${settings.studioName}`;
  }, [founder.name, settings.studioName]);

  return (
    <>
      <PageHead
        numeral="03"
        frameCaption="FRAME 03 · FOUNDER"
        breadcrumb="FOUNDER"
        hudLabel="FOUNDER"
        headlinePrefix="THE VISION BEHIND THE "
        headlineAccent="FRAME"
        intro={founder.bio}
        stats={[
          { label: "FOUNDER TENURE", value: "15+ YRS" },
          { label: "STUDIO UNITS", value: "04" },
          { label: "BASE", value: "MUMBAI" },
        ]}
        offsetSeconds={6140}
      />

      {/* Left Image + Right Founder Story Split */}
      <FounderSpotlightSection showHeaderCta={false} />

      {/* Frosted Glass Directorial Philosophy Strip */}
      <section className="surface-paper py-20 sm:py-28">
        <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
          <div className="glass-panel grid gap-10 rounded-[6px] p-6 sm:p-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4 flex flex-col gap-3">
              <SectionLabel label="DIRECTORIAL PHILOSOPHY" tone="ink" />
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-paper/80">
                {founder.name.toUpperCase()} · {founder.role}
              </span>
            </div>

            <div className="lg:col-span-8 flex flex-col items-start gap-6">
              <blockquote className="font-display text-3xl sm:text-5xl leading-[0.96] text-paper text-glass-shadow">
                &ldquo;{founder.quote || about.visionQuote}&rdquo;
              </blockquote>
              <p className="type-body max-w-[58ch] text-paper/85">
                {about.visionSubtext}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <CinemaButton to="/work" variant="red" size="md" icon="play">
                  EXPLORE DIRECTED WORK
                </CinemaButton>
                <CinemaButton
                  to="/contact"
                  variant="ghost-dark"
                  size="md"
                  icon="arrow"
                >
                  START A CONVERSATION
                </CinemaButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProjectorCtaSection />
    </>
  );
}
