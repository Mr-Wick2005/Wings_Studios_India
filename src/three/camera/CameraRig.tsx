import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";

import type { HeroScrollState, SceneSignals } from "../HeroScene";
import { clamp01, damp, smoothRange } from "../objects/sceneMath";

/* ==========================================================================
   CAMERA RIG — scroll-driven Catmull-Rom path across the 4 storyboard beats
   plus clamped, damped pointer parallax layered on top (never fighting the
   scroll anchor). Writes smoothed progress/pointer into shared `signals` so
   every object reads one consistent value per frame.
   ========================================================================== */

interface CameraKey {
  /** Scroll progress at which the camera rests exactly on this key. */
  p: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const KEYS: CameraKey[] = [
  // Beat 1 · Ignition — 3/4 glance, lens pushed right; negative space for the headline.
  { p: 0.06, position: [1.1, 0.3, 6.0], lookAt: [-1.35, 0, 0], fov: 36 },
  // Beat 2 · Refraction — quarter orbit revealing axial depth.
  { p: 0.37, position: [2.8, 0.9, 4.4], lookAt: [0, 0, -0.8], fov: 38 },
  // Beat 3 · Convergence — low heroic sweep across the barrel.
  { p: 0.62, position: [-1.9, -0.35, 3.6], lookAt: [0, 0, 0.4], fov: 34 },
  // Beat 4 · Projection — axial push through the 2.39:1 gate. Storyboard z=1.1
  // would sit inside the front glass with this geometry, so stop just past the gate.
  { p: 0.95, position: [0, 0.02, 1.85], lookAt: [0, 0, -2.5], fov: 44 },
];

const PARALLAX_X = 0.18;
const PARALLAX_Y = 0.11;
const PROGRESS_LAMBDA = 5.5; // ≈0.18s smoothing
const POINTER_LAMBDA = 4; // ≈0.25s smoothing

/** Maps scroll progress to curve parameter with a soft hold on each key. */
function progressToCurveT(progress: number): number {
  const last = KEYS.length - 1;
  if (progress <= KEYS[0].p) return 0;
  if (progress >= KEYS[last].p) return 1;
  for (let i = 0; i < last; i += 1) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (progress <= b.p) {
      return (i + smoothRange(progress, a.p, b.p)) / last;
    }
  }
  return 1;
}

function fovAt(t: number): number {
  const scaled = clamp01(t) * (KEYS.length - 1);
  const i = Math.min(KEYS.length - 2, Math.floor(scaled));
  const local = scaled - i;
  return KEYS[i].fov + (KEYS[i + 1].fov - KEYS[i].fov) * local;
}

interface CameraRigProps {
  scroll: MutableRefObject<HeroScrollState>;
  signals: MutableRefObject<SceneSignals>;
  /** Fine pointers only, and never under reduced motion. */
  enablePointer: boolean;
}

export function CameraRig({ scroll, signals, enablePointer }: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const pointerTarget = useRef({ x: 0, y: 0 });

  const { positionCurve, lookCurve } = useMemo(
    () => ({
      positionCurve: new CatmullRomCurve3(
        KEYS.map((key) => new Vector3(...key.position)),
        false,
        "centripetal",
      ),
      lookCurve: new CatmullRomCurve3(
        KEYS.map((key) => new Vector3(...key.lookAt)),
        false,
        "centripetal",
      ),
    }),
    [],
  );
  const scratch = useMemo(
    () => ({ position: new Vector3(), look: new Vector3(), offset: new Vector3() }),
    [],
  );

  // Start from the current scroll position (no sweep when mounting mid-hero).
  useEffect(() => {
    signals.current.progress = scroll.current.progress;
  }, [scroll, signals]);

  useEffect(() => {
    if (!enablePointer) {
      pointerTarget.current = { x: 0, y: 0 };
      return;
    }
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      pointerTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const reset = () => {
      pointerTarget.current = { x: 0, y: 0 };
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("mouseleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, [enablePointer]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const s = signals.current;
    s.elapsed = state.clock.elapsedTime;
    s.progress = damp(s.progress, clamp01(scroll.current.progress), PROGRESS_LAMBDA, dt);

    const targetX = Math.max(-1, Math.min(1, pointerTarget.current.x));
    const targetY = Math.max(-1, Math.min(1, pointerTarget.current.y));
    s.pointerX = damp(s.pointerX, targetX, POINTER_LAMBDA, dt);
    s.pointerY = damp(s.pointerY, targetY, POINTER_LAMBDA, dt);

    const t = progressToCurveT(s.progress);
    positionCurve.getPoint(t, scratch.position);
    lookCurve.getPoint(t, scratch.look);

    // Portrait framing: centre the lens, lift it above the copy, and dolly
    // back so the whole assembly fits — relaxing as we push into the gate.
    const aspect = state.size.width / Math.max(1, state.size.height);
    if (aspect < 1) {
      const relax = 1 - smoothRange(t, 0.66, 1);
      scratch.look.x *= 1 - relax * 0.9;
      scratch.look.y -= 0.7 * relax;
      scratch.offset.subVectors(scratch.position, scratch.look);
      scratch.offset.multiplyScalar(1 + (1 - aspect) * 0.9 * relax);
      scratch.position.addVectors(scratch.look, scratch.offset);
    }

    camera.position.set(
      scratch.position.x + s.pointerX * PARALLAX_X,
      scratch.position.y + s.pointerY * PARALLAX_Y,
      scratch.position.z,
    );
    camera.lookAt(scratch.look);

    if (camera instanceof PerspectiveCamera) {
      const fov = fovAt(t);
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
