import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

import type { HeroScrollState, QualityTier } from "@/three/HeroScene";
import { HeroFallback } from "@/three/fallbacks/HeroFallback";
import { Button, Container } from "@/components/ui";
import { loadGsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/types/content";

/* ==========================================================================
   SECTION 01 — CINEMATIC HERO
   - Full-screen immersive Studio Cinema Camera experience (lazy R3F stage)
   - Oversized architectural display typography ("STORIES MADE TO MOVE.")
   - Synchronized 4-beat scroll choreography & camera focus-pull sequence
   - Instant HTML copy + CTAs on first paint; graceful static fallback
   ========================================================================== */

const HeroScene = lazy(() => import("@/three/HeroScene"));

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const STAGE_START = "top 80px";

type LayoutMode = "pending" | "webgl" | "static";

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

function prefersStaticHero(): boolean {
  if (typeof window === "undefined") return true;
  const nav = navigator as NavigatorWithHints;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches || nav.connection?.saveData === true;
}

function detectQualityTier(): QualityTier | null {
  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    const probe = document.createElement("canvas");
    gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
  } catch {
    gl = null;
  }
  if (!gl) return null;

  const isWebGL2 =
    typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();

  const nav = navigator as NavigatorWithHints;
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 768;
  const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
  const integrated = /intel|uhd|iris|hd graphics|mali|adreno|powervr|apple gpu/i.test(renderer);

  if (software || !isWebGL2 || cores <= 2 || (memory !== undefined && memory <= 2)) return "low";
  if (coarse || narrow) {
    return cores >= 6 && (memory === undefined || memory >= 4) ? "medium" : "low";
  }
  if (
    !integrated &&
    cores >= 8 &&
    (memory === undefined || memory >= 8) &&
    window.innerWidth >= 1024
  ) {
    return "high";
  }
  return "medium";
}

interface SceneErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("[HeroScene] falling back to static frame", error, info.componentStack);
    }
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface BeatCaption {
  index: string;
  label: string;
  body: string;
}

const CAPTION_WINDOWS: Array<[number, number]> = [
  [0.27, 0.49],
  [0.54, 0.75],
  [0.80, 0.95],
];

interface HeroSectionProps {
  content: SiteContent;
}

