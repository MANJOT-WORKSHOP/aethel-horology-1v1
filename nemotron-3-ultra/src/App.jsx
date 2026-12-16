/**
 * AETHEL HOROLOGY — Main Application
 * Six full-viewport scroll chapters with fixed WebGL canvas background
 */

import * as THREE from 'three';
import { useEffect, useRef, useMemo } from 'react';
import { CanvasScene } from './three/components/CanvasScene.jsx';
import { initScrollOrchestrator, createChapterTrigger } from './scroll/ScrollOrchestrator.js';
import { useHorologyStore } from './store/useHorologyStore.js';
import { useScrollProgress, useCurrentChapter, useChapterProgress, useSplitMode, useExplodeAmount, useClockEdition, useTimeMode, useSoundEnabled, useXrayScan, useReducedMotion, useHoveredPart, useIsLoading, useToasts, useCommissionModal, useCommissionDraft } from './store/useHorologyStore.js';
import './styles/index.css';

// Lazy load UI components
const Navbar = lazy(() => import('./ui/Navbar.jsx').then(m => ({ default: m.Navbar })));
const HeroSection = lazy(() => import('./ui/HeroSection.jsx').then(m => ({ default: m.HeroSection })));
const AnatomySection = lazy(() => import('./ui/AnatomySection.jsx').then(m => ({ default: m.AnatomySection })));
const EscapementSection = lazy(() => import('./ui/EscapementSection.jsx').then(m => ({ default: m.EscapementSection })));
const CollectionSection = lazy(() => import('./ui/CollectionSection.jsx').then(m => ({ default: m.CollectionSection })));
const ConfiguratorSection = lazy(() => import('./ui/ConfiguratorSection.jsx').then(m => ({ default: m.ConfiguratorSection })));
const FooterSection = lazy(() => import('./ui/FooterSection.jsx').then(m => ({ default: m.FooterSection })));
const PartTelemetryCard = lazy(() => import('./ui/PartTelemetryCard.jsx').then(m => ({ default: m.PartTelemetryCard })));
const CommissionModal = lazy(() => import('./ui/CommissionModal.jsx').then(m => ({ default: m.CommissionModal })));
const ToastContainer = lazy(() => import('./ui/ToastContainer.jsx').then(m => ({ default: m.ToastContainer })));
const CustomCursor = lazy(() => import('./ui/CustomCursor.jsx').then(m => ({ default: m.CustomCursor })));
const Preloader = lazy(() => import('./ui/Preloader.jsx').then(m => ({ default: m.Preloader })));

// Lazy import
import { lazy, Suspense } from 'react';

/**
 * Scroll progress indicator component
 */
