import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";

import type { HeroScrollState, SceneSignals } from "../HeroScene";
import { clamp01, damp, smoothRange } from "../objects/sceneMath";

interface CameraKey {
  p: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const KEYS: CameraKey[] = [
  // Beat 1 · Dramatic Three-Quarter Hero View — framed cleanly on the right half
  // so the left-aligned editorial headline never competes with the lens barrel.
  { p: 0.04, position: [2.68, 0.34, 4.18], lookAt: [-0.82, 0.12, 0.22], fov: 40 },

  // Beat 2 · Operator Profile & Mechanical Focus-Pull Reveal — showcases side OLED EVF,
  // 12G-SDI BNC ports, top rotary dials, 0.8-MOD gear rotation & 11-blade iris.
  { p: 0.38, position: [-1.85, 0.42, 3.45], lookAt: [-0.72, 0.14, 0.28], fov: 39 },

  // Beat 3 · Low Heroic Anamorphic Front Objective — low-angle perspective across
  // the Ø114mm front hood, multi-coated curved glass reflection & aperture blades.
  { p: 0.70, position: [1.45, -0.24, 3.22], lookAt: [-0.72, 0.08, 0.78], fov: 39 },

  // Beat 4 · Director's Overhead Crane Transition — rises over the top handle &
  // angled 5" monitor as the stage transitions naturally into Section 02.
  { p: 0.96, position: [1.75, 1.38, 3.18], lookAt: [-0.68, 0.16, 0.22], fov: 40 },
];

const PARALLAX_X = 0.16;
const PARALLAX_Y = 0.10;
// Deliberately weighted like a fluid cinema head: scroll sets the destination,
// while the camera eases into it instead of snapping through the four beats.
const PROGRESS_LAMBDA = 2.15;
const POINTER_LAMBDA = 4.2;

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

    // Portrait / mobile framing: center horizontally & lift camera cleanly above headline
    const aspect = state.size.width / Math.max(1, state.size.height);
    if (aspect < 1.05) {
      scratch.look.x = 0.08;
      scratch.look.y -= 0.48;
      scratch.offset.subVectors(scratch.position, scratch.look);
      scratch.offset.multiplyScalar(1 + Math.max(0, 1.05 - aspect) * 0.85);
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
