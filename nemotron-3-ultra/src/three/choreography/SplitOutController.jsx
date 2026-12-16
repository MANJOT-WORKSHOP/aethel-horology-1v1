/**
 * AETHEL HOROLOGY — Split-Out Controller
 * THREE distinct, physically smooth split-out animations:
 * 1. Axial Exploded Split-Out (Chapter 2)
 * 2. Radial Sub-Assembly Burst (Chapter 3)
 * 3. Architectural Half-Cutaway / Micro-Peel (Configurator & Hover)
 * All damped with frame-rate-independent exponential smoothing
 */

import * as THREE from 'three';
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Euler, Quaternion, Matrix4 } from 'three';
import { useHorologyStore } from '../../store/useHorologyStore.js';

/**
 * Split-out controller hook - manages all split animations
 */
export function useSplitOutController() {
  const {
    splitMode,
    explodeAmount,
    radialBurstAmount,
    cutawayAmount,
    chapterProgress,
    currentChapter,
    hoveredPart,
    isCanvasHovered,
  } = useHorologyStore();

  // Layer split amounts (0-1 for each of 7 layers)
  const layerSplits = useMemo(() => {
    const splits = new Array(7).fill(0);
    
    if (splitMode === 'axial') {
      // Axial: all layers separate along Z with stagger
      const stagger = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
      splits.forEach((_, i) => {
        splits[i] = THREE.MathUtils.clamp(explodeAmount + stagger[i], 0, 1);
      });
    } else if (splitMode === 'radial') {
      // Radial: layers 3-5 (movement) burst outward
      const burstAmount = radialBurstAmount;
      splits[0] = 0; // Plinth stays
      splits[1] = burstAmount * 0.3; // Caseback slight
      splits[2] = burstAmount * 0.6; // Mainplate
      splits[3] = burstAmount;       // Gear train - full burst
      splits[4] = burstAmount;       // Escapement - full burst
      splits[5] = burstAmount * 0.5; // Dial - half
      splits[6] = burstAmount * 0.2; // Bezel - minimal
    } else if (splitMode === 'cutaway') {
      // Cutaway: top layers (5,6) peel back
      const peel = cutawayAmount;
      splits[0] = 0;
      splits[1] = 0;
      splits[2] = 0;
      splits[3] = 0;
      splits[4] = peel * 0.3; // Skeleton bridge fades
      splits[5] = peel;        // Dial peels
      splits[6] = peel;        // Bezel/sapphire peels
    }
    
    return splits;
  }, [splitMode, explodeAmount, radialBurstAmount, cutawayAmount]);

  // Layer positions for radial burst
  const radialVectors = useMemo(() => [
    new Vector3(0, 0, 0),      // 0: Plinth - center
    new Vector3(0, 0, -10),    // 1: Caseback - back
    new Vector3(-15, 5, 0),    // 2: Mainplate - left-up
    new Vector3(20, 0, 0),     // 3: Gear train - right
    new Vector3(30, 10, 0),    // 4: Escapement - far right-up
    new Vector3(0, -20, 0),    // 5: Dial - down
    new Vector3(0, 0, 15),     // 6: Bezel - forward
  ], []);

  // Cutaway peel transforms
  const cutawayTransforms = useMemo(() => [
    { position: new Vector3(0, 0, 0), rotation: new Euler(0, 0, 0) },
    { position: new Vector3(0, 0, -5), rotation: new Euler(0, 0, 0) },
    { position: new Vector3(0, 0, 0), rotation: new Euler(0, 0, 0) },
    { position: new Vector3(0, 0, 0), rotation: new Euler(0, 0, 0) },
    { position: new Vector3(0, 0, 0), rotation: new Euler(0, 0, 0) },
    { position: new Vector3(0, 15, -10), rotation: new Euler(-Math.PI / 6, 0, 0) }, // Dial lifts and tilts
    { position: new Vector3(0, 5, 20), rotation: new Euler(-Math.PI / 4.5, 0, 0) }, // Bezel/sapphire peels 28°
  ], []);

  return {
    layerSplits,
    radialVectors,
    cutawayTransforms,
    splitMode,
  };
}

/**
 * Apply split transform to a layer group
 * @param {Object} params - Transform parameters
 * @returns {Object} Transform props for Three.js group
 */
export function getSplitTransform({ 
  layerIndex, 
  layerSplits, 
  radialVectors, 
  cutawayTransforms,
  splitMode,
  basePosition = new Vector3(0, 0, 0),
}) {
  const split = layerSplits[layerIndex] || 0;
  
  if (split === 0) {
    return { position: basePosition, rotation: new Euler(0, 0, 0), scale: 1 };
  }

  let position = basePosition.clone();
  let rotation = new Euler(0, 0, 0);
  let scale = 1;

  if (splitMode === 'axial') {
    // Axial separation along Z with stagger
    position.z += split * 30;
    rotation.y += split * 0.1;
  } else if (splitMode === 'radial') {
    // Radial burst along predefined vectors
    const vector = radialVectors[layerIndex] || new Vector3();
    position.addScaledVector(vector, split);
    scale = 1 + split * 0.1; // Slight scale up
  } else if (splitMode === 'cutaway') {
    // Cutaway peel
    const cutaway = cutawayTransforms[layerIndex];
    if (cutaway) {
      position.addScaledVector(cutaway.position, split);
      rotation.x = THREE.MathUtils.lerp(0, cutaway.rotation.x, split);
      rotation.y = THREE.MathUtils.lerp(0, cutaway.rotation.y, split);
      rotation.z = THREE.MathUtils.lerp(0, cutaway.rotation.z, split);
    }
  }

  return { position, rotation, scale };
}

/**
 * Hero hover micro-split effect
 * Gentle "breathing" lift of sapphire crystal & bezel (+0.08 units)
 * Brief 2.5x gear acceleration pulse
 */
export function useHeroHoverSplit() {
  const { isCanvasHovered, explodeAmount } = useHorologyStore();
  const hoverAmount = useRef(0);
  const pulseAmount = useRef(0);
  const lastHoverTime = useRef(0);

  useFrame((state, delta) => {
    const targetHover = isCanvasHovered ? 1 : 0;
    const damping = 0.02;
    
    // Smooth hover interpolation
    hoverAmount.current += (targetHover - hoverAmount.current) * (1 - Math.exp(-damping * 60 * delta));
    
    // Trigger pulse on hover enter
    if (isCanvasHovered && !hoverAmount.current > 0.9 && Date.now() - lastHoverTime.current > 2000) {
      pulseAmount.current = 1;
      lastHoverTime.current = Date.now();
    }
    
    // Decay pulse
    pulseAmount.current *= 0.98;
  });

  return {
    hoverLift: hoverAmount.current * 0.08, // Max 0.08 units lift
    gearPulse: 1 + pulseAmount.current * 1.5, // 1x to 2.5x speed
  };
}

/**
 * Split-out controller component for integration
 */
export function SplitOutController({ children }) {
  const {
    layerSplits,
    radialVectors,
    cutawayTransforms,
    splitMode,
  } = useSplitOutController();

  // Provide split data via context or return children with props
  return (
    <group name="split-out-controller" userData={{ layerSplits, radialVectors, cutawayTransforms, splitMode }}>
      {children}
    </group>
  );
}

export default useSplitOutController;