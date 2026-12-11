import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  MeshBasicMaterial,
  PlaneGeometry,
  type Group,
} from "three";

import type { SceneSignals } from "../HeroScene";
import { OPTICS, smoothRange } from "./sceneMath";
import { useDisposable } from "./useDisposable";

/* ==========================================================================
   CINEMA GATE — floating 2.39:1 glass frame in front of the lens.
   Gold perimeter brightens as neural paths lock onto it (Beat 4).
   ========================================================================== */

const GOLD = new Color("#c9a24d");
const EDGE = 0.012;
const CORNER = 0.22;

interface CinemaGateProps {
  signals: MutableRefObject<SceneSignals>;
}

export function CinemaGate({ signals }: CinemaGateProps) {
  const groupRef = useRef<Group>(null);
  const { gateWidth: w, gateHeight: h } = OPTICS;

  const edgeGeometry = useMemo(() => new BoxGeometry(1, 1, 1), []);
  const paneGeometry = useMemo(() => new PlaneGeometry(w, h), [w, h]);
  const edgeMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: GOLD.clone(),
        transparent: true,
        opacity: 0.35,
        toneMapped: false,
        depthWrite: false,
      }),
    [],
  );
  const cornerMaterial = useMemo(
    () => new MeshBasicMaterial({ color: GOLD.clone(), toneMapped: false }),
    [],
  );
  const paneMaterial = useMemo(
    () =>
      new MeshBasicMaterial({
        color: "#e2c478",
        transparent: true,
        opacity: 0.025,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useDisposable(edgeGeometry, paneGeometry, edgeMaterial, cornerMaterial, paneMaterial);

  useFrame(() => {
    const { progress } = signals.current;
    const lock = smoothRange(progress, 0.72, 0.9);
    edgeMaterial.opacity = 0.22 + 0.78 * lock;
    // HDR boost (toneMapped: false) so bloom catches the locked perimeter.
    cornerMaterial.color.copy(GOLD).multiplyScalar(1 + lock * 1.6);
    paneMaterial.opacity = 0.02 + 0.05 * lock;
  });

  const edges: Array<{ position: [number, number, number]; scale: [number, number, number] }> = [
    { position: [0, h / 2, 0], scale: [w, EDGE, EDGE] },
    { position: [0, -h / 2, 0], scale: [w, EDGE, EDGE] },
    { position: [-w / 2, 0, 0], scale: [EDGE, h, EDGE] },
    { position: [w / 2, 0, 0], scale: [EDGE, h, EDGE] },
  ];

  const corners: Array<{ position: [number, number, number]; scale: [number, number, number] }> = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      corners.push({
        position: [sx * (w / 2 - CORNER / 2), sy * h / 2, 0],
        scale: [CORNER, EDGE * 2.4, EDGE * 2],
      });
      corners.push({
        position: [sx * w / 2, sy * (h / 2 - CORNER / 2), 0],
        scale: [EDGE * 2.4, CORNER, EDGE * 2],
      });
    }
  }

  return (
    <group ref={groupRef} position={[0, 0, OPTICS.gateZ]}>
      <mesh geometry={paneGeometry} material={paneMaterial} />
      {edges.map((edge, index) => (
        <mesh
          key={`edge-${index}`}
          geometry={edgeGeometry}
          material={edgeMaterial}
          position={edge.position}
          scale={edge.scale}
        />
      ))}
      {corners.map((corner, index) => (
        <mesh
          key={`corner-${index}`}
          geometry={edgeGeometry}
          material={cornerMaterial}
          position={corner.position}
          scale={corner.scale}
        />
      ))}
    </group>
  );
}
