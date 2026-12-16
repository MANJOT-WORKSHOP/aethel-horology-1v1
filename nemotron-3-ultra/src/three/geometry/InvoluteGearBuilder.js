/**
 * AETHEL HOROLOGY — Involute Gear Builder
 * Parametric spur gear generator with involute tooth profile, hollowed spokes, 
 * chamfered teeth, central arbor pins, and ruby jewel bushings
 */

import * as THREE from 'three';
import { BufferGeometry, Vector2, Vector3, Shape, ExtrudeGeometry, InstancedMesh, MeshStandardMaterial, MeshPhysicalMaterial, Color } from 'three';

/**
 * Generate involute curve points for a gear tooth
 * @param {number} baseRadius - Base circle radius
 * @param {number} startAngle - Starting angle in radians
 * @param {number} sweepAngle - Angular sweep of the involute
 * @param {number} segments - Number of segments for curve approximation
 * @returns {Vector2[]} Array of 2D points forming the involute curve
 */
function generateInvolutePoints(baseRadius, startAngle, sweepAngle, segments = 16) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = startAngle + t * sweepAngle;
    const invAngle = Math.tan(angle) - angle;
    const r = baseRadius / Math.cos(angle);
    const x = r * Math.cos(invAngle);
    const y = r * Math.sin(invAngle);
    points.push(new Vector2(x, y));
  }
  return points;
}

/**
 * Create a single gear tooth profile as a Shape
 * @param {Object} params - Gear parameters
 * @returns {Shape} Three.js Shape representing one tooth
 */
function createToothProfile(params) {
  const {
    module,
    teeth,
    pressureAngle = 20 * Math.PI / 180,
    addendumCoeff = 1.0,
    dedendumCoeff = 1.25,
    filletRadius = 0.3,
  } = params;

  const pitchRadius = module * teeth / 2;
  const baseRadius = pitchRadius * Math.cos(pressureAngle);
  const addendum = module * addendumCoeff;
  const dedendum = module * dedendumCoeff;
  const outerRadius = pitchRadius + addendum;
  const rootRadius = Math.max(pitchRadius - dedendum, baseRadius * 0.9);

  // Tooth thickness at pitch circle (standard = π*m/2)
  const toothThickness = Math.PI * module / 2;
  const halfToothAngle = toothThickness / (2 * pitchRadius);

  // Involute start angle (at base circle)
  const involuteStartAngle = Math.acos(baseRadius / pitchRadius);
  // Involute end angle (at outer circle)
  const involuteEndAngle = Math.acos(baseRadius / outerRadius);

  const shape = new Shape();

  // Start at root fillet on right side
  const rootFilletAngle = halfToothAngle * 0.5;
  shape.moveTo(
    rootRadius * Math.cos(-rootFilletAngle),
    rootRadius * Math.sin(-rootFilletAngle)
  );

  // Right flank - involute curve from root to tip
  const rightInvolute = generateInvolutePoints(
    baseRadius,
    involuteStartAngle,
    involuteEndAngle - involuteStartAngle,
    12
  );
  for (const pt of rightInvolute) {
    shape.lineTo(pt.x, pt.y);
  }

  // Tip - arc across the top
  const tipAngle = Math.atan2(rightInvolute[rightInvolute.length - 1].y, rightInvolute[rightInvolute.length - 1].x);
  const tipRadius = outerRadius;
  shape.absarc(0, 0, tipRadius, tipAngle, -tipAngle, false);

  // Left flank - involute curve from tip to root (mirrored)
  const leftInvolute = generateInvolutePoints(
    baseRadius,
    -involuteEndAngle,
    involuteEndAngle - involuteStartAngle,
    12
  ).reverse();
  for (const pt of leftInvolute) {
    shape.lineTo(pt.x, pt.y);
  }

  // Close to root fillet
  shape.lineTo(
    rootRadius * Math.cos(rootFilletAngle),
    rootRadius * Math.sin(rootFilletAngle)
  );

  return shape;
}

