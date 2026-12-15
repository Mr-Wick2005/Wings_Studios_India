import { useCallback, useEffect, useRef, useState } from "react";

import { useLenis } from "@/hooks/useLenis";
import { ensureGsapRegistered, type ScrollTrigger } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaHeadline, SectionLabel } from "@/components/cinema";
import { cn } from "@/lib/utils";

/**
 * Credits-Roll Associations Section (Transparent Smoked Glass Slide) — reads live CMS data
 */
export function CreditsRollSection() {
  const { cms } = useSiteContext();
  const { credits } = cms;
  const entries = credits.entries;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const { scrollTo } = useLenis();
  const [activeIdx, setActiveIdx] = useState(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const rollListRef = useRef<HTMLDivElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const slatesGroup = entries.filter((e) => e.group === "SLATES");
  const formatsGroup = entries.filter((e) => e.group === "FORMATS");

  const focusCreditAtIndex = useCallback(
    (idx: number, syncPinScroll: boolean) => {
      const total = entries.length;
      setActiveIdx(idx);
      const st = triggerRef.current;
      if (syncPinScroll && st && total > 1 && st.end > st.start) {
        const targetY = Math.round(
          st.start + (st.end - st.start) * (idx / (total - 1)),
        );
        scrollTo(targetY, { duration: 0.45 });
      }
    },
    [entries.length, scrollTo],
  );

  useEffect(() => {
    const section = sectionRef.current;
    const list = rollListRef.current;
    const win = windowRef.current;
    if (!section || !list || !win || reducedMotion || isTransitioning) {
      triggerRef.current = null;
      return;
    }

    const { gsap } = ensureGsapRegistered();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const items = Array.from(
        list.querySelectorAll<HTMLElement>("[data-credit-row]"),
      );
      if (items.length === 0) return;

      const winH = win.clientHeight;
      const listH = list.scrollHeight;
      const startY = winH * 0.42;
      const endY = -(listH - winH * 0.56);

      const updateCenterFocus = () => {
        const winRect = win.getBoundingClientRect();
        const centerY = winRect.top + winRect.height / 2;
        let closest = 0;
        let minDist = Infinity;

        items.forEach((node, idx) => {
          const r = node.getBoundingClientRect();
          const itemCenter = r.top + r.height / 2;
          const dist = Math.abs(itemCenter - centerY);
          if (dist < minDist) {
            minDist = dist;
            closest = idx;
          }
        });
        setActiveIdx(closest);
      };

      gsap.set(list, { y: startY });

      const tween = gsap.to(list, {
        y: endY,
        ease: "none",
        onUpdate: updateCenterFocus,
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=1500",
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      });

      triggerRef.current = tween.scrollTrigger ?? null;
      updateCenterFocus();

      return () => {
        triggerRef.current = null;
        tween.scrollTrigger?.kill(true);
        tween.kill();
      };
    });

    return () => {
      triggerRef.current = null;
      mm.revert();
    };
  }, [reducedMotion, isTransitioning, transitionEpoch, entries.length]);

  return (
    <section
      id="associations"
      ref={sectionRef}
      aria-label="In Association With"
      className="surface-ink scroll-mt-20 relative flex min-h-[92svh] items-center overflow-hidden py-20 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-[90rem] gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:items-center lg:px-14">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <SectionLabel
            label={credits.sectionLabel}
            count={String(entries.length).padStart(2, "0")}
            brackets={false}
            tone="ink"
          />

          <CinemaHeadline
            as="h2"
            size="lg"
            prefix={credits.headlinePrefix}
            accent={credits.headlineAccent}
            suffix={credits.headlineSuffix}
            className="text-paper"
          />

          <p className="type-body max-w-[38ch] text-paper/85 text-glass-shadow">
            {credits.description}
          </p>

          <div className="mt-2 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/80">
            <span
              aria-hidden="true"
              className="inline-block h-px w-6 bg-signal"
            />
            <span>SCROLL OR FOCUS TO ROLL THE CREDITS</span>
          </div>
        </div>

        <div className="glass-panel lg:col-span-7 relative rounded-[6px] px-5 sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute left-5 right-5 top-1/2 -translate-y-1/2 border-y border-white/14 h-16"
          />

          <div
            ref={windowRef}
            className="credits-roll-mask relative h-auto md:h-[520px] overflow-hidden"
          >
            <div
              ref={rollListRef}
              className="flex flex-col gap-5 py-6 md:py-0 will-change-transform"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-3 pt-2">
                  <span className="type-mono-label text-paper/75">
                    SLATES &amp; BRANDS
                  </span>
                </div>
                <div className="sm:col-span-9 flex flex-col gap-4">
                  {slatesGroup.map((entry, idx) => {
                    const isCenter = idx === activeIdx;
                    return (
                      <button
                        key={`${entry.name}-${idx}`}
                        type="button"
                        data-credit-row=""
                        aria-pressed={isCenter}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => focusCreditAtIndex(idx, true)}
                        onFocus={() => focusCreditAtIndex(idx, true)}
                        className={cn(
                          "origin-left rounded-[2px] px-1 py-0.5 text-left transition-[transform,color,opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer",
                          isCenter
                            ? "scale-[1.06] text-signal opacity-100 blur-0"
                            : "scale-100 text-paper/80 md:blur-[0.5px] hover:opacity-100 hover:blur-0 focus-visible:opacity-100 focus-visible:blur-0",
                        )}
                      >
                        <span className="block font-display text-3xl sm:text-5xl leading-[0.95] text-glass-shadow">
                          {entry.name}
                        </span>
                        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-paper/75">
                          {entry.note}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="my-4 h-px w-full bg-white/14" />

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-3 pt-2">
                  <span className="type-mono-label text-paper/75">
                    SCREENS &amp; UNITS
                  </span>
                </div>
                <div className="sm:col-span-9 flex flex-col gap-4">
                  {formatsGroup.map((entry, i) => {
                    const globalIdx = slatesGroup.length + i;
                    const isCenter = globalIdx === activeIdx;
                    return (
                      <button
                        key={`${entry.name}-${i}`}
                        type="button"
                        data-credit-row=""
                        aria-pressed={isCenter}
                        onMouseEnter={() => setActiveIdx(globalIdx)}
                        onClick={() => focusCreditAtIndex(globalIdx, true)}
                        onFocus={() => focusCreditAtIndex(globalIdx, true)}
                        className={cn(
                          "origin-left rounded-[2px] px-1 py-0.5 text-left transition-[transform,color,opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer",
                          isCenter
                            ? "scale-[1.06] text-signal opacity-100 blur-0"
                            : "scale-100 text-paper/80 md:blur-[0.5px] hover:opacity-100 hover:blur-0 focus-visible:opacity-100 focus-visible:blur-0",
                        )}
                      >
                        <span className="block font-display text-3xl sm:text-5xl leading-[0.95] text-glass-shadow">
                          {entry.name}
                        </span>
                        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-paper/75">
                          {entry.note}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
