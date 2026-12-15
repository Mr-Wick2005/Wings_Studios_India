import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { useMotionPreferences } from "@/lib/motion/use-motion-preferences";
import { useRouteTransition } from "@/components/motion/RouteTransitionContext";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { SectionLabel } from "@/components/cinema";
import { cn } from "@/lib/utils";

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

/**
 * Projector Beam CTA (Transparent Smoked Glass Slide + Floating Liquid Glass Slate)
 */
export function ProjectorCtaSection() {
  const { cms } = useSiteContext();
  const { projectorCta, settings } = cms;
  const { reducedMotion } = useMotionPreferences();
  const { isTransitioning, transitionEpoch } = useRouteTransition();
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const scrambleWordRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section || reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isInView = false;
    let tabVisible = document.visibilityState !== "hidden";

    const isMobile = window.innerWidth < 768;
    const moteCount = isMobile ? 48 : 96;

    const particles: DustMote[] = Array.from({ length: moteCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.8,
      vx: (Math.random() - 0.65) * 0.00028,
      vy: (Math.random() - 0.35) * 0.00024,
      alpha: 0.15 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const render = (now: number) => {
      if (!isInView || !tabVisible) {
        rafId = 0;
        return;
      }

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        const lampX = width * 0.94;
        const lampY = height * 0.06;

        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = 1;
          if (p.x > 1) p.x = 0;
          if (p.y < 0) p.y = 1;
          if (p.y > 1) p.y = 0;

          const px = p.x * width;
          const py = p.y * height;

          const angle = Math.atan2(py - lampY, px - lampX);
          const inBeam = angle >= 2.05 && angle <= 3.08;
          if (!inBeam) continue;

          const twinkle = 0.55 + 0.45 * Math.sin(now * 0.0022 + p.phase);
          const distFade = Math.max(
            0.15,
            1 - Math.hypot(px - lampX, py - lampY) / (width * 1.15),
          );

          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 241, 234, ${(p.alpha * twinkle * distFade).toFixed(3)})`;
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(render);
    };

    const syncLoop = () => {
      if (isInView && tabVisible) {
        if (!rafId) rafId = window.requestAnimationFrame(render);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.05 },
    );
    io.observe(section);

    const onVis = () => {
      tabVisible = document.visibilityState !== "hidden";
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headlineRef.current;
    const word = scrambleWordRef.current;
    if (!section || !heading || reducedMotion || isTransitioning) return;

    const { gsap, SplitText } = ensureGsapRegistered();
    let cancelled = false;
    let split: SplitText | null = null;
    let ctx: ReturnType<typeof gsap.context> | null = null;

    const init = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        split = SplitText.create(heading, { type: "lines", mask: "lines" });
        gsap.fromTo(
          split.lines,
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 1.05,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              once: true,
            },
          },
        );

        if (word) {
          gsap.to(word, {
            duration: 0.85,
            delay: 0.25,
            scrambleText: {
              text: projectorCta.headlineAccent,
              chars: "0123456789FILMREEL",
              speed: 0.5,
            },
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              once: true,
            },
          });
        }
      }, section);
    };

    if (document.fonts && document.fonts.status !== "loaded") {
      document.fonts.ready.then(init);
    } else {
      init();
    }

    return () => {
      cancelled = true;
      ctx?.revert();
      split?.revert();
    };
  }, [
    reducedMotion,
    isTransitioning,
    transitionEpoch,
    projectorCta.headlineAccent,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError("Enter a valid work email to open a slate.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <section
      id="start-project"
      ref={sectionRef}
      aria-label="Start a Film Project"
      className="surface-ink scroll-mt-20 relative overflow-hidden py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-6 sm:right-12 sm:top-10 z-10 flex items-center gap-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/80 hidden sm:inline">
          35MM PROJECTION LAMP · 24FPS
        </span>
        <span className="relative flex size-4 items-center justify-center rounded-full border border-paper/45 bg-paper/90 shadow-[0_0_24px_8px_rgba(245,241,234,0.55)]">
          <span className="size-1.5 rounded-full bg-white" />
        </span>
      </div>

      <div
        aria-hidden="true"
        className="animate-projector-flicker pointer-events-none absolute inset-0 z-0 mix-blend-screen"
        style={{
          background:
            "conic-gradient(from 215deg at 94% 6%, transparent 0deg, rgba(245,241,234,0.16) 14deg, rgba(245,241,234,0.12) 28deg, rgba(245,241,234,0.03) 44deg, transparent 54deg)",
        }}
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 size-full"
      />

      <div className="relative z-10 mx-auto w-full max-w-[90rem] px-5 sm:px-10 lg:px-14">
        <div className="glass-panel relative overflow-hidden rounded-[8px] p-7 sm:p-12 lg:p-16">
          <div className="flex flex-col gap-8">
            <SectionLabel label={projectorCta.sectionLabel} tone="ink" />

            <h2
              ref={headlineRef}
              className="font-display text-[clamp(3.2rem,9.6vw,9.8rem)] leading-[0.88] tracking-[-0.02em] text-paper text-glass-shadow"
            >
              {projectorCta.headlinePrefix}
              <span ref={scrambleWordRef} className="text-signal">
                {projectorCta.headlineAccent}
              </span>
              {projectorCta.headlinePunctuation}
            </h2>

            <p className="type-body max-w-[52ch] text-paper/85">
              {projectorCta.paragraph}
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-2 flex flex-col gap-3 max-w-2xl"
            >
              <label
                htmlFor="projector-cta-email"
                className={cn(
                  "font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-200",
                  focused ? "text-signal-text" : "text-paper/85",
                )}
              >
                DIRECT PRODUCER LINE · {settings.email}
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="projector-cta-email"
                  type="email"
                  value={email}
                  disabled={submitted}
                  aria-invalid={Boolean(error)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder={projectorCta.inputPlaceholder}
                  className={cn(
                    "h-12 flex-1 rounded-[2px] border bg-white/[0.08] px-4 font-mono text-xs tracking-[0.08em] text-paper placeholder:text-paper/65 backdrop-blur-md transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                    focused || error ? "border-signal" : "border-white/25",
                  )}
                />

                <button
                  type="submit"
                  disabled={submitted}
                  className={cn(
                    "group/sub relative inline-flex h-12 shrink-0 items-center justify-center gap-2.5 overflow-hidden rounded-[2px] border px-7 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                    submitted
                      ? "border-emerald-500 bg-emerald-700 text-white"
                      : "border-signal bg-signal text-white hover:bg-signal-hover",
                  )}
                >
                  {submitted ? (
                    <>
                      <Check className="size-4" />
                      <span>SLATE OPENED</span>
                    </>
                  ) : (
                    <>
                      <span>{projectorCta.buttonLabel}</span>
                      <span aria-hidden="true">▸</span>
                    </>
                  )}
                </button>
              </div>

              {error && (
                <p
                  role="alert"
                  className="font-mono text-[11px] text-signal-text"
                >
                  {error}
                </p>
              )}

              {submitted && (
                <p
                  role="status"
                  aria-live="polite"
                  className="font-mono text-[11px] uppercase tracking-[0.1em] text-emerald-300"
                >
                  RECEIVED FOR {email.toUpperCase()} — WANT TO ATTACH A FULL
                  BRIEF?{" "}
                  <Link
                    to="/contact"
                    className="text-paper underline underline-offset-4 hover:text-signal-text"
                  >
                    OPEN FULL PRODUCTION FORM →
                  </Link>
                </p>
              )}
            </form>

            <ul className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/16 pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/90">
              {projectorCta.promises.map((promise) => (
                <li key={promise} className="inline-flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-block size-1.5 bg-signal"
                  />
                  <span>{promise}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
