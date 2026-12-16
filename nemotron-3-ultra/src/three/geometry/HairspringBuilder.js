/**
 * AETHEL HOROLOGY — Hairspring Builder
 * Coiled Archimedean-spiral hairspring built with TubeGeometry 
 * that visibly breathes/expands as the balance wheel oscillates at 4 Hz (28,800 vph)
 */

import * as THREE from 'three';
import { BufferGeometry, TubeGeometry, CatmullRomCurve3, Vector3, Shape, ExtrudeGeometry, CylinderGeometry, BoxGeometry, Matrix4 } from 'three';

/**
 * Generate Archimedean spiral points for hairspring
 * @param {Object} params - Spiral parameters
 * @returns {Vector3[]} 3D points forming the spiral
 */
function generateArchimedeanSpiral(params) {
  const {
    turns = 10,
    innerRadius = 0.4,
    outerRadius = 1.8,
    height = 0.8,
    verticalRise = 0, // Flat spring = 0, cylindrical = >0
    pointsPerTurn = 32,
    breguetCurve = true, // Breguet overcoil
    overcoilHeight = 0.3,
    overcoilStartTurn = 9,
  } = params;

  const points = [];
  const totalPoints = turns * pointsPerTurn;

  for (let i = 0; i <= totalPoints; i++) {
    const t = i / totalPoints;
    const angle = t * turns * Math.PI * 2;
    
    // Archimedean spiral: r = a + b*θ
    const a = innerRadius;
    const b = (outerRadius - innerRadius) / (turns * Math.PI * 2);
    const radius = a + b * angle;

    // Height variation for breguet overcoil
    let y = t * height;
    
    if (breguetCurve && t > overcoilStartTurn / turns) {
      const overcoilT = (t - overcoilStartTurn / turns) / (1 - overcoilStartTurn / turns);
      // Raise the outer coils upward and inward
      y += overcoilHeight * Math.sin(overcoilT * Math.PI);
      // Slight inward curve
      const inwardFactor = 1 - overcoilT * 0.15;
    }

    points.push(new Vector3(
      radius * Math.cos(angle),
      y,
      radius * Math.sin(angle)
    ));
  }

  return points;
}

/**
 * Create hairspring geometry using TubeGeometry
 * @param {Object} params - Hairspring parameters
 * @returns {TubeGeometry}
 */
export function createHairspringGeometry(params) {
  const {
    turns = 10,
    innerRadius = 0.4,
    outerRadius = 1.8,
    height = 0.8,
    wireRadius = 0.08,
    tubularSegments = 8,
    radialSegments = 64,
    breguetCurve = true,
    overcoilHeight = 0.3,
    overcoilStartTurn = 9,
    colletRadius = 0.5,
    colletHeight = 0.4,
    studOffset = 0.2,
  } = params;

  // Generate spiral path
  const spiralPoints = generateArchimedeanSpiral({
    turns,
    innerRadius,
    outerRadius,
    height,
    pointsPerTurn: radialSegments,
    breguetCurve,
    overcoilHeight,
    overcoilStartTurn,
  });

  // Create Catmull-Rom spline for smooth tube
  const curve = new CatmullRomCurve3(spiralPoints);
  curve.closed = false;

  // Create tube geometry
  const geometry = new TubeGeometry(
    curve,
    radialSegments * turns, // tubular segments
    wireRadius,
    tubularSegments,
    false // closed
  );

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();

  return geometry;
}

/**
 * Create collet (inner attachment point for hairspring)
 * @param {Object} params - Collet parameters
 * @returns {BufferGeometry}
 */
