/**
 * AETHEL HOROLOGY — Geometry Unit Tests
 * Validates procedural geometry generation: valid vertices, non-NaN positions,
 * proper BufferGeometry structure, and mesh creation
 */

import { describe, it, expect, beforeAll, vi } from 'vitest';
import * as THREE from 'three';
import { 
  createGearGeometry, 
  createJewelBushingGeometry, 
  createArborPinGeometry,
  createCompleteGear 
} from '../three/geometry/InvoluteGearBuilder.js';
import { 
  createCaseBody, 
  createCaseBack, 
  createCompleteCase 
} from '../three/geometry/ClockCaseBuilder.js';
import { 
  createSapphireDome, 
  createBeveledSapphireDome,
  createCompleteSapphire,
  getSapphireMaterialParams 
} from '../three/geometry/SapphireDomeBuilder.js';
import { 
  createEscapeWheel, 
  createPalletFork, 
  createBalanceWheel, 
  createTourbillonCage,
  createCompleteEscapement 
} from '../three/geometry/EscapementBuilder.js';
import { 
  createHairspringGeometry, 
  createColletGeometry, 
  createStudGeometry,
  createCompleteHairspring,
  updateHairspringGeometry 
} from '../three/geometry/HairspringBuilder.js';
import { 
  createHourHand, 
  createMinuteHand, 
  createSecondsHand, 
  createSubDialHand,
  createHandPivot,
  createCompleteHandSet,
  calculateHandRotations,
  getCurrentTime 
} from '../three/geometry/HandsBuilder.js';

// Mock requestAnimationFrame for tests
global.requestAnimationFrame = vi.fn((cb) => cb(0));

