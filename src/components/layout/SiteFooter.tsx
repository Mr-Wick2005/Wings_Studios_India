import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { STUDIO } from "@/content";
import { useCityClock, useLenis } from "@/hooks";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { SmartImage } from "@/components/ui/smart-image";
import type { SiteSettings } from "@/types/content";

interface SiteFooterProps {
  settings: SiteSettings;
}

/**
 * End Credits Footer (Translucent Smoked Glass Slide):
 * - Frosted glass surface over the global cinema background video
 * - Single status row: ● THE END · LOCAL TIME · MUMBAI [LIVE IST] · [BACK TO TOP ▸]
 * - Discreet single-admin login anchor tucked into the footer copyright line
 */
export function SiteFooter({ settings }: SiteFooterProps) {
  const { scrollToTop } = useLenis();
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const mumbaiTime = useCityClock(STUDIO.timeZone);
  const footerRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    const footer = footerRef.current;
    if (!wordmark || !footer || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordmark,
        { yPercent: 40 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: footer,
            start: "top 95%",
            end: "bottom bottom",
            scrub: 0.6,
          },
        },
      );
    }, footer);

    return () => ctx.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch]);

  const studioName = (settings.studioName || STUDIO.studioName).toUpperCase();
  const logoSrc = settings.logoUrl || "/assets/logowings.png";
  const logoAlt =
    settings.logoAlt || `${settings.studioName || STUDIO.studioName} logo`;
  const tagline = settings.tagline || STUDIO.tagline;
  const email = settings.email || STUDIO.email;
  const phone = settings.phone || STUDIO.phone;
  const phoneHref = settings.phoneHref || STUDIO.phoneHref;
  const whatsappUrl = settings.whatsappUrl || STUDIO.whatsappUrl;
  const addressLines =
    settings.addressLines?.length > 0
      ? settings.addressLines
      : STUDIO.addressLines;
  const mapsUrl = settings.googleMapsUrl || STUDIO.googleMapsUrl;

  return (
    <footer
      ref={footerRef}
      className="surface-ink relative overflow-hidden border-t border-white/18 text-paper pt-16 sm:pt-20"
    >
      <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
        {/* Top columns */}
        <div className="grid gap-12 pb-16 sm:grid-cols-2 lg:grid-cols-12">
          {/* Studio emblem + descriptor + verified Mumbai address */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <Link
              to="/"
              aria-label={settings.studioName || STUDIO.studioName}
              className="group inline-flex w-fit items-center gap-3.5 rounded-[2px]"
            >
              <SmartImage
                src={logoSrc}
                alt={logoAlt}
                fit="contain"
                compactPlaceholder
                className="h-14 sm:h-16 w-auto drop-shadow-[0_4px_14px_rgba(0,0,0,0.6)] transition-transform duration-ui ease-cinematic group-hover:scale-[1.03]"
              />
            </Link>

            <div className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block size-2 rounded-full bg-signal"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/80">
                {tagline}
              </span>
            </div>

            <address className="not-italic font-sans text-sm sm:text-base leading-relaxed text-paper/85 max-w-sm">
              {addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>

            <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em]">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-paper/85 underline underline-offset-4 transition-colors hover:text-signal-text"
              >
                GOOGLE MAPS ↗
              </a>
              <Link
                to="/privacy"
                className="text-paper/75 transition-colors hover:text-paper"
              >
                PRIVACY POLICY
              </Link>
            </div>
          </div>

          {/* PAGES column */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <span className="type-mono-label text-paper/75">PAGES</span>
            <ul className="flex flex-col gap-2.5 font-sans text-base text-paper/90">
              <li>
                <Link
                  to="/work"
                  className="transition-colors hover:text-signal-text"
                >
                  Selected Work
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="transition-colors hover:text-signal-text"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/directors"
                  className="transition-colors hover:text-signal-text"
                >
                  Founder
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="transition-colors hover:text-signal-text"
                >
                  The Studio
                </Link>
              </li>
              <li>
                <Link
                  to="/journal"
                  className="transition-colors hover:text-signal-text"
                >
                  Journal
                </Link>
              </li>
              <li>
                <Link
                  to="/process"
                  className="transition-colors hover:text-signal-text"
                >
                  Production Pipeline
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="transition-colors hover:text-signal-text"
                >
                  Start a Project
                </Link>
              </li>
            </ul>
          </div>

          {/* FOLLOW / DIRECT DESK column */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <span className="type-mono-label text-paper/75">
              FOLLOW &amp; DESK
            </span>
            <ul className="flex flex-col gap-2.5 font-sans text-base text-paper/90">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="transition-colors hover:text-signal-text"
                >
                  {email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${phoneHref}`}
                  className="transition-colors hover:text-signal-text"
                >
                  {phone}
                </a>
              </li>
              {whatsappUrl && (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-signal-text"
                  >
                    WhatsApp Production Desk ↗
                  </a>
                </li>
              )}
              {settings.socials?.instagram && (
                <li>
                  <a
                    href={settings.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-signal-text"
                  >
                    Instagram ↗
                  </a>
                </li>
              )}
              {settings.socials?.youtube && (
                <li>
                  <a
                    href={settings.socials.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-signal-text"
                  >
                    YouTube ↗
                  </a>
                </li>
              )}
              {settings.socials?.linkedin && (
                <li>
                  <a
                    href={settings.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-signal-text"
                  >
                    LinkedIn ↗
                  </a>
                </li>
              )}
            </ul>

            <div className="flex items-center gap-2 pt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/75">
              <span>{settings.copyrightText || STUDIO.copyrightText}</span>
              {/* Subtle, unnoticeable single-admin login anchor */}
              <Link
                to="/admin/login"
                aria-label="Studio admin sign in"
                title="Studio Desk"
                className="ml-1 inline-flex size-4 items-center justify-center rounded-[2px] text-[9px] text-paper/25 transition-colors hover:text-paper/70 focus-visible:text-paper"
              >
                •
              </Link>
            </div>
          </div>
        </div>

        {/* Single End-Credits status bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/16 py-5 font-mono text-[11px] uppercase tracking-[0.12em]">
          <div className="inline-flex items-center gap-2 text-paper/90">
            <span
              aria-hidden="true"
              className="inline-block size-2 rounded-full bg-signal"
            />
            <span>THE END</span>
          </div>

          <div className="text-paper/80 tabular-nums">
            LOCAL TIME · {STUDIO.cityLabel} {mumbaiTime} IST
          </div>

          <button
            type="button"
            onClick={() => scrollToTop(1.2)}
            className="inline-flex items-center gap-1.5 rounded-[2px] px-1 py-0.5 text-paper/90 transition-colors hover:text-signal-text cursor-pointer"
          >
            <span>[ BACK TO TOP ▸ ]</span>
          </button>
        </div>
      </div>

      {/* Gigantic cropped full-width wordmark rising on scroll */}
      <div className="mt-6 overflow-hidden px-2 sm:px-4 select-none">
        <div
          ref={wordmarkRef}
          aria-hidden="true"
          className="font-display text-center text-[clamp(3.6rem,11.8vw,13.5rem)] leading-[0.8] tracking-[-0.025em] text-paper/85 text-glass-shadow whitespace-nowrap -mb-[0.16em]"
        >
          {studioName}
        </div>
      </div>
    </footer>
  );
}
