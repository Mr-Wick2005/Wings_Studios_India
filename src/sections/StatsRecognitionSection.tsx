import { useEffect, useRef } from "react";

import { STUDIO } from "@/content";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaHeadline, SectionLabel } from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";

/**
 * Stats and Craft Standards (Frosted Crystal Glass Slide) — reads live CMS stats & laurels
 */
export function StatsRecognitionSection() {
  const { cms } = useSiteContext();
  const { statsRecognition, settings } = cms;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const sectionRef = useRef<HTMLElement | null>(null);

  const logoSrc = settings.logoUrl || "/assets/logowings.png";
  const studioName = (settings.studioName || STUDIO.studioName).toUpperCase();
  const logoAlt =
    settings.logoAlt || `${settings.studioName || STUDIO.studioName} emblem`;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const counters = section.querySelectorAll<HTMLElement>(
        "[data-count-target]",
      );
      counters.forEach((node) => {
        const target = Number(node.dataset.countTarget || "0");
        const suffix = node.dataset.countSuffix || "";
        const padZero = node.dataset.countPad === "true";
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.6,
          ease: "expo.out",
          snap: { val: 1 },
          scrollTrigger: {
            trigger: section,
            start: "top 60%",
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(obj.val);
            const formatted = padZero
              ? String(rounded).padStart(2, "0")
              : String(rounded);
            node.textContent = `${formatted}${suffix}`;
          },
        });
      });

      const badges = section.querySelectorAll<HTMLElement>(
        "[data-laurel-badge]",
      );
      const paths = section.querySelectorAll<SVGPathElement>(
        "[data-laurel-path]",
      );

      paths.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.fromTo(
        badges,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section.querySelector("[data-laurel-grid]"),
            start: "top 82%",
            once: true,
          },
        },
      );

      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.1,
        stagger: 0.05,
        ease: "expo.out",
        scrollTrigger: {
          trigger: section.querySelector("[data-laurel-grid]"),
          start: "top 82%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [
    reducedMotion,
    isTransitioning,
    transitionEpoch,
    statsRecognition.homeStats.length,
    statsRecognition.laurels.length,
  ]);

  return (
    <section
      id="recognition"
      ref={sectionRef}
      aria-label="Studio Metrics and Craft Standards"
      className="surface-paper scroll-mt-20 relative overflow-hidden py-20 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 75% 32%, rgba(214,42,47,0.16), transparent 55%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-col gap-16 px-5 sm:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <SectionLabel label={statsRecognition.sectionLabel} tone="ink" />
            <CinemaHeadline
              as="h2"
              size="xl"
              prefix={statsRecognition.headlinePrefix}
              accent={statsRecognition.headlineAccent}
              className="text-paper"
            />
            <p className="type-body max-w-[42ch] text-paper/85 text-glass-shadow">
              {statsRecognition.description}
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Official Wings Studios India Crest Strip */}
            <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-[6px] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-4">
                <SmartImage
                  src={logoSrc}
                  alt={logoAlt}
                  fit="contain"
                  compactPlaceholder
                  className="h-14 sm:h-16 w-auto drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)]"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-display text-xl sm:text-2xl leading-none tracking-[0.015em] text-paper text-glass-shadow">
                    {studioName}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/75">
                    FILM · VFX · AI PRODUCTION HOUSE
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/80">
                <span
                  aria-hidden="true"
                  className="inline-block size-1.5 rounded-full bg-signal"
                />
                <span>{STUDIO.corridor}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {statsRecognition.homeStats.map((stat) => {
                const finalDisplay = `${stat.padZero ? String(stat.target).padStart(2, "0") : stat.target}${stat.suffix}`;
                return (
                  <div
                    key={stat.id}
                    className="glass-panel flex flex-col gap-3 rounded-[6px] p-5"
                  >
                    <span className="type-mono-label text-paper/80">
                      {stat.label}
                    </span>
                    <span
                      data-count-target={stat.target}
                      data-count-suffix={stat.suffix}
                      data-count-pad={stat.padZero ? "true" : "false"}
                      className="font-display text-[clamp(3.6rem,6vw,5.6rem)] leading-[0.88] text-paper text-glass-shadow tabular-nums"
                    >
                      {finalDisplay}
                    </span>
                    <span className="font-sans text-xs text-paper/80">
                      {stat.caption}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div
          data-laurel-grid=""
          className="grid grid-cols-2 gap-4 border-t border-white/16 pt-14 sm:grid-cols-3 lg:grid-cols-6"
        >
          {statsRecognition.laurels.map((laurel) => (
            <div
              key={laurel.id}
              data-laurel-badge=""
              className="glass-panel group relative flex flex-col items-center justify-center rounded-[6px] px-3 py-6 text-center transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-signal/60 hover:shadow-[0_14px_36px_-10px_rgba(214,42,47,0.35)]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 120 74"
                fill="none"
                className="mb-3 h-12 w-24 text-paper/85 transition-colors duration-300 group-hover:text-signal"
              >
                <path
                  data-laurel-path=""
                  d="M44 66 C 22 58, 12 36, 22 14 C 25 9, 30 6, 36 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  data-laurel-path=""
                  d="M20 46 L11 40 M17 34 L9 27 M20 22 L15 14 M29 56 L22 54"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  data-laurel-path=""
                  d="M76 66 C 98 58, 108 36, 98 14 C 95 9, 90 6, 84 5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  data-laurel-path=""
                  d="M100 46 L109 40 M103 34 L111 27 M100 22 L105 14 M91 56 L98 54"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>

              <span className="font-display text-lg leading-[1.02] text-paper">
                {laurel.title}
              </span>
              <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/80">
                {laurel.category}
              </span>
              <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-signal-text">
                {laurel.year}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
