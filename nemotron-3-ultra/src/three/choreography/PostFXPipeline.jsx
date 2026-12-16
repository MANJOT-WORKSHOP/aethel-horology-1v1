/**
 * AETHEL HOROLOGY — Post-Processing Pipeline
 * @react-three/postprocessing EffectComposer with selective Bloom, Vignette, and ACESFilmic ToneMapping
 */

import * as THREE from 'three';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useMemo } from 'react';

export function PostFXPipeline(params = {}) {
  const {
    edition = 0,
    enabled = true,
  } = params;

  const bloomSettings = useMemo(() => {
    if (edition === 1) {
      return { luminanceThreshold: 0.85, luminanceSmoothing: 0.025, intensity: 0.35 };
    }
    if (edition === 2) {
      return { luminanceThreshold: 0.78, luminanceSmoothing: 0.02, intensity: 0.5 };
    }
    return { luminanceThreshold: 0.82, luminanceSmoothing: 0.02, intensity: 0.4 };
  }, [edition]);

  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
      <Bloom
        luminanceThreshold={bloomSettings.luminanceThreshold}
        luminanceSmoothing={bloomSettings.luminanceSmoothing}
        intensity={bloomSettings.intensity}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.15} darkness={0.45} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export function MinimalPostFX() {
  return (
    <EffectComposer multisampling={0}>
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export default PostFXPipeline;
