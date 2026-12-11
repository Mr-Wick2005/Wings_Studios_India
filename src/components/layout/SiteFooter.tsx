import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

import type { SiteSettings } from "@/types/content";
import { Button, Container, SmartImage } from "@/components/ui";

const FOOTER_NAV = [
  { label: "Home", to: "/" },
  { label: "Selected Work", to: "/work" },
  { label: "Capabilities", to: "/services" },
  { label: "Our Process", to: "/process" },
  { label: "Behind the Studio", to: "/about" },
  { label: "Project Enquiry", to: "/contact" },
] as const;

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const activeSocials = Object.entries(settings.socials).filter(
    ([, url]) => typeof url === "string" && url.trim().length > 0,
  ) as Array<[string, string]>;

  const backToTop = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="border-t border-border bg-obsidian-deep text-foreground">
      <Container className="py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-5">
              <Link
                to="/"
                className="inline-flex w-fit items-center gap-3.5 rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <SmartImage
                  src={settings.logoUrl}
                  alt={`${settings.studioName} emblem`}
                  fit="contain"
                  compactPlaceholder
                  className="h-10 w-auto"
                />
                <span className="font-display text-base font-semibold tracking-[0.08em] uppercase">
                  {settings.studioName}
                </span>
              </Link>

              <p className="max-w-sm font-sans text-sm leading-relaxed text-ink-secondary">
                Mumbai film and digital production house uniting live-action
                cinematography, editorial finishing, VFX compositing, and
                AI-assisted previsualization.
              </p>
            </div>


          </div>

          {/* Navigation Index */}
          <div className="md:col-span-3 flex flex-col gap-4">
            <h2 className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
              Index
            </h2>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-2.5">
              {FOOTER_NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="font-sans text-sm text-ink-secondary transition-colors duration-micro hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Verified Mumbai Coordinates */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <h2 className="font-mono text-xs tracking-[0.18em] text-ink-muted uppercase">
              Production Office
            </h2>

            <div className="flex flex-col gap-3 font-sans text-sm text-ink-secondary">
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex w-fit items-center gap-2.5 text-foreground transition-colors hover:text-primary"
                >
                  <Mail className="size-4 text-primary shrink-0" />
                  <span>{settings.email}</span>
                </a>
              )}

              {settings.phone && (
                <a
                  href={`tel:${settings.phoneHref}`}
                  className="inline-flex w-fit items-center gap-2.5 text-foreground transition-colors hover:text-primary"
                >
                  <Phone className="size-4 text-primary shrink-0" />
                  <span>{settings.phone}</span>
                </a>
              )}

              {settings.addressLines.length > 0 && (
                <div className="flex items-start gap-2.5 pt-1">
                  <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1.5">
                    <address className="not-italic text-ink-muted leading-relaxed">
                      {settings.addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                    {settings.googleMapsUrl && (
                      <a
                        href={settings.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1 font-mono text-[11px] tracking-[0.14em] text-primary uppercase transition-colors hover:text-foreground"
                      >
                        <span>Google Maps</span>
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-4 pt-2">
                {activeSocials.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted hover:text-primary transition-colors"
                  >
                    {platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Architectural Studio Wordmark Baseline */}
        <div
          aria-hidden="true"
          className="mt-14 select-none overflow-hidden border-t border-border-subtle pt-8"
        >
          <p className="font-display text-[clamp(2.1rem,6.8vw,6.4rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-foreground/[0.08] uppercase">
            WINGS STUDIOS INDIA
          </p>
        </div>

        {/* Legal & Privacy Baseline */}
        <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-border-subtle pt-6 font-mono text-xs text-ink-muted">
          <p>{settings.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/privacy"
              className="hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Privacy Policy
            </Link>
            <Link
              to="/contact"
              className="text-primary hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Start a Project
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={backToTop}
              aria-label="Back to top"
              className="h-auto px-0 py-1 font-mono text-xs text-ink-muted"
            >
              Back to top
              <ArrowUp className="size-3.5" />
            </Button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
