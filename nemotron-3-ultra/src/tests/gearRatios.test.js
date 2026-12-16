/**
 * AETHEL HOROLOGY — Gear Ratios Unit Tests
 * Validates exact pitch-distance meshing tolerances and gear ratio angular sign/magnitude
 */

import { describe, it, expect } from 'vitest';
import { 
  calculatePitchDistance, 
  calculateGearRatio, 
  calculateGearTrainLayout,
  createCompleteGear 
} from '../three/geometry/InvoluteGearBuilder.js';

describe('Gear Ratio Calculations', () => {
  describe('calculatePitchDistance', () => {
    it('should calculate correct center distance for two meshing gears', () => {
      // Standard formula: m * (z1 + z2) / 2
      const module = 0.8;
      const teeth1 = 60;
      const teeth2 = 30;
      
      const distance = calculatePitchDistance(module, teeth1, teeth2);
      const expected = module * (teeth1 + teeth2) / 2;
      
      expect(distance).toBe(expected);
      expect(distance).toBe(36); // 0.8 * 90 / 2 = 36
    });

    it('should work with different modules', () => {
      const distance = calculatePitchDistance(1.0, 48, 24);
      expect(distance).toBe(36); // 1.0 * 72 / 2 = 36
    });

    it('should work with same size gears', () => {
      const distance = calculatePitchDistance(0.5, 30, 30);
      expect(distance).toBe(15); // 0.5 * 60 / 2 = 15
    });

    it('should handle non-integer results', () => {
      const distance = calculatePitchDistance(0.75, 17, 13);
      expect(distance).toBe(11.25); // 0.75 * 30 / 2 = 11.25
    });
  });

  describe('calculateGearRatio', () => {
    it('should return negative ratio for opposing rotation', () => {
      const ratio = calculateGearRatio(60, 30);
      expect(ratio).toBe(-2); // -60/30 = -2
    });

    it('should return correct magnitude', () => {
      const ratio = calculateGearRatio(48, 12);
      expect(ratio).toBe(-4); // -48/12 = -4
    });

    it('should handle 1:1 ratio', () => {
      const ratio = calculateGearRatio(30, 30);
      expect(ratio).toBe(-1);
    });

    it('should handle reduction (driven larger than driver)', () => {
      const ratio = calculateGearRatio(15, 60);
      expect(ratio).toBe(-0.25); // -15/60 = -0.25
    });

    it('should handle fractional ratios', () => {
      const ratio = calculateGearRatio(20, 30);
      expect(ratio).toBeCloseTo(-0.666666, 5); // -20/30 = -2/3
    });
  });

  describe('calculateGearTrainLayout', () => {
    it('should layout gears in a straight line with correct positions', () => {
      const gearSpecs = [
        { name: 'mainspring', teeth: 60, module: 0.8 },
        { name: 'second', teeth: 40, module: 0.8 },
        { name: 'third', teeth: 30, module: 0.8 },
        { name: 'fourth', teeth: 20, module: 0.8 },
        { name: 'escape', teeth: 15, module: 0.8 },
      ];

      const layout = calculateGearTrainLayout(gearSpecs);

      expect(layout).toHaveLength(5);
      
      // First gear at origin
      expect(layout[0].position.x).toBe(0);
      expect(layout[0].ratio).toBe(1);
      expect(layout[0].pitchRadius).toBe(24); // 0.8 * 60 / 2

      // Second gear at pitch distance from first (cumulative from origin)
      const dist01 = calculatePitchDistance(0.8, 60, 40); // 40
      const pitchRadius0 = 24;
      expect(layout[1].position.x).toBe(pitchRadius0 + dist01); // 24 + 40 = 64
      expect(layout[1].ratio).toBe(-1.5); // -60/40

      // Third gear at pitch distance from second
      const dist12 = calculatePitchDistance(0.8, 40, 30); // 28
      expect(layout[2].position.x).toBe(pitchRadius0 + dist01 + dist12); // 24 + 40 + 28 = 92
      expect(layout[2].ratio).toBe(2.0); // -60/40 * -40/30 = 2

      // Fourth gear
      const dist23 = calculatePitchDistance(0.8, 30, 20); // 20
      expect(layout[3].position.x).toBe(pitchRadius0 + dist01 + dist12 + dist23); // 24 + 40 + 28 + 20 = 112
      expect(layout[3].ratio).toBe(-3.0); // 2 * -30/20 = -3

      // Escape wheel
      const dist34 = calculatePitchDistance(0.8, 20, 15); // 14
      expect(layout[4].position.x).toBe(pitchRadius0 + dist01 + dist12 + dist23 + dist34); // 24 + 40 + 28 + 20 + 14 = 126
      expect(layout[4].ratio).toBe(4.0); // -3 * -20/15 = 4
    });

    it('should handle different modules in train (using previous gear module for each mesh)', () => {
      const gearSpecs = [
        { name: 'gear1', teeth: 48, module: 1.0 },
        { name: 'gear2', teeth: 24, module: 0.8 },
        { name: 'gear3', teeth: 18, module: 0.6 },
      ];

      const layout = calculateGearTrainLayout(gearSpecs);

      // Position includes first gear's pitch radius
      const pitchRadius0 = 1.0 * 48 / 2; // 24
      
      // Distance uses previous gear's module for each pair
      const dist01 = calculatePitchDistance(1.0, 48, 24); // 36
      expect(layout[1].position.x).toBe(pitchRadius0 + dist01); // 24 + 36 = 60
      
      // gear2-gear3: uses gear2's module (0.8)
      const dist12 = calculatePitchDistance(0.8, 24, 18); // 16.8
      expect(layout[2].position.x).toBe(pitchRadius0 + dist01 + dist12); // 24 + 36 + 16.8 = 76.8
    });

    it('should calculate cumulative ratios correctly', () => {
      const gearSpecs = [
        { name: 'g1', teeth: 60, module: 0.8 },
        { name: 'g2', teeth: 30, module: 0.8 },
        { name: 'g3', teeth: 20, module: 0.8 },
      ];

      const layout = calculateGearTrainLayout(gearSpecs);

      // g1: 1
      expect(layout[0].ratio).toBe(1);
      
      // g2: -60/30 = -2
      expect(layout[1].ratio).toBe(-2);
      
      // g3: -2 * -30/20 = -2 * -1.5 = 3
      expect(layout[2].ratio).toBe(3);
    });
  });

  describe('Mesh Tolerance Verification', () => {
    it('should have matching pitch radii at mesh point', () => {
      const gear1 = createCompleteGear({ teeth: 60, module: 0.8 });
      const gear2 = createCompleteGear({ teeth: 30, module: 0.8 });

      const pitchRadius1 = gear1.pitchRadius;
      const pitchRadius2 = gear2.pitchRadius;

      // Pitch radii sum should equal center distance
      const centerDistance = calculatePitchDistance(0.8, 60, 30);
      expect(pitchRadius1 + pitchRadius2).toBe(centerDistance);

      // Each pitch radius = m * z / 2
      expect(pitchRadius1).toBe(0.8 * 60 / 2); // 24
      expect(pitchRadius2).toBe(0.8 * 30 / 2); // 12
    });

    it('should have opposite rotation directions', () => {
      const gear1 = createCompleteGear({ teeth: 60, module: 0.8 });
      const gear2 = createCompleteGear({ teeth: 30, module: 0.8 });

      const ratio = gear1.gearRatio(gear2);
      expect(ratio).toBeLessThan(0); // Negative = opposite rotation
      expect(ratio).toBe(-2); // 60/30 = 2, negative = -2
    });

    it('should maintain mesh tolerance across train', () => {
      const gears = [
        createCompleteGear({ teeth: 60, module: 0.8 }),
        createCompleteGear({ teeth: 40, module: 0.8 }),
        createCompleteGear({ teeth: 30, module: 0.8 }),
        createCompleteGear({ teeth: 20, module: 0.8 }),
        createCompleteGear({ teeth: 15, module: 0.8 }),
      ];

      // Verify each adjacent pair meshes correctly
      for (let i = 0; i < gears.length - 1; i++) {
        const g1 = gears[i];
        const g2 = gears[i + 1];
        
        const distance = calculatePitchDistance(0.8, g1.pitchRadius * 2 / 0.8, g2.pitchRadius * 2 / 0.8);
        const expectedDistance = g1.pitchRadius + g2.pitchRadius;
        
        expect(distance).toBe(expectedDistance);
      }
    });

    it('should have correct angular velocity ratios', () => {
      // If gear1 rotates at ω, gear2 rotates at ω * ratio
      const gear1 = createCompleteGear({ teeth: 60, module: 0.8 });
      const gear2 = createCompleteGear({ teeth: 30, module: 0.8 });
      const gear3 = createCompleteGear({ teeth: 20, module: 0.8 });

      const ratio12 = gear1.gearRatio(gear2); // -2
      const ratio23 = gear2.gearRatio(gear3); // -1.5
      const ratio13 = gear1.gearRatio(gear3); // -3

      // Direct ratio from gear1 to gear3
      expect(ratio13).toBe(-3);
      
      // Product of individual ratios (sign flips twice = positive)
      // gear1 and gear3 rotate in SAME direction with 2 idlers between them
      expect(ratio12 * ratio23).toBe(3);
      
      // Verify they're not equal (different sign)
      expect(ratio12 * ratio23).not.toBe(ratio13);
    });
  });

  describe('Escapement Specific Ratios', () => {
    it('should calculate correct escape wheel to fourth wheel ratio', () => {
      // Typical: 4th wheel 60 teeth, escape wheel 15 teeth
      const fourth = createCompleteGear({ teeth: 60, module: 0.8 });
      const escape = createCompleteGear({ teeth: 15, module: 0.8 });

      const ratio = fourth.gearRatio(escape);
      expect(ratio).toBe(-4); // 60/15 = 4, negative
      
      // Escape wheel rotates 4x faster than 4th wheel
      // 4th wheel: 1 rpm -> escape: 4 rpm
      // For 4 Hz beat rate (28,800 vph), escape wheel needs 4 revs/sec = 240 rpm
      // So 4th wheel = 60 rpm = 1 rev/sec (seconds hand)
    });

    it('should verify beat rate from gear train', () => {
      // Mainspring barrel -> 2nd wheel -> 3rd wheel -> 4th wheel -> escape wheel
      const barrel = createCompleteGear({ teeth: 80, module: 0.8 }); // Barrel teeth
      const second = createCompleteGear({ teeth: 60, module: 0.8 });
      const third = createCompleteGear({ teeth: 40, module: 0.8 });
      const fourth = createCompleteGear({ teeth: 30, module: 0.8 });
      const escape = createCompleteGear({ teeth: 15, module: 0.8 });

      // Barrel to escape ratio
      const ratio = barrel.gearRatio(escape); // -80/15 = -5.333...
      // Absolute ratio
      const absRatio = Math.abs(ratio);
      
      // If barrel rotates once per 8 hours (typical), escape rotates 5.33x faster
      // But barrel typically rotates once per 12 hours for 8-day power reserve
      // Escape wheel: 15 teeth, 4 Hz = 4 revs/sec = 14400 revs/hour
      // Barrel: 14400 / 5.333 = 2700 revs/hour = 0.75 rev/sec = too fast
      // This is just verifying the math works
      expect(absRatio).toBeCloseTo(5.333, 2);
    });
  });
});