import { useEffect, useRef, type ReactNode } from "react";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { CameraHud } from "./CameraHud";
import { CinemaHeadline } from "./CinemaHeadline";
import { cn } from "@/lib/utils";

export interface PageHeadStat {
  label: string;
  value: string;
}

interface PageHeadProps {
  numeral: string;
  frameCaption: string;
  breadcrumb: string;
  hudLabel: string;
  headlinePrefix: string;
  headlineAccent: string;
  headlineSuffix?: string;
  intro: string;
  stats?: PageHeadStat[];
  actions?: ReactNode;
  offsetSeconds?: number;
  className?: string;
}

/**
 * Inner Page Head (Transparent Smoked Glass Slide):
 * Lets the global cinema background video flow behind the top HUD, display headline,
 * optional stat blocks, and giant bottom-right outlined numeral.
 */
export function PageHead({
  numeral,
  frameCaption,
  breadcrumb,
  hudLabel,
  headlinePrefix,
  headlineAccent,
  headlineSuffix,
  intro,
  stats,
  actions,
  offsetSeconds = 7956,
  className,
}: PageHeadProps) {
  const fillNumRef = useRef<HTMLSpanElement | null>(null);
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();

  useEffect(() => {
    const el = fillNumRef.current;
    if (!el || isTransitioning) return;
    if (reducedMotion) {
      el.style.clipPath = "inset(0% 0 0 0)";
      return;
    }

    const { gsap } = ensureGsapRegistered();
    const tween = gsap.fromTo(
      el,
      { clipPath: "inset(100% 0 0 0)" },
      {
        clipPath: "inset(0% 0 0 0)",
        duration: 1.2,
        delay: 0.15,
        ease: "expo.out",
      },
    );
    return () => {
      tween.kill();
    };
  }, [numeral, reducedMotion, isTransitioning, transitionEpoch]);

  return (
    <section
      className={cn(
        "surface-ink relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24",
        className,
      )}
    >
      {/* Soft crimson cinema glow behind the bottom-right numeral */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 80% 60%, rgba(214,42,47,0.18), transparent 60%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
        <CameraHud
          sceneCode={numeral}
          label={hudLabel}
          breadcrumb={breadcrumb}
          offsetSeconds={offsetSeconds}
          className="mb-10"
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <CinemaHeadline
              as="h1"
              size="hero"
              prefix={headlinePrefix}
              accent={headlineAccent}
              suffix={headlineSuffix}
              immediate
              delay={0.12}
            />

            <p className="type-body max-w-[54ch] text-paper/85 text-glass-shadow">
              {intro}
            </p>

            {actions && <div className="pt-2">{actions}</div>}

            {stats && stats.length > 0 && (
              <dl className="mt-4 grid max-w-xl grid-cols-3 gap-6 border-t border-white/18 pt-6">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col gap-1">
                    <dt className="type-mono-label text-paper/75">{s.label}</dt>
                    <dd className="font-display text-3xl sm:text-4xl text-paper text-glass-shadow">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* Bottom-right giant outlined numeral filling bottom-up with signal red */}
          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end select-none">
            <div className="relative inline-block leading-[0.82]">
              <span
                aria-hidden="true"
                className="outlined-numeral block font-display text-[clamp(7rem,16vw,14rem)] tracking-[-0.03em]"
              >
                {numeral}
              </span>
              <span
                ref={fillNumRef}
                aria-hidden="true"
                style={{ clipPath: "inset(100% 0 0 0)" }}
                className="pointer-events-none absolute inset-0 block font-display text-[clamp(7rem,16vw,14rem)] tracking-[-0.03em] text-signal opacity-90"
              >
                {numeral}
              </span>
            </div>
            <span className="mt-2 type-mono-label text-paper/80">
              {frameCaption}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
