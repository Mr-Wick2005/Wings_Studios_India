import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

import { useLenis } from "@/hooks/useLenis";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaButton, PageHead, SectionLabel } from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";
import { ProjectorCtaSection } from "@/sections";
import { cn } from "@/lib/utils";

/**
 * Services Page (Transparent Frosted Glass Slides) — 100% live from /admin/services
 */
export default function ServicesPage() {
  const { cms } = useSiteContext();
  const { services, settings, content } = cms;
  const { scrollTo } = useLenis();
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const [activeSlug, setActiveSlug] = useState(services[0]?.slug ?? "");
  const stackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = `Services — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    const elements = services
      .map((s) => document.getElementById(s.slug))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSlug(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.4, 0.7] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [services]);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const frames = stack.querySelectorAll<HTMLElement>("[data-service-clip]");
      frames.forEach((frame) => {
        gsap.fromTo(
          frame,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.05,
            ease: "expo.out",
            scrollTrigger: {
              trigger: frame,
              start: "top 82%",
              once: true,
            },
          },
        );
      });
    }, stack);

    return () => ctx.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch, services.length]);

  return (
    <>
      <PageHead
        numeral="02"
        frameCaption="FRAME 02 · UNITS"
        breadcrumb="SERVICES"
        hudLabel="SERVICES"
        headlinePrefix="SIX WAYS WE "
        headlineAccent="ROLL"
        intro={
          content["services.subcopy"] ||
          "From script breakdowns and AI storyboarding to multi-camera principal photography, VFX compositing, DI colour grading, and broadcast/OTT mastering out of Mumbai."
        }
        stats={[
          {
            label: "PRODUCTION UNITS",
            value: String(services.length).padStart(2, "0"),
          },
          { label: "MUMBAI CORRIDOR", value: "ANDHERI" },
          { label: "MASTER QC", value: "4K UHD" },
        ]}
        offsetSeconds={4820}
      />

      <section className="surface-paper py-16 sm:py-24 lg:py-28">
        <div className="mx-auto grid w-full max-w-[90rem] gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:px-14">
          <aside className="lg:col-span-4">
            <div className="glass-panel lg:sticky lg:top-28 flex flex-col gap-6 rounded-[6px] p-6">
              <SectionLabel label="PRODUCTION UNITS" tone="ink" />

              <nav
                aria-label="Services index"
                className="flex flex-col border-l border-white/20"
              >
                {services.map((srv) => {
                  const isActive = activeSlug === srv.slug;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => {
                        setActiveSlug(srv.slug);
                        scrollTo(`#${srv.slug}`, {
                          duration: 1.0,
                          offset: -104,
                        });
                      }}
                      className={cn(
                        "relative flex items-center gap-3 rounded-[2px] py-3 pl-5 text-left font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer",
                        isActive
                          ? "text-paper font-semibold"
                          : "text-paper/75 hover:text-paper",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="service-index-marker"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          aria-hidden="true"
                          className="absolute left-[-1.5px] top-1.5 bottom-1.5 w-[3px] bg-signal"
                        />
                      )}
                      <span
                        className={cn(
                          "tabular-nums",
                          isActive ? "text-signal-text" : "text-paper/70",
                        )}
                      >
                        {srv.scene}
                      </span>
                      <span>{srv.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <div ref={stackRef} className="lg:col-span-8 flex flex-col gap-10">
            {services.map((srv) => (
              <article
                key={srv.id}
                id={srv.slug}
                className="glass-panel scroll-mt-28 flex flex-col gap-7 rounded-[6px] p-6 sm:p-8"
              >
                <div className="flex flex-col gap-2">
                  <div
                    data-service-clip=""
                    className="overflow-hidden rounded-[4px] border border-white/18 bg-black/40"
                  >
                    <SmartImage
                      src={srv.coverImage}
                      alt={srv.title}
                      aspectRatio="16/9"
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-paper/75">
                    <span>
                      {srv.scene} — {srv.category}
                    </span>
                    <span>WINGS STUDIOS · MUMBAI</span>
                  </div>
                </div>

                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[0.92] text-paper text-glass-shadow">
                  {srv.title}
                </h2>

                <p className="type-body max-w-[58ch] text-paper/85">
                  {srv.description}
                </p>

                <div className="grid max-w-md grid-cols-2 gap-6 border-y border-white/16 py-4 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <div>
                    <span className="block text-paper/75 text-[10px]">
                      STARTING SCOPE
                    </span>
                    <span className="mt-0.5 block text-signal-text font-semibold">
                      {srv.fromBudget}
                    </span>
                  </div>
                  <div>
                    <span className="block text-paper/75 text-[10px]">
                      TYPICAL TURNAROUND
                    </span>
                    <span className="mt-0.5 block text-paper font-semibold">
                      {srv.turnaround}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {srv.deliverables.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[2px] border border-white/22 bg-white/[0.07] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-paper/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <CinemaButton
                    to={`/contact?service=${encodeURIComponent(srv.title)}`}
                    variant="ghost-dark"
                    size="md"
                    icon="play"
                  >
                    COMMISSION {srv.title}
                  </CinemaButton>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ProjectorCtaSection />
    </>
  );
}
