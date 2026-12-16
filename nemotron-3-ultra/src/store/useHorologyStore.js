/**
 * AETHEL HOROLOGY — Zustand Store
 * Central state management for scroll progress, chapters, split modes, editions, time modes, audio, and UI interactions
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

const CLAMP = (val, min, max) => Math.max(min, Math.min(max, val));

const initialState = {
  // Scroll & Chapter State
  scrollProgress: 0,           // 0..1 overall scroll progress
  currentChapter: 0,           // 0..5 (6 chapters)
  chapterProgress: 0,          // 0..1 progress within current chapter

  // Split-Out / Explosion State
  splitMode: 'assembled',      // 'assembled' | 'axial' | 'radial' | 'cutaway'
  explodeAmount: 0,            // 0..1 axial explosion amount
  radialBurstAmount: 0,        // 0..1 radial burst amount
  cutawayAmount: 0,            // 0..1 cutaway peel amount

  // Edition & Material State
  clockEdition: 0,             // 0: Obsidian, 1: Heritage Brass, 2: Skeleton Ice
  editionTransition: 0,        // 0..1 transition between editions

  // Time Engine State
  timeMode: 'live',            // 'live' | 'warp60x' | 'crownWind'
  crownWindAmount: 0,          // 0..1 manual wind progress
  timeWarpActive: false,       // whether 60x warp is active

  // Interaction State
  hoveredPart: null,           // { name, type, specs, worldPosition }
  hoverPartId: null,           // unique identifier for hovered part
  isCanvasHovered: false,      // whether mouse is over WebGL canvas

  // Audio State
  soundEnabled: false,         // master audio toggle (requires user gesture)
  escapementAudioActive: false,// whether tick-tock is playing
  audioContext: null,          // Web Audio API context (lazy initialized)

  // Visual Effects
  xrayScan: false,             // X-Ray Fresnel shader toggle
  reducedMotion: false,        // prefers-reduced-motion media query

  // UI State
  isLoading: true,             // initial asset generation loading
  showCommissionModal: false,  // commission modal visibility
  commissionDraft: null,       // saved draft for commission modal
  toasts: [],                  // toast notifications queue

  // Performance / Debug
  debugMode: false,            // show debug overlay
  metrics: {
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  },
};

export const useHorologyStore = create(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    // --- Scroll Actions ---
    setScrollProgress: (progress) => {
      const clamped = CLAMP(progress, 0, 1);
      set({ scrollProgress: clamped });
      // Update chapter based on progress
      const chapterThresholds = [0, 0.17, 0.33, 0.5, 0.72, 0.88, 1];
      for (let i = 0; i < chapterThresholds.length - 1; i++) {
        if (clamped >= chapterThresholds[i] && clamped < chapterThresholds[i + 1]) {
          const chapterProgress = (clamped - chapterThresholds[i]) / (chapterThresholds[i + 1] - chapterThresholds[i]);
          set({ currentChapter: i, chapterProgress: CLAMP(chapterProgress, 0, 1) });
          break;
        }
      }
      // Handle exactly 1.0
      if (clamped >= 1) {
        set({ currentChapter: 5, chapterProgress: 1 });
      }
    },

    setChapter: (chapter) => {
      const clamped = CLAMP(Math.floor(chapter), 0, 5);
      set({ currentChapter: clamped });
    },

    // --- Split/Explosion Actions ---
    setSplitMode: (mode) => {
      const validModes = ['assembled', 'axial', 'radial', 'cutaway'];
      if (validModes.includes(mode)) {
        set({ splitMode: mode });
      }
    },

    setExplodeAmount: (amount) => {
      set({ explodeAmount: CLAMP(amount, 0, 1) });
    },

    setRadialBurstAmount: (amount) => {
      set({ radialBurstAmount: CLAMP(amount, 0, 1) });
    },

    setCutawayAmount: (amount) => {
      set({ cutawayAmount: CLAMP(amount, 0, 1) });
    },

    // Unified split control (used by configurator slider)
    setSplitAmount: (amount, mode) => {
      const clamped = CLAMP(amount, 0, 1);
      if (mode === 'axial' || mode === 'assembled') {
        set({ explodeAmount: clamped, splitMode: mode === 'axial' ? 'axial' : 'assembled' });
      } else if (mode === 'radial') {
        set({ radialBurstAmount: clamped, splitMode: 'radial' });
      } else if (mode === 'cutaway') {
        set({ cutawayAmount: clamped, splitMode: 'cutaway' });
      }
    },

    // --- Edition Actions ---
    setClockEdition: (edition) => {
      const clamped = CLAMP(Math.floor(edition), 0, 2);
      const current = get().clockEdition;
      if (current !== clamped) {
        set({
          clockEdition: clamped,
          editionTransition: 1, // trigger transition animation
        });
        // Reset transition after animation
        setTimeout(() => set({ editionTransition: 0 }), 800);
      }
    },

    setEditionTransition: (value) => {
      set({ editionTransition: CLAMP(value, 0, 1) });
    },

    // --- Time Engine Actions ---
    setTimeMode: (mode) => {
      const validModes = ['live', 'warp60x', 'crownWind'];
      if (validModes.includes(mode)) {
        set({
          timeMode: mode,
          timeWarpActive: mode === 'warp60x',
          crownWindAmount: mode === 'crownWind' ? 0 : get().crownWindAmount,
        });
      }
    },

    setCrownWindAmount: (amount) => {
      set({ crownWindAmount: CLAMP(amount, 0, 1) });
    },

    setTimeWarpActive: (active) => {
      set({ timeWarpActive: active, timeMode: active ? 'warp60x' : 'live' });
    },

    // --- Hover/Interaction Actions ---
    setHoveredPart: (part) => {
      set({ hoveredPart: part, hoverPartId: part?.id ?? null });
    },

    clearHoveredPart: () => {
      set({ hoveredPart: null, hoverPartId: null });
    },

    setCanvasHovered: (hovered) => {
      set({ isCanvasHovered: hovered });
    },

    // --- Audio Actions ---
    initAudioContext: () => {
      if (typeof window !== 'undefined' && !get().audioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          set({ audioContext: ctx });
        }
      }
    },

    setSoundEnabled: (enabled) => {
      const ctx = get().audioContext;
      if (enabled && ctx && ctx.state === 'suspended') {
        ctx.resume(); // Requires user gesture
      }
      set({ soundEnabled: enabled, escapementAudioActive: enabled });
    },

    setEscapementAudioActive: (active) => {
      set({ escapementAudioActive: active && get().soundEnabled });
    },

    // --- Visual Effects ---
    setXrayScan: (enabled) => {
      set({ xrayScan: enabled });
    },

    setReducedMotion: (reduced) => {
      set({ reducedMotion: reduced });
    },

    // --- UI Actions ---
    setLoading: (loading) => {
      set({ isLoading: loading });
    },

    setCommissionModal: (open) => {
      set({ showCommissionModal: open });
    },

    setCommissionDraft: (draft) => {
      set({ commissionDraft: draft });
    },

    addToast: (toast) => {
      const id = Date.now() + Math.random();
      const newToast = { id, ...toast, timestamp: Date.now() };
      set((state) => ({ toasts: [...state.toasts, newToast] }));
      // Auto-remove after duration
      setTimeout(() => {
        get().removeToast(id);
      }, toast.duration || 4000);
    },

    removeToast: (id) => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    },

    // --- Metrics/Debug ---
    updateMetrics: (metrics) => {
      set((state) => ({ metrics: { ...state.metrics, ...metrics } }));
    },

    setDebugMode: (enabled) => {
      set({ debugMode: enabled });
    },

    // --- Reset ---
    reset: () => {
      set(initialState);
    },

    // --- Selectors (for external use) ---
    getSplitMode: () => get().splitMode,
    getExplodeAmount: () => get().explodeAmount,
    getCurrentEdition: () => get().clockEdition,
    isAudioEnabled: () => get().soundEnabled && get().audioContext?.state === 'running',
  }))
);

// --- Selector Hooks (for optimized re-renders) ---
export const useScrollProgress = () => useHorologyStore((state) => state.scrollProgress);
export const useCurrentChapter = () => useHorologyStore((state) => state.currentChapter);
export const useChapterProgress = () => useHorologyStore((state) => state.chapterProgress);
export const useSplitMode = () => useHorologyStore((state) => state.splitMode);
export const useExplodeAmount = () => useHorologyStore((state) => state.explodeAmount);
export const useRadialBurstAmount = () => useHorologyStore((state) => state.radialBurstAmount);
export const useCutawayAmount = () => useHorologyStore((state) => state.cutawayAmount);
export const useClockEdition = () => useHorologyStore((state) => state.clockEdition);
export const useTimeMode = () => useHorologyStore((state) => state.timeMode);
export const useHoveredPart = () => useHorologyStore((state) => state.hoveredPart);
export const useSoundEnabled = () => useHorologyStore((state) => state.soundEnabled);
export const useXrayScan = () => useHorologyStore((state) => state.xrayScan);
export const useReducedMotion = () => useHorologyStore((state) => state.reducedMotion);
export const useIsLoading = () => useHorologyStore((state) => state.isLoading);
export const useToasts = () => useHorologyStore((state) => state.toasts);
export const useCommissionModal = () => useHorologyStore((state) => state.showCommissionModal);
export const useCommissionDraft = () => useHorologyStore((state) => state.commissionDraft);
export const useMetrics = () => useHorologyStore((state) => state.metrics);