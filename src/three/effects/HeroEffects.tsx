import { useRef, type ComponentRef, type MutableRefObject, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";

import type { SceneSignals } from "../HeroScene";
import { smoothRange } from "../objects/sceneMath";

/* ==========================================================================
   HERO EFFECTS — mipmap bloom + soft vignette, HIGH tier only.
   Loaded as its own lazy chunk so medium/low devices never download the
   postprocessing library. Bloom intensity follows the Beat 4 warm flare
   (0.4 → 0.9 → 0.0 in the storyboard; kept subtler here for legibility).
   ========================================================================== */

interface HeroEffectsProps {
  signals: MutableRefObject<SceneSignals>;
}

export default function HeroEffects({ signals }: HeroEffectsProps) {
  // wrapEffect types the ref as the effect constructor; we hold the instance.
  const bloomRef = useRef<InstanceType<ComponentRef<typeof Bloom>>>(null);

  useFrame(() => {
    const bloom = bloomRef.current;
    if (!bloom) return;
    const { progress } = signals.current;
    const flare = smoothRange(progress, 0.74, 0.86) * (1 - smoothRange(progress, 0.92, 1));
    bloom.intensity = 0.45 + 0.45 * flare;
  });

  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <Bloom
        ref={bloomRef as unknown as Ref<ComponentRef<typeof Bloom>>}
        mipmapBlur
        intensity={0.45}
        luminanceThreshold={0.62}
        luminanceSmoothing={0.2}
        radius={0.72}
      />
      <Vignette eskil={false} offset={0.28} darkness={0.7} />
    </EffectComposer>
  );
}
