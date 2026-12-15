import { useEffect } from "react";

import { useSiteContext } from "@/components/layout/PublicLayout";
import { PageHead } from "@/components/cinema";
import { ProcessNleSection, ProjectorCtaSection } from "@/sections";

export default function ProcessPage() {
  const { settings, cms } = useSiteContext();

  useEffect(() => {
    document.title = `Production Pipeline — ${settings.studioName}`;
  }, [settings.studioName]);

  const stageCount = String(cms.processStages.length).padStart(2, "0");

  return (
    <>
      <PageHead
        numeral="06"
        frameCaption="FRAME 06 · PIPELINE"
        breadcrumb="PROCESS"
        hudLabel="PROCESS"
        headlinePrefix="FROM BRIEF TO FINAL "
        headlineAccent="MASTER"
        intro="Every production at Wings Studios India moves through disciplined stages—with frame-accurate timecoded reviews, AI previsualization decks, and calibrated 4K QC."
        stats={[
          { label: "PIPELINE GATES", value: stageCount },
          { label: "FRAME RATE", value: "24 FPS" },
          { label: "MASTER SPEC", value: "4K UHD" },
        ]}
        offsetSeconds={2840}
      />

      <ProcessNleSection />
      <ProjectorCtaSection />
    </>
  );
}
