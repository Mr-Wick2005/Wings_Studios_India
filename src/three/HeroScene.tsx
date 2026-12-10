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
import { PerformanceMonitor } from "@react-three/drei";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

import { CameraRig } from "./camera/CameraRig";
import { CinemaGate } from "./objects/CinemaGate";
import { GlassLens } from "./objects/GlassLens";
import { LightBeams } from "./objects/LightBeams";
import { NeuralNetwork } from "./objects/NeuralNetwork";
import { ParticleStream } from "./objects/ParticleStream";
import { StudioLights } from "./objects/StudioLights";

/* ==========================================================================
   HERO SCENE — R3F root for the "Anamorphic Optical Bench" (Concept A).
   This module (and everything it imports) is loaded via React.lazy from
   HeroSection, so three.js lives in its own chunk and never blocks the
   HTML headline/CTA. Post-processing is a further nested lazy chunk.
   ========================================================================== */

export type QualityTier = "high" | "medium" | "low";

/** Written by GSAP ScrollTrigger in HeroSection; read every frame here. */
export interface HeroScrollState {
  progress: number;
}

/** Smoothed per-frame values shared by the camera rig and all objects. */
export interface SceneSignals {
  progress: number;
  pointerX: number;
  pointerY: number;
  elapsed: number;
}

export interface TierConfig {
  /** Hard DPR cap for the tier (mobile tiers stay <= 1.5). */
  maxDpr: number;
  /** Canvas pixel budget; DPR scales down (even below 1) on huge viewports. */
  pixelBudget: number;
  antialias: boolean;
  particles: number;
  neuralLines: number;
  linePoints: number;
  lensSegments: number;
  transmission: boolean;
  postprocessing: boolean;
  environmentResolution: number;
}

export const TIER_CONFIG: Record<QualityTier, TierConfig> = {
  high: {
    maxDpr: 2,
    pixelBudget: 3_200_000,
    antialias: false, // EffectComposer multisampling handles AA on this tier
    particles: 3500,
    neuralLines: 24,
    linePoints: 72,
    lensSegments: 64,
    transmission: true,
    postprocessing: true,
    environmentResolution: 256,
  },
  medium: {
    maxDpr: 1.5,
    pixelBudget: 1_400_000,
    antialias: true,
    particles: 1400,
    neuralLines: 14,
    linePoints: 56,
    lensSegments: 48,
    transmission: false,
    postprocessing: false,
    environmentResolution: 128,
  },
  low: {
    maxDpr: 1,
    pixelBudget: 800_000,
    antialias: false,
    particles: 500,
    neuralLines: 8,
    linePoints: 40,
    lensSegments: 32,
    transmission: false,
    postprocessing: false,
    environmentResolution: 64,
  },
};

const DOWNGRADE: Record<QualityTier, QualityTier | null> = {
  high: "medium",
  medium: "low",
  low: null,
};

const HeroEffects = lazy(() => import("./effects/HeroEffects"));

const MIN_DPR = 0.6;

function budgetDpr(config: TierConfig): number {
  const cssPixels = Math.max(1, window.innerWidth * window.innerHeight);
  const byBudget = Math.sqrt(config.pixelBudget / cssPixels);
  return Math.max(MIN_DPR, Math.min(window.devicePixelRatio || 1, config.maxDpr, byBudget));
}

/** Resolves the tier's DPR from its pixel budget, re-evaluated on (debounced) resize. */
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

/** Startup + post-downgrade recompiles must not be judged as slow frames. */
const MONITOR_GRACE_MS = 2500;

/**
 * Compiles every scene program before the first rendered frame. Uses
 * KHR_parallel_shader_compile where available, so the multi-second ANGLE/D3D
 * compile of physical glass happens off the critical path instead of as
 * blocking first-frame stalls that freeze scrolling.
 */
function ShaderWarmup({ onDone }: { onDone: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera)
      .catch(() => undefined) // first render will compile synchronously instead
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
  /** False when the hero is off-screen or the tab is hidden → frameloop "never". */
  active: boolean;
  enablePointer: boolean;
  /** Called on context loss or sustained poor performance → static fallback. */
  onFallback: () => void;
  /** First frame is ready; caller can fade the canvas in. */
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
  // gl attributes are creation-time only; keep them fixed for the canvas lifetime.
  const [antialias] = useState(() => TIER_CONFIG[initialTier].antialias);

  const handleDecline = useCallback(() => {
    setTier((current) => {
      const next = DOWNGRADE[current];
      // Already at the floor and still under budget → static frame instead.
      if (!next) queueMicrotask(() => onFallbackRef.current());
      return next ?? current;
    });
  }, []);

  const handleCreated = useCallback(
    (state: RootState) => {
      const canvas = state.gl.domElement;
      const handleLost = () => onFallbackRef.current();
      canvas.addEventListener("webglcontextlost", handleLost);
      detachContextListener.current = () =>
        canvas.removeEventListener("webglcontextlost", handleLost);

      state.gl.toneMapping = ACESFilmicToneMapping;
      state.gl.toneMappingExposure = 1.05;
      state.gl.outputColorSpace = SRGBColorSpace;
    },
    [],
  );

  const handleWarm = useCallback(() => setWarm(true), []);

  // Reveal only after programs are compiled and a frame has been presented.
  useEffect(() => {
    if (!warm) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => onReady()));
    return () => cancelAnimationFrame(id);
  }, [warm, onReady]);

  // (Re-)arm the performance governor after a grace period on every tier.
  useEffect(() => {
    if (!warm) return;
    setMonitorArmed(false);
    const id = window.setTimeout(() => setMonitorArmed(true), MONITOR_GRACE_MS);
    return () => window.clearTimeout(id);
  }, [warm, tier]);

  // R3F disposes the renderer + forces context loss on unmount; we only detach our listener.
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
      camera={{ position: [0, 0.15, 6.2], fov: 36, near: 0.1, far: 40 }}
      resize={{ debounce: { scroll: 0, resize: 150 } }}
      onCreated={handleCreated}
      style={{ pointerEvents: "none", touchAction: "pan-y" }}
      aria-hidden="true"
      tabIndex={-1}
      data-hero-tier={tier}
    >
      <color attach="background" args={["#0b0b0b"]} />
      <fog attach="fog" args={["#0b0b0b", 7.5, 15]} />

      {!warm && <ShaderWarmup onDone={handleWarm} />}
      {monitorArmed && active && (
        // One-way governor: decline only after ~2.5s with >=75% of samples under
        // 35 fps. Incline is disabled (unreachable upper bound) because steady
        // 60 fps plus a single stall would otherwise count as flip-flops.
        <PerformanceMonitor
          ms={250}
          iterations={10}
          bounds={() => [35, Number.POSITIVE_INFINITY]}
          onDecline={handleDecline}
        />
      )}

      <CameraRig scroll={scroll} signals={signals} enablePointer={enablePointer} />
      <StudioLights signals={signals} config={config} />

      <GlassLens signals={signals} config={config} />
      <CinemaGate signals={signals} />
      <LightBeams signals={signals} config={config} />
      <NeuralNetwork signals={signals} config={config} />
      <ParticleStream signals={signals} config={config} />

      {config.postprocessing && (
        <Suspense fallback={null}>
          <HeroEffects signals={signals} />
        </Suspense>
      )}
    </Canvas>
  );
}
