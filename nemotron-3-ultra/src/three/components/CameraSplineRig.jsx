/**
 * AETHEL HOROLOGY — Camera Spline Rig
 * Smooth CatmullRomCurve3 camera path + lookAt target interpolation
 * Across all 6 scroll chapters, blended with subtle pointer parallax
 * Disabled cleanly when OrbitControls takes over in Chapter 5
 */

import * as THREE from 'three';
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, Vector3, Quaternion } from 'three';
import { useHorologyStore } from '../../store/useHorologyStore.js';

/**
 * Camera spline rig component
 * @param {Object} params - Camera parameters
 * @returns {React.ReactElement}
 */
export function CameraSplineRig(params = {}) {
  const {
    enabled = true,
    scrollProgress = 0,
    chapter = 0,
    pointer = { x: 0, y: 0 },
    reducedMotion = false,
    orbitControlsActive = false,
  } = params;

  const { scrollProgress: storeScrollProgress, currentChapter } = useHorologyStore();
  
  // Use store values if not provided
  const progress = scrollProgress || storeScrollProgress;
  const activeChapter = chapter !== undefined ? chapter : currentChapter;

  // Camera spline points for each chapter
  const splinePoints = useMemo(() => [
    // Chapter 0: Hero - Front 3/4 view, slightly elevated
    new Vector3(0, 8, 45),
    new Vector3(10, 6, 40),
    
    // Chapter 1: Axial Split - Pull back and up
    new Vector3(15, 12, 55),
    new Vector3(20, 15, 60),
    
    // Chapter 2: Radial Burst - Close macro inside movement
    new Vector3(25, 8, 30),
    new Vector3(28, 5, 15),
    new Vector3(30, 3, 5),
    
    // Chapter 3: Editions - Rotating around clock
    new Vector3(35, 10, 0),
    new Vector3(40, 8, -10),
    new Vector3(40, 8, -25),
    
    // Chapter 4: Configurator - OrbitControls takes over, but we provide base position
    new Vector3(30, 12, 25),
    
    // Chapter 5: Specs - Front view, slightly low
    new Vector3(0, 5, 50),
  ], []);

  // Look-at targets for each chapter
  const lookAtTargets = useMemo(() => [
    new Vector3(0, 2, 0),      // Hero - center of clock
    new Vector3(0, 3, 0),      // Axial - slightly up to see split
    new Vector3(28, 0, 0),     // Radial - focus on escapement
    new Vector3(0, 1, 0),      // Editions - center
    new Vector3(0, 2, 0),      // Configurator - center (OrbitControls)
    new Vector3(0, 0, 0),      // Specs - center
  ], []);

  // Create Catmull-Rom spline
  const spline = useMemo(() => {
    const curve = new CatmullRomCurve3(splinePoints, false, 'centripetal', 0.5);
    return curve;
  }, [splinePoints]);

  const cameraRef = useRef(null);
  const targetRef = useRef(new Vector3());
  const currentPosRef = useRef(new Vector3());
  const currentTargetRef = useRef(new Vector3());

  // Update camera position on each frame
  useFrame((state, delta) => {
    if (!enabled || reducedMotion) return;

    const camera = state.camera;
    const dt = Math.min(delta, 0.05);
    
    // Don't fight OrbitControls in Chapter 4 (index 4)
    if (orbitControlsActive && activeChapter === 4) {
      return;
    }

    // Map global scroll progress (0-1) to spline parameter (0-1)
    // Each chapter takes ~1/6 of the scroll
    const chapterProgress = (progress - activeChapter / 6) * 6;
    const clampedChapterProgress = THREE.MathUtils.clamp(chapterProgress, 0, 1);
    
    // Global spline parameter
    const splineParam = THREE.MathUtils.clamp(progress, 0, 1);

    // Get position on spline
    const targetPos = new Vector3();
    spline.getPointAt(splineParam, targetPos);

    // Get look-at target (interpolate between chapter targets)
    const targetChapter = Math.min(activeChapter, lookAtTargets.length - 2);
    const nextChapter = Math.min(targetChapter + 1, lookAtTargets.length - 1);
    const target = lookAtTargets[targetChapter].clone().lerp(
      lookAtTargets[nextChapter],
      clampedChapterProgress
    );

    // Add subtle pointer parallax (disabled during OrbitControls)
    if (!orbitControlsActive) {
      target.x += pointer.x * 0.5;
      target.y += pointer.y * 0.3;
    }

    // Smooth interpolation (exponential damping)
    const damping = 0.05;
    currentPosRef.current.lerp(targetPos, 1 - Math.exp(-damping * 60 * dt));
    currentTargetRef.current.lerp(target, 1 - Math.exp(-damping * 60 * dt));

    camera.position.copy(currentPosRef.current);
    camera.lookAt(currentTargetRef.current);
  });

  return (
    <group ref={cameraRef} name="camera-rig">
      {/* Camera is controlled by R3F's useFrame */}
    </group>
  );
}

/**
 * Camera controller hook for external use
 */
export function useCameraSpline() {
  const { scrollProgress, currentChapter } = useHorologyStore();
  const splineRef = useRef(null);
  const targetRef = useRef(new Vector3());

  const splinePoints = useMemo(() => [
    new Vector3(0, 8, 45),
    new Vector3(10, 6, 40),
    new Vector3(15, 12, 55),
    new Vector3(20, 15, 60),
    new Vector3(25, 8, 30),
    new Vector3(28, 5, 15),
    new Vector3(30, 3, 5),
    new Vector3(35, 10, 0),
    new Vector3(40, 8, -10),
    new Vector3(40, 8, -25),
    new Vector3(30, 12, 25),
    new Vector3(0, 5, 50),
  ], []);

  const spline = useMemo(() => {
    return new CatmullRomCurve3(splinePoints, false, 'centripetal', 0.5);
  }, [splinePoints]);

  const getCameraState = (progress, pointer = { x: 0, y: 0 }) => {
    const pos = new Vector3();
    spline.getPointAt(THREE.MathUtils.clamp(progress, 0, 1), pos);
    
    const chapter = Math.min(Math.floor(progress * 6), 5);
    const chapterProgress = (progress - chapter / 6) * 6;
    const targetChapter = Math.min(chapter, 5);
    const nextChapter = Math.min(targetChapter + 1, 5);
    
    const lookAtTargets = [
      new Vector3(0, 2, 0),
      new Vector3(0, 3, 0),
      new Vector3(28, 0, 0),
      new Vector3(0, 1, 0),
      new Vector3(0, 2, 0),
      new Vector3(0, 0, 0),
    ];
    
    const target = lookAtTargets[targetChapter].clone().lerp(
      lookAtTargets[nextChapter],
      THREE.MathUtils.clamp(chapterProgress, 0, 1)
    );
    
    target.x += pointer.x * 0.5;
    target.y += pointer.y * 0.3;

    return { position: pos, target };
  };

  return { spline, getCameraState };
}

export default CameraSplineRig;