describe('InvoluteGearBuilder', () => {
  it('should create valid gear geometry with non-NaN positions', { timeout: 30000 }, () => {
    const geometry = createGearGeometry({
      teeth: 30, // Reduced for faster test
      module: 0.8,
      thickness: 2.0,
      spokeCount: 4,
      hubRadius: 8,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    expect(geometry.attributes.normal).toBeDefined();
    expect(geometry.index).toBeDefined();

    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
      expect(isFinite(positions[i])).toBe(true);
    }

    expect(geometry.boundingSphere).toBeDefined();
    expect(geometry.boundingBox).toBeDefined();
  });

  it('should create jewel bushing geometry', () => {
    const geometry = createJewelBushingGeometry(0.6, 1.2, 1.5);
    
    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create arbor pin geometry', () => {
    const geometry = createArborPinGeometry(0.5, 3);
    
    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create complete gear with all components', () => {
    const gear = createCompleteGear({
      teeth: 60,
      module: 0.8,
      thickness: 2.0,
      hubRadius: 8,
    });

    expect(gear.gearGeometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(gear.jewelGeometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(gear.arborGeometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(typeof gear.pitchDistance).toBe('function');
    expect(typeof gear.gearRatio).toBe('function');
    expect(gear.pitchRadius).toBeGreaterThan(0);
  });
});

describe('ClockCaseBuilder', () => {
  it('should create valid case body geometry', () => {
    const caseBody = createCaseBody({
      diameter: 60,
      height: 18,
      bezelHeight: 3,
      flankDepth: 2,
      lugWidth: 14,
      lugHeight: 8,
      plinthHeight: 6,
      plinthDiameter: 70,
      screwCount: 6,
    });

    expect(caseBody.caseGeometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(caseBody.screwGeometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(caseBody.screwPositions).toHaveLength(18); // 6 screws * 3 coords
    expect(caseBody.screwCount).toBe(6);
    expect(caseBody.dimensions.diameter).toBe(60);

    const positions = caseBody.caseGeometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create case back geometry', () => {
    const back = createCaseBack({ diameter: 60, height: 3 });
    
    expect(back).toBeInstanceOf(THREE.BufferGeometry);
    expect(back.attributes.position).toBeDefined();
    
    const positions = back.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create complete case assembly', () => {
    const completeCase = createCompleteCase({ diameter: 60 });
    
    expect(completeCase.caseGeometry).toBeDefined();
    expect(completeCase.backGeometry).toBeDefined();
    expect(completeCase.screwGeometry).toBeDefined();
  });
});

describe('SapphireDomeBuilder', () => {
  it('should create valid sapphire dome geometry', () => {
    const geometry = createSapphireDome({
      baseRadius: 28,
      height: 8,
      radialSegments: 64,
    });

    expect(geometry).toBeInstanceOf(THREE.LatheGeometry);
    expect(geometry.attributes.position).toBeDefined();
    expect(geometry.attributes.normal).toBeDefined();
    expect(geometry.attributes.uv).toBeDefined();

    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }

    expect(geometry.boundingSphere).toBeDefined();
  });

  it('should create beveled sapphire dome', () => {
    const geometry = createBeveledSapphireDome({
      baseRadius: 28,
      height: 8,
      bevelWidth: 1.5,
      bevelAngle: Math.PI / 4,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create complete sapphire with material params', () => {
    const sapphire = createCompleteSapphire({
      baseRadius: 28,
      height: 8,
      edition: 0,
    });

    expect(sapphire.domeGeometry).toBeDefined();
    expect(sapphire.bevelGeometry).toBeDefined();
    expect(sapphire.coatingGeometries).toBeInstanceOf(Array);
    expect(sapphire.materialParams).toBeDefined();
    expect(sapphire.materialParams.transmission).toBe(0.95);
    expect(sapphire.materialParams.ior).toBe(1.77);
    expect(sapphire.materialParams.thickness).toBe(0.45);
  });

  it('should return correct material params for each edition', () => {
    const params0 = getSapphireMaterialParams({ edition: 0 });
    const params1 = getSapphireMaterialParams({ edition: 1 });
    const params2 = getSapphireMaterialParams({ edition: 2 });

    expect(params0.iridescence).toBe(0.1);
    expect(params1.iridescence).toBe(0.15);
    expect(params2.iridescence).toBe(0.25);
  });
});

describe('EscapementBuilder', () => {
  it('should create escape wheel geometry', () => {
    const geometry = createEscapeWheel({
      teeth: 15,
      outerRadius: 6,
      innerRadius: 2.5,
      thickness: 1.2,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create pallet fork geometry', () => {
    const geometry = createPalletFork({
      length: 12,
      width: 1.5,
      thickness: 0.8,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create balance wheel geometry', () => {
    const geometry = createBalanceWheel({
      outerRadius: 5.5,
      innerRadius: 2.5,
      thickness: 0.9,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create tourbillon cage geometry', () => {
    const geometry = createTourbillonCage({
      diameter: 14,
      height: 6,
      pillarCount: 3,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create complete escapement assembly', () => {
    const escapement = createCompleteEscapement({
      escapeWheel: { teeth: 15, outerRadius: 6 },
      palletFork: { length: 12 },
      balanceWheel: { outerRadius: 5.5 },
      tourbillonCage: { diameter: 14 },
    });

    expect(escapement.escapeWheel).toBeDefined();
    expect(escapement.palletFork).toBeDefined();
    expect(escapement.balanceWheel).toBeDefined();
    expect(escapement.tourbillonCage).toBeDefined();
    expect(escapement.beatRate).toBe(4);
  });
});

describe('HairspringBuilder', () => {
  it('should create hairspring geometry with tube', () => {
    const geometry = createHairspringGeometry({
      turns: 10,
      innerRadius: 0.4,
      outerRadius: 1.8,
      height: 0.8,
      wireRadius: 0.08,
    });

    expect(geometry).toBeInstanceOf(THREE.TubeGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create collet geometry', () => {
    const geometry = createColletGeometry({
      innerRadius: 0.35,
      outerRadius: 0.5,
      height: 0.4,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
  });

  it('should create stud geometry', () => {
    const stud = createStudGeometry({ radius: 0.3, height: 0.5 });
    
    expect(stud.studGeometry).toBeDefined();
    expect(stud.pinGeometry).toBeDefined();
  });

  it('should create complete hairspring assembly', () => {
    const hairspring = createCompleteHairspring({
      turns: 10,
      innerRadius: 0.4,
      outerRadius: 1.8,
      height: 0.8,
    });

    expect(hairspring.springGeometry).toBeDefined();
    expect(hairspring.colletGeometry).toBeDefined();
    expect(hairspring.studGeometry).toBeDefined();
    expect(hairspring.pinGeometry).toBeDefined();
    expect(hairspring.animationData).toBeDefined();
    expect(hairspring.animationData.keyframes).toBeInstanceOf(Array);
    expect(hairspring.animationData.keyframes.length).toBeGreaterThan(0);
  });

  it('should update hairspring geometry for animation', () => {
    const baseParams = {
      turns: 10,
      innerRadius: 0.4,
      outerRadius: 1.8,
      height: 0.8,
    };

    const geometry = updateHairspringGeometry(baseParams, 0.1, 0.05, 0.02);
    
    expect(geometry).toBeInstanceOf(THREE.TubeGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });
});

describe('HandsBuilder', () => {
  it('should create hour hand geometry', () => {
    const geometry = createHourHand({
      length: 14,
      maxWidth: 3.2,
      thickness: 0.6,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i++) {
      expect(positions[i]).not.toBeNaN();
    }
  });

  it('should create minute hand geometry', () => {
    const geometry = createMinuteHand({
      length: 22,
      maxWidth: 2.5,
      thickness: 0.5,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
  });

  it('should create seconds hand geometry', () => {
    const geometry = createSecondsHand({
      length: 24,
      width: 0.3,
      thickness: 0.25,
    });

    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
  });

  it('should create sub-dial hand geometry', () => {
    const geometry = createSubDialHand({ length: 8 });
    
    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
  });

  it('should create hand pivot geometry', () => {
    const geometry = createHandPivot({ radius: 0.8, height: 1.2 });
    
    expect(geometry).toBeInstanceOf(THREE.BufferGeometry);
    expect(geometry.attributes.position).toBeDefined();
  });

  it('should create complete hand set', () => {
    const hands = createCompleteHandSet({
      hour: { length: 14 },
      minute: { length: 22 },
      seconds: { length: 24 },
      subDial: { length: 8 },
    });

    expect(hands.hourHand).toBeDefined();
    expect(hands.minuteHand).toBeDefined();
    expect(hands.secondsHand).toBeDefined();
    expect(hands.subDialHand).toBeDefined();
    expect(hands.pivot).toBeDefined();
    expect(typeof hands.calculateRotations).toBe('function');
    expect(typeof hands.getCurrentTime).toBe('function');
  });

  it('should calculate hand rotations for live mode', () => {
    const time = { hours: 3, minutes: 15, seconds: 30, milliseconds: 500 };
    const rotations = calculateHandRotations(time, 'live');

    expect(rotations.hour).toBeCloseTo(-(3.25 / 12) * Math.PI * 2, 3);
    expect(rotations.minute).toBeCloseTo(-(15.5 / 60) * Math.PI * 2, 3);
    expect(rotations.second).toBeCloseTo(-(30.5 / 60) * Math.PI * 2, 3);
  });

  it('should calculate hand rotations for step4hz mode', () => {
    const time = { hours: 3, minutes: 15, seconds: 30, milliseconds: 500 };
    const rotations = calculateHandRotations(time, 'step4hz');

    // 4 Hz = 8 steps per second
    const steppedSeconds = Math.floor(30.5 * 8) / 8;
    expect(rotations.second).toBeCloseTo(-(steppedSeconds / 60) * Math.PI * 2, 3);
  });

  it('should calculate hand rotations for warp60x mode', () => {
    const time = { hours: 3, minutes: 15, seconds: 30, milliseconds: 0 };
    const rotations = calculateHandRotations(time, 'warp60x');

    const totalSeconds = (3 * 3600 + 15 * 60 + 30) * 60;
    const warpHours = Math.floor(totalSeconds / 3600) % 12;
    const warpMinutes = Math.floor((totalSeconds % 3600) / 60);
    const warpSeconds = totalSeconds % 60;

    expect(rotations.hour).toBeCloseTo(-((warpHours + warpMinutes / 60) / 12) * Math.PI * 2, 1);
    expect(rotations.minute).toBeCloseTo(-((warpMinutes + warpSeconds / 60) / 60) * Math.PI * 2, 1);
  });

  it('should calculate hand rotations for crownWind mode', () => {
    const time = { hours: 0, minutes: 0, seconds: 0, milliseconds: 0 };
    const rotations = calculateHandRotations(time, 'crownWind', 0.5);

    // 0.5 = 6 hours
    expect(rotations.hour).toBeCloseTo(-(6 / 12) * Math.PI * 2, 3);
  });
});