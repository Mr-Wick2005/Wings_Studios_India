import { useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { DirectionalLight } from "three";

import type { SceneSignals, TierConfig } from "../HeroScene";

/* ==========================================================================
   STUDIO LIGHTS — warm tungsten rim key + cool 6500K slate fill.
   Glass reflections come from a procedural Lightformer environment rendered
   once (frames=1), so no HDRI download is required for the hero.
   ========================================================================== */

const KEY_BASE_X = 4;

interface StudioLightsProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

export function StudioLights({ signals, config }: StudioLightsProps) {
  const keyRef = useRef<DirectionalLight>(null);

  useFrame(() => {
    if (keyRef.current) {
      // Specular highlight glides across the bevels with the pointer (Δx ±0.35).
      keyRef.current.position.x = KEY_BASE_X + signals.current.pointerX * 0.35;
    }
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight ref={keyRef} position={[KEY_BASE_X, 3, -2]} intensity={2.4} color="#c9a24d" />
      <directionalLight position={[-4, -2, 2]} intensity={0.9} color="#8fa8c8" />

      <Environment resolution={config.environmentResolution} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#f2d9a0" position={[3.5, 2.5, -1.5]} scale={[4, 1.2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#8fa8c8" position={[-4, -1, 2.5]} scale={[3, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.8} color="#ffffff" position={[0, 0, 6]} scale={2.2} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#c9a24d" position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[6, 1, 1]} />
      </Environment>
    </>
  );
}
