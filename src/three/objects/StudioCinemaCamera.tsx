import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, type GroupProps } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { GLTF } from "three-stdlib";

import type { SceneSignals, TierConfig } from "../HeroScene";
import { smoothRange } from "./sceneMath";

/* ==========================================================================
   STUDIO CINEMA CAMERA — Modular Digital Production Camera Rig (158 KB Meshopt)
   Articulated mechanical components built in Blender 5.3:
     - CameraBody (anodized brain, cooling louvers, PL mount, V-mount battery, 15mm rods)
     - CinemaLensBarrel (stepped Ø114mm master prime housing + copper witness ring)
     - LensExtensionTube (telescoping front cinema barrel & sunshade hood)
     - FocusRingGear (68-tooth 0.8 MOD follow-focus gear ring)
     - ZoomRingGear (58-tooth 0.8 MOD zoom/iris gear ring)
     - IrisDiaphragm (11-blade internal optical aperture)
     - FrontLensGlass (curved multi-coated front objective + inner optical doublet)
     - TopHandle (CNC cheeseplate carry handle)
     - CinemaMonitorEVF (5" angled director's monitor + side OLED EVF & rubber eyecup)
     - TopControlsDials (knurled rotary shutter/ISO dials + burnt-copper REC button)
     - SideConnectorsPlate (hollow 12G-SDI BNC barrels, LEMO sockets & ARRI rosette)
   ========================================================================== */

type CinemaCameraGLTF = GLTF & {
  nodes: {
    CameraBody_1: THREE.Mesh;
    CameraBody_2: THREE.Mesh;
    CameraBody_3: THREE.Mesh;
    CameraBody_4: THREE.Mesh;
    CinemaLensBarrel_1: THREE.Mesh;
    CinemaLensBarrel_2: THREE.Mesh;
    CinemaLensBarrel_3: THREE.Mesh;
    CinemaMonitorEVF_1: THREE.Mesh;
    CinemaMonitorEVF_2: THREE.Mesh;
    CinemaMonitorEVF_3: THREE.Mesh;
    CinemaMonitorEVF_4: THREE.Mesh;
    FocusRingGear: THREE.Mesh;
    FrontLensGlass: THREE.Mesh;
    IrisDiaphragm: THREE.Mesh;
    LensExtensionTube_1: THREE.Mesh;
    LensExtensionTube_2: THREE.Mesh;
    SideConnectorsPlate_1: THREE.Mesh;
    SideConnectorsPlate_2: THREE.Mesh;
    TopControlsDials_1: THREE.Mesh;
    TopControlsDials_2: THREE.Mesh;
    TopHandle_1: THREE.Mesh;
    TopHandle_2: THREE.Mesh;
    ZoomRingGear: THREE.Mesh;
  };
  materials: {
    AnodizedCameraBody: THREE.MeshStandardMaterial;
    CinemaRubberGrip: THREE.MeshStandardMaterial;
    BrushedStainlessSteel: THREE.MeshStandardMaterial;
    BurntCopperAnodized: THREE.MeshStandardMaterial;
    MachinedLensBarrel: THREE.MeshStandardMaterial;
    MonitorScreenGlass: THREE.MeshStandardMaterial;
    MultiCoatedLensGlass: THREE.MeshPhysicalMaterial;
  };
};

interface StudioCinemaCameraProps extends GroupProps {
  signals: MutableRefObject<SceneSignals>;
  config: TierConfig;
}

/**
 * Generates a realistic 1st-AC mechanical focus-pull curve with hold dwells
 * at near/far witness marks — never a linear robotic spin.
 */
function mechanicalFocusRack(elapsed: number): number {
  const cycle = (elapsed * 0.16) % 1; // ~6.25s full rack cycle
  if (cycle < 0.18) return 0;
  if (cycle < 0.46) {
    const u = (cycle - 0.18) / 0.28;
    return u * u * (3 - 2 * u);
  }
  if (cycle < 0.64) return 1;
  if (cycle < 0.92) {
    const u = (cycle - 0.64) / 0.28;
    return 1 - u * u * (3 - 2 * u);
  }
  return 0;
}

