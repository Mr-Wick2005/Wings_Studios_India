import { useEffect } from "react";

import { useSiteContext } from "@/components/layout/PublicLayout";
import { PageHead } from "@/components/cinema";

export default function PrivacyPage() {
  const { settings, content } = useSiteContext();

  useEffect(() => {
    document.title = `Privacy Policy — ${settings.studioName}`;
  }, [settings.studioName]);

  return (
    <>
      <PageHead
        numeral="08"
        frameCaption="FRAME 08 · LEGAL"
        breadcrumb="PRIVACY"
        hudLabel="PRIVACY"
        headlinePrefix="PRIVACY "
        headlineAccent="POLICY"
        intro={content["privacy.intro"]}
        offsetSeconds={11200}
      />

      <section className="surface-paper py-16 sm:py-24">
        <div className="mx-auto w-full max-w-3xl px-5 sm:px-10">
          <div className="glass-panel flex flex-col gap-8 rounded-[6px] p-7 sm:p-10 font-sans text-base leading-relaxed text-paper/90">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal-text">
              {content["privacy.effectiveDate"]}
            </p>

            <div className="flex flex-col gap-3">
              <h2 className="font-display text-3xl text-paper">
                1. INFORMATION WE COLLECT
              </h2>
              <p>
                When you submit a production brief through our contact desk, we
                collect only the contact details and project notes you choose to
                share (name, work email, company or brand, project category,
                indicative budget, target schedule, and brief text).
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="font-display text-3xl text-paper">
                2. STRICT STUDIO CONFIDENTIALITY
              </h2>
              <p>
                Scripts, treatments, campaign schedules, and brand briefs shared
                with {settings.studioName} are treated under strict
                production-house confidentiality and are never sold or shared
                with third-party marketers.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="font-display text-3xl text-paper">
                3. DATA REQUESTS &amp; CONTACT
              </h2>
              <p>
                To request deletion or modification of an enquiry record, email
                our Mumbai office directly at{" "}
                <a
                  href={`mailto:${settings.email}`}
                  className="font-medium text-signal-text underline underline-offset-4"
                >
                  {settings.email}
                </a>{" "}
                or call {settings.phone}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