/**
 * Create gear body with teeth, spokes, and hub
 * @param {Object} params - Gear parameters
 * @returns {BufferGeometry} Complete gear geometry
 */
export function createGearGeometry(params) {
  const {
    teeth = 60,
    module = 0.8,
    thickness = 2.0,
    spokeCount = 5,
    hubRadius = 8,
    bevelSize = 0.4,
    spokeWidth = 3,
    rimWidth = 4,
  } = params;

  const pitchRadius = module * teeth / 2;
  const outerRadius = pitchRadius + module;
  const innerRadius = hubRadius + spokeWidth;

  // Create tooth profile
  const toothShape = createToothProfile({ module, teeth });

  // Extrude teeth
  const toothGeometry = new ExtrudeGeometry(toothShape, {
    depth: thickness,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 3,
    steps: 1,
  });

  // Rotate teeth to stand upright (XY plane -> XZ plane)
  toothGeometry.rotateX(-Math.PI / 2);

  // Create rim (outer ring)
  const rimShape = new Shape();
  rimShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  rimShape.holes.push(new THREE.Path().absarc(0, 0, outerRadius - rimWidth, 0, Math.PI * 2, true));
  const rimGeometry = new ExtrudeGeometry(rimShape, {
    depth: thickness,
    bevelEnabled: false,
  });
  rimGeometry.rotateX(-Math.PI / 2);

  // Create spokes
  const spokeGeometry = new THREE.BufferGeometry();
  const spokePositions = [];
  const spokeIndices = [];
  const spokeNormals = [];

  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const nextAngle = ((i + 1) % spokeCount) * Math.PI * 2;
    const halfWidth = spokeWidth / 2;

    // Spoke vertices (8 vertices per spoke - 4 bottom, 4 top)
    const baseIdx = spokePositions.length / 3;

    // Bottom vertices
    spokePositions.push(
      (hubRadius + halfWidth) * Math.cos(angle - halfWidth / hubRadius),
      0,
      (hubRadius + halfWidth) * Math.sin(angle - halfWidth / hubRadius)
    );
    spokePositions.push(
      (hubRadius - halfWidth) * Math.cos(angle + halfWidth / hubRadius),
      0,
      (hubRadius - halfWidth) * Math.sin(angle + halfWidth / hubRadius)
    );
    spokePositions.push(
      (outerRadius - rimWidth - halfWidth) * Math.cos(angle + halfWidth / (outerRadius - rimWidth)),
      0,
      (outerRadius - rimWidth - halfWidth) * Math.sin(angle + halfWidth / (outerRadius - rimWidth))
    );
    spokePositions.push(
      (outerRadius - rimWidth + halfWidth) * Math.cos(angle - halfWidth / (outerRadius - rimWidth)),
      0,
      (outerRadius - rimWidth + halfWidth) * Math.sin(angle - halfWidth / (outerRadius - rimWidth))
    );

    // Top vertices (same X,Z but Y = thickness)
    for (let j = 0; j < 4; j++) {
      spokePositions.push(
        spokePositions[baseIdx * 3 + j * 3],
        thickness,
        spokePositions[baseIdx * 3 + j * 3 + 2]
      );
    }

    // Normals (pointing up)
    for (let j = 0; j < 8; j++) {
      spokeNormals.push(0, 1, 0);
    }

    // Indices for two triangles per face (6 faces per spoke)
    // Bottom face
    spokeIndices.push(baseIdx + 1, baseIdx + 0, baseIdx + 2);
    spokeIndices.push(baseIdx + 2, baseIdx + 0, baseIdx + 3);
    // Top face
    spokeIndices.push(baseIdx + 4, baseIdx + 5, baseIdx + 6);
    spokeIndices.push(baseIdx + 6, baseIdx + 5, baseIdx + 7);
    // Side faces
    spokeIndices.push(baseIdx + 0, baseIdx + 4, baseIdx + 1);
    spokeIndices.push(baseIdx + 1, baseIdx + 4, baseIdx + 5);
    spokeIndices.push(baseIdx + 1, baseIdx + 5, baseIdx + 2);
    spokeIndices.push(baseIdx + 2, baseIdx + 5, baseIdx + 6);
    spokeIndices.push(baseIdx + 2, baseIdx + 6, baseIdx + 3);
    spokeIndices.push(baseIdx + 3, baseIdx + 6, baseIdx + 7);
    spokeIndices.push(baseIdx + 3, baseIdx + 7, baseIdx + 0);
    spokeIndices.push(baseIdx + 0, baseIdx + 7, baseIdx + 4);
  }

  spokeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(spokePositions, 3));
  spokeGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(spokeNormals, 3));
  spokeGeometry.setIndex(spokeIndices);
  spokeGeometry.computeBoundingSphere();

  // Create hub (central cylinder)
  const hubGeometry = new THREE.CylinderGeometry(hubRadius, hubRadius, thickness, 32);
  hubGeometry.rotateX(-Math.PI / 2);

  // Create arbor hole (through the hub)
  const arborRadius = hubRadius * 0.3;
  const arborGeometry = new THREE.CylinderGeometry(arborRadius, arborRadius, thickness + 0.5, 16);
  arborGeometry.rotateX(-Math.PI / 2);

  // Merge all geometries
  const mergedGeometry = new BufferGeometry();
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  let indexOffset = 0;
  const mergedIndices = [];

  function mergeGeometry(geom, matrix = new THREE.Matrix4()) {
    const posAttr = geom.getAttribute('position');
    const normAttr = geom.getAttribute('normal');
    const uvAttr = geom.getAttribute('uv');
    const idxAttr = geom.getIndex();

    const tempPos = new THREE.Vector3();
    const tempNorm = new THREE.Vector3();

    for (let i = 0; i < posAttr.count; i++) {
      tempPos.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
      mergedPositions.push(tempPos.x, tempPos.y, tempPos.z);

      if (normAttr) {
        tempNorm.fromBufferAttribute(normAttr, i).applyMatrix4(matrix).normalize();
        mergedNormals.push(tempNorm.x, tempNorm.y, tempNorm.z);
      } else {
        mergedNormals.push(0, 1, 0);
      }

      if (uvAttr) {
        mergedUvs.push(uvAttr.getX(i), uvAttr.getY(i));
      } else {
        mergedUvs.push(0, 0);
      }
    }

    if (idxAttr) {
      for (let i = 0; i < idxAttr.count; i++) {
        mergedIndices.push(idxAttr.getX(i) + indexOffset);
      }
    }

    indexOffset += posAttr.count;
  }

  // Add rim
  mergeGeometry(rimGeometry);

  // Add teeth (instanced around the circle)
  for (let i = 0; i < teeth; i++) {
    const angle = (i / teeth) * Math.PI * 2;
    const matrix = new THREE.Matrix4().makeRotationY(angle);
    mergeGeometry(toothGeometry, matrix);
  }

  // Add spokes
  mergeGeometry(spokeGeometry);

  // Add hub
  mergeGeometry(hubGeometry);

  // Subtract arbor hole (using CSG would be better, but we'll skip for now and add jewel bushing instead)
  
  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();
  mergedGeometry.computeBoundingBox();

  return mergedGeometry;
}