export function StudioCinemaCamera({
  signals,
  config,
  ...groupProps
}: StudioCinemaCameraProps) {
  const { nodes, materials } = useGLTF(
    "/models/studio-cinema-camera.glb",
  ) as unknown as CinemaCameraGLTF;

  const rigRef = useRef<THREE.Group>(null);
  const focusGearRef = useRef<THREE.Mesh>(null);
  const zoomGearRef = useRef<THREE.Mesh>(null);
  const extensionGroupRef = useRef<THREE.Group>(null);
  const irisRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    // Tune PBR materials for crisp studio lighting & optical multi-coating reflections
    materials.AnodizedCameraBody.color.set("#15181e");
    materials.AnodizedCameraBody.metalness = 0.76;
    materials.AnodizedCameraBody.roughness = 0.40;
    materials.AnodizedCameraBody.envMapIntensity = 1.25;

    materials.MachinedLensBarrel.color.set("#0d0f13");
    materials.MachinedLensBarrel.metalness = 0.90;
    materials.MachinedLensBarrel.roughness = 0.24;
    materials.MachinedLensBarrel.envMapIntensity = 1.45;

    materials.BrushedStainlessSteel.color.set("#a6adb7");
    materials.BrushedStainlessSteel.metalness = 0.96;
    materials.BrushedStainlessSteel.roughness = 0.22;
    materials.BrushedStainlessSteel.envMapIntensity = 1.55;

    materials.BurntCopperAnodized.color.set("#b9784d");
    materials.BurntCopperAnodized.metalness = 0.86;
    materials.BurntCopperAnodized.roughness = 0.27;
    materials.BurntCopperAnodized.envMapIntensity = 1.4;

    materials.CinemaRubberGrip.color.set("#0b0c0e");
    materials.CinemaRubberGrip.metalness = 0.06;
    materials.CinemaRubberGrip.roughness = 0.82;

    materials.MonitorScreenGlass.color.set("#0d151d");
    materials.MonitorScreenGlass.emissive.set("#1c3144");
    materials.MonitorScreenGlass.emissiveIntensity = 0.55;
    materials.MonitorScreenGlass.roughness = 0.08;

    const glass = materials.MultiCoatedLensGlass;
    glass.color.set("#7aa4c4");
    glass.roughness = 0.03;
    glass.metalness = 0.08;
    glass.ior = 1.54;
    glass.reflectivity = 0.95;
    glass.envMapIntensity = 2.4;
    glass.transparent = true;
    if (config.transmission) {
      glass.transmission = 0.84;
      glass.thickness = 0.35;
      glass.opacity = 1;
    } else {
      // Single-pass physical glass coating on integrated GPUs (zero extra FBO pass)
      glass.transmission = 0;
      glass.opacity = 0.44;
    }
    glass.needsUpdate = true;
  }, [materials, config.transmission]);

  useFrame(() => {
    const s = signals.current;
    const t = s.elapsed;
    const p = s.progress;

    // 1. Controlled camera-body poise + scroll orientation + damped pointer parallax
    if (rigRef.current) {
      const breathPitch = Math.sin(t * 0.52) * 0.014;
      const breathYaw = Math.cos(t * 0.38) * 0.02;
      const breathLift = Math.sin(t * 0.46) * 0.016;

      // Subtle choreographed body yaw across scroll beats (never a continuous turntable spin)
      const beat2Turn = smoothRange(p, 0.14, 0.48) * 0.32;
      const beat3Turn = smoothRange(p, 0.48, 0.78) * -0.22;
      const beat4Tilt = smoothRange(p, 0.74, 1.0) * -0.10;

      rigRef.current.rotation.y =
        -0.46 + breathYaw + beat2Turn + beat3Turn + s.pointerX * 0.11;
      rigRef.current.rotation.x =
        0.04 + breathPitch + beat4Tilt - s.pointerY * 0.065;
      rigRef.current.rotation.z = Math.sin(t * 0.31) * 0.008 - s.pointerX * 0.025;
      rigRef.current.position.y = -0.06 + breathLift;
    }

    // 2. Mechanical Focus-Pull & Telescoping Barrel Extension
    const idleRack = mechanicalFocusRack(t);
    const scrollRack = smoothRange(p, 0.12, 0.72);
    const combinedFocus = idleRack * 0.62 + scrollRack * 0.85;

    if (focusGearRef.current) {
      focusGearRef.current.rotation.z = combinedFocus * 1.15;
    }

    if (zoomGearRef.current) {
      const zoomShift = Math.sin(t * 0.24) * 0.14 + smoothRange(p, 0.25, 0.88) * -0.58;
      zoomGearRef.current.rotation.z = zoomShift;
    }

    if (extensionGroupRef.current) {
      // Subtle 0 -> 0.068 unit optical barrel extension synchronized with focus ring
      const ext = (idleRack * 0.038 + scrollRack * 0.045);
      extensionGroupRef.current.position.z = ext;
    }

    if (irisRef.current) {
      // Subtle T-stop iris blade rotation & aperture breathing
      irisRef.current.rotation.z = combinedFocus * 0.26;
      const irisScale = 0.409 * (1 - idleRack * 0.035);
      irisRef.current.scale.setScalar(irisScale);
    }
  });

  return (
    <group ref={rigRef} {...groupProps} dispose={null}>
      {/* Main Modular Cinema Camera Body, Cooling Louvers, PL Flange, V-Mount Battery & 15mm Rods */}
      <group position={[0, -0.027, -0.002]} scale={1.522}>
        <mesh geometry={nodes.CameraBody_1.geometry} material={materials.AnodizedCameraBody} />
        <mesh geometry={nodes.CameraBody_2.geometry} material={materials.CinemaRubberGrip} />
        <mesh geometry={nodes.CameraBody_3.geometry} material={materials.BrushedStainlessSteel} />
        <mesh geometry={nodes.CameraBody_4.geometry} material={materials.BurntCopperAnodized} />
      </group>

      {/* Prominent Cylindrical Master Prime Lens Barrel */}
      <group position={[0, 0, 0.72]} scale={0.56}>
        <mesh geometry={nodes.CinemaLensBarrel_1.geometry} material={materials.MachinedLensBarrel} />
        <mesh geometry={nodes.CinemaLensBarrel_2.geometry} material={materials.BurntCopperAnodized} />
        <mesh geometry={nodes.CinemaLensBarrel_3.geometry} material={materials.BrushedStainlessSteel} />
      </group>

      {/* Mechanical 0.8-MOD Zoom / Iris Gear Ring */}
      <mesh
        ref={zoomGearRef}
        geometry={nodes.ZoomRingGear.geometry}
        material={materials.BrushedStainlessSteel}
        position={[0, 0, 0.54]}
        scale={0.435}
      />

      {/* Mechanical 0.8-MOD Follow-Focus Gear Ring */}
      <mesh
        ref={focusGearRef}
        geometry={nodes.FocusRingGear.geometry}
        material={materials.BrushedStainlessSteel}
        position={[0, 0, 1.04]}
        scale={0.496}
      />

      {/* Telescoping Front Barrel, Stepped Ø114mm Hood, 11-Blade Iris & Curved Front Objective Glass */}
      <group ref={extensionGroupRef}>
        <group position={[0, 0, 1.385]} scale={0.509}>
          <mesh geometry={nodes.LensExtensionTube_1.geometry} material={materials.MachinedLensBarrel} />
          <mesh geometry={nodes.LensExtensionTube_2.geometry} material={materials.BurntCopperAnodized} />
        </group>

        <mesh
          ref={irisRef}
          geometry={nodes.IrisDiaphragm.geometry}
          material={materials.AnodizedCameraBody}
          position={[0.005, 0.002, 1.261]}
          scale={0.409}
        />

        <mesh
          geometry={nodes.FrontLensGlass.geometry}
          material={materials.MultiCoatedLensGlass}
          position={[0, 0, 1.256]}
          scale={0.418}
        />
      </group>

      {/* CNC Cheeseplate Top Handle */}
      <group position={[0, 0.769, -0.412]} scale={0.642}>
        <mesh geometry={nodes.TopHandle_1.geometry} material={materials.AnodizedCameraBody} />
        <mesh geometry={nodes.TopHandle_2.geometry} material={materials.BrushedStainlessSteel} />
      </group>

      {/* 5" Director's Monitor + Side OLED Electronic Viewfinder & Rubber Eyecup */}
      <group position={[-0.197, 0.95, -0.083]} scale={0.671}>
        <mesh geometry={nodes.CinemaMonitorEVF_1.geometry} material={materials.MachinedLensBarrel} />
        <mesh geometry={nodes.CinemaMonitorEVF_2.geometry} material={materials.AnodizedCameraBody} />
        <mesh geometry={nodes.CinemaMonitorEVF_3.geometry} material={materials.MonitorScreenGlass} />
        <mesh geometry={nodes.CinemaMonitorEVF_4.geometry} material={materials.CinemaRubberGrip} />
      </group>

      {/* Top Rotary Shutter/ISO Controls & Burnt-Copper Record Trigger */}
      <group position={[-0.045, 0.422, -0.409]} scale={0.455}>
        <mesh geometry={nodes.TopControlsDials_1.geometry} material={materials.BrushedStainlessSteel} />
        <mesh geometry={nodes.TopControlsDials_2.geometry} material={materials.BurntCopperAnodized} />
      </group>

      {/* Operator Side 12G-SDI BNC, LEMO Connectors & Right ARRI Rosette */}
      <group position={[-0.005, 0.04, -0.285]} scale={0.557}>
        <mesh geometry={nodes.SideConnectorsPlate_1.geometry} material={materials.MachinedLensBarrel} />
        <mesh geometry={nodes.SideConnectorsPlate_2.geometry} material={materials.BrushedStainlessSteel} />
      </group>
    </group>
  );
}

useGLTF.preload("/models/studio-cinema-camera.glb");
