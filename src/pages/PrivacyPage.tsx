import { useEffect } from "react";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { Card, CardContent, Container, Heading, Section, Tag } from "@/components/ui";

export default function PrivacyPage() {
  const { settings, content } = useSiteContext();

  useEffect(() => {
    document.title = `Privacy Policy — ${settings.studioName}`;
  }, [settings.studioName]);

  return (
    <>
      <Section
        spacing="md"
        tone="elevated"
        divider="bottom"
        grain
      >
        <Container size="narrow" className="flex flex-col gap-4">
          {content["privacy.effectiveDate"] && (
            <Tag variant="gold" mono className="w-fit">
              {content["privacy.effectiveDate"]}
            </Tag>
          )}
          <Heading
            as="h1"
            size="display-lg"
            lead={content["privacy.intro"]}
          >
            {content["privacy.title"] || "Privacy Policy"}
          </Heading>
        </Container>
      </Section>

      <Section spacing="md" tone="obsidian">
        <Container size="narrow">
          <Card variant="default">
            <CardContent className="flex flex-col gap-8 p-6 sm:p-10 font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
              <section className="flex flex-col gap-2.5">
                <h2 className="font-display text-xl font-medium text-foreground">
                  1. Information We Collect
                </h2>
                <p>
                  When you submit a production brief through our Contact form or
                  correspond directly with {settings.studioName}, we collect only
                  the business details you provide—such as your name, email
                  address, phone number, company or agency name, indicative budget
                  tier, timeline, and script or campaign summary.
                </p>
              </section>

              <section className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                <h2 className="font-display text-xl font-medium text-foreground">
                  2. Confidentiality of Scripts & Creative Treatments
                </h2>
                <p>
                  All scripts, storyboards, brand decks, and unreleased campaign
                  materials shared with our production desk are treated as
                  strictly confidential and reviewed solely by internal producers
                  and department heads evaluating your project scope.
                </p>
              </section>

              <section className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                <h2 className="font-display text-xl font-medium text-foreground">
                  3. How We Use Your Information
                </h2>
                <p>
                  We use your contact details strictly to respond to your enquiry,
                  prepare production estimates and schedules, and manage ongoing
                  client engagements. We never sell, rent, or trade your personal
                  data to third-party marketers.
                </p>
              </section>

              <section className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                <h2 className="font-display text-xl font-medium text-foreground">
                  4. Data Retention & Your Rights
                </h2>
                <p>
                  Under applicable Indian data-protection law (DPDP Act) and
                  international privacy standards, you may request access to,
                  correction of, or deletion of your enquiry records at any time
                  by contacting our Mumbai studio office.
                </p>
              </section>

              <section className="flex flex-col gap-2.5 border-t border-border-subtle pt-6">
                <h2 className="font-display text-xl font-medium text-foreground">
                  5. Contact Our Studio Privacy Desk
                </h2>
                <p>
                  For privacy questions or data deletion requests, email{" "}
                  <a
                    href={`mailto:${settings.email}`}
                    className="font-medium text-primary hover:text-gold-300 transition-colors"
                  >
                    {settings.email}
                  </a>{" "}
                  or write to {settings.addressLines.join(", ")}.
                </p>
              </section>
            </CardContent>
          </Card>
        </Container>
      </Section>
    </>
  );
}
