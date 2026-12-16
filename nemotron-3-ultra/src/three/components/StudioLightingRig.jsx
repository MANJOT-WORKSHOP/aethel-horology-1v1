/**
 * AETHEL HOROLOGY — Studio Lighting Rig
 * Procedural Drei Environment with positioned Lightformer softboxes
 * Single shadow-casting key spotlight + warm rim accent + subtle ContactShadows
 */

import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { useMemo } from 'react';

/**
 * Studio lighting rig with procedural environment and lightformers
 * @param {Object} params - Lighting parameters
 * @returns {React.ReactElement}
 */
export function StudioLightingRig(params = {}) {
  const {
    edition = 0,
    intensity = 1.0,
    environmentResolution = 256,
    shadowMapSize = 1024,
  } = params;

  // Edition-specific lighting colors
  const editionLighting = useMemo(() => {
    if (edition === 1) {
      // Heritage Brass - warmer
      return {
        keyColor: 0xfff8e7,
        keyIntensity: 1.2 * intensity,
        rimColor: 0xc9a86a,
        rimIntensity: 0.8 * intensity,
        fillColor: 0xffeedd,
        fillIntensity: 0.3 * intensity,
        backgroundColor: 0x0d0d0d,
      };
    } else if (edition === 2) {
      // Skeleton Ice - cooler
      return {
        keyColor: 0xe8f0ff,
        keyIntensity: 1.1 * intensity,
        rimColor: 0x88aaff,
        rimIntensity: 0.9 * intensity,
        fillColor: 0xddf0ff,
        fillIntensity: 0.25 * intensity,
        backgroundColor: 0x07080b,
      };
    }
    // Calibre-01 Obsidian - neutral/cool
    return {
      keyColor: 0xf5f0e8,
      keyIntensity: 1.0 * intensity,
      rimColor: 0xc9a86a,
      rimIntensity: 0.7 * intensity,
      fillColor: 0xe8e0d0,
      fillIntensity: 0.3 * intensity,
      backgroundColor: 0x07080b,
    };
  }, [edition, intensity]);

  return (
    <>
      {/* Procedural Studio Environment */}
      <Environment
        resolution={environmentResolution}
        frames={1}
        background={false}
        ground={false}
      >
        {/* Warm Key Light Strip (top-left) - Main illumination */}
        <Lightformer
          form="rect"
          position={[8, 12, 6]}
          target={[0, 2, 0]}
          color={editionLighting.keyColor}
          intensity={editionLighting.keyIntensity}
          scale={[4, 0.5, 1]}
          rotation={[-Math.PI / 4, -Math.PI / 6, 0]}
        />
        
        {/* Cool Rim Light Strip (top-right) - Edge definition */}
        <Lightformer
          form="rect"
          position={[-8, 10, -6]}
          target={[0, 2, 0]}
          color={editionLighting.rimColor}
          intensity={editionLighting.rimIntensity}
          scale={[3, 0.3, 1]}
          rotation={[-Math.PI / 3, Math.PI / 4, 0]}
        />
        
        {/* Overhead Architectural Diffuser (top) - Soft fill */}
        <Lightformer
          form="circle"
          position={[0, 15, 0]}
          target={[0, 0, 0]}
          color={editionLighting.fillColor}
          intensity={editionLighting.fillIntensity}
          scale={[6, 6, 6]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        
        {/* Obsidian Floor Bounce (bottom) - Subtle reflection */}
        <Lightformer
          form="rect"
          position={[0, -8, 0]}
          target={[0, 0, 0]}
          color={editionLighting.backgroundColor}
          intensity={0.15 * intensity}
          scale={[10, 10, 10]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Key Spotlight with Shadows */}
      <spotLight
        position={[5, 18, 12]}
        color={editionLighting.keyColor}
        intensity={editionLighting.keyIntensity * 120}
        angle={Math.PI / 4}
        penumbra={0.5}
        decay={1.5}
        distance={90}
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
      />

      {/* Warm Rim Accent Light */}
      <spotLight
        position={[-10, 12, -10]}
        color={editionLighting.rimColor}
        intensity={editionLighting.rimIntensity * 80}
        angle={Math.PI / 3}
        penumbra={0.8}
        decay={2}
        distance={80}
      />

      {/* Subtle Ambient Fill */}
      <ambientLight intensity={0.35 * intensity} color={editionLighting.fillColor} />
    </>
  );
}

/**
 * Minimal lighting for low-VRAM mode
 */
export function MinimalLightingRig(params = {}) {
  const { intensity = 1.0 } = params;

  return (
    <>
      <Environment
        resolution={128}
        frames={1}
        background={false}
      >
        <Lightformer
          form="rect"
          position={[5, 10, 5]}
          target={[0, 2, 0]}
          color={0xf5f0e8}
          intensity={intensity}
          scale={[4, 2, 2]}
        />
        <Lightformer
          form="circle"
          position={[0, 12, 0]}
          target={[0, 0, 0]}
          color={0xe8e0d0}
          intensity={intensity * 0.3}
          scale={[5, 5, 5]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}

export default StudioLightingRig;