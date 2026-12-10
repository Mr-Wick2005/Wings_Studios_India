import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

import type { SiteSettings } from "@/types/content";
import { Container, SmartImage } from "@/components/ui";

const FOOTER_NAV = [
  { label: "Home", to: "/" },
  { label: "Work", to: "/work" },
  { label: "Services", to: "/services" },
  { label: "About", to: "/about" },
  { label: "Process", to: "/process" },
  { label: "Contact", to: "/contact" },
] as const;

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const activeSocials = Object.entries(settings.socials).filter(
    ([, url]) => typeof url === "string" && url.trim().length > 0,
  ) as Array<[string, string]>;

  return (
    <footer className="border-t border-border bg-obsidian-deep text-foreground">
      <Container className="py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <Link
              to="/"
              className="inline-flex w-fit items-center gap-3 rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SmartImage
                src={settings.logoUrl}
                alt={`${settings.studioName} emblem`}
                fit="contain"
                compactPlaceholder
                className="h-10 w-auto"
              />
              <span className="font-display text-base font-semibold tracking-[0.06em] uppercase">
                {settings.studioName}
              </span>
            </Link>

            {settings.tagline && (
              <p className="max-w-sm font-sans text-sm leading-relaxed text-ink-secondary">
                {settings.tagline}. Based in Andheri East, Mumbai, crafting series,
                commercials, VFX, and AI-assisted previsualization.
              </p>
            )}
          </div>

          {/* Sitemap Column */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h2 className="font-display text-xs font-semibold tracking-[0.12em] text-primary uppercase">
              Studio
            </h2>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-2">
              {FOOTER_NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="font-sans text-sm text-ink-secondary transition-colors duration-micro hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Coordinates Column */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <h2 className="font-display text-xs font-semibold tracking-[0.12em] text-primary uppercase">
              Mumbai Production Desk
            </h2>

            <div className="flex flex-col gap-2.5 font-sans text-sm text-ink-secondary">
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex w-fit items-center gap-2 hover:text-primary transition-colors"
                >
                  <Mail className="size-4 text-primary shrink-0" />
                  <span>{settings.email}</span>
                </a>
              )}

              {settings.phone && (
                <a
                  href={`tel:${settings.phoneHref}`}
                  className="inline-flex w-fit items-center gap-2 hover:text-primary transition-colors"
                >
                  <Phone className="size-4 text-primary shrink-0" />
                  <span>{settings.phone}</span>
                </a>
              )}

              {settings.addressLines.length > 0 && (
                <div className="flex items-start gap-2 pt-1">
                  <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1">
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
                        className="inline-flex w-fit items-center gap-1 text-xs font-medium text-primary hover:text-gold-300 transition-colors"
                      >
                        <span>Open in Google Maps</span>
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Social Links — automatically hidden when empty so zero dead '#' links exist */}
            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {activeSocials.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-xs capitalize text-ink-muted hover:text-primary transition-colors"
                  >
                    {platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-ink-muted">
          <p>{settings.copyrightText}</p>
          <div className="flex items-center gap-6">
            <Link
              to="/privacy"
              className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
            >
              Privacy Policy
            </Link>
            <Link
              to="/contact"
              className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
            >
              Commission a Brief
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
