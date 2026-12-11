import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { Canvas, useThree, type RootState } from "@react-three/fiber";
import { ContactShadows, PerformanceMonitor } from "@react-three/drei";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

import { CameraRig } from "./camera/CameraRig";
import { StudioCinemaCamera } from "./objects/StudioCinemaCamera";
import { StudioLights } from "./objects/StudioLights";

/* ==========================================================================
   HERO SCENE — R3F Studio Stage for the Modular Digital Cinema Camera
   Lazy-loaded on idle so HTML display typography & CTAs render on first frame.
   Tuned specifically for 60 FPS on Intel i7-1255U + Intel UHD integrated GPUs
   and mobile devices (<25 draw calls, 22k tris, 158 KB Meshopt GLB).
   ========================================================================== */

export type QualityTier = "high" | "medium" | "low";

export interface HeroScrollState {
  progress: number;
}

export interface SceneSignals {
  progress: number;
  pointerX: number;
  pointerY: number;
  elapsed: number;
}

export interface TierConfig {
  maxDpr: number;
  pixelBudget: number;
  antialias: boolean;
  transmission: boolean;
  postprocessing: boolean;
  contactShadow: boolean;
  environmentResolution: number;
  // Kept optional for backward compatibility with any external references
  particles: number;
  neuralLines: number;
  linePoints: number;
  lensSegments: number;
}

export const TIER_CONFIG: Record<QualityTier, TierConfig> = {
  high: {
    maxDpr: 2,
    pixelBudget: 3_200_000,
    antialias: false,
    transmission: true,
    postprocessing: true,
    contactShadow: true,
    environmentResolution: 256,
    particles: 0,
    neuralLines: 0,
    linePoints: 0,
    lensSegments: 64,
  },
  medium: {
    maxDpr: 1.5,
    pixelBudget: 1_500_000,
    antialias: true,
    transmission: false,
    postprocessing: false,
    contactShadow: true,
    environmentResolution: 128,
    particles: 0,
    neuralLines: 0,
    linePoints: 0,
    lensSegments: 48,
  },
  low: {
    maxDpr: 1,
    pixelBudget: 850_000,
    antialias: false,
    transmission: false,
    postprocessing: false,
    contactShadow: false,
    environmentResolution: 64,
    particles: 0,
    neuralLines: 0,
    linePoints: 0,
    lensSegments: 32,
  },
};

const DOWNGRADE: Record<QualityTier, QualityTier | null> = {
  high: "medium",
  medium: "low",
  low: null,
};

const HeroEffects = lazy(() => import("./effects/HeroEffects"));

const MIN_DPR = 0.65;

function budgetDpr(config: TierConfig): number {
  const cssPixels = Math.max(1, window.innerWidth * window.innerHeight);
  const byBudget = Math.sqrt(config.pixelBudget / cssPixels);
  return Math.max(MIN_DPR, Math.min(window.devicePixelRatio || 1, config.maxDpr, byBudget));
}

function useBudgetDpr(config: TierConfig): number {
  const [dpr, setDpr] = useState(() => budgetDpr(config));
  useEffect(() => {
    setDpr(budgetDpr(config));
    let timer = 0;
    const handleResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setDpr(budgetDpr(config)), 150);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, [config]);
  return dpr;
}

const MONITOR_GRACE_MS = 2500;

function ShaderWarmup({ onDone }: { onDone: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) onDone();
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onDone]);

  return null;
}

export interface HeroSceneProps {
  tier: QualityTier;
  scroll: MutableRefObject<HeroScrollState>;
  active: boolean;
  enablePointer: boolean;
  onFallback: () => void;
  onReady: () => void;
}

export default function HeroScene({
  tier: initialTier,
  scroll,
  active,
  enablePointer,
  onFallback,
  onReady,
}: HeroSceneProps) {
  const [tier, setTier] = useState<QualityTier>(initialTier);
  const [warm, setWarm] = useState(false);
  const [monitorArmed, setMonitorArmed] = useState(false);
  const config = TIER_CONFIG[tier];
  const dpr = useBudgetDpr(config);
  const signals = useRef<SceneSignals>({ progress: 0, pointerX: 0, pointerY: 0, elapsed: 0 });
  const detachContextListener = useRef<(() => void) | null>(null);
  const onFallbackRef = useRef(onFallback);
  onFallbackRef.current = onFallback;
  const [antialias] = useState(() => TIER_CONFIG[initialTier].antialias);

  const handleDecline = useCallback(() => {
    setTier((current) => {
      const next = DOWNGRADE[current];
      if (!next) queueMicrotask(() => onFallbackRef.current());
      return next ?? current;
    });
  }, []);

  const handleCreated = useCallback((state: RootState) => {
    const canvas = state.gl.domElement;
    const handleLost = () => onFallbackRef.current();
    canvas.addEventListener("webglcontextlost", handleLost);
    detachContextListener.current = () =>
      canvas.removeEventListener("webglcontextlost", handleLost);

    state.gl.toneMapping = ACESFilmicToneMapping;
    state.gl.toneMappingExposure = 1.12;
    state.gl.outputColorSpace = SRGBColorSpace;
  }, []);

  const handleWarm = useCallback(() => setWarm(true), []);

  useEffect(() => {
    if (!warm) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => onReady()));
    return () => cancelAnimationFrame(id);
  }, [warm, onReady]);

  useEffect(() => {
    if (!warm) return;
    setMonitorArmed(false);
    const id = window.setTimeout(() => setMonitorArmed(true), MONITOR_GRACE_MS);
    return () => window.clearTimeout(id);
  }, [warm, tier]);

  useEffect(() => () => detachContextListener.current?.(), []);

  const glOptions = useMemo(
    () => ({
      antialias,
      alpha: false,
      stencil: false,
      depth: true,
      powerPreference: "high-performance" as const,
    }),
    [antialias],
  );

  return (
    <Canvas
      frameloop={active && warm ? "always" : "never"}
      dpr={dpr}
      gl={glOptions}
      camera={{ position: [1.95, 0.42, 3.25], fov: 35, near: 0.1, far: 30 }}
      resize={{ debounce: { scroll: 0, resize: 150 } }}
      onCreated={handleCreated}
      style={{ pointerEvents: "none", touchAction: "pan-y" }}
      aria-hidden="true"
      tabIndex={-1}
      data-hero-tier={tier}
    >
      <color attach="background" args={["#08090b"]} />
      <fog attach="fog" args={["#08090b", 6.5, 14]} />

      {!warm && <ShaderWarmup onDone={handleWarm} />}
      {monitorArmed && active && (
        <PerformanceMonitor
          ms={250}
          iterations={10}
          bounds={() => [35, Number.POSITIVE_INFINITY]}
          onDecline={handleDecline}
        />
      )}

      <CameraRig scroll={scroll} signals={signals} enablePointer={enablePointer} />
      <StudioLights signals={signals} config={config} />

      <Suspense fallback={null}>
        <StudioCinemaCamera signals={signals} config={config} />
      </Suspense>

      {config.contactShadow && (
        <ContactShadows
          position={[0, -0.78, 0.35]}
          opacity={0.55}
          scale={5.5}
          blur={2.4}
          far={2.2}
          frames={1}
          color="#020304"
        />
      )}

      {config.postprocessing && (
        <Suspense fallback={null}>
          <HeroEffects signals={signals} />
        </Suspense>
      )}
    </Canvas>
  );
}