export function HeroSection({ content }: HeroSectionProps) {
  const trackRef = useRef<HTMLElement>(null);
  const sceneLayerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollState = useRef<HeroScrollState>({ progress: 0 });

  const [mode, setMode] = useState<LayoutMode>(() => (prefersStaticHero() ? "static" : "pending"));
  const [tier, setTier] = useState<QualityTier | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [posterVisible, setPosterVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState !== "hidden",
  );
  const [finePointer] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
  );

  const immersive = mode !== "static";
  const showScene = mode === "webgl" && tier !== null && !sceneFailed;

  const displayHeadline = "Stories Made to Move.";
  const subcopy =
    "Wings Studios India delivers end-to-end series, commercial films, VFX compositing, and AI-assisted previsualization—from first script breakdown in Mumbai to final master delivery.";

  const captions: BeatCaption[] = [
    {
      index: "01",
      label: content["home.hero.beat2.label"] || "Pre-Production & AI Previs",
      body:
        content["home.hero.beat2.body"] ||
        "Scripts refracted into lens-accurate visual blueprints before the crew steps on set.",
    },
    {
      index: "02",
      label: content["home.hero.beat3.label"] || "Principal Cinematography",
      body:
        content["home.hero.beat3.body"] ||
        "Large-format camera packages, sculpted lighting, and disciplined Mumbai floor execution.",
    },
    {
      index: "03",
      label: content["home.hero.beat4.label"] || "Editorial, VFX & Master Grade",
      body:
        content["home.hero.beat4.body"] ||
        "In-house compositing, calibrated colour finishing, and theatrical/OTT delivery.",
    },
  ];

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleChange = () => {
      if (query.matches) setMode("static");
    };
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (mode !== "pending") return;
    const run = () => {
      const detected = detectQualityTier();
      if (!detected) {
        setMode("static");
        return;
      }
      setTier(detected);
      setMode("webgl");
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 900 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 180);
    return () => window.clearTimeout(id);
  }, [mode]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !immersive) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "96px 0px",
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [immersive]);

  useEffect(() => {
    const handleVisibility = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !immersive) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    loadGsap()
      .then(({ gsap, ScrollTrigger }) => {
        if (disposed) return;

        const mm = gsap.matchMedia();
        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: track,
            start: STAGE_START,
            end: "bottom bottom",
            onUpdate: (self) => {
              scrollState.current.progress = self.progress;
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(3)})`;
              }
            },
            onRefresh: (self) => {
              scrollState.current.progress = self.progress;
            },
          });

          mm.add("(prefers-reduced-motion: no-preference)", () => {
            const timeline = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: track,
                start: STAGE_START,
                end: "bottom bottom",
                scrub: 0.5,
              },
            });
            timeline.to(headlineRef.current, { opacity: 0, y: -36, duration: 0.08 }, 0.21);
            CAPTION_WINDOWS.forEach(([enter, exit], index) => {
              const element = captionRefs.current[index];
              if (!element) return;
              timeline.fromTo(
                element,
                { opacity: 0, y: 22 },
                { opacity: 1, y: 0, duration: 0.05 },
                enter,
              );
              timeline.to(element, { opacity: 0, y: -22, duration: 0.05 }, exit);
            });
            timeline.to(sceneLayerRef.current, { opacity: 0.32, duration: 0.08 }, 0.92);
            timeline.set({}, {}, 1);
          });
        }, track);

        teardown = () => {
          mm.revert();
          ctx.revert();
        };
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [immersive]);

  const handleSceneFailure = useCallback(() => {
    setSceneFailed(true);
    setPosterVisible(true);
  }, []);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  return (
    <section
      ref={trackRef}
      aria-labelledby="home-hero-heading"
      className={cn(
        "relative border-b border-border bg-obsidian",
        immersive && "lg:h-[148svh]",
      )}
    >
      <div
        className={cn(
          "relative overflow-x-clip",
          immersive
            ? "min-h-[calc(100svh-5rem)] lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)]"
            : "min-h-[calc(100svh-5rem)]",
        )}
      >
        <Container
          className={cn(
            "relative min-h-[calc(100svh-5rem)] py-10 lg:flex lg:items-center lg:py-8",
            immersive && "lg:h-full",
          )}
        >
          <div className="layout-grid w-full items-center">
            <div
              data-hero-copy
              className="relative z-raised flex min-w-0 flex-col gap-7 lg:col-span-6 lg:pr-4"
            >
              <div className="grid min-h-0">
                <motion.div
                  ref={headlineRef}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-start gap-5 [grid-area:1/1] sm:gap-6"
                >
                  <div className="flex flex-col gap-2 font-mono text-xs tracking-[0.16em] uppercase">
                    <span className="text-primary">
                      Wings Studios India // Mumbai, India
                    </span>
                    <span className="text-ink-secondary">
                      Film · Cinematography · VFX · AI Previs
                    </span>
                  </div>

                  <h1
                    id="home-hero-heading"
                    className="max-w-[10ch] font-display text-editorial-hero font-semibold text-foreground"
                  >
                    {displayHeadline}
                  </h1>

                  <p className="max-w-[48ch] font-sans text-base leading-relaxed text-ink-secondary sm:text-lg">
                    {subcopy}
                  </p>
                </motion.div>

                {immersive &&
                  captions.map((caption, index) => (
                    <div
                      key={caption.index}
                      ref={(node) => {
                        captionRefs.current[index] = node;
                      }}
                      className="pointer-events-none flex max-w-lg flex-col gap-3 self-center opacity-0 [grid-area:1/1]"
                    >
                      <div className="flex items-center gap-3 font-mono text-xs tracking-[0.16em] text-primary uppercase">
                        <span>STAGE {caption.index}</span>
                        <span className="h-px w-8 bg-primary/60" />
                        <span className="text-ink-muted">{caption.label}</span>
                      </div>
                      <p className="font-display text-2xl font-medium leading-tight tracking-[-0.025em] text-foreground sm:text-3xl lg:text-4xl">
                        {caption.body}
                      </p>
                    </div>
                  ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" magnetic asChild>
                  <Link to="/work">
                    Explore Our Work
                    <ArrowRight />
                  </Link>
                </Button>

                <Button variant="outline" size="lg" asChild>
                  <Link to="/contact">
                    Start a Project
                    <ArrowDownRight />
                  </Link>
                </Button>
              </div>

              {immersive && (
                <div
                  aria-hidden="true"
                  className="hidden max-w-40 flex-col gap-2 font-mono text-xs tracking-[0.18em] text-ink-muted uppercase lg:flex"
                >
                  <span>Scroll to explore</span>
                  <div className="h-px overflow-hidden bg-border">
                    <span
                      ref={progressBarRef}
                      className="block h-full w-full origin-left scale-x-0 bg-primary transition-transform duration-instant"
                    />
                  </div>
                </div>
              )}
            </div>

            <div
              ref={sceneLayerRef}
              data-hero-visual
              aria-hidden="true"
              className="pointer-events-none relative z-base aspect-[4/3] min-w-0 overflow-hidden lg:col-span-6 lg:ml-auto lg:w-[94%]"
            >
              {(posterVisible || !showScene) && (
                <HeroFallback imageUrl={content["home.hero.fallbackImage"]} />
              )}
              {showScene && tier && (
                <SceneErrorBoundary onError={handleSceneFailure}>
                  <Suspense fallback={null}>
                    <div
                      className={cn(
                        "absolute inset-0 overflow-hidden transition-opacity duration-editorial ease-cinematic",
                        sceneReady ? "opacity-100" : "opacity-0",
                      )}
                      onTransitionEnd={() => setPosterVisible(!sceneReady)}
                    >
                      <HeroScene
                        tier={tier}
                        scroll={scrollState}
                        active={inView && pageVisible}
                        enablePointer={finePointer}
                        onFallback={handleSceneFailure}
                        onReady={handleSceneReady}
                      />
                    </div>
                  </Suspense>
                </SceneErrorBoundary>
              )}
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
