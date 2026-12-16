/**
 * AETHEL HOROLOGY — Clock Case Builder
 * Sculpted architectural desk-clock housing with stepped chamfered bezel,
 * recessed satin-brushed flanks, carved lugs, machined plinth, fluted crown, 
 * and instanced hex-head bezel screws
 */

import * as THREE from 'three';
import { BufferGeometry, Vector3, Shape, ExtrudeGeometry, LatheGeometry, CylinderGeometry, BoxGeometry, SphereGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, Color } from 'three';

/**
 * Create a chamfered/beveled ring shape
 * @param {number} innerRadius - Inner radius
 * @param {number} outerRadius - Outer radius
 * @param {number} chamferSize - Size of chamfer
 * @returns {Shape}
 */
function createChamferedRing(innerRadius, outerRadius, chamferSize) {
  const shape = new Shape();
  
  // Outer profile with chamfers
  const r1 = outerRadius;
  const r2 = outerRadius - chamferSize;
  const r3 = innerRadius + chamferSize;
  const r4 = innerRadius;
  
  // Start at top-left of outer chamfer
  shape.moveTo(-r1, 0);
  shape.lineTo(-r2, chamferSize);
  shape.lineTo(-r2, -chamferSize);
  shape.lineTo(-r1, 0);
  
  // This approach is complex for a ring. Let's use a simpler method with ExtrudeGeometry
  // Actually, we'll create the ring as a lathe profile
  
  return shape;
}

/**
 * Create case main body with recessed flanks and lugs
 * @param {Object} params - Case parameters
 * @returns {BufferGeometry}
 */
