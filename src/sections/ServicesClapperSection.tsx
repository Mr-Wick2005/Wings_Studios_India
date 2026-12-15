import { useEffect, useRef, useState } from "react";

import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  CinemaButton,
  CinemaHeadline,
  ClapperCard,
  SectionLabel,
} from "@/components/cinema";

/**
 * Services as Frosted Glass Clapperboards — reads live CMS services from /admin/services
 */
export function ServicesClapperSection() {
  const { cms } = useSiteContext();
  const { services, content } = cms;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const cards = section.querySelectorAll<HTMLElement>("[data-clapper-card]");
      const sticks = section.querySelectorAll<HTMLElement>(
        "[data-clapper-stick]",
      );

      gsap.fromTo(
        cards,
        { y: 42, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.09,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        sticks,
        { rotate: -18 },
        {
          rotate: -4,
          duration: 0.75,
          stagger: 0.09,
          delay: 0.12,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch, services.length]);

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-label="Production Services"
      className="surface-paper scroll-mt-20 relative py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-12 px-5 sm:px-10 lg:px-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <SectionLabel
              label={content["home.services.eyebrow"] || "CAPABILITIES"}
              tone="ink"
            />
            <CinemaHeadline
              as="h2"
              size="xl"
              prefix="SIX WAYS WE "
              accent="ROLL"
              className="text-paper"
            />
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <p className="type-body max-w-[42ch] text-paper/85 text-glass-shadow lg:text-right">
              {content["home.services.subcopy"] ||
                "Commission turnkey execution from script to master, or bring in a dedicated Mumbai unit for principal photography, VFX, or AI previsualization."}
            </p>
            <CinemaButton
              to="/services"
              variant="ghost-dark"
              size="sm"
              icon="arrow"
            >
              EXPLORE ALL UNITS
            </CinemaButton>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-7 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => (
            <ClapperCard
              key={srv.id}
              mode="service"
              scene={srv.scene}
              take={srv.take}
              prod={srv.prod}
              title={srv.title}
              category={srv.category}
              fromBudget={srv.fromBudget}
              turnaround={srv.turnaround}
              description={srv.summary}
              deliverables={srv.deliverables}
              ctaTo={`/services#${srv.slug}`}
              ctaLabel="SEE THE SERVICE"
              dimmed={activeId !== null && activeId !== srv.id}
              onHoverChange={(isAct) =>
                setActiveId((cur) =>
                  isAct ? srv.id : cur === srv.id ? null : cur,
                )
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
