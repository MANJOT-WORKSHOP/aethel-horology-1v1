/**
 * AETHEL HOROLOGY — Escapement Builder
 * Sawtooth escape wheel, oscillating Swiss anchor pallet fork, 
 * multi-spoke balance wheel with micro timing weights, 
 * and rotating skeletonized tourbillon bridge cage
 */

import * as THREE from 'three';
import { BufferGeometry, Shape, ExtrudeGeometry, CylinderGeometry, BoxGeometry, SphereGeometry, TorusGeometry, LatheGeometry, Vector2, Matrix4, InstancedMesh } from 'three';

/**
 * Create escape wheel (sawtooth profile)
 * @param {Object} params - Escape wheel parameters
 * @returns {BufferGeometry}
 */
export function createEscapeWheel(params) {
  const {
    teeth = 15,
    outerRadius = 6,
    innerRadius = 2.5,
    toothHeight = 1.8,
    thickness = 1.2,
    hubRadius = 3,
    spokeCount = 4,
    bevelSize = 0.15,
  } = params;

  // Create sawtooth tooth profile
  const toothShape = new Shape();
  const toothAngle = (Math.PI * 2) / teeth;
  const halfToothAngle = toothAngle / 2;
  
  // Sawtooth profile: steep entry face, shallow exit face
  const entryAngle = 24 * Math.PI / 180; // 24 degrees
  const exitAngle = 30 * Math.PI / 180;  // 30 degrees
  
  const pitchRadius = outerRadius - toothHeight / 2;
  
  // Start at root on right side
  toothShape.moveTo(
    (innerRadius + toothHeight * 0.3) * Math.cos(-halfToothAngle * 0.5),
    (innerRadius + toothHeight * 0.3) * Math.sin(-halfToothAngle * 0.5)
  );
  
  // Entry face (steep)
  toothShape.lineTo(
    (pitchRadius + toothHeight * 0.6) * Math.cos(-halfToothAngle * 0.8),
    (pitchRadius + toothHeight * 0.6) * Math.sin(-halfToothAngle * 0.8)
  );
  
  // Tip
  toothShape.lineTo(
    (outerRadius) * Math.cos(-halfToothAngle * 0.3),
    (outerRadius) * Math.sin(-halfToothAngle * 0.3)
  );
  
  // Exit face (shallow)
  toothShape.lineTo(
    (pitchRadius - toothHeight * 0.2) * Math.cos(halfToothAngle * 0.8),
    (pitchRadius - toothHeight * 0.2) * Math.sin(halfToothAngle * 0.8)
  );
  
  // Root
  toothShape.lineTo(
    (innerRadius + toothHeight * 0.3) * Math.cos(halfToothAngle * 0.5),
    (innerRadius + toothHeight * 0.3) * Math.sin(halfToothAngle * 0.5)
  );

  // Extrude teeth
  const toothGeometry = new ExtrudeGeometry(toothShape, {
    depth: thickness,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 2,
  });
  toothGeometry.rotateX(-Math.PI / 2);

  // Create wheel body (spoked)
  const wheelGeometry = new BufferGeometry();
  const wheelPositions = [];
  const wheelNormals = [];
  const wheelUvs = [];
  let wheelIdxOffset = 0;
  const wheelIndices = [];

  function addWheelPart(geom) {
    const pos = geom.getAttribute('position');
    const norm = geom.getAttribute('normal');
    const uv = geom.getAttribute('uv');
    const idx = geom.getIndex();
    
    for (let i = 0; i < pos.count; i++) {
      wheelPositions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (norm) wheelNormals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      if (uv) wheelUvs.push(uv.getX(i), uv.getY(i));
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        wheelIndices.push(idx.getX(i) + wheelIdxOffset);
      }
    }
    wheelIdxOffset += pos.count;
  }

  // Rim
  const rimShape = new Shape();
  rimShape.absarc(0, 0, outerRadius - toothHeight * 0.3, 0, Math.PI * 2, false);
  rimShape.holes.push(new THREE.Path().absarc(0, 0, innerRadius + 1, 0, Math.PI * 2, true));
  const rimExtrude = new ExtrudeGeometry(rimShape, { depth: thickness });
  rimExtrude.rotateX(-Math.PI / 2);
  addWheelPart(rimExtrude);

  // Spokes
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spokeShape = new Shape();
    const spokeWidth = 1.2;
    const r1 = hubRadius + spokeWidth;
    const r2 = innerRadius - 0.5;
    
    spokeShape.moveTo(r1 * Math.cos(angle - spokeWidth / r1), r1 * Math.sin(angle - spokeWidth / r1));
    spokeShape.lineTo(r2 * Math.cos(angle - spokeWidth / r2), r2 * Math.sin(angle - spokeWidth / r2));
    spokeShape.lineTo(r2 * Math.cos(angle + spokeWidth / r2), r2 * Math.sin(angle + spokeWidth / r2));
    spokeShape.lineTo(r1 * Math.cos(angle + spokeWidth / r1), r1 * Math.sin(angle + spokeWidth / r1));
    
    const spokeExtrude = new ExtrudeGeometry(spokeShape, { depth: thickness });
    spokeExtrude.rotateX(-Math.PI / 2);
    addWheelPart(spokeExtrude);
  }

  // Hub
  const hubGeometry = new CylinderGeometry(hubRadius, hubRadius, thickness, 24);
  hubGeometry.rotateX(-Math.PI / 2);
  addWheelPart(hubGeometry);

  // Arbor hole
  const arborRadius = hubRadius * 0.35;
  const arborGeometry = new CylinderGeometry(arborRadius, arborRadius, thickness + 0.5, 16);
  arborGeometry.rotateX(-Math.PI / 2);
  // We'd subtract this with CSG, but for now just note it

  // Add teeth around the rim
  for (let i = 0; i < teeth; i++) {
    const angle = (i / teeth) * Math.PI * 2;
    const matrix = new Matrix4().makeRotationY(angle);
    
    const posAttr = toothGeometry.getAttribute('position');
    const normAttr = toothGeometry.getAttribute('normal');
    const uvAttr = toothGeometry.getAttribute('uv');
    const idxAttr = toothGeometry.getIndex();
    
    const tempPos = new THREE.Vector3();
    const tempNorm = new THREE.Vector3();
    
    for (let j = 0; j < posAttr.count; j++) {
      tempPos.fromBufferAttribute(posAttr, j).applyMatrix4(matrix);
      wheelPositions.push(tempPos.x, tempPos.y, tempPos.z);
      
      if (normAttr) {
        tempNorm.fromBufferAttribute(normAttr, j);
        tempNorm.applyMatrix4(matrix).normalize();
        wheelNormals.push(tempNorm.x, tempNorm.y, tempNorm.z);
      }
      
      if (uvAttr) {
        wheelUvs.push(uvAttr.getX(j), uvAttr.getY(j));
      }
    }
    
    if (idxAttr) {
      for (let j = 0; j < idxAttr.count; j++) {
        wheelIndices.push(idxAttr.getX(j) + wheelIdxOffset);
      }
    }
    wheelIdxOffset += posAttr.count;
  }

  wheelGeometry.setAttribute('position', new THREE.Float32BufferAttribute(wheelPositions, 3));
  wheelGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(wheelNormals, 3));
  wheelGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(wheelUvs, 2));
  wheelGeometry.setIndex(wheelIndices);
  wheelGeometry.computeBoundingSphere();

  return wheelGeometry;
}

