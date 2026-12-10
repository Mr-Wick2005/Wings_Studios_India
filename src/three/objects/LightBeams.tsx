import { useMemo, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DoubleSide,
  PlaneGeometry,
  ShaderMaterial,
} from "three";

import type { SceneSignals, TierConfig } from "../HeroScene";
import { OPTICS, smoothRange } from "./sceneMath";
import { useDisposable } from "./useDisposable";

/* ==========================================================================
   LIGHT BEAMS — additive Fresnel volumetric cones (no raymarching).
   Rear intake cone: cool slate light gathering into the rear element.
   Projection cone: warm gold beam that ignites at focal lock (Beat 3).
   A billboard core glow stands in for bloom on tiers without post FX.
   ========================================================================== */

const BEAM_VERTEX = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewPosition;
  varying float vAlong;
  void main() {
    vAlong = uv.y;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BEAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec3 vViewPosition;
  varying float vAlong;
  void main() {
    vec3 viewDir = normalize(-vViewPosition);
    float facing = abs(dot(normalize(vNormalView), viewDir));
    float body = pow(facing, 2.4);
    float lengthFade = pow(vAlong, 1.35) * smoothstep(0.0, 0.06, 1.0 - vAlong);
    float shimmer = 0.9 + 0.1 * sin(uTime * 1.6 + vAlong * 9.0);
    gl_FragColor = vec4(uColor * body * lengthFade * shimmer * uIntensity, 1.0);
  }
`;

const GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLOW_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    vec2 centered = vUv - 0.5;
    centered.y *= 2.2; // anamorphic horizontal flare
    float d = length(centered) * 2.0;
    float glow = exp(-d * d * 5.0) + 0.25 * exp(-abs(centered.y) * 40.0) * (1.0 - abs(centered.x) * 2.0);
    gl_FragColor = vec4(uColor * glow * uIntensity, 1.0);
  }
`;

function createBeamMaterial(color: string): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: BEAM_VERTEX,
    fragmentShader: BEAM_FRAGMENT,
    uniforms: {
      uColor: { value: new Color(color) },
      uIntensity: { value: 0 },
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
}

const PROJECTION_END_Z = 3.4;
const INTAKE_START_Z = -3.6;

interface LightBeamsProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

export function LightBeams({ signals, config }: LightBeamsProps) {
  const segments = Math.max(24, Math.round(config.lensSegments * 0.75));
  const projectionLength = PROJECTION_END_Z - OPTICS.frontZ;
  const intakeLength = OPTICS.rearZ - INTAKE_START_Z;

  // Narrow end is the cylinder "top" (uv.y = 1) — brightest at the glass.
  const projectionGeometry = useMemo(
    () => new CylinderGeometry(0.34, 1.25, projectionLength, segments, 1, true),
    [projectionLength, segments],
  );
  const intakeGeometry = useMemo(
    () => new CylinderGeometry(0.46, 1.45, intakeLength, segments, 1, true),
    [intakeLength, segments],
  );
  const glowGeometry = useMemo(() => new PlaneGeometry(2.6, 2.6), []);

  const projectionMaterial = useMemo(() => createBeamMaterial("#e2b862"), []);
  const intakeMaterial = useMemo(() => createBeamMaterial("#8fa8c8"), []);
  const glowMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: GLOW_VERTEX,
        fragmentShader: GLOW_FRAGMENT,
        uniforms: {
          uColor: { value: new Color("#ffdf9e") },
          uIntensity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  );

  useDisposable(
    projectionGeometry,
    intakeGeometry,
    glowGeometry,
    projectionMaterial,
    intakeMaterial,
    glowMaterial,
  );

  useFrame(() => {
    const { progress, elapsed } = signals.current;
    const ignite = smoothRange(progress, 0.48, 0.62);
    const flare = smoothRange(progress, 0.74, 0.86) * (1 - smoothRange(progress, 0.9, 1));
    const threads = smoothRange(progress, 0.2, 0.4);

    projectionMaterial.uniforms.uIntensity.value = 0.1 + 0.55 * ignite + 0.25 * flare;
    projectionMaterial.uniforms.uTime.value = elapsed;
    intakeMaterial.uniforms.uIntensity.value = 0.12 + 0.2 * threads;
    intakeMaterial.uniforms.uTime.value = elapsed;

    // Without bloom the sprite carries more of the glow.
    const glowGain = config.postprocessing ? 0.55 : 0.85;
    glowMaterial.uniforms.uIntensity.value = (0.18 + 0.6 * ignite + 0.5 * flare) * glowGain;
  });

  return (
    <group>
      <mesh
        geometry={projectionGeometry}
        material={projectionMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, OPTICS.frontZ + projectionLength / 2]}
        renderOrder={2}
      />
      <mesh
        geometry={intakeGeometry}
        material={intakeMaterial}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, INTAKE_START_Z + intakeLength / 2]}
        renderOrder={2}
      />
      <Billboard position={[0, 0, OPTICS.frontZ + 0.12]}>
        <mesh geometry={glowGeometry} material={glowMaterial} renderOrder={3} />
      </Billboard>
    </group>
  );
}