export function createCaseBody(params) {
  const {
    diameter = 60,
    height = 18,
    bezelHeight = 3,
    flankDepth = 2,
    lugWidth = 14,
    lugHeight = 8,
    lugRadius = 4,
    crownPosition = '3h', // '12h' or '3h'
    crownSize = 5,
    plinthHeight = 6,
    plinthDiameter = 70,
    plinthChamfer = 3,
    screwCount = 6,
    screwRadius = 1.2,
    screwDistance = 28,
  } = params;

  const radius = diameter / 2;
  const mergedGeometry = new BufferGeometry();
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  let indexOffset = 0;
  const mergedIndices = [];

  function mergeGeom(geom, matrix = new THREE.Matrix4()) {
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

  // 1. Main case cylinder (recessed flank area)
  const caseHeight = height - bezelHeight;
  const caseGeometry = new CylinderGeometry(radius, radius, caseHeight, 64, 1, false);
  caseGeometry.translate(0, caseHeight / 2, 0);
  mergeGeom(caseGeometry);

  // 2. Recessed flank (inner cylinder)
  const flankRadius = radius - flankDepth;
  const flankGeometry = new CylinderGeometry(flankRadius, flankRadius, caseHeight - 1, 64, 1, true);
  flankGeometry.translate(0, (caseHeight - 1) / 2 + 0.5, 0);
  mergeGeom(flankGeometry);

  // 3. Lugs (at 12 and 6 o'clock for strap/spring bar attachment)
  for (const lugAngle of [Math.PI / 2, -Math.PI / 2]) {
    const lugShape = new Shape();
    // Rounded rectangle for lug
    const w = lugWidth / 2;
    const h = lugHeight / 2;
    const r = lugRadius;
    
    lugShape.moveTo(-w + r, -h);
    lugShape.lineTo(w - r, -h);
    lugShape.quadraticCurveTo(w, -h, w, -h + r);
    lugShape.lineTo(w, h - r);
    lugShape.quadraticCurveTo(w, h, w - r, h);
    lugShape.lineTo(-w + r, h);
    lugShape.quadraticCurveTo(-w, h, -w, h - r);
    lugShape.lineTo(-w, -h + r);
    lugShape.quadraticCurveTo(-w, -h, -w + r, -h);

    const lugExtrude = new ExtrudeGeometry(lugShape, {
      depth: caseHeight - 2,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 0.5,
      bevelSegments: 3,
    });
    lugExtrude.rotateX(-Math.PI / 2);
    
    const lugMatrix = new Matrix4().makeRotationY(lugAngle);
    lugMatrix.setPosition(
      (radius - flankDepth / 2) * Math.sin(lugAngle),
      caseHeight / 2,
      (radius - flankDepth / 2) * Math.cos(lugAngle)
    );
    mergeGeom(lugExtrude, lugMatrix);
  }

  // 4. Bezel ring (stepped chamfered)
  const bezelGeometry = new CylinderGeometry(radius + 1, radius + 1.5, bezelHeight, 64);
  bezelGeometry.translate(0, height - bezelHeight / 2, 0);
  mergeGeom(bezelGeometry);

  // Inner bevel on bezel
  const bezelInnerGeometry = new CylinderGeometry(radius - 0.5, radius, bezelHeight, 64);
  bezelInnerGeometry.translate(0, height - bezelHeight / 2, 0);
  mergeGeom(bezelInnerGeometry);

  // 5. Plinth/Base
  const plinthGeometry = new CylinderGeometry(plinthDiameter / 2, plinthDiameter / 2 + plinthChamfer, plinthHeight, 64);
  plinthGeometry.translate(0, -plinthHeight / 2, 0);
  mergeGeom(plinthGeometry);

  // Plinth top chamfer
  const plinthTopGeometry = new CylinderGeometry(plinthDiameter / 2 - 1, plinthDiameter / 2, 1, 64);
  plinthTopGeometry.translate(0, -0.5, 0);
  mergeGeom(plinthTopGeometry);

  // 6. Winding Crown
  const crownAngle = crownPosition === '12h' ? Math.PI / 2 : 0;
  const crownDistance = radius + 2;
  
  // Crown body - fluted cylinder
  const crownGeometry = new CylinderGeometry(crownSize / 2, crownSize / 2, crownSize * 1.5, 16);
  crownGeometry.rotateZ(Math.PI / 2);
  
  const crownMatrix = new Matrix4().makeRotationY(crownAngle);
  crownMatrix.setPosition(
    crownDistance * Math.sin(crownAngle),
    height * 0.6,
    crownDistance * Math.cos(crownAngle)
  );
  mergeGeom(crownGeometry, crownMatrix);

  // Crown flutes (radial grooves)
  for (let i = 0; i < 16; i++) {
    const fluteAngle = (i / 16) * Math.PI * 2;
    const fluteGeometry = new BoxGeometry(0.3, crownSize * 1.5, crownSize / 2);
    const fluteMatrix = new Matrix4().makeRotationY(crownAngle);
    fluteMatrix.multiply(new Matrix4().makeRotationZ(fluteAngle));
    fluteMatrix.setPosition(
      crownDistance * Math.sin(crownAngle) + Math.cos(fluteAngle) * (crownSize / 2 + 0.2),
      height * 0.6,
      crownDistance * Math.cos(crownAngle) + Math.sin(fluteAngle) * (crownSize / 2 + 0.2)
    );
    mergeGeom(fluteGeometry, fluteMatrix);
  }

  // Crown top (spherical)
  const crownTopGeometry = new SphereGeometry(crownSize / 2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const crownTopMatrix = new Matrix4().makeRotationY(crownAngle);
  crownTopMatrix.setPosition(
    crownDistance * Math.sin(crownAngle) + (crownSize * 1.5 / 2) * Math.sin(crownAngle),
    height * 0.6,
    crownDistance * Math.cos(crownAngle) + (crownSize * 1.5 / 2) * Math.cos(crownAngle)
  );
  mergeGeom(crownTopGeometry, crownTopMatrix);

  // 7. Hex-head bezel screws (InstancedMesh data)
  const screwPositions = [];
  const screwRotations = [];
  
  for (let i = 0; i < screwCount; i++) {
    const angle = (i / screwCount) * Math.PI * 2;
    screwPositions.push(
      screwDistance * Math.sin(angle),
      height - bezelHeight / 2,
      screwDistance * Math.cos(angle)
    );
    screwRotations.push(0, angle, 0);
  }

  // Create screw geometry (hex head + shaft)
  const screwHeadGeometry = new CylinderGeometry(screwRadius, screwRadius, 1.5, 6);
  const screwShaftGeometry = new CylinderGeometry(screwRadius * 0.7, screwRadius * 0.7, height * 0.8, 6);
  screwShaftGeometry.translate(0, -height * 0.4, 0);
  
  const screwGeometry = new BufferGeometry();
  // Merge head and shaft manually
  const screwPos = [];
  const screwNorm = [];
  const screwUv = [];
  let screwIdxOffset = 0;
  const screwIndices = [];

  function addScrewPart(geom) {
    const pos = geom.getAttribute('position');
    const norm = geom.getAttribute('normal');
    const uv = geom.getAttribute('uv');
    const idx = geom.getIndex();
    
    for (let i = 0; i < pos.count; i++) {
      screwPos.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (norm) screwNorm.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      if (uv) screwUv.push(uv.getX(i), uv.getY(i));
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        screwIndices.push(idx.getX(i) + screwIdxOffset);
      }
    }
    screwIdxOffset += pos.count;
  }
  
  addScrewPart(screwHeadGeometry);
  addScrewPart(screwShaftGeometry);
  
  screwGeometry.setAttribute('position', new THREE.Float32BufferAttribute(screwPos, 3));
  if (screwNorm.length) screwGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(screwNorm, 3));
  if (screwUv.length) screwGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(screwUv, 2));
  screwGeometry.setIndex(screwIndices);
  screwGeometry.computeBoundingSphere();

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();
  mergedGeometry.computeBoundingBox();

  return {
    caseGeometry: mergedGeometry,
    screwGeometry,
    screwPositions,
    screwRotations,
    screwCount,
    dimensions: {
      diameter,
      height,
      radius,
      plinthDiameter,
      plinthHeight,
    },
  };
}

