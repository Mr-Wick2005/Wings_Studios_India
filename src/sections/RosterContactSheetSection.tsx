import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  CinemaButton,
  CinemaHeadline,
  SectionLabel,
} from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";

/**
 * Founder Split Spotlight Section (Transparent Smoked Glass Slide)
 * Portrait on the left inside a frosted glass bezel; founder biography & quote on the right.
 */
export function FounderSpotlightSection({
  showHeaderCta = true,
}: {
  showHeaderCta?: boolean;
}) {
  const { cms } = useSiteContext();
  const { founder } = cms;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const sectionRef = useRef<HTMLElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const portrait = portraitRef.current;
    if (!section || !portrait || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        portrait,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch]);

  return (
    <section
      id="founder"
      ref={sectionRef}
      aria-label={`Founder — ${founder.name}`}
      className="surface-ink scroll-mt-20 relative overflow-hidden py-20 sm:py-28 lg:py-32"
    >
      {/* Subtle warm-red cinema key light behind portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 22% 45%, rgba(214,42,47,0.12), transparent 52%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-col gap-12 px-5 sm:px-10 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* LEFT: Founder Portrait Image in Frosted Glass Frame */}
          <div ref={portraitRef} className="lg:col-span-5">
            <div className="glass-panel overflow-hidden rounded-[6px] p-1.5">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-black/40">
                <SmartImage
                  src={founder.photoUrl}
                  alt={founder.photoAlt || `${founder.name} — ${founder.role}`}
                  aspectRatio="fill"
                  className="size-full object-cover object-top"
                />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-white/14 bg-black/35 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md">
                <span className="text-film-amber">{founder.tenureBadge}</span>
                <span className="text-paper/85">{founder.locationBadge}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: About the Founder in Translucent Glass Card */}
          <div className="glass-panel lg:col-span-7 flex flex-col items-start gap-6 rounded-[6px] p-6 sm:p-10">
            <SectionLabel label={founder.eyebrow} tone="ink" />

            <div className="flex flex-col gap-3">
              <CinemaHeadline
                as="h2"
                size="xl"
                prefix={founder.headlinePrefix}
                accent={founder.headlineAccent}
                className="text-paper"
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.14em]">
                <span className="font-semibold text-paper">
                  {founder.name.toUpperCase()}
                </span>
                <span aria-hidden="true" className="text-paper/55">
                  ·
                </span>
                <span className="text-signal-text">{founder.role}</span>
              </div>
            </div>

            <div className="flex flex-col gap-4 max-w-[58ch]">
              <p className="font-sans text-lg sm:text-xl leading-relaxed text-paper/92">
                {founder.bio}
              </p>
              {founder.extendedBio && (
                <p className="type-body text-paper/85">{founder.extendedBio}</p>
              )}
            </div>

            {founder.quote && (
              <blockquote className="max-w-[54ch] border-l-2 border-signal pl-5 font-sans text-sm sm:text-base italic leading-relaxed text-paper/90">
                &ldquo;{founder.quote}&rdquo;
              </blockquote>
            )}

            {founder.highlights.length > 0 && (
              <ul className="grid w-full max-w-xl grid-cols-1 gap-2.5 border-y border-white/16 py-5 sm:grid-cols-2 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/90">
                {founder.highlights.map((item) => (
                  <li key={item} className="inline-flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-block size-1.5 shrink-0 bg-signal"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <CinemaButton to="/contact" variant="red" size="md" icon="play">
                COMMISSION A FILM
              </CinemaButton>

              {showHeaderCta && (
                <CinemaButton
                  to="/directors"
                  variant="ghost-dark"
                  size="md"
                  icon="arrow"
                >
                  ABOUT THE FOUNDER
                </CinemaButton>
              )}

              {founder.reelSlug && (
                <Link
                  to={`/work/${founder.reelSlug}`}
                  className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal-text hover:underline"
                >
                  REEL: {founder.reelLabel} →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Backward-compatible export alias for existing section imports */
export const RosterContactSheetSection = FounderSpotlightSection;
