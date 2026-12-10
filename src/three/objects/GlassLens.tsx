import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  LatheGeometry,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector2,
  type Group,
} from "three";

import type { SceneSignals, TierConfig } from "../HeroScene";
import { OPTICS, smoothRange } from "./sceneMath";
import { useDisposable } from "./useDisposable";

/* ==========================================================================
   GLASS LENS — exploded anamorphic cinema prime (Concept A).
   Five procedural optical elements on the Z optical axis + 11-blade iris.
   Beat 1: compact, breathing iris · Beat 2: axial explode · Beat 3: lock and
   iris opens wide · Beat 4: holds lock while the camera pushes through.
   ========================================================================== */

interface LensElementSpec {
  radius: number;
  frontSag: number;
  backSag: number;
  edge: number;
  lockedZ: number;
  explodedZ: number;
  /** Anamorphic squeeze: vertical scale of the element. */
  squeeze: number;
}

const ELEMENTS: LensElementSpec[] = [
  // rear concave meniscus
  { radius: 0.6, frontSag: 0.08, backSag: -0.05, edge: 0.12, lockedZ: OPTICS.rearZ, explodedZ: -1.75, squeeze: 1 },
  // cylindrical anamorphic squeeze element
  { radius: 0.66, frontSag: 0.1, backSag: 0.1, edge: 0.06, lockedZ: 0.05, explodedZ: 0.2, squeeze: 0.72 },
  // biconvex focusing doublet (two cemented halves)
  { radius: 0.72, frontSag: 0.14, backSag: 0.02, edge: 0.05, lockedZ: 0.42, explodedZ: 0.92, squeeze: 1 },
  { radius: 0.72, frontSag: 0.02, backSag: 0.12, edge: 0.05, lockedZ: 0.56, explodedZ: 1.18, squeeze: 1 },
  // front element
  { radius: 0.84, frontSag: 0.16, backSag: 0.04, edge: 0.1, lockedZ: OPTICS.frontZ, explodedZ: 1.62, squeeze: 1 },
];

const IRIS_LOCKED_Z = -0.38;
const IRIS_EXPLODED_Z = -0.82;
const IRIS_BLADES = 11;
const IRIS_PIVOT_RADIUS = 0.66;
const IRIS_BLADE_LENGTH = 0.5;

const DEG = Math.PI / 180;

function createLensGeometry(spec: LensElementSpec, segments: number): LatheGeometry {
  const steps = 14;
  const points: Vector2[] = [];
  const half = spec.edge / 2;
  for (let i = 0; i <= steps; i += 1) {
    const x = (spec.radius * i) / steps;
    const falloff = 1 - (x / spec.radius) ** 2;
    points.push(new Vector2(x, half + spec.frontSag * falloff));
  }
  for (let i = steps; i >= 0; i -= 1) {
    const x = (spec.radius * i) / steps;
    const falloff = 1 - (x / spec.radius) ** 2;
    points.push(new Vector2(x, -half - spec.backSag * falloff));
  }
  return new LatheGeometry(points, segments);
}

