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
import { ArrowRight, Play } from "lucide-react";

// Type-only import: erased at build time, so three.js stays out of this chunk.
import type { HeroScrollState, QualityTier } from "@/three/HeroScene";
import { HeroFallback } from "@/three/fallbacks/HeroFallback";
import { Badge, Button, Container, Heading } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SiteContent, SiteSettings } from "@/types/content";

/* ==========================================================================
   HOME HERO — HTML headline + CTA render immediately; the R3F optical world
   is capability-gated and lazy-loaded behind it on idle.

   Layout modes
   - immersive: tall scroll runway with a sticky 100svh stage; GSAP writes
     scroll progress into a ref read by the 3D camera rig (no re-renders).
     GSAP itself is dynamically imported so it never weighs on first paint.
   - static: reduced motion, Save-Data, or no WebGL → plain 100svh hero with
     HeroFallback. Runtime failures (error, context loss, perf floor) swap in
     HeroFallback but keep the runway so the page never jumps mid-scroll.
   ========================================================================== */

const HeroScene = lazy(() => import("@/three/HeroScene"));

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Header is sticky `h-20`; the stage pins directly beneath it. */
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

/** Returns null when WebGL is unavailable; otherwise a quality tier. */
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
  const memory = nav.deviceMemory; // undefined on Safari/Firefox
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 768;
  const software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);
  // Integrated / mobile GPUs measured ~18 fps on the transmission + bloom tier
  // (Intel UHD @ 1080p), so they top out at medium regardless of CPU/RAM.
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
  label: string;
  body: string;
}

/** Scroll-progress [in, out] windows for the Beat 2–4 captions. */
const CAPTION_WINDOWS: Array<[number, number]> = [
  [0.26, 0.48],
  [0.52, 0.72],
  [0.76, 0.93],
];

interface HeroSectionProps {
  content: SiteContent;
  settings: SiteSettings;
  /** Opens the showreel modal; when omitted the primary CTA routes to /contact. */
  onPlayReel?: () => void;
}