function ProgressRail() {
  const progress = useScrollProgress();
  const chapter = useCurrentChapter();
  const chapterProg = useChapterProgress();

  return (
    <div className="progress-rail" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div 
        className="progress-rail-fill" 
        style={{ transform: `scaleX(${progress})` }} 
      />
      <div className="progress-rail-chapters">
        {[0,1,2,3,4,5].map(i => (
          <div 
            key={i} 
            className="progress-chapter-marker"
            style={{ 
              opacity: chapter === i ? 1 : 0.3,
              transform: `scaleX(${chapter === i ? chapterProg : (chapter > i ? 1 : 0)})`,
              transformOrigin: 'left'
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Main App Component
 */
export function App() {
  const {
    isLoading,
    setLoading,
    setReducedMotion,
    setScrollProgress,
    setSoundEnabled,
    initAudioContext,
  } = useHorologyStore();

  const scrollOrchestratorRef = useRef(null);
  const reducedMotionQuery = useRef(null);

  // Initialize scroll orchestrator and audio
  useEffect(() => {
    // Check reduced motion preference
    reducedMotionQuery.current = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(reducedMotionQuery.current.matches);

    const handleChange = (e) => setReducedMotion(e.matches);
    reducedMotionQuery.current.addEventListener('change', handleChange);

    // Initialize scroll orchestrator
    const orchestrator = initScrollOrchestrator({
      lerp: 0.08,
      smoothWheel: true,
    });
    scrollOrchestratorRef.current = orchestrator;

    // Initialize audio context on first user interaction
    const handleUserInteraction = () => {
      initAudioContext();
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);

    // Hide loader after initial assets
    const timer = setTimeout(() => setLoading(false), 600);

    return () => {
      reducedMotionQuery.current?.removeEventListener('change', handleChange);
      orchestrator?.destroy();
      clearTimeout(timer);
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
  }, [setReducedMotion, setLoading, initAudioContext]);

  // Scroll-triggered chapter animations
  useEffect(() => {
    const store = useHorologyStore.getState();
    const triggers = [
      // Chapter 0: Hero (0-0.17)
      createChapterTrigger({
        chapter: 0,
        start: 0,
        end: 1,
        onEnter: () => {
          store.setSplitMode('assembled');
          store.setExplodeAmount(0);
          store.setRadialBurstAmount(0);
        },
      }),
      // Chapter 1: Axial Split (0.17-0.33)
      createChapterTrigger({
        chapter: 1,
        start: 0,
        end: 1,
        onUpdate: (progress) => {
          store.setSplitMode('axial');
          store.setExplodeAmount(progress);
        },
      }),
      // Chapter 2: Radial Burst (0.33-0.5)
      createChapterTrigger({
        chapter: 2,
        start: 0,
        end: 1,
        onUpdate: (progress) => {
          store.setSplitMode('radial');
          store.setRadialBurstAmount(progress);
        },
      }),
      // Chapter 3: Editions (0.5-0.72)
      createChapterTrigger({
        chapter: 3,
        start: 0,
        end: 1,
        onEnter: () => {
          store.setSplitMode('assembled');
          store.setExplodeAmount(0);
          store.setRadialBurstAmount(0);
        },
      }),
      // Chapter 4: Configurator (0.72-0.88)
      createChapterTrigger({
        chapter: 4,
        start: 0,
        end: 1,
      }),
      // Chapter 5: Specs (0.88-1.0)
      createChapterTrigger({
        chapter: 5,
        start: 0,
        end: 1,
      }),
    ];

    return () => {
      triggers.forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="app">
      {/* Preloader */}
      <Suspense fallback={<div className="loading-screen"><Preloader /></div>}>
        <Preloader />
      </Suspense>

      {/* Fixed WebGL Canvas */}
      <CanvasScene 
        onCreated={({ gl }) => {
          // Expose metrics for debugging
          window.__AETHEL_METRICS__ = {
            getDrawCalls: () => gl.info?.render?.calls || 0,
            getTriangles: () => gl.info?.render?.triangles || 0,
            getGeometries: () => gl.info?.memory?.geometries || 0,
            getTextures: () => gl.info?.memory?.textures || 0,
          };
        }}
      />

      {/* Scroll Content Overlays */}
      <div className="scroll-content">
        {/* Progress Rail */}
        <ProgressRail />

        {/* Navigation */}
        <Navbar />

        {/* Six Scroll Chapters */}
        <main className="chapters">
          {/* Chapter 0: Hero */}
          <section className="chapter chapter-hero" data-chapter="0">
            <div className="chapter-inner">
              <Suspense fallback={<div className="loading-placeholder">Loading Hero...</div>}>
                <HeroSection />
              </Suspense>
            </div>
          </section>

          {/* Chapter 1: Axial Split-Out */}
          <section className="chapter chapter-anatomy" data-chapter="1">
            <div className="chapter-inner">
              <Suspense fallback={<div className="loading-placeholder">Loading Anatomy...</div>}>
                <AnatomySection />
              </Suspense>
            </div>
          </section>

          {/* Chapter 2: Radial Burst */}
          <section className="chapter chapter-escapement" data-chapter="2">
            <div className="chapter-inner">
              <Suspense fallback={<div className="loading-placeholder">Loading Escapement...</div>}>
                <EscapementSection />
              </Suspense>
            </div>
          </section>

          {/* Chapter 3: Editions Showcase */}
          <section className="chapter chapter-editions" data-chapter="3">
            <div className="chapter-inner">
              <Suspense fallback={<div className="loading-placeholder">Loading Editions...</div>}>
                <CollectionSection />
              </Suspense>
            </div>
          </section>

          {/* Chapter 4: Interactive Atelier Configurator */}
          <section className="chapter chapter-configurator" data-chapter="4">
            <div className="chapter-inner">
              <Suspense fallback={<div className="loading-placeholder">Loading Configurator...</div>}>
                <ConfiguratorSection />
              </Suspense>
            </div>
          </section>

          {/* Chapter 5: Specifications & Commission */}
          <section className="chapter chapter-specs" data-chapter="5">
            <div className="chapter-inner">
              <Suspense fallback={<div className="loading-placeholder">Loading Specifications...</div>}>
                <FooterSection />
              </Suspense>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-inner">
            <div className="footer-brand">
              AETHEL <span>HOROLOGY</span>
            </div>
            <nav className="footer-links">
              <a href="#" className="footer-link">Privacy</a>
              <a href="#" className="footer-link">Terms</a>
              <a href="#" className="footer-link">Contact</a>
            </nav>
            <p className="footer-copyright">
              Private education-only build. No third-party assets. All geometry, textures, and audio procedurally generated.
            </p>
          </div>
        </footer>
      </div>

      {/* UI Overlays */}
      <Suspense fallback={null}>
        <PartTelemetryCard />
      </Suspense>

      <Suspense fallback={null}>
        <CommissionModal />
      </Suspense>

      <Suspense fallback={null}>
        <ToastContainer />
      </Suspense>

      <Suspense fallback={null}>
        <CustomCursor />
      </Suspense>
    </div>
  );
}

export default App;