import { Link } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";

import type { SiteContent, SiteSettings } from "@/types/content";
import { Button, Container, Section } from "@/components/ui";

interface EnquiryCtaSectionProps {
  content: SiteContent;
  settings: SiteSettings;
  scopedQuery?: string;
}

export function EnquiryCtaSection({
  settings,
  scopedQuery = "",
}: EnquiryCtaSectionProps) {
  const contactHref = scopedQuery ? `/contact?${scopedQuery}` : "/contact";

  return (
    <Section spacing="md" tone="deep" divider="both" grain>
      <Container>
        <div className="relative overflow-hidden border border-border bg-surface-1 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-primary"
          />
          <div className="layout-grid lg:items-end">
            <div className="flex flex-col gap-4 lg:col-span-8">
              <span className="font-mono text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                Commission a production
              </span>
              <h2 className="max-w-[15ch] font-display text-editorial-chapter font-semibold text-foreground text-balance">
                Have a story worth telling?
              </h2>
              <p className="max-w-[54ch] font-sans text-base leading-relaxed text-ink-secondary sm:text-lg">
                Let&apos;s turn your next idea into a production that moves
                people.
              </p>
            </div>

            <div
              data-reveal="slide-right"
              className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end"
            >
              <Button variant="primary" size="lg" magnetic asChild>
                <Link to={contactHref}>
                  Start a Project
                  <ArrowRight />
                </Link>
              </Button>
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 font-sans text-sm text-ink-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Mail className="size-4 text-primary" />
                  {settings.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
