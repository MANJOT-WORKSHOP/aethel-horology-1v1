/**
 * AETHEL HOROLOGY — Store Unit Tests
 * Validates Zustand store state transitions and clamping
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useHorologyStore } from '../store/useHorologyStore';

// Mock requestAnimationFrame for tests
global.requestAnimationFrame = vi.fn((cb) => cb(0));
global.cancelAnimationFrame = vi.fn();

// Helper to reset store to initial state
function resetStore() {
  useHorologyStore.getState().reset();
}

describe('useHorologyStore', () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  describe('Scroll Progress & Chapter', () => {
    it('should initialize with default values', () => {
      const state = useHorologyStore.getState();
      expect(state.scrollProgress).toBe(0);
      expect(state.currentChapter).toBe(0);
      expect(state.chapterProgress).toBe(0);
    });

    it('should clamp scrollProgress to 0..1', () => {
      const { setScrollProgress } = useHorologyStore.getState();

      setScrollProgress(-0.5);
      expect(useHorologyStore.getState().scrollProgress).toBe(0);

      setScrollProgress(1.5);
      expect(useHorologyStore.getState().scrollProgress).toBe(1);

      setScrollProgress(0.5);
      expect(useHorologyStore.getState().scrollProgress).toBe(0.5);
    });

    it('should update currentChapter based on scroll progress thresholds', () => {
      const { setScrollProgress } = useHorologyStore.getState();

      // Chapter 0: 0.00 - 0.17
      setScrollProgress(0.1);
      expect(useHorologyStore.getState().currentChapter).toBe(0);

      // Chapter 1: 0.17 - 0.33
      setScrollProgress(0.25);
      expect(useHorologyStore.getState().currentChapter).toBe(1);

      // Chapter 2: 0.33 - 0.50
      setScrollProgress(0.4);
      expect(useHorologyStore.getState().currentChapter).toBe(2);

      // Chapter 3: 0.50 - 0.72
      setScrollProgress(0.6);
      expect(useHorologyStore.getState().currentChapter).toBe(3);

      // Chapter 4: 0.72 - 0.88
      setScrollProgress(0.8);
      expect(useHorologyStore.getState().currentChapter).toBe(4);

      // Chapter 5: 0.88 - 1.00
      setScrollProgress(0.95);
      expect(useHorologyStore.getState().currentChapter).toBe(5);

      // Exactly 1.0
      setScrollProgress(1.0);
      expect(useHorologyStore.getState().currentChapter).toBe(5);
      expect(useHorologyStore.getState().chapterProgress).toBe(1);
    });

    it('should calculate chapterProgress correctly within chapter', () => {
      const { setScrollProgress } = useHorologyStore.getState();

      // Chapter 1 range: 0.17 - 0.33 (width = 0.16)
      // At 0.25, progress = (0.25 - 0.17) / 0.16 = 0.5
      setScrollProgress(0.25);
      expect(useHorologyStore.getState().chapterProgress).toBeCloseTo(0.5, 1);

      // Chapter 2 range: 0.33 - 0.50 (width = 0.17)
      // At 0.415, progress = (0.415 - 0.33) / 0.17 = 0.5
      setScrollProgress(0.415);
      expect(useHorologyStore.getState().chapterProgress).toBeCloseTo(0.5, 1);
    });

    it('should set chapter directly', () => {
      const { setChapter } = useHorologyStore.getState();

      setChapter(3);
      expect(useHorologyStore.getState().currentChapter).toBe(3);

      // Clamp to valid range
      setChapter(-1);
      expect(useHorologyStore.getState().currentChapter).toBe(0);

      setChapter(10);
      expect(useHorologyStore.getState().currentChapter).toBe(5);
    });
  });

  describe('Split Mode & Explosion', () => {
    it('should initialize with assembled mode', () => {
      const state = useHorologyStore.getState();
      expect(state.splitMode).toBe('assembled');
      expect(state.explodeAmount).toBe(0);
      expect(state.radialBurstAmount).toBe(0);
      expect(state.cutawayAmount).toBe(0);
    });

    it('should set valid split modes', () => {
      const { setSplitMode } = useHorologyStore.getState();

      setSplitMode('axial');
      expect(useHorologyStore.getState().splitMode).toBe('axial');

      setSplitMode('radial');
      expect(useHorologyStore.getState().splitMode).toBe('radial');

      setSplitMode('cutaway');
      expect(useHorologyStore.getState().splitMode).toBe('cutaway');

      setSplitMode('assembled');
      expect(useHorologyStore.getState().splitMode).toBe('assembled');
    });

    it('should ignore invalid split modes', () => {
      const { setSplitMode } = useHorologyStore.getState();

      setSplitMode('invalid');
      expect(useHorologyStore.getState().splitMode).toBe('assembled'); // unchanged
    });

    it('should clamp explodeAmount to 0..1', () => {
      const { setExplodeAmount } = useHorologyStore.getState();

      setExplodeAmount(-0.5);
      expect(useHorologyStore.getState().explodeAmount).toBe(0);

      setExplodeAmount(1.5);
      expect(useHorologyStore.getState().explodeAmount).toBe(1);

      setExplodeAmount(0.75);
      expect(useHorologyStore.getState().explodeAmount).toBe(0.75);
    });

    it('should clamp radialBurstAmount to 0..1', () => {
      const { setRadialBurstAmount } = useHorologyStore.getState();

      setRadialBurstAmount(-1);
      expect(useHorologyStore.getState().radialBurstAmount).toBe(0);

      setRadialBurstAmount(2);
      expect(useHorologyStore.getState().radialBurstAmount).toBe(1);
    });

    it('should clamp cutawayAmount to 0..1', () => {
      const { setCutawayAmount } = useHorologyStore.getState();

      setCutawayAmount(-0.1);
      expect(useHorologyStore.getState().cutawayAmount).toBe(0);

      setCutawayAmount(1.1);
      expect(useHorologyStore.getState().cutawayAmount).toBe(1);
    });

    it('should set split amount and mode together', () => {
      const { setSplitAmount } = useHorologyStore.getState();

      // Axial mode
      setSplitAmount(0.5, 'axial');
      expect(useHorologyStore.getState().explodeAmount).toBe(0.5);
      expect(useHorologyStore.getState().splitMode).toBe('axial');

      // Radial mode
      setSplitAmount(0.8, 'radial');
      expect(useHorologyStore.getState().radialBurstAmount).toBe(0.8);
      expect(useHorologyStore.getState().splitMode).toBe('radial');

      // Cutaway mode
      setSplitAmount(0.3, 'cutaway');
      expect(useHorologyStore.getState().cutawayAmount).toBe(0.3);
      expect(useHorologyStore.getState().splitMode).toBe('cutaway');

      // Assembled mode (resets explode)
      setSplitAmount(0, 'assembled');
      expect(useHorologyStore.getState().explodeAmount).toBe(0);
      expect(useHorologyStore.getState().splitMode).toBe('assembled');
    });
  });

  describe('Clock Edition', () => {
    it('should initialize with edition 0 (Obsidian)', () => {
      expect(useHorologyStore.getState().clockEdition).toBe(0);
    });

    it('should set valid editions 0..2', () => {
      const { setClockEdition } = useHorologyStore.getState();

      setClockEdition(1);
      expect(useHorologyStore.getState().clockEdition).toBe(1);

      setClockEdition(2);
      expect(useHorologyStore.getState().clockEdition).toBe(2);
    });

    it('should clamp edition to 0..2', () => {
      const { setClockEdition } = useHorologyStore.getState();

      setClockEdition(-1);
      expect(useHorologyStore.getState().clockEdition).toBe(0);

      setClockEdition(5);
      expect(useHorologyStore.getState().clockEdition).toBe(2);
    });

    it('should trigger editionTransition on change', () => {
      const { setClockEdition } = useHorologyStore.getState();

      setClockEdition(1);
      expect(useHorologyStore.getState().editionTransition).toBe(1);

      // Transition should auto-reset (we can't easily test setTimeout in unit test)
      // but we verify the initial trigger
    });
  });

  describe('Time Mode', () => {
    it('should initialize with live time mode', () => {
      const state = useHorologyStore.getState();
      expect(state.timeMode).toBe('live');
      expect(state.timeWarpActive).toBe(false);
      expect(state.crownWindAmount).toBe(0);
    });

    it('should set valid time modes', () => {
      const { setTimeMode } = useHorologyStore.getState();

      setTimeMode('warp60x');
      expect(useHorologyStore.getState().timeMode).toBe('warp60x');
      expect(useHorologyStore.getState().timeWarpActive).toBe(true);

      setTimeMode('crownWind');
      expect(useHorologyStore.getState().timeMode).toBe('crownWind');
      expect(useHorologyStore.getState().timeWarpActive).toBe(false);

      setTimeMode('live');
      expect(useHorologyStore.getState().timeMode).toBe('live');
      expect(useHorologyStore.getState().timeWarpActive).toBe(false);
    });

    it('should ignore invalid time modes', () => {
      const { setTimeMode } = useHorologyStore.getState();

      setTimeMode('invalid');
      expect(useHorologyStore.getState().timeMode).toBe('live');
    });

    it('should set crown wind amount clamped', () => {
      const { setCrownWindAmount } = useHorologyStore.getState();

      setCrownWindAmount(-0.2);
      expect(useHorologyStore.getState().crownWindAmount).toBe(0);

      setCrownWindAmount(1.2);
      expect(useHorologyStore.getState().crownWindAmount).toBe(1);

      setCrownWindAmount(0.6);
      expect(useHorologyStore.getState().crownWindAmount).toBe(0.6);
    });

    it('should toggle time warp', () => {
      const { setTimeWarpActive } = useHorologyStore.getState();

      setTimeWarpActive(true);
      expect(useHorologyStore.getState().timeWarpActive).toBe(true);
      expect(useHorologyStore.getState().timeMode).toBe('warp60x');

      setTimeWarpActive(false);
      expect(useHorologyStore.getState().timeWarpActive).toBe(false);
      expect(useHorologyStore.getState().timeMode).toBe('live');
    });
  });

  describe('Hover & Interaction', () => {
    it('should initialize with no hovered part', () => {
      const state = useHorologyStore.getState();
      expect(state.hoveredPart).toBeNull();
      expect(state.hoverPartId).toBeNull();
      expect(state.isCanvasHovered).toBe(false);
    });

    it('should set hovered part with id', () => {
      const { setHoveredPart } = useHorologyStore.getState();

      const part = {
        id: 'gear-3',
        name: 'Third Wheel',
        type: 'gear',
        specs: { teeth: 60, module: 0.8 },
        worldPosition: { x: 1, y: 2, z: 3 },
      };

      setHoveredPart(part);
      expect(useHorologyStore.getState().hoveredPart).toEqual(part);
      expect(useHorologyStore.getState().hoverPartId).toBe('gear-3');
    });

    it('should clear hovered part', () => {
      const { setHoveredPart, clearHoveredPart } = useHorologyStore.getState();

      setHoveredPart({ id: 'test', name: 'Test', type: 'gear' });
      clearHoveredPart();

      expect(useHorologyStore.getState().hoveredPart).toBeNull();
      expect(useHorologyStore.getState().hoverPartId).toBeNull();
    });

    it('should set canvas hovered state', () => {
      const { setCanvasHovered } = useHorologyStore.getState();

      setCanvasHovered(true);
      expect(useHorologyStore.getState().isCanvasHovered).toBe(true);

      setCanvasHovered(false);
      expect(useHorologyStore.getState().isCanvasHovered).toBe(false);
    });
  });

  describe('Audio', () => {
    it('should initialize with sound disabled', () => {
      const state = useHorologyStore.getState();
      expect(state.soundEnabled).toBe(false);
      expect(state.escapementAudioActive).toBe(false);
      expect(state.audioContext).toBeNull();
    });

    it('should set sound enabled state', () => {
      const { setSoundEnabled } = useHorologyStore.getState();

      setSoundEnabled(true);
      expect(useHorologyStore.getState().soundEnabled).toBe(true);

      setSoundEnabled(false);
      expect(useHorologyStore.getState().soundEnabled).toBe(false);
    });

    it('should set escapement audio active', () => {
      const { setEscapementAudioActive, setSoundEnabled } = useHorologyStore.getState();

      setSoundEnabled(true);
      setEscapementAudioActive(true);
      expect(useHorologyStore.getState().escapementAudioActive).toBe(true);

      // Should respect master sound toggle
      setSoundEnabled(false);
      setEscapementAudioActive(true);
      expect(useHorologyStore.getState().escapementAudioActive).toBe(false);
    });
  });

  describe('Visual Effects', () => {
    it('should initialize with xray disabled', () => {
      expect(useHorologyStore.getState().xrayScan).toBe(false);
    });

    it('should toggle xray scan', () => {
      const { setXrayScan } = useHorologyStore.getState();

      setXrayScan(true);
      expect(useHorologyStore.getState().xrayScan).toBe(true);

      setXrayScan(false);
      expect(useHorologyStore.getState().xrayScan).toBe(false);
    });

    it('should track reduced motion', () => {
      const { setReducedMotion } = useHorologyStore.getState();

      setReducedMotion(true);
      expect(useHorologyStore.getState().reducedMotion).toBe(true);

      setReducedMotion(false);
      expect(useHorologyStore.getState().reducedMotion).toBe(false);
    });
  });

  describe('UI State', () => {
    it('should initialize loading true', () => {
      expect(useHorologyStore.getState().isLoading).toBe(true);
    });

    it('should toggle loading', () => {
      const { setLoading } = useHorologyStore.getState();

      setLoading(false);
      expect(useHorologyStore.getState().isLoading).toBe(false);

      setLoading(true);
      expect(useHorologyStore.getState().isLoading).toBe(true);
    });

    it('should manage commission modal', () => {
      const { setCommissionModal, setCommissionDraft } = useHorologyStore.getState();

      setCommissionModal(true);
      expect(useHorologyStore.getState().showCommissionModal).toBe(true);

      setCommissionDraft({ name: 'Test', email: 'test@test.com' });
      expect(useHorologyStore.getState().commissionDraft).toEqual({ name: 'Test', email: 'test@test.com' });

      setCommissionModal(false);
      expect(useHorologyStore.getState().showCommissionModal).toBe(false);
    });

    it('should manage toasts', () => {
      const { addToast, removeToast } = useHorologyStore.getState();

      addToast({ message: 'Test toast', type: 'success' });
      expect(useHorologyStore.getState().toasts).toHaveLength(1);
      expect(useHorologyStore.getState().toasts[0].message).toBe('Test toast');

      const id = useHorologyStore.getState().toasts[0].id;
      removeToast(id);
      expect(useHorologyStore.getState().toasts).toHaveLength(0);
    });
  });

  describe('Metrics & Debug', () => {
    it('should initialize metrics', () => {
      const metrics = useHorologyStore.getState().metrics;
      expect(metrics.fps).toBe(0);
      expect(metrics.drawCalls).toBe(0);
      expect(metrics.triangles).toBe(0);
      expect(metrics.geometries).toBe(0);
      expect(metrics.textures).toBe(0);
    });

    it('should update metrics partially', () => {
      const { updateMetrics } = useHorologyStore.getState();

      updateMetrics({ fps: 60, drawCalls: 150 });
      expect(useHorologyStore.getState().metrics.fps).toBe(60);
      expect(useHorologyStore.getState().metrics.drawCalls).toBe(150);
      expect(useHorologyStore.getState().metrics.triangles).toBe(0); // unchanged
    });

    it('should toggle debug mode', () => {
      const { setDebugMode } = useHorologyStore.getState();

      setDebugMode(true);
      expect(useHorologyStore.getState().debugMode).toBe(true);

      setDebugMode(false);
      expect(useHorologyStore.getState().debugMode).toBe(false);
    });
  });

  describe('Reset', () => {
    it('should reset all state to initial values', () => {
      const { setScrollProgress, setSplitMode, setClockEdition, setTimeMode, reset } = useHorologyStore.getState();

      // Modify various states
      setScrollProgress(0.5);
      setSplitMode('radial');
      setClockEdition(2);
      setTimeMode('warp60x');

      // Reset
      reset();

      const state = useHorologyStore.getState();
      expect(state.scrollProgress).toBe(0);
      expect(state.currentChapter).toBe(0);
      expect(state.splitMode).toBe('assembled');
      expect(state.explodeAmount).toBe(0);
      expect(state.clockEdition).toBe(0);
      expect(state.timeMode).toBe('live');
      expect(state.soundEnabled).toBe(false);
      expect(state.isLoading).toBe(true);
    });
  });

  describe('Selector Hooks', () => {
    it('should provide correct selector values', () => {
      const { setScrollProgress, setSplitMode, setClockEdition } = useHorologyStore.getState();

      setScrollProgress(0.5);
      setSplitMode('axial');
      setClockEdition(1);

      // These would be used in React components via hooks
      // Here we just verify the store state is correct
      expect(useHorologyStore.getState().scrollProgress).toBe(0.5);
      expect(useHorologyStore.getState().splitMode).toBe('axial');
      expect(useHorologyStore.getState().clockEdition).toBe(1);
    });
  });
});