/**
 * Create Swiss anchor pallet fork
 * @param {Object} params - Pallet fork parameters
 * @returns {BufferGeometry}
 */
export function createPalletFork(params) {
  const {
    length = 12,
    width = 1.5,
    thickness = 0.8,
    palletRadius = 1.2,
    palletThickness = 1.5,
    impulseAngle = 52 * Math.PI / 180,
    forkAngle = 10 * Math.PI / 180,
    jewelRadius = 0.5,
    jewelHeight = 0.8,
  } = params;

  const mergedGeometry = new BufferGeometry();
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  let indexOffset = 0;
  const mergedIndices = [];

  function mergeGeom(geom, matrix = new Matrix4()) {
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
        tempNorm.fromBufferAttribute(normAttr, i);
        tempNorm.applyMatrix4(matrix).normalize();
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

  // Fork body (Y-shaped)
  const forkShape = new Shape();
  const halfWidth = width / 2;
  const halfLength = length / 2;
  const forkWidth = width * 1.5;
  
  // Main stem
  forkShape.moveTo(-halfWidth, -halfLength);
  forkShape.lineTo(halfWidth, -halfLength);
  forkShape.lineTo(halfWidth, 0);
  
  // Right fork horn
  forkShape.lineTo(forkWidth / 2, 0);
  forkShape.lineTo(forkWidth / 2, halfLength * 0.8);
  forkShape.lineTo(halfWidth, halfLength * 0.8);
  
  // Left fork horn
  forkShape.lineTo(halfWidth, 0);
  forkShape.lineTo(-halfWidth, 0);
  forkShape.lineTo(-forkWidth / 2, 0);
  forkShape.lineTo(-forkWidth / 2, halfLength * 0.8);
  forkShape.lineTo(-halfWidth, halfLength * 0.8);
  forkShape.lineTo(-halfWidth, halfLength);
  forkShape.lineTo(halfWidth, halfLength);
  forkShape.lineTo(halfWidth, halfLength * 0.8);
  
  const forkExtrude = new ExtrudeGeometry(forkShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  forkExtrude.rotateX(-Math.PI / 2);
  mergeGeom(forkExtrude);

  // Entry pallet jewel (right side)
  const entryJewelAngle = impulseAngle / 2;
  const entryJewelPos = new THREE.Vector3(
    Math.sin(entryJewelAngle) * palletRadius,
    halfLength * 0.85,
    -Math.cos(entryJewelAngle) * palletRadius
  );
  
  const jewelGeometry = new CylinderGeometry(jewelRadius, jewelRadius, jewelHeight, 12);
  jewelGeometry.rotateX(-Math.PI / 2);
  const entryMatrix = new Matrix4().makeRotationY(entryJewelAngle);
  entryMatrix.setPosition(entryJewelPos.x, entryJewelPos.y, entryJewelPos.z);
  mergeGeom(jewelGeometry, entryMatrix);

  // Exit pallet jewel (left side)
  const exitJewelPos = new THREE.Vector3(
    -Math.sin(entryJewelAngle) * palletRadius,
    halfLength * 0.85,
    -Math.cos(entryJewelAngle) * palletRadius
  );
  
  const exitMatrix = new Matrix4().makeRotationY(-entryJewelAngle);
  exitMatrix.setPosition(exitJewelPos.x, exitJewelPos.y, exitJewelPos.z);
  mergeGeom(jewelGeometry, exitMatrix);

  // Pivot hole (at top of fork)
  const pivotGeometry = new CylinderGeometry(0.3, 0.3, thickness + 0.5, 12);
  pivotGeometry.rotateX(-Math.PI / 2);
  pivotGeometry.translate(0, halfLength - 0.5, 0);
  mergeGeom(pivotGeometry);

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();

  return mergedGeometry;
}

/**
 * Create balance wheel with micro timing weights
 * @param {Object} params - Balance wheel parameters
 * @returns {BufferGeometry}
 */
export function createBalanceWheel(params) {
  const {
    outerRadius = 5.5,
    innerRadius = 2.5,
    thickness = 0.9,
    rimWidth = 1.5,
    spokeCount = 3,
    spokeWidth = 1.0,
    weightCount = 4,
    weightSize = 0.4,
    weightRadius = 4.8,
    hubRadius = 1.8,
    hubHeight = 1.2,
    balanceSpringCollet = 0.8,
  } = params;

  const mergedGeometry = new BufferGeometry();
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  let indexOffset = 0;
  const mergedIndices = [];

  function mergeGeom(geom, matrix = new Matrix4()) {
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
        tempNorm.fromBufferAttribute(normAttr, i);
        tempNorm.applyMatrix4(matrix).normalize();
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

  // Rim (heavy outer ring for moment of inertia)
  const rimShape = new Shape();
  rimShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  rimShape.holes.push(new THREE.Path().absarc(0, 0, outerRadius - rimWidth, 0, Math.PI * 2, true));
  const rimExtrude = new ExtrudeGeometry(rimShape, { depth: thickness });
  rimExtrude.rotateX(-Math.PI / 2);
  mergeGeom(rimExtrude);

  // Spokes
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spokeShape = new Shape();
    const r1 = outerRadius - rimWidth;
    const r2 = hubRadius + spokeWidth;
    
    spokeShape.moveTo(r1 * Math.cos(angle - spokeWidth / r1), r1 * Math.sin(angle - spokeWidth / r1));
    spokeShape.lineTo(r2 * Math.cos(angle - spokeWidth / r2), r2 * Math.sin(angle - spokeWidth / r2));
    spokeShape.lineTo(r2 * Math.cos(angle + spokeWidth / r2), r2 * Math.sin(angle + spokeWidth / r2));
    spokeShape.lineTo(r1 * Math.cos(angle + spokeWidth / r1), r1 * Math.sin(angle + spokeWidth / r1));
    
    const spokeExtrude = new ExtrudeGeometry(spokeShape, { depth: thickness });
    spokeExtrude.rotateX(-Math.PI / 2);
    mergeGeom(spokeExtrude);
  }

  // Hub
  const hubGeometry = new CylinderGeometry(hubRadius, hubRadius, hubHeight, 24);
  hubGeometry.rotateX(-Math.PI / 2);
  hubGeometry.translate(0, hubHeight / 2 - thickness / 2, 0);
  mergeGeom(hubGeometry);

  // Collet (for hairspring attachment)
  const colletGeometry = new CylinderGeometry(balanceSpringCollet, balanceSpringCollet, 0.5, 16);
  colletGeometry.rotateX(-Math.PI / 2);
  colletGeometry.translate(0, hubHeight / 2 - thickness / 2 - 0.25, 0);
  mergeGeom(colletGeometry);

  // Micro timing weights (screws on rim)
  for (let i = 0; i < weightCount; i++) {
    const angle = (i / weightCount) * Math.PI * 2;
    const weightGeometry = new BoxGeometry(weightSize * 1.5, weightSize, weightSize * 0.8);
    weightGeometry.translate(
      weightRadius * Math.sin(angle),
      weightRadius * Math.cos(angle) - thickness / 2,
      0
    );
    weightGeometry.rotateY(angle);
    mergeGeom(weightGeometry);
  }

  // Additional fine adjustment weights (smaller, between main weights)
  for (let i = 0; i < weightCount; i++) {
    const angle = (i / weightCount + 0.5 / weightCount) * Math.PI * 2;
    const weightGeometry = new BoxGeometry(weightSize * 0.8, weightSize * 0.6, weightSize * 0.6);
    weightGeometry.translate(
      (weightRadius - 0.5) * Math.sin(angle),
      (weightRadius - 0.5) * Math.cos(angle) - thickness / 2,
      0
    );
    weightGeometry.rotateY(angle);
    mergeGeom(weightGeometry);
  }

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();

  return mergedGeometry;
}

/**
 * Create tourbillon cage (rotating carriage)
 * @param {Object} params - Tourbillon parameters
 * @returns {BufferGeometry}
 */
export function createTourbillonCage(params) {
  const {
    diameter = 14,
    height = 6,
    pillarCount = 3,
    pillarWidth = 1.2,
    bridgeWidth = 2,
    bridgeThickness = 0.8,
    upperBridge = true,
    lowerBridge = true,
  } = params;

  const radius = diameter / 2;
  const mergedGeometry = new BufferGeometry();
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  let indexOffset = 0;
  const mergedIndices = [];

  function mergeGeom(geom, matrix = new Matrix4()) {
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
        tempNorm.fromBufferAttribute(normAttr, i);
        tempNorm.applyMatrix4(matrix).normalize();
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

  // Pillars (vertical columns)
  for (let i = 0; i < pillarCount; i++) {
    const angle = (i / pillarCount) * Math.PI * 2;
    const pillarGeometry = new BoxGeometry(pillarWidth, height, pillarWidth);
    pillarGeometry.translate(
      (radius - pillarWidth / 2) * Math.sin(angle),
      0,
      (radius - pillarWidth / 2) * Math.cos(angle)
    );
    mergeGeom(pillarGeometry);
  }

  // Lower bridge (platform for escape wheel)
  if (lowerBridge) {
    const bridgeShape = new Shape();
    bridgeShape.absarc(0, 0, radius - pillarWidth, 0, Math.PI * 2, false);
    bridgeShape.holes.push(new THREE.Path().absarc(0, 0, radius - pillarWidth - bridgeWidth, 0, Math.PI * 2, true));
    
    const bridgeExtrude = new ExtrudeGeometry(bridgeShape, { depth: bridgeThickness });
    bridgeExtrude.rotateX(-Math.PI / 2);
    bridgeExtrude.translate(0, -height / 2 + bridgeThickness / 2, 0);
    mergeGeom(bridgeExtrude);
  }

  // Upper bridge (platform for balance wheel)
  if (upperBridge) {
    const bridgeShape = new Shape();
    bridgeShape.absarc(0, 0, radius - pillarWidth, 0, Math.PI * 2, false);
    bridgeShape.holes.push(new THREE.Path().absarc(0, 0, radius - pillarWidth - bridgeWidth, 0, Math.PI * 2, true));
    
    const bridgeExtrude = new ExtrudeGeometry(bridgeShape, { depth: bridgeThickness });
    bridgeExtrude.rotateX(-Math.PI / 2);
    bridgeExtrude.translate(0, height / 2 - bridgeThickness / 2, 0);
    mergeGeom(bridgeExtrude);
  }

  // Center pivot (for cage rotation)
  const pivotGeometry = new CylinderGeometry(1.5, 1.5, height + 1, 16);
  pivotGeometry.rotateX(-Math.PI / 2);
  mergeGeom(pivotGeometry);

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();

  return mergedGeometry;
}

/**
 * Create complete escapement assembly
 * @param {Object} params - Escapement parameters
 * @returns {Object} Complete escapement geometries
 */
export function createCompleteEscapement(params) {
  const escapeWheel = createEscapeWheel(params.escapeWheel || {});
  const palletFork = createPalletFork(params.palletFork || {});
  const balanceWheel = createBalanceWheel(params.balanceWheel || {});
  const tourbillonCage = createTourbillonCage(params.tourbillonCage || {});

  return {
    escapeWheel,
    palletFork,
    balanceWheel,
    tourbillonCage,
    // Animation parameters
    beatRate: 4, // Hz (28,800 vph = 4 Hz)
    liftAngle: 52 * Math.PI / 180,
    dropAngle: 2 * Math.PI / 180,
  };
}

export default {
  createEscapeWheel,
  createPalletFork,
  createBalanceWheel,
  createTourbillonCage,
  createCompleteEscapement,
};