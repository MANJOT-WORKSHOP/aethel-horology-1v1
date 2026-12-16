/**
 * AETHEL HOROLOGY — Main Canvas Scene
 * Combines MasterClockAssembly, StudioLightingRig, PostFXPipeline, CameraSplineRig, DustMotes
 * Fixed background WebGL canvas with scroll-driven choreography
 */

import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { useMemo, useRef, Suspense } from 'react';
import { MasterClockAssembly } from './MasterClockAssembly.jsx';
import { StudioLightingRig } from './StudioLightingRig.jsx';
import { PostFXPipeline } from '../choreography/PostFXPipeline.jsx';
import { CameraSplineRig } from './CameraSplineRig.jsx';
import { DustMotes } from './DustMotes.jsx';
import { SplitOutController, useHeroHoverSplit } from '../choreography/SplitOutController.jsx';
import { useHorologyStore } from '../../store/useHorologyStore.js';

const ClockAssembly = MasterClockAssembly;
const LightingRig = StudioLightingRig;
const PostFX = PostFXPipeline;
const CameraRig = CameraSplineRig;
const Dust = DustMotes;

/**
 * Main scene content inside Canvas
 */
export function SceneContent() {
  const {
    clockEdition,
    splitMode,
    explodeAmount,
    radialBurstAmount,
    cutawayAmount,
    timeMode,
    xrayScan,
    hoverSplit,
    isCanvasHovered,
    soundEnabled,
    currentChapter,
    chapterProgress,
    scrollProgress,
  } = useHorologyStore();

  const { hoverLift, gearPulse } = useHeroHoverSplit();
  const pointerRef = useRef({ x: 0, y: 0 });
  const orbitRef = useRef(null);

  // Handle pointer movement for parallax
  useFrame((state, delta) => {
    const { mouse } = state;
    pointerRef.current.x = mouse.x * 0.5;
    pointerRef.current.y = -mouse.y * 0.5;
  });

  // Enable OrbitControls only in Chapter 4 (Configurator)
  const orbitEnabled = currentChapter === 4;

  return (
    <>
      {/* Studio Lighting */}
      <Suspense fallback={null}>
        <LightingRig edition={clockEdition} intensity={1.0} />
      </Suspense>

      {/* Master Clock Assembly */}
      <SplitOutController>
        <Suspense fallback={null}>
          <ClockAssembly
            edition={clockEdition}
            splitMode={splitMode}
            explodeAmount={explodeAmount}
            radialBurstAmount={radialBurstAmount}
            cutawayAmount={cutawayAmount}
            timeMode={timeMode}
            hoverSplit={hoverSplit}
            gearPulse={gearPulse}
          />
        </Suspense>
      </SplitOutController>

      {/* Dust Motes */}
      <Suspense fallback={null}>
        <Dust 
          enabled={true} 
          particleCount={300}
          lightDirection={[0.5, 1, 0.3]}
          lightIntensity={1.0}
        />
      </Suspense>

      {/* Camera Spline Rig */}
      <Suspense fallback={null}>
        <CameraRig
          enabled={true}
          scrollProgress={scrollProgress}
          chapter={currentChapter}
          pointer={pointerRef.current}
          reducedMotion={false}
          orbitControlsActive={orbitEnabled}
        />
      </Suspense>

      {/* OrbitControls for Chapter 4 */}
      {orbitEnabled && (
        <OrbitControls
          ref={orbitRef}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={20}
          maxDistance={100}
          minPolarAngle={0.1}
          maxPolarAngle={Math.PI - 0.1}
          target={[0, 2, 0]}
        />
      )}

      {/* Post-Processing Pipeline */}
      <Suspense fallback={null}>
        <PostFX
          edition={clockEdition}
          scrollVelocity={0} // Will be updated via store
          reducedMotion={false}
          enabled={true}
        />
      </Suspense>

      {/* Contact Shadows (baked once for 60 FPS on 4GB VRAM) */}
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.18}
        scale={20}
        blur={2}
        far={20}
        frames={1}
        resolution={256}
        color={0x07080b}
      />
    </>
  );
}

/**
 * Main Canvas Component
 * Fixed background WebGL canvas with optimized settings
 */
export function CanvasScene({ 
  fallback = null,
  onCreated = () => {},
}) {
  const { reducedMotion, isLoading, currentChapter } = useHorologyStore();
  const canvasRef = useRef(null);
  const glRef = useRef(null);

  const dpr = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    return isMobile ? [1, 1.25] : [1, 1.5];
  }, []);

  return (
    <div
      className="canvas-layer"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: currentChapter === 4 ? 'auto' : 'none',
      }}
    >
      <Canvas
        ref={canvasRef}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
          alpha: true,
          stencil: false,
          depth: true,
        }}
        camera={{
          position: [0, 8, 45],
          fov: 45,
          near: 0.1,
          far: 200,
        }}
        shadows
        dpr={dpr}
        onCreated={({ gl }) => {
          glRef.current = gl;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.15;
          gl.shadowMap.type = THREE.PCFShadowMap;
          gl.shadowMap.autoUpdate = true;
          onCreated({ gl });
        }}
      >
        <color attach="background" args={[0x07080b]} />
        <fog attach="fog" args={[0x07080b, 15, 110]} />
        <SceneContent />
      </Canvas>
    </div>
  );
}

export default CanvasScene;