export function HeroSection({ content, settings, onPlayReel }: HeroSectionProps) {
  const trackRef = useRef<HTMLElement>(null);
  const sceneLayerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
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

  const headline = content["home.hero.headline"] || settings.tagline;
  const captions: BeatCaption[] = [
    {
      label: content["home.hero.beat2.label"] || "01 // Concept & AI Previsualization",
      body:
        content["home.hero.beat2.body"] ||
        "Raw ideas refracted into shot-accurate visual blueprints.",
    },
    {
      label: content["home.hero.beat3.label"] || "02 // Principal Photography & VFX Craft",
      body: content["home.hero.beat3.body"] || "Studio-grade discipline across every frame.",
    },
    {
      label: content["home.hero.beat4.label"] || "03 // Delivery",
      body: content["home.hero.beat4.body"] || "From Mumbai to screens worldwide.",
    },
  ];

  /* Reduced-motion can flip at runtime → collapse to the static hero. */
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleChange = () => {
      if (query.matches) setMode("static");
    };
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  /* Probe WebGL + pick a tier on idle, after the HTML hero has painted. */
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
      const id = window.requestIdleCallback(run, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 250);
    return () => window.clearTimeout(id);
  }, [mode]);

  /* Pause rendering when the hero is off-screen or the tab is hidden. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !immersive) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "64px 0px",
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [immersive]);

  useEffect(() => {
    const handleVisibility = () => setPageVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  /* Scroll choreography: progress ref for the camera + scrubbed HTML beats.
     Progressive enhancement — if GSAP fails to load, the hero stays static. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !immersive) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);

        const mm = gsap.matchMedia();
        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: track,
            start: STAGE_START,
            end: "bottom bottom",
            onUpdate: (self) => {
              scrollState.current.progress = self.progress;
            },
            onRefresh: (self) => {
              scrollState.current.progress = self.progress;
            },
          });

          mm.add("(prefers-reduced-motion: no-preference)", () => {
            const timeline = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: track, start: STAGE_START, end: "bottom bottom", scrub: 0.6 },
            });
            // Opacity/transform only: the headline stays in the accessibility tree.
            timeline.to(headlineRef.current, { opacity: 0, y: -40, duration: 0.08 }, 0.2);
            CAPTION_WINDOWS.forEach(([enter, exit], index) => {
              const element = captionRefs.current[index];
              if (!element) return;
              timeline.fromTo(element, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05 }, enter);
              timeline.to(element, { opacity: 0, y: -24, duration: 0.05 }, exit);
            });
            timeline.to(sceneLayerRef.current, { opacity: 0.35, duration: 0.08 }, 0.92);
            timeline.set({}, {}, 1); // pin timeline length to 1 → positions are progress values
          });
        }, track);

        teardown = () => {
          mm.revert();
          ctx.revert();
        };
      })
      .catch(() => {
        // Choreography is optional; headline + CTA remain fully usable.
      });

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
        immersive && "h-[220svh] md:h-[320svh]",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          immersive ? "sticky top-20 h-[calc(100svh-5rem)]" : "min-h-[calc(100svh-5rem)]",
        )}
      >
        {/* Visual layer — decorative, never intercepts pointer/touch/scroll. */}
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

        {/* Legibility scrims: left-weighted on desktop, bottom-weighted on mobile. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-3/4 bg-gradient-to-r from-obsidian/90 via-obsidian/55 to-transparent md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-obsidian via-obsidian/80 to-transparent md:hidden"
        />

        <Container
          className={cn(
            "relative z-raised flex flex-col justify-end gap-7 pb-10 pt-24 sm:pb-14 md:justify-center md:pb-16 md:pt-16",
            immersive ? "h-full" : "min-h-[calc(100svh-5rem)]",
          )}
        >
          <div className="grid max-w-3xl">
            <div ref={headlineRef} className="flex flex-col items-start gap-5 [grid-area:1/1]">
              {settings.availabilityBadge && (
                <Badge variant="gold" dot>
                  {settings.availabilityBadge}
                </Badge>
              )}
              <Heading
                as="h1"
                id="home-hero-heading"
                size="display-xl"
                eyebrow={content["home.hero.eyebrow"]}
                lead={content["home.hero.subcopy"]}
                className="text-balance"
              >
                {headline}
              </Heading>
            </div>

            {immersive &&
              captions.map((caption, index) => (
                <div
                  key={caption.label}
                  ref={(node) => {
                    captionRefs.current[index] = node;
                  }}
                  className="flex max-w-xl flex-col gap-3 self-end opacity-0 [grid-area:1/1]"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-primary">
                    {caption.label}
                  </span>
                  <p className="text-balance font-display text-2xl font-medium leading-[1.18] text-foreground sm:text-3xl lg:text-4xl">
                    {caption.body}
                  </p>
                </div>
              ))}
          </div>

          {/* CTAs are never scroll-animated: always visible and reachable. */}
          <div className="flex flex-wrap items-center gap-3.5">
            {onPlayReel ? (
              <Button variant="primary" size="lg" magnetic onClick={onPlayReel}>
                <Play />
                {content["home.hero.primaryCta"] || "Watch Showreel"}
              </Button>
            ) : (
              <Button variant="primary" size="lg" magnetic asChild>
                <Link to="/contact">
                  {content["home.hero.contactCta"] || "Start a Project"}
                  <ArrowRight />
                </Link>
              </Button>
            )}
            <Button variant="outline" size="lg" magnetic asChild>
              <Link to="/work">
                {content["home.hero.secondaryCta"] || "Explore Selected Work"}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Container>

        {immersive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 right-6 z-raised hidden items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted md:flex"
          >
            <span className="h-px w-10 bg-primary/60" />
            Scroll to explore
          </div>
        )}
      </div>
    </section>
  );
}
