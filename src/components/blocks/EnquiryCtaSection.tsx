import { Link } from "react-router-dom";
import { Mail } from "lucide-react";

import type { SiteContent, SiteSettings } from "@/types/content";
import { Button, Card, Container, Heading, Section } from "@/components/ui";

interface EnquiryCtaSectionProps {
  content: SiteContent;
  settings: SiteSettings;
  scopedQuery?: string;
}

export function EnquiryCtaSection({
  content,
  settings,
  scopedQuery = "",
}: EnquiryCtaSectionProps) {
  const headline = content["cta.headline"];
  if (!headline) return null;

  const contactHref = scopedQuery ? `/contact?${scopedQuery}` : "/contact";

  return (
    <Section spacing="md" tone="obsidian" divider="top">
      <Container>
        <Card
          variant="framed"
          className="overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_rgba(201,162,77,0.14)_0%,_#121212_55%,_#0b0b0b_100%)] p-8 sm:p-12 lg:p-14"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <Heading
              eyebrow={content["cta.eyebrow"]}
              size="h1"
              lead={content["cta.subcopy"]}
            >
              {headline}
            </Heading>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button variant="primary" size="lg" magnetic asChild>
                <Link to={contactHref}>
                  {content["cta.buttonLabel"] || "Send a Production Brief"}
                </Link>
              </Button>

              {settings.email && (
                <Button variant="outline" size="lg" asChild>
                  <a href={`mailto:${settings.email}`}>
                    <Mail />
                    Email Producer
                  </a>
                </Button>
              )}
            </div>
          </div>
        </Card>
      </Container>
    </Section>
  );
}
