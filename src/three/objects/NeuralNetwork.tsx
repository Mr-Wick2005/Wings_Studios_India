import { useMemo, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ShaderMaterial,
  Vector3,
} from "three";

import type { SceneSignals, TierConfig } from "../HeroScene";
import { OPTICS, createRandom, smoothRange } from "./sceneMath";
import { useDisposable } from "./useDisposable";

/* ==========================================================================
   NEURAL LINE NETWORK — narrative pathways as luminous spline filaments.
   Dispersed cool threads gather behind the rear element, refract through
   the glass core, and exit as gold scanlines. Each filament carries two
   endpoints (loose / locked to the 2.39:1 gate) morphed on the GPU, so the
   whole network is one indexed LineSegments draw call.
   ========================================================================== */

const VERTEX = /* glsl */ `
  uniform float uLock;
  attribute vec3 aLocked;
  attribute float aT;
  attribute float aLine;
  varying float vT;
  varying float vLine;
  void main() {
    vT = aT;
    vLine = aLine;
    vec3 p = mix(position, aLocked, uLock);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uCool;
  uniform vec3 uGold;
  uniform float uReveal;
  uniform float uTime;
  uniform float uLock;
  varying float vT;
  varying float vLine;
  void main() {
    float visible = 1.0 - smoothstep(uReveal - 0.05, uReveal, vT);
    float pulse = pow(0.5 + 0.5 * sin(vT * 16.0 - uTime * 2.4 + vLine * 7.13), 10.0);
    vec3 color = mix(uCool, uGold, smoothstep(0.38, 0.62, vT));
    float base = 0.16 + 0.3 * uLock;
    float endFade = smoothstep(0.0, 0.08, vT);
    gl_FragColor = vec4(color * (base + pulse * 0.85) * visible * endFade, 1.0);
  }
`;

/** Point on the gate rectangle perimeter for normalised parameter s ∈ [0, 1). */
function gatePerimeterPoint(s: number, target: Vector3): Vector3 {
  const w = OPTICS.gateWidth;
  const h = OPTICS.gateHeight;
  const perimeter = 2 * (w + h);
  let d = s * perimeter;
  if (d < w) return target.set(-w / 2 + d, h / 2, OPTICS.gateZ);
  d -= w;
  if (d < h) return target.set(w / 2, h / 2 - d, OPTICS.gateZ);
  d -= h;
  if (d < w) return target.set(w / 2 - d, -h / 2, OPTICS.gateZ);
  d -= w;
  return target.set(-w / 2, -h / 2 + d, OPTICS.gateZ);
}

function buildNetworkGeometry(lineCount: number, pointsPerLine: number): BufferGeometry {
  const random = createRandom(0xc1e3a + lineCount);
  const total = lineCount * pointsPerLine;
  const loose = new Float32Array(total * 3);
  const locked = new Float32Array(total * 3);
  const along = new Float32Array(total);
  const lineIds = new Float32Array(total);
  const indices: number[] = [];

  const sample = new Vector3();
  for (let line = 0; line < lineCount; line += 1) {
    const angle = random() * Math.PI * 2;
    const spread = 1.1 + random() * 1.2;
    const start = new Vector3(
      Math.cos(angle) * spread,
      Math.sin(angle) * spread * 0.7,
      -3.7 - random() * 0.6,
    );
    const rear = new Vector3(Math.cos(angle) * 0.3, Math.sin(angle) * 0.24, OPTICS.rearZ - 0.15);
    const core = new Vector3(Math.cos(angle) * 0.1, Math.sin(angle) * 0.08, 0.1);
    const front = new Vector3(Math.cos(angle) * 0.26, Math.sin(angle) * 0.2, OPTICS.frontZ + 0.2);
    const looseEnd = new Vector3(
      (random() - 0.5) * 3.4,
      (random() - 0.5) * 1.8,
      OPTICS.gateZ + (random() - 0.5) * 0.6,
    );
    const lockedEnd = gatePerimeterPoint((line + random() * 0.4) / lineCount, new Vector3());

    const looseCurve = new CatmullRomCurve3([start, rear, core, front, looseEnd], false, "centripetal");
    const lockedCurve = new CatmullRomCurve3([start, rear, core, front, lockedEnd], false, "centripetal");

    for (let k = 0; k < pointsPerLine; k += 1) {
      const t = k / (pointsPerLine - 1);
      const index = line * pointsPerLine + k;
      looseCurve.getPoint(t, sample).toArray(loose, index * 3);
      lockedCurve.getPoint(t, sample).toArray(locked, index * 3);
      along[index] = t;
      lineIds[index] = line;
      if (k < pointsPerLine - 1) indices.push(index, index + 1);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(loose, 3));
  geometry.setAttribute("aLocked", new BufferAttribute(locked, 3));
  geometry.setAttribute("aT", new BufferAttribute(along, 1));
  geometry.setAttribute("aLine", new BufferAttribute(lineIds, 1));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

interface NeuralNetworkProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

export function NeuralNetwork({ signals, config }: NeuralNetworkProps) {
  const geometry = useMemo(
    () => buildNetworkGeometry(config.neuralLines, config.linePoints),
    [config.neuralLines, config.linePoints],
  );
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uCool: { value: new Color("#7f97b6") },
          uGold: { value: new Color("#e2c478") },
          uReveal: { value: 0 },
          uTime: { value: 0 },
          uLock: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  );

  useDisposable(geometry);
  useDisposable(material);

  useFrame(() => {
    const { progress, elapsed } = signals.current;
    const uniforms = material.uniforms;
    uniforms.uReveal.value = 0.12 + 0.95 * smoothRange(progress, 0.22, 0.48);
    uniforms.uLock.value = smoothRange(progress, 0.72, 0.9);
    uniforms.uTime.value = elapsed;
  });

  return <lineSegments geometry={geometry} material={material} renderOrder={2} />;
}
