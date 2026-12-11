import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial,
  Sphere,
  Vector3,
} from "three";

import type { SceneSignals, TierConfig } from "../HeroScene";
import { createRandom, smoothRange } from "./sceneMath";
import { useDisposable } from "./useDisposable";

/* ==========================================================================
   PARTICLE STREAM — silver-halide / bokeh motes flowing along the optical
   axis. Fully GPU-animated: CPU only advances one phase uniform per frame.
   Motes brighten where they intersect the beam volume, and the flow
   tightens into laminar streams once focal lock happens (Beat 3).
   ========================================================================== */

const Z_START = -4.2;
const Z_LENGTH = 8.4;

const VERTEX = /* glsl */ `
  uniform float uPhase;
  uniform float uTime;
  uniform float uLaminar;
  uniform float uBeam;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute vec4 aSeed;
  attribute float aTint;
  varying float vBrightness;
  varying float vTint;

  float beamRadius(float z) {
    if (z < -0.9) return mix(1.45, 0.46, clamp((z + 3.6) / 2.7, 0.0, 1.0));
    if (z < 0.95) return 0.5;
    return mix(0.34, 1.25, clamp((z - 0.95) / 2.45, 0.0, 1.0));
  }

  void main() {
    float speed = 0.55 + aSeed.w * 0.9;
    float local = mod(aSeed.z * ${Z_LENGTH.toFixed(2)} + uPhase * speed, ${Z_LENGTH.toFixed(2)});
    float z = ${Z_START.toFixed(2)} + local;

    float angle = aSeed.x + uPhase * 0.12 * (aSeed.w - 0.5);
    float radius = mix(aSeed.y, aSeed.y * 0.32, uLaminar);
    vec3 p = vec3(cos(angle) * radius, sin(angle) * radius * 0.82, z);
    p.y += sin(uTime * 0.35 + aSeed.z * 31.0) * 0.06 * (1.0 - uLaminar);

    float inBeam = 1.0 - smoothstep(beamRadius(z) * 0.55, beamRadius(z) * 1.15, radius);
    float edgeFade = smoothstep(0.0, 0.08, local / ${Z_LENGTH.toFixed(2)})
                   * smoothstep(1.0, 0.86, local / ${Z_LENGTH.toFixed(2)});
    vBrightness = (0.22 + inBeam * (0.35 + uBeam * 1.1)) * edgeFade;
    vTint = aTint;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.55 + aSeed.w * 0.9) * uPixelRatio / max(0.35, -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uSilver;
  uniform vec3 uGold;
  varying float vBrightness;
  varying float vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.0, d);
    disc *= disc;
    vec3 color = mix(uSilver, uGold, vTint);
    gl_FragColor = vec4(color * disc * vBrightness, 1.0);
  }
`;

interface ParticleStreamProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

export function ParticleStream({ signals, config }: ParticleStreamProps) {
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const phaseRef = useRef(0);

  const geometry = useMemo(() => {
    const random = createRandom(0x5eed + config.particles);
    const count = config.particles;
    const seeds = new Float32Array(count * 4);
    const tints = new Float32Array(count);
    // Required by three for draw-range sizing; the vertex shader computes real positions.
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      seeds[i * 4] = random() * Math.PI * 2;
      seeds[i * 4 + 1] = 0.08 + Math.sqrt(random()) * 1.7;
      seeds[i * 4 + 2] = random();
      seeds[i * 4 + 3] = random();
      tints[i] = random() < 0.62 ? 0.75 + random() * 0.25 : random() * 0.3;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new BufferAttribute(seeds, 4));
    geo.setAttribute("aTint", new BufferAttribute(tints, 1));
    // Shader-driven positions: give a static bound so frustum culling is correct.
    geo.boundingSphere = new Sphere(new Vector3(0, 0, Z_START + Z_LENGTH / 2), Z_LENGTH);
    return geo;
  }, [config.particles]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uPhase: { value: 0 },
          uTime: { value: 0 },
          uLaminar: { value: 0 },
          uBeam: { value: 0 },
          uSize: { value: 26 },
          uPixelRatio: { value: 1 },
          uSilver: { value: new Color("#cfd6df") },
          uGold: { value: new Color("#d4b15f") },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  );

  useDisposable(geometry);
  useDisposable(material);

  useFrame((_, delta) => {
    const { progress, elapsed } = signals.current;
    const laminar = smoothRange(progress, 0.5, 0.68);
    const dt = Math.min(delta, 0.1);
    phaseRef.current += dt * (0.18 + 0.9 * laminar);

    const uniforms = material.uniforms;
    uniforms.uPhase.value = phaseRef.current;
    uniforms.uTime.value = elapsed;
    uniforms.uLaminar.value = laminar * 0.85;
    uniforms.uBeam.value = smoothRange(progress, 0.48, 0.62);
    uniforms.uPixelRatio.value = pixelRatio;
  });

  return <points geometry={geometry} material={material} renderOrder={1} />;
}