/**
 * Create ruby jewel bushing geometry
 * @param {number} innerRadius - Inner radius (for arbor)
 * @param {number} outerRadius - Outer radius
 * @param {number} height - Height of bushing
 * @returns {BufferGeometry}
 */
export function createJewelBushingGeometry(innerRadius = 0.6, outerRadius = 1.2, height = 1.5) {
  const shape = new Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  shape.holes.push(new THREE.Path().absarc(0, 0, innerRadius, 0, Math.PI * 2, true));
  
  const geometry = new ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.15,
    bevelSegments: 4,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, -height / 2);
  
  return geometry;
}

/**
 * Create arbor pin geometry (steel pin through jewel)
 * @param {number} radius - Pin radius
 * @param {number} height - Pin height
 * @returns {BufferGeometry}
 */
export function createArborPinGeometry(radius = 0.5, height = 3) {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, 12);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/**
 * Calculate exact center-to-center pitch distance for two meshing gears
 * @param {number} module - Gear module
 * @param {number} teeth1 - Teeth on gear 1
 * @param {number} teeth2 - Teeth on gear 2
 * @returns {number} Center distance
 */
export function calculatePitchDistance(module, teeth1, teeth2) {
  return module * (teeth1 + teeth2) / 2;
}

/**
 * Calculate angular gear ratio (gear2 rotates -z1/z2 times gear1 rotation)
 * @param {number} teeth1 - Teeth on driving gear
 * @param {number} teeth2 - Teeth on driven gear
 * @returns {number} Angular ratio (negative for opposite rotation)
 */
