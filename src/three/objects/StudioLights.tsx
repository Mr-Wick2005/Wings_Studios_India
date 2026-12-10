import { useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { DirectionalLight, PointLight } from "three";

import type { SceneSignals, TierConfig } from "../HeroScene";
import { smoothRange } from "./sceneMath";

/* ==========================================================================
   STUDIO LIGHTS — Sculpted 3-Point Cinema Product Lighting
   - Warm Ivory overhead/3Q softbox key (#F1EEE8) carving machined gear teeth
   - Desaturated Cinema Blue edge rim (#6E8BA3) separating anodized obsidian
   - Timed Optical Specular Sweep light gliding across the curved front lens glass
   - Restrained Burnt Copper low kicker (#B9784D) catching witness collars
   - Single-frame procedural Lightformer studio IBL (0 KB network overhead)
   ========================================================================== */

interface StudioLightsProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

export function StudioLights({ signals, config }: StudioLightsProps) {
  const keyRef = useRef<DirectionalLight>(null);
  const lensSweepRef = useRef<PointLight>(null);
  const copperRimRef = useRef<DirectionalLight>(null);

  useFrame(() => {
    const s = signals.current;
    const t = s.elapsed;
    const p = s.progress;

    if (keyRef.current) {
      // Subtle mood shift across scroll chapters + gentle pointer response
      const keyArc = smoothRange(p, 0.15, 0.75);
      keyRef.current.position.x = 3.6 - keyArc * 1.4 + s.pointerX * 0.4;
      keyRef.current.position.y = 3.1 - keyArc * 0.5 + s.pointerY * 0.25;
      keyRef.current.intensity = 2.6 + keyArc * 0.35;
    }

    if (lensSweepRef.current) {
      // Timed specular light sweep gliding smoothly across the front objective glass
      const sweep = Math.sin(t * 0.72 + p * 3.1);
      lensSweepRef.current.position.x = sweep * 1.45 + s.pointerX * 0.3;
      lensSweepRef.current.position.y = 0.35 + Math.cos(t * 0.54) * 0.28;
      lensSweepRef.current.position.z = 2.65;
      lensSweepRef.current.intensity = 2.1 + smoothRange(p, 0.45, 0.78) * 1.1;
    }

    if (copperRimRef.current) {
      copperRimRef.current.intensity = 1.15 + smoothRange(p, 0.2, 0.65) * 0.55;
    }
  });

  return (
    <>
      <ambientLight intensity={0.18} color="#d4dce4" />

      {/* Main Warm-Ivory Key Softbox */}
      <directionalLight
        ref={keyRef}
        position={[3.6, 3.1, 2.8]}
        intensity={2.6}
        color="#f1eee8"
      />

      {/* Cool Cinematic Steel-Blue Back/Side Separation Rim */}
      <directionalLight
        position={[-3.8, 2.2, -1.8]}
        intensity={2.2}
        color="#7896b0"
      />

      {/* Timed Optical Specular Reflection Sweep across Front Lens Glass */}
      <pointLight
        ref={lensSweepRef}
        position={[0.8, 0.35, 2.65]}
        intensity={2.1}
        distance={6.5}
        decay={1.8}
        color="#d9e8f5"
      />

      {/* Restrained Burnt-Copper Under/Side Kicker */}
      <directionalLight
        ref={copperRimRef}
        position={[2.4, -1.8, -1.4]}
        intensity={1.15}
        color="#b9784d"
      />

      <Environment resolution={config.environmentResolution} frames={1}>
        {/* Primary overhead studio softbox strip */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f1eee8"
          position={[2.8, 3.4, 2.2]}
          scale={[4.5, 1.4, 1]}
          target={[0, 0.1, 0.4]}
        />
        {/* Sharp specular strip specifically placed to reflect across FrontLensGlass */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#dce9f5"
          position={[-1.4, 0.9, 4.2]}
          scale={[2.2, 0.75, 1]}
          target={[0, 0, 1.25]}
        />
        {/* Cool cinema-blue operator-side softbox */}
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#6e8ba3"
          position={[-4.2, 1.2, 0.8]}
          scale={[3.4, 2.2, 1]}
          target={[0, 0.2, 0]}
        />
        {/* Warm burnt-copper edge accent */}
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#b9784d"
          position={[3.5, -1.6, -1.5]}
          scale={[3.0, 1.0, 1]}
          target={[0, 0, 0.5]}
        />
      </Environment>
    </>
  );
}
