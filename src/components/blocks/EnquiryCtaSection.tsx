import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import type { SiteContent, SiteSettings } from "@/types/content";
import { Button, Container, Section } from "@/components/ui";

/* ==========================================================================
   SECTION 09 — PROJECT ENQUIRY
   Monumental editorial climax CTA ("HAVE A STORY WORTH TELLING?") with
   verified Mumbai producer contact coordinates and a quick-launch brief
   intake form routing straight into the full production brief flow.
   ========================================================================== */

const BRIEF_SCOPES = [
  "Commercial & Brand Film",
  "Episodic Series Production",
  "Post-Production & VFX",
  "AI Previsualization & Look-Dev",
] as const;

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
  const navigate = useNavigate();
  const [selectedScope, setSelectedScope] = useState<string>(BRIEF_SCOPES[0]);
  const [quickProject, setQuickProject] = useState("");

  const rawHeadline = content["cta.headline"] || "Have a Story Worth Telling?";
  const headline =
    rawHeadline.includes("Script, Treatment")
      ? "Have a Story Worth Telling?"
      : rawHeadline;

  const contactHref = scopedQuery ? `/contact?${scopedQuery}` : "/contact";

  const handleQuickBriefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedScope) params.set("service", selectedScope);
    if (quickProject.trim()) params.set("project", quickProject.trim());
    navigate(`/contact?${params.toString()}`);
  };

  return (
    <Section spacing="lg" tone="elevated" divider="top" grain>
      <Container className="flex flex-col gap-14 lg:gap-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          {/* Left Monumental Statement & Direct Coordinates */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
                Commission a Production
              </span>
              <h2 className="font-display text-editorial-hero font-semibold text-foreground text-balance">
                {headline}
              </h2>
              <p className="max-w-[52ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {content["cta.subcopy"] ||
                  "Share your script, agency board, or campaign window—our Mumbai production desk responds within one business day."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" size="lg" magnetic asChild>
                <Link to={contactHref}>
                  Start a Project
                  <ArrowRight />
                </Link>
              </Button>

              {settings.email && (
                <Button variant="outline" size="lg" asChild>
                  <a href={`mailto:${settings.email}`}>
                    <Mail />
                    {settings.email}
                  </a>
                </Button>
              )}
            </div>

            {/* Verified Mumbai Desk Details */}
            <div className="grid gap-6 border-t border-border pt-6 sm:grid-cols-2 font-sans text-sm text-ink-secondary">
              {settings.phone && (
                <div className="flex flex-col gap-1.5">
                  <span className="font-mono text-[11px] tracking-[0.15em] text-ink-muted uppercase">
                    Direct Producer Line
                  </span>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={`tel:${settings.phoneHref}`}
                      className="inline-flex w-fit items-center gap-2 font-medium text-foreground transition-colors hover:text-primary"
                    >
                      <Phone className="size-3.5 text-primary" />
                      <span>{settings.phone}</span>
                    </a>
                    {settings.whatsappUrl && (
                      <a
                        href={settings.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-primary transition-colors hover:text-foreground"
                      >
                        <MessageCircle className="size-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {settings.addressLines.length > 0 && (
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] tracking-[0.15em] text-ink-muted uppercase">
                    Studio Office
                  </span>
                  <span className="inline-flex items-start gap-2 text-ink-secondary">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>Andheri Kurla Road, Andheri East, Mumbai</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Quick Production Brief Scope Launcher */}
          <div className="lg:col-span-5 border border-border bg-obsidian p-6 sm:p-8 shadow-cinema">
            <form onSubmit={handleQuickBriefSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 border-b border-border pb-4">
                <span className="font-mono text-[11px] tracking-[0.16em] text-primary uppercase">
                  Production Desk Intake
                </span>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Scope Your Slate
                </h3>
              </div>

              <fieldset className="flex flex-col gap-2.5">
                <legend className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase mb-1">
                  Select Primary Unit
                </legend>
                <div className="grid grid-cols-1 gap-2">
                  {BRIEF_SCOPES.map((scope) => {
                    const active = selectedScope === scope;
                    return (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setSelectedScope(scope)}
                        className={
                          active
                            ? "flex items-center justify-between border border-primary bg-accent-muted px-3.5 py-2.5 text-left font-sans text-xs sm:text-sm font-medium text-foreground transition-colors cursor-pointer"
                            : "flex items-center justify-between border border-border bg-surface-1 px-3.5 py-2.5 text-left font-sans text-xs sm:text-sm text-ink-secondary transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer"
                        }
                      >
                        <span>{scope}</span>
                        <span
                          aria-hidden="true"
                          className={
                            active
                              ? "size-2 rounded-full bg-primary"
                              : "size-2 rounded-full border border-ink-subtle"
                          }
                        />
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="quick-brief-title"
                  className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase"
                >
                  Working Title or Brand (Optional)
                </label>
                <input
                  id="quick-brief-title"
                  type="text"
                  value={quickProject}
                  onChange={(e) => setQuickProject(e.target.value)}
                  placeholder="e.g. Q3 Campaign Film or Episodic Pilot"
                  className="h-11 w-full border border-input bg-surface-1 px-3.5 font-sans text-sm text-foreground placeholder:text-ink-subtle focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Continue to Full Enquiry Form
                <ArrowRight />
              </Button>
            </form>
          </div>
        </div>
      </Container>
    </Section>
  );
}