/**
 * Create case back (exhibition glass with screw-down ring)
 * @param {Object} params - Case parameters
 * @returns {BufferGeometry}
 */
export function createCaseBack(params) {
  const { diameter = 60, height = 3, glassThickness = 1.5, ringHeight = 2 } = params;
  const radius = diameter / 2;

  const mergedGeometry = new BufferGeometry();
  const mergedPositions = [];
  const mergedNormals = [];
  const mergedUvs = [];
  let indexOffset = 0;
  const mergedIndices = [];

  function mergeGeom(geom, matrix = new THREE.Matrix4()) {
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

  // Outer ring
  const ringGeometry = new CylinderGeometry(radius, radius, ringHeight, 64);
  ringGeometry.translate(0, -ringHeight / 2, 0);
  mergeGeom(ringGeometry);

  // Inner step for glass
  const stepGeometry = new CylinderGeometry(radius - 3, radius - 3, ringHeight - 0.5, 64);
  stepGeometry.translate(0, -(ringHeight - 0.5) / 2 - 0.25, 0);
  mergeGeom(stepGeometry);

  // Exhibition glass (sapphire)
  const glassGeometry = new CylinderGeometry(radius - 3.5, radius - 3.5, glassThickness, 64);
  glassGeometry.translate(0, -ringHeight - glassThickness / 2, 0);
  mergeGeom(glassGeometry);

  // Gasket groove
  const gasketGeometry = new CylinderGeometry(radius - 2, radius - 2.5, 0.5, 64);
  gasketGeometry.translate(0, -ringHeight - 0.25, 0);
  mergeGeom(gasketGeometry);

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();

  return mergedGeometry;
}

/**
 * Create complete case assembly
 * @param {Object} params - Case parameters
 * @returns {Object} Complete case with body, back, screws
 */
export function createCompleteCase(params) {
  const body = createCaseBody(params);
  const back = createCaseBack(params);

  return {
    ...body,
    backGeometry: back,
  };
}

export default {
  createCaseBody,
  createCaseBack,
  createCompleteCase,
};