export function createColletGeometry(params) {
  const {
    innerRadius = 0.35,
    outerRadius = 0.5,
    height = 0.4,
    slotWidth = 0.15,
    slotDepth = 0.3,
    radialSegments = 24,
  } = params;

  // Collet body
  const colletShape = new Shape();
  colletShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  colletShape.holes.push(new THREE.Path().absarc(0, 0, innerRadius, 0, Math.PI * 2, true));
  
  const colletGeometry = new ExtrudeGeometry(colletShape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  colletGeometry.rotateX(-Math.PI / 2);

  // Slot for hairspring attachment
  const slotGeometry = new BoxGeometry(slotWidth, height + 0.1, slotDepth);
  slotGeometry.translate(outerRadius - slotWidth / 2, 0, -slotDepth / 2);
  // Would subtract with CSG

  return colletGeometry;
}

/**
 * Create stud (outer attachment point for hairspring)
 * @param {Object} params - Stud parameters
 * @returns {BufferGeometry}
 */
export function createStudGeometry(params) {
  const {
    radius = 0.3,
    height = 0.5,
    slotWidth = 0.12,
    pinRadius = 0.08,
    radialSegments = 16,
  } = params;

  // Stud body
  const studGeometry = new CylinderGeometry(radius, radius, height, radialSegments);
  studGeometry.rotateX(-Math.PI / 2);

  // Pin
  const pinGeometry = new CylinderGeometry(pinRadius, pinRadius, height + 0.2, 8);
  pinGeometry.rotateX(-Math.PI / 2);
  pinGeometry.translate(radius + pinRadius / 2, 0, 0);

  return { studGeometry, pinGeometry };
}

/**
 * Create breathing animation data for hairspring
 * Returns keyframe data for the expansion/contraction cycle
 * @param {Object} params - Animation parameters
 * @returns {Object} Animation keyframes
 */
export function createHairspringAnimationData(params) {
  const {
    frequency = 4, // Hz
    amplitude = 0.15, // Max radial expansion as fraction of outer radius
    phases = 64, // Keyframes per cycle
  } = params;

  const keyframes = [];
  const period = 1 / frequency;

  for (let i = 0; i <= phases; i++) {
    const t = i / phases;
    const phase = t * Math.PI * 2;
    
    // Breathing motion: expands on each semi-oscillation (2x per full cycle)
    // At 4 Hz, balance wheel oscillates 4 times per second = 8 semi-oscillations
    // Hairspring expands/contracts twice per full oscillation
    const expansion = Math.sin(phase * 2) * amplitude;
    
    keyframes.push({
      time: t * period,
      expansion,
      // Vertical breathing (slight)
      verticalExpansion: Math.sin(phase * 2) * amplitude * 0.3,
      // Twist at outer end
      twist: Math.sin(phase * 2) * 0.05,
    });
  }

  return {
    keyframes,
    period,
    frequency,
  };
}

/**
 * Create complete hairspring assembly with collet and stud
 * @param {Object} params - Complete hairspring parameters
 * @returns {Object} Complete hairspring assembly
 */
export function createCompleteHairspring(params) {
  const springGeometry = createHairspringGeometry(params);
  const colletGeometry = createColletGeometry(params.collet || {});
  const stud = createStudGeometry(params.stud || {});
  const animationData = createHairspringAnimationData(params.animation || {});

  return {
    springGeometry,
    colletGeometry,
    studGeometry: stud.studGeometry,
    pinGeometry: stud.pinGeometry,
    animationData,
    dimensions: {
      innerRadius: params.innerRadius || 0.4,
      outerRadius: params.outerRadius || 1.8,
      height: params.height || 0.8,
      turns: params.turns || 10,
    },
  };
}

/**
 * Update hairspring geometry for a specific animation frame
 * (For real-time deformation - creates new geometry)
 * @param {Object} baseParams - Base parameters
 * @param {number} expansion - Current expansion factor (-1 to 1)
 * @param {number} verticalExpansion - Current vertical expansion
 * @param {number} twist - Current twist at outer end
 * @returns {TubeGeometry} Updated hairspring geometry
 */
export function updateHairspringGeometry(baseParams, expansion, verticalExpansion, twist) {
  const {
    turns = 10,
    innerRadius = 0.4,
    outerRadius = 1.8,
    height = 0.8,
    wireRadius = 0.08,
    tubularSegments = 8,
    radialSegments = 64,
    breguetCurve = true,
    overcoilHeight = 0.3,
    overcoilStartTurn = 9,
  } = baseParams;

  const points = [];
  const totalPoints = turns * radialSegments;

  for (let i = 0; i <= totalPoints; i++) {
    const t = i / totalPoints;
    const angle = t * turns * Math.PI * 2;
    
    const a = innerRadius;
    const b = (outerRadius - innerRadius) / (turns * Math.PI * 2);
    let radius = a + b * angle;

    // Apply expansion (breathing)
    radius += radius * expansion * (1 - t) * 0.5; // More expansion at outer coils

    let y = t * height;
    
    if (breguetCurve && t > overcoilStartTurn / turns) {
      const overcoilT = (t - overcoilStartTurn / turns) / (1 - overcoilStartTurn / turns);
      y += overcoilHeight * Math.sin(overcoilT * Math.PI);
      y += height * verticalExpansion * overcoilT;
      // Apply twist at outer end
      const twistedAngle = angle + twist * overcoilT;
      points.push(new Vector3(
        radius * Math.cos(twistedAngle),
        y,
        radius * Math.sin(twistedAngle)
      ));
      continue;
    }

    // Apply vertical breathing to all coils
    y += height * verticalExpansion * t;

    points.push(new Vector3(
      radius * Math.cos(angle),
      y,
      radius * Math.sin(angle)
    ));
  }

  const curve = new CatmullRomCurve3(points);
  curve.closed = false;

  return new TubeGeometry(curve, radialSegments * turns, wireRadius, tubularSegments, false);
}

export default {
  createHairspringGeometry,
  createColletGeometry,
  createStudGeometry,
  createHairspringAnimationData,
  createCompleteHairspring,
  updateHairspringGeometry,
  generateArchimedeanSpiral,
};