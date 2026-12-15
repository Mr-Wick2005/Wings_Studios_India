import { useEffect, useState } from "react";

import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  FounderSpotlightSection,
  HeroSection,
  NowShowingSection,
  ProcessNleSection,
  ProjectorCtaSection,
  ServicesClapperSection,
  StatsRecognitionSection,
  StudioReelLightbox,
} from "@/sections";

/**
 * Wings Studios India — Transparent Glassmorphic Cinema Production House Home Page
 * Floats translucent frosted-glass slides over the persistent looping Studio Reel video:
 *   - Hero (Clear Glass)
 *   - Now Showing 35mm Film Negative Strip (Smoked Glass)
 *   - Six Ways We Roll Clapperboards (Frosted Crystal Glass + Solid B&W Slates)
 *   - Process NLE Editing Timeline (Frosted Crystal Glass)
 *   - Founder Spotlight (Smoked Glass)
 *   - Stats & Recognition Laurels (Frosted Crystal Glass)
 *   - Projector Beam CTA (Smoked Glass) -> End Credits Glass Footer
 */
export default function HomePage() {
  const { settings } = useSiteContext();
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    document.title = `${settings.studioName} — Mumbai Film, VFX & AI Production House`;
  }, [settings.studioName]);

  return (
    <>
      <HeroSection onWatchReel={() => setReelOpen(true)} />

      <NowShowingSection />

      <ServicesClapperSection />

      <ProcessNleSection />

      <FounderSpotlightSection />

      <StatsRecognitionSection />

      <ProjectorCtaSection />

      <StudioReelLightbox open={reelOpen} onOpenChange={setReelOpen} />
    </>
  );
}
