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
import { ArrowDownRight, ArrowRight, Play } from "lucide-react";

import type { HeroScrollState, QualityTier } from "@/three/HeroScene";
import { HeroFallback } from "@/three/fallbacks/HeroFallback";
import { Button, Container } from "@/components/ui";
import { loadGsap } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";
import type { SiteContent, SiteSettings } from "@/types/content";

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
  settings: SiteSettings;
  onPlayReel?: () => void;
}

export function HeroSection({ content, settings, onPlayReel }: HeroSectionProps) {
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

  const rawHeadline = content["home.hero.headline"] || "Stories Made to Move.";
  // Favor crisp editorial statement even if legacy DB still stores the long old sentence
  const displayHeadline =
    rawHeadline.length > 36 ? "Stories Made to Move." : rawHeadline;

  const subcopy =
    content["home.hero.subcopy"] ||
    "Mumbai film and digital production house uniting principal cinematography, VFX compositing, editorial craft, and AI-assisted visual planning.";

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
        immersive && "h-[195svh] md:h-[250svh]",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          immersive ? "sticky top-20 h-[calc(100svh-5rem)]" : "min-h-[calc(100svh-5rem)]",
        )}
      >
        {/* 3D Cinema Camera Stage */}
        <div ref={sceneLayerRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {(posterVisible || !showScene) && (
            <HeroFallback imageUrl={content["home.hero.fallbackImage"]} />
          )}
          {showScene && tier && (
            <SceneErrorBoundary onError={handleSceneFailure}>
              <Suspense fallback={null}>
                <div
                  className={cn(
                    "absolute inset-0 transition-opacity duration-editorial ease-cinematic",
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

        {/* Directional Contrast Vignettes — protects typography legibility while keeping the right 60% camera stage crystal clear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[56%] bg-gradient-to-r from-obsidian via-obsidian/75 to-transparent md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-obsidian via-obsidian/85 to-transparent md:hidden"
        />

        {/* Top Frame Technical Slate Metadata */}
        <Container className="pointer-events-none absolute inset-x-0 top-5 z-raised hidden items-center justify-between font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase md:flex">
          <div className="flex items-center gap-3">
            <span className="inline-block size-2 rounded-full bg-primary" />
            <span>{settings.studioName} // {settings.city}</span>
          </div>
          <div className="flex items-center gap-6">
            <span>ANDHERI EAST · FLOOR &amp; POST SUITE</span>
            <span>ASPECT 2.39:1</span>
          </div>
        </Container>

        {/* Main Editorial Content Layer */}
        <Container
          className={cn(
            "relative z-raised flex flex-col justify-end gap-8 pb-10 pt-24 sm:pb-12 md:justify-between md:pb-12 md:pt-20",
            immersive ? "h-full" : "min-h-[calc(100svh-5rem)]",
          )}
        >
          <div className="hidden md:block" />

          <div className="grid max-w-2xl">
            <div ref={headlineRef} className="flex flex-col items-start gap-6 [grid-area:1/1]">
              <p className="font-mono text-xs tracking-[0.18em] text-cinema-blue-light uppercase">
                Film · Cinematography · VFX · AI Previs
              </p>

              <h1
                id="home-hero-heading"
                className="font-display text-editorial-hero font-semibold text-foreground text-balance"
              >
                {displayHeadline}
              </h1>

              <p className="max-w-[50ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary">
                {subcopy}
              </p>
            </div>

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
                  <p className="font-display text-2xl font-medium leading-[1.14] tracking-[-0.025em] text-foreground sm:text-3xl lg:text-4xl text-balance">
                    {caption.body}
                  </p>
                </div>
              ))}
          </div>

          {/* Bottom Bar: Always-reachable CTAs + Scroll Choreography Progress */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-center gap-3.5">
              {onPlayReel ? (
                <Button variant="primary" size="lg" magnetic onClick={onPlayReel}>
                  <Play className="fill-current" />
                  {content["home.hero.primaryCta"] || "Watch Showreel"}
                </Button>
              ) : (
                <Button variant="primary" size="lg" magnetic asChild>
                  <Link to="/contact">
                    Start a Project
                    <ArrowRight />
                  </Link>
                </Button>
              )}

              <Button variant="outline" size="lg" asChild>
                <Link to="/work">
                  {content["home.hero.secondaryCta"] || "Explore Work"}
                  <ArrowDownRight />
                </Link>
              </Button>
            </div>

            {immersive && (
              <div
                aria-hidden="true"
                className="hidden flex-col items-end gap-2 font-mono text-[11px] tracking-[0.18em] text-ink-muted uppercase md:flex"
              >
                <span>Scroll camera sequence</span>
                <div className="h-px w-36 overflow-hidden bg-border">
                  <span
                    ref={progressBarRef}
                    className="block h-full w-full origin-left scale-x-0 bg-primary transition-transform duration-instant"
                  />
                </div>
              </div>
            )}
          </div>
        </Container>
      </div>
    </section>
  );
}