export function calculateGearRatio(teeth1, teeth2) {
  return -teeth1 / teeth2;
}

/**
 * Calculate all gear positions for a gear train
 * @param {Array} gearSpecs - Array of { teeth, module, name } for each gear
 * @returns {Array} Array of { name, position, rotation, ratio } for each gear
 */
export function calculateGearTrainLayout(gearSpecs) {
  const layout = [];
  let currentX = 0;

  for (let i = 0; i < gearSpecs.length; i++) {
    const gear = gearSpecs[i];
    const pitchRadius = gear.module * gear.teeth / 2;

    if (i === 0) {
      // First gear at origin
      layout.push({
        name: gear.name,
        position: new THREE.Vector3(0, 0, 0),
        rotation: 0,
        ratio: 1,
        pitchRadius,
      });
      currentX = pitchRadius;
    } else {
      // Subsequent gears mesh with previous
      const prevGear = gearSpecs[i - 1];
      const prevPitchRadius = prevGear.module * prevGear.teeth / 2;
      const distance = calculatePitchDistance(prevGear.module, prevGear.teeth, gear.teeth);
      
      currentX += distance;
      
      // Calculate cumulative ratio from first gear
      let ratio = 1;
      for (let j = 1; j <= i; j++) {
        ratio *= calculateGearRatio(gearSpecs[j - 1].teeth, gearSpecs[j].teeth);
      }

      layout.push({
        name: gear.name,
        position: new THREE.Vector3(currentX, 0, 0),
        rotation: 0, // Will be set based on ratio
        ratio,
        pitchRadius,
      });
    }
  }

  return layout;
}

/**
 * Create complete gear with jewel bushing and arbor pin
 * @param {Object} params - Gear parameters
 * @returns {Object} { gearGeometry, jewelGeometry, arborGeometry, pitchDistance, gearRatio }
 */
export function createCompleteGear(params) {
  const gearGeometry = createGearGeometry(params);
  const hubRadius = params.hubRadius || 8;
  const jewelGeometry = createJewelBushingGeometry(hubRadius * 0.3, hubRadius * 0.6, params.thickness * 0.8);
  const arborGeometry = createArborPinGeometry(hubRadius * 0.25, params.thickness * 1.2);

  const pitchRadius = params.module * params.teeth / 2;
  const teeth = params.teeth;
  const module = params.module;

  return {
    gearGeometry,
    jewelGeometry,
    arborGeometry,
    pitchRadius,
    teeth,
    module,
    pitchDistance: (otherGear) => calculatePitchDistance(module, teeth, otherGear.teeth || otherGear),
    gearRatio: (otherGear) => calculateGearRatio(teeth, otherGear.teeth || otherGear),
  };
}

export default {
  createGearGeometry,
  createJewelBushingGeometry,
  createArborPinGeometry,
  calculatePitchDistance,
  calculateGearRatio,
  calculateGearTrainLayout,
  createCompleteGear,
  createToothProfile,
  generateInvolutePoints,
};