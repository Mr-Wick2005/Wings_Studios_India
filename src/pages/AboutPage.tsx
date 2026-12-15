import { useEffect, useRef, useState } from "react";

import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  CameraHud,
  CinemaButton,
  CinemaHeadline,
  ClapperCard,
  SectionLabel,
} from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";
import { FounderSpotlightSection, ProjectorCtaSection } from "@/sections";
import { cn } from "@/lib/utils";

/**
 * Studio / About Page (Transparent Frosted Glass Slides) — 100% live from /admin/landing & /admin/founder
 */
export default function AboutPage() {
  const { cms } = useSiteContext();
  const { about, statsRecognition, settings } = cms;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const [activeMilestone, setActiveMilestone] = useState(0);

  const heroPhotoRef = useRef<HTMLDivElement | null>(null);
  const heroImgWrapRef = useRef<HTMLDivElement | null>(null);
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const rulesSectionRef = useRef<HTMLElement | null>(null);
  const timelineScrollerRef = useRef<HTMLDivElement | null>(null);
  const milestoneRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    document.title = `The Studio — ${settings.studioName}`;
  }, [settings.studioName]);

  useEffect(() => {
    const mask = heroPhotoRef.current;
    const inner = heroImgWrapRef.current;
    if (!mask || !inner || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mask,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.25,
          delay: 0.12,
          ease: "expo.out",
        },
      );
      gsap.fromTo(
        inner,
        { scale: 1.14 },
        {
          scale: 1,
          duration: 1.35,
          delay: 0.12,
          ease: "expo.out",
        },
      );
    }, mask);

    return () => ctx.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch]);

  useEffect(() => {
    const section = statsSectionRef.current;
    if (!section || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const counters =
        section.querySelectorAll<HTMLElement>("[data-about-count]");
      counters.forEach((node) => {
        const target = Number(node.dataset.aboutCount || "0");
        const suffix = node.dataset.aboutSuffix || "";
        const padZero = node.dataset.aboutPad === "true";
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.5,
          ease: "expo.out",
          snap: { val: 1 },
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
          onUpdate: () => {
            const v = Math.round(obj.val);
            node.textContent = `${padZero ? String(v).padStart(2, "0") : v}${suffix}`;
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, [
    reducedMotion,
    isTransitioning,
    transitionEpoch,
    statsRecognition.aboutStats.length,
  ]);

  useEffect(() => {
    const section = rulesSectionRef.current;
    if (!section || reducedMotion || isTransitioning) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const cards = section.querySelectorAll<HTMLElement>("[data-clapper-card]");
      const sticks = section.querySelectorAll<HTMLElement>(
        "[data-clapper-stick]",
      );

      gsap.fromTo(
        cards,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "expo.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        sticks,
        { rotate: -18 },
        {
          rotate: -4,
          duration: 0.7,
          stagger: 0.1,
          delay: 0.14,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, isTransitioning, transitionEpoch, about.fourRules.length]);

  const handleTimelineScroll = () => {
    const scroller = timelineScrollerRef.current;
    if (!scroller) return;
    const rect = scroller.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const cells = scroller.querySelectorAll<HTMLElement>("[data-ms-cell]");
    let best = 0;
    let minD = Infinity;
    cells.forEach((cell, i) => {
      const r = cell.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - centerX);
      if (d < minD) {
        minD = d;
        best = i;
      }
    });
    setActiveMilestone(best);
  };

  const dragState = useRef<{
    down: boolean;
    startX: number;
    scrollLeft: number;
  }>({
    down: false,
    startX: 0,
    scrollLeft: 0,
  });

  const onStripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = timelineScrollerRef.current;
    if (!el) return;
    dragState.current = {
      down: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
  };

  const onStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.down || !timelineScrollerRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    timelineScrollerRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const onStripPointerUp = () => {
    dragState.current.down = false;
  };

  const focusMilestone = (idx: number) => {
    const clamped = Math.max(0, Math.min(about.milestones.length - 1, idx));
    setActiveMilestone(clamped);
    const cell = milestoneRefs.current[clamped];
    cell?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <>
      <section className="surface-ink relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 82% 28%, rgba(214,42,47,0.16), transparent 56%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
          <CameraHud
            sceneCode="04"
            label="THE STUDIO"
            breadcrumb="STUDIO"
            offsetSeconds={5420}
            className="mb-10"
          />

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <CinemaHeadline
                as="h1"
                size="hero"
                prefix={about.headlinePrefix}
                accent={about.headlineAccent}
                suffix={about.headlineSuffix}
                immediate
                delay={0.12}
              />

              <p className="font-sans text-lg sm:text-xl leading-relaxed text-paper/92 text-glass-shadow max-w-[54ch]">
                {about.lead}
              </p>

              <div className="flex flex-col gap-4 max-w-[58ch] font-sans text-base leading-relaxed text-paper/85">
                <p>{about.storyParagraph1}</p>
                <p>{about.storyParagraph2}</p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <CinemaButton to="/contact" variant="red" size="md" icon="play">
                  COMMISSION A SLATE
                </CinemaButton>
                <CinemaButton
                  to="/work"
                  variant="ghost-dark"
                  size="md"
                  icon="arrow"
                >
                  VIEW SELECTED WORK
                </CinemaButton>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              <div
                ref={heroPhotoRef}
                className="glass-panel relative overflow-hidden rounded-[6px] p-1.5"
              >
                <div
                  ref={heroImgWrapRef}
                  className="overflow-hidden rounded-[4px] will-change-transform"
                >
                  <SmartImage
                    src={about.studioPhotoUrl}
                    alt={about.studioPhotoAlt}
                    aspectRatio="4/3"
                    priority
                  />
                </div>
                <div className="flex items-center justify-between border-t border-white/14 bg-black/40 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md">
                  <span className="text-film-amber">
                    {about.studioPhotoCaption}
                  </span>
                  <span className="text-paper/85">
                    {about.studioPhotoLocation}
                  </span>
                </div>
              </div>

              <blockquote className="glass-panel rounded-[4px] border-l-2 border-l-signal px-5 py-4 font-sans text-sm sm:text-base italic leading-relaxed text-paper/90">
                &ldquo;{about.visionQuote}&rdquo;
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={statsSectionRef}
        aria-label="Studio Figures"
        className="surface-paper py-14 sm:py-20"
      >
        <div className="mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {statsRecognition.aboutStats.map((stat) => {
              const display = `${stat.padZero ? String(stat.target).padStart(2, "0") : stat.target}${stat.suffix}`;
              return (
                <div
                  key={stat.id}
                  className="glass-panel flex flex-col gap-2 rounded-[6px] p-5"
                >
                  <span className="type-mono-label text-paper/80">
                    {stat.label}
                  </span>
                  <span
                    data-about-count={stat.target}
                    data-about-suffix={stat.suffix}
                    data-about-pad={stat.padZero ? "true" : "false"}
                    className="font-display text-[clamp(3.2rem,5.5vw,5.4rem)] leading-[0.88] text-paper text-glass-shadow tabular-nums"
                  >
                    {display}
                  </span>
                  <span className="font-sans text-xs text-paper/80">
                    {stat.caption}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        ref={rulesSectionRef}
        aria-label="Four Studio Rules"
        className="surface-paper py-20 sm:py-28"
      >
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-12 px-5 sm:px-10 lg:px-14">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4">
              <SectionLabel label="STUDIO PHILOSOPHY" tone="ink" />
              <CinemaHeadline
                as="h2"
                size="xl"
                prefix="FOUR "
                accent="RULES"
                className="text-paper"
              />
            </div>
            <p className="type-body max-w-[44ch] text-paper/85 text-glass-shadow">
              {about.visionSubtext}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {about.fourRules.map((rule) => (
              <ClapperCard
                key={rule.id}
                mode="rule"
                scene={rule.scene}
                take={rule.take}
                prod="WINGS"
                title={rule.title}
                description={rule.body}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        aria-label="The Reel So Far Timeline"
        className="surface-ink relative py-20 sm:py-28 overflow-hidden"
      >
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-5 sm:px-10 lg:px-14 mb-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4">
              <SectionLabel label="MUMBAI CORRIDOR · 15+ YRS" tone="ink" />
              <CinemaHeadline
                as="h2"
                size="xl"
                prefix="THE REEL SO "
                accent="FAR"
                className="text-paper"
              />
            </div>
            <span className="type-mono-label text-paper/80">
              DRAG, SCROLL, OR ARROW THROUGH MILESTONES ⇄
            </span>
          </div>
        </div>

        <div className="film-negative-carrier py-3">
          <div aria-hidden="true" className="film-sprockets h-3.5 w-full" />

          <div
            ref={timelineScrollerRef}
            onScroll={handleTimelineScroll}
            onPointerDown={onStripPointerDown}
            onPointerMove={onStripPointerMove}
            onPointerUp={onStripPointerUp}
            onPointerLeave={onStripPointerUp}
            data-cursor="drag"
            className="no-scrollbar strip-touch-scroll flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 sm:px-14 py-10 select-none"
          >
            {about.milestones.map((ms, idx) => {
              const isFocus = idx === activeMilestone;
              return (
                <article
                  key={ms.id}
                  ref={(node) => {
                    milestoneRefs.current[idx] = node;
                  }}
                  tabIndex={0}
                  data-ms-cell=""
                  onMouseEnter={() => setActiveMilestone(idx)}
                  onFocus={() => focusMilestone(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      const next = Math.min(
                        about.milestones.length - 1,
                        idx + 1,
                      );
                      focusMilestone(next);
                      milestoneRefs.current[next]?.focus({
                        preventScroll: true,
                      });
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      const prev = Math.max(0, idx - 1);
                      focusMilestone(prev);
                      milestoneRefs.current[prev]?.focus({
                        preventScroll: true,
                      });
                    }
                  }}
                  className={cn(
                    "glass-panel relative flex w-[300px] sm:w-[360px] shrink-0 snap-center flex-col justify-between rounded-[6px] p-6 transition-[border-color,transform] duration-300",
                    isFocus
                      ? "border-signal/80"
                      : "hover:border-white/40",
                  )}
                >
                  <div>
                    <div
                      className={cn(
                        "font-display text-6xl sm:text-7xl leading-none text-signal origin-left transition-transform duration-300",
                        isFocus ? "scale-110" : "scale-100 opacity-90",
                      )}
                    >
                      {ms.year}
                    </div>
                    <p className="mt-5 font-sans text-base leading-relaxed text-paper/92">
                      {ms.milestone}
                    </p>
                    <p className="mt-2 font-sans text-sm leading-relaxed text-paper/80">
                      {ms.detail}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-white/16 pt-3 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className="text-paper/75">WINGS STUDIOS INDIA</span>
                    <span className="text-film-amber">{ms.frameCode}</span>
                  </div>
                </article>
              );
            })}
          </div>

          <div aria-hidden="true" className="film-sprockets h-3.5 w-full" />
        </div>
      </section>

      <FounderSpotlightSection showHeaderCta={false} />
      <ProjectorCtaSection />
    </>
  );
}