function createGlassMaterial(transmission: boolean): MeshPhysicalMaterial {
  if (transmission) {
    return new MeshPhysicalMaterial({
      color: "#ffffff",
      transmission: 1,
      thickness: 0.45,
      ior: 1.52,
      roughness: 0.06,
      dispersion: 0.35,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      attenuationColor: "#fff1d0",
      attenuationDistance: 2.6,
      envMapIntensity: 1.25,
      specularIntensity: 1,
    });
  }
  // Single-pass glass for medium/low tiers: no transmission render target, no
  // clearcoat lobe, front faces only (transparent DoubleSide draws twice) —
  // halves overdraw when the glass fills the frame in Beats 2–3.
  return new MeshPhysicalMaterial({
    color: "#d6dde6",
    roughness: 0.05,
    metalness: 0,
    envMapIntensity: 1.8,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
}

interface GlassLensProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

export function GlassLens({ signals, config }: GlassLensProps) {
  const assemblyRef = useRef<Group>(null);
  const elementRefs = useRef<Array<Group | null>>([]);
  const irisRef = useRef<Group>(null);
  const bladeRefs = useRef<Array<Group | null>>([]);

  const lensGeometries = useMemo(
    () => ELEMENTS.map((spec) => createLensGeometry(spec, config.lensSegments)),
    [config.lensSegments],
  );
  const barrelGeometry = useMemo(
    () => new CylinderGeometry(1, 1, 1, config.lensSegments, 1, true),
    [config.lensSegments],
  );
  const chamferGeometry = useMemo(
    () => new CylinderGeometry(1, 1, 1, config.lensSegments, 1, true),
    [config.lensSegments],
  );
  const bladeGeometry = useMemo(
    () => new BoxGeometry(IRIS_BLADE_LENGTH, 0.24, 0.006),
    [],
  );
  const markGeometry = useMemo(() => new BoxGeometry(0.012, 0.06, 0.01), []);

  const glassMaterial = useMemo(
    () => createGlassMaterial(config.transmission),
    [config.transmission],
  );
  const metalMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#101010",
        metalness: 0.9,
        roughness: 0.38,
        side: DoubleSide,
      }),
    [],
  );
  const bladeMaterial = useMemo(
    () => new MeshStandardMaterial({ color: "#0c0c0c", metalness: 0.5, roughness: 0.65 }),
    [],
  );
  const goldMaterial = useMemo(
    () => new MeshBasicMaterial({ color: "#c9a24d", toneMapped: false, side: DoubleSide }),
    [],
  );

  useDisposable(
    ...lensGeometries,
    barrelGeometry,
    chamferGeometry,
    bladeGeometry,
    markGeometry,
    glassMaterial,
    metalMaterial,
    bladeMaterial,
    goldMaterial,
  );

  useFrame(() => {
    const { progress, pointerX, pointerY, elapsed } = signals.current;
    const lock = smoothRange(progress, 0.5, 0.66);
    const explode = smoothRange(progress, 0.2, 0.42) * (1 - lock);

    ELEMENTS.forEach((spec, index) => {
      const group = elementRefs.current[index];
      if (group) {
        group.position.z = spec.lockedZ + (spec.explodedZ - spec.lockedZ) * explode;
      }
    });

    if (irisRef.current) {
      irisRef.current.position.z = IRIS_LOCKED_Z + (IRIS_EXPLODED_Z - IRIS_LOCKED_Z) * explode;
    }

    // f/2.8 breathing → f/1.4 wide open at focal lock.
    const breathe = Math.sin(elapsed * 0.9) * 0.04 * (1 - lock);
    const swing = 0.42 + breathe + (0.88 - 0.42) * lock;
    bladeRefs.current.forEach((blade, index) => {
      if (!blade) return;
      const theta = (index / IRIS_BLADES) * Math.PI * 2;
      blade.rotation.z = theta + Math.PI - swing;
    });

    if (assemblyRef.current) {
      // Pointer counter-tilt (yaw ±3.5°, pitch ±2°, roll locked) + gentle float.
      assemblyRef.current.rotation.y = pointerX * 3.5 * DEG;
      assemblyRef.current.rotation.x = -pointerY * 2 * DEG;
      assemblyRef.current.position.y = Math.sin(elapsed * 0.45) * 0.03;
    }
  });

  return (
    <group ref={assemblyRef}>
      {ELEMENTS.map((spec, index) => (
        <group
          key={index}
          ref={(node) => {
            elementRefs.current[index] = node;
          }}
          position={[0, 0, spec.lockedZ]}
          scale={[1, spec.squeeze, 1]}
        >
          <mesh
            geometry={lensGeometries[index]}
            material={glassMaterial}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* Brushed black-anodised retaining ring */}
          <mesh
            geometry={barrelGeometry}
            material={metalMaterial}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[spec.radius + 0.035, spec.edge + 0.08, spec.radius + 0.035]}
          />
          {/* Gold chamfer witness line */}
          <mesh
            geometry={chamferGeometry}
            material={goldMaterial}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, spec.edge / 2 + 0.042]}
            scale={[spec.radius + 0.037, 0.006, spec.radius + 0.037]}
          />
        </group>
      ))}

      {/* 11-blade iris diaphragm */}
      <group ref={irisRef} position={[0, 0, IRIS_LOCKED_Z]}>
        <mesh
          geometry={barrelGeometry}
          material={metalMaterial}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[IRIS_PIVOT_RADIUS + 0.06, 0.12, IRIS_PIVOT_RADIUS + 0.06]}
        />
        {Array.from({ length: IRIS_BLADES }, (_, index) => {
          const theta = (index / IRIS_BLADES) * Math.PI * 2;
          return (
            <group
              key={index}
              position={[
                Math.cos(theta) * IRIS_PIVOT_RADIUS,
                Math.sin(theta) * IRIS_PIVOT_RADIUS,
                index * 0.0025,
              ]}
            >
              <group
                ref={(node) => {
                  bladeRefs.current[index] = node;
                }}
              >
                <mesh
                  geometry={bladeGeometry}
                  material={bladeMaterial}
                  position={[IRIS_BLADE_LENGTH / 2, 0, 0]}
                />
              </group>
            </group>
          );
        })}
        {[0, 1, 2, 3].map((mark) => {
          const theta = (mark / 4) * Math.PI * 2 + Math.PI / 4;
          const r = IRIS_PIVOT_RADIUS + 0.062;
          return (
            <mesh
              key={mark}
              geometry={markGeometry}
              material={goldMaterial}
              position={[Math.cos(theta) * r, Math.sin(theta) * r, 0.065]}
              rotation={[0, 0, theta - Math.PI / 2]}
            />
          );
        })}
      </group>
    </group>
  );
}
