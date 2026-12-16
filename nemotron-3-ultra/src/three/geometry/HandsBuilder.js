/**
 * AETHEL HOROLOGY — Hands Builder
 * Faceted Dauphine hour and minute hands plus counterbalanced needle seconds hand
 * Synced to real local system time with smooth sweep, 4 Hz micro-step, 60x Time-Lapse, 
 * and Manual Crown Wind modes
 */

import * as THREE from 'three';
import { BufferGeometry, Shape, ExtrudeGeometry, BoxGeometry, CylinderGeometry, ConeGeometry, Vector2, Matrix4 } from 'three';

/**
 * Create Dauphine hand shape (faceted, elegant tapered hand)
 * @param {Object} params - Hand parameters
 * @returns {Shape}
 */
function createDauphineShape(params) {
  const {
    length = 20,
    maxWidth = 2.5,
    tailLength = 3,
    tailWidth = 1.8,
    facetAngle = 15 * Math.PI / 180,
    centerRidge = true,
  } = params;

  const shape = new Shape();
  const halfMaxWidth = maxWidth / 2;
  const halfTailWidth = tailWidth / 2;

  // Start at tail center bottom
  shape.moveTo(0, -tailLength);

  // Tail left side
  shape.lineTo(-halfTailWidth, -tailLength);
  shape.lineTo(-halfTailWidth, 0);

  // Body left side with facet
  if (centerRidge) {
    // Faceted: goes in at center ridge
    shape.lineTo(-halfMaxWidth * 0.3, length * 0.3);
    shape.lineTo(-halfMaxWidth, length * 0.6);
    shape.lineTo(0, length); // Center tip
  } else {
    // Simple taper
    shape.lineTo(-halfMaxWidth, length * 0.7);
    shape.lineTo(0, length);
  }

  // Body right side (mirror)
  if (centerRidge) {
    shape.lineTo(halfMaxWidth, length * 0.6);
    shape.lineTo(halfMaxWidth * 0.3, length * 0.3);
  } else {
    shape.lineTo(halfMaxWidth, length * 0.7);
  }
  shape.lineTo(halfTailWidth, 0);
  shape.lineTo(halfTailWidth, -tailLength);
  shape.lineTo(0, -tailLength);

  return shape;
}

/**
 * Create needle seconds hand (thin, counterbalanced)
 * @param {Object} params - Hand parameters
 * @returns {Shape}
 */
function createNeedleShape(params) {
  const {
    length = 24,
    width = 0.3,
    counterweightLength = 4,
    counterweightWidth = 1.2,
    tipLength = 1.5,
  } = params;

  const shape = new Shape();
  const halfWidth = width / 2;
  const halfCWWidth = counterweightWidth / 2;

  // Start at counterweight tip
  shape.moveTo(0, -counterweightLength);
  shape.lineTo(-halfCWWidth, -counterweightLength);
  shape.lineTo(-halfCWWidth, 0);
  shape.lineTo(-halfWidth, 0);
  shape.lineTo(-halfWidth, length - tipLength);
  shape.lineTo(0, length); // Sharp tip
  shape.lineTo(halfWidth, length - tipLength);
  shape.lineTo(halfWidth, 0);
  shape.lineTo(halfCWWidth, 0);
  shape.lineTo(halfCWWidth, -counterweightLength);
  shape.lineTo(0, -counterweightLength);

  return shape;
}

/**
 * Create hour hand (shorter, wider Dauphine)
 * @param {Object} params - Hand parameters
 * @returns {BufferGeometry}
 */
export function createHourHand(params) {
  const {
    length = 14,
    maxWidth = 3.2,
    tailLength = 2.5,
    tailWidth = 2.2,
    thickness = 0.6,
    bevelSize = 0.12,
    centerRidge = true,
    counterweight = true,
  } = params;

  const shape = createDauphineShape({ length, maxWidth, tailLength, tailWidth, centerRidge });

  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 3,
    steps: 1,
  });
  geometry.rotateX(-Math.PI / 2);

  // Center pivot hole
  const pivotRadius = 0.4;
  // Would subtract with CSG

  // Add counterweight if needed (already in shape)
  if (counterweight) {
    // The tail serves as counterweight
  }

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Create minute hand (longer, narrower Dauphine)
 * @param {Object} params - Hand parameters
 * @returns {BufferGeometry}
 */
export function createMinuteHand(params) {
  const {
    length = 22,
    maxWidth = 2.5,
    tailLength = 3.5,
    tailWidth = 1.8,
    thickness = 0.5,
    bevelSize = 0.1,
    centerRidge = true,
  } = params;

  const shape = createDauphineShape({ length, maxWidth, tailLength, tailWidth, centerRidge });

  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 3,
  });
  geometry.rotateX(-Math.PI / 2);

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Create seconds hand (needle style with counterweight)
 * @param {Object} params - Hand parameters
 * @returns {BufferGeometry}
 */
export function createSecondsHand(params) {
  const {
    length = 24,
    width = 0.3,
    counterweightLength = 4,
    counterweightWidth = 1.2,
    tipLength = 1.5,
    thickness = 0.25,
    bevelSize = 0.05,
    pivotRadius = 0.3,
  } = params;

  const shape = createNeedleShape({ length, width, counterweightLength, counterweightWidth, tipLength });

  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Create sub-dial hand (small Dauphine for sub-seconds or power reserve)
 * @param {Object} params - Hand parameters
 * @returns {BufferGeometry}
 */
export function createSubDialHand(params) {
  const {
    length = 8,
    maxWidth = 1.2,
    tailLength = 1.5,
    tailWidth = 0.8,
    thickness = 0.3,
    bevelSize = 0.06,
  } = params;

  const shape = createDauphineShape({ length, maxWidth, tailLength, tailWidth, centerRidge: false });

  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize: bevelSize,
    bevelSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Create hand pivot/jewel assembly
 * @param {Object} params - Pivot parameters
 * @returns {BufferGeometry}
 */
export function createHandPivot(params) {
  const {
    radius = 0.8,
    height = 1.2,
    jewelRadius = 0.3,
    jewelHeight = 0.6,
    capRadius = 0.6,
    capHeight = 0.3,
    radialSegments = 16,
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

  // Base post
  const postGeometry = new CylinderGeometry(radius, radius * 0.8, height, radialSegments);
  postGeometry.rotateX(-Math.PI / 2);
  mergeGeom(postGeometry);

  // Jewel
  const jewelGeometry = new CylinderGeometry(jewelRadius, jewelRadius, jewelHeight, radialSegments);
  jewelGeometry.rotateX(-Math.PI / 2);
  jewelGeometry.translate(0, height + jewelHeight / 2, 0);
  mergeGeom(jewelGeometry);

  // Cap
  const capGeometry = new CylinderGeometry(capRadius, capRadius, capHeight, radialSegments);
  capGeometry.rotateX(-Math.PI / 2);
  capGeometry.translate(0, height + jewelHeight + capHeight / 2, 0);
  mergeGeom(capGeometry);

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();

  return mergedGeometry;
}

/**
 * Calculate hand rotations for given time
 * @param {Object} time - Time object { hours, minutes, seconds, milliseconds }
 * @param {string} mode - Time mode: 'live', 'smooth', 'step4hz', 'warp60x', 'crownWind'
 * @param {number} crownWindAmount - For crown wind mode (0-1)
 * @returns {Object} Rotations in radians for hour, minute, second hands
 */
export function calculateHandRotations(time, mode = 'live', crownWindAmount = 0) {
  let { hours, minutes, seconds, milliseconds } = time;

  // Normalize hours to 12-hour format
  hours = hours % 12;

  let hourRotation, minuteRotation, secondRotation;

  switch (mode) {
    case 'smooth':
      // Smooth continuous sweep
      secondRotation = -((seconds + milliseconds / 1000) / 60) * Math.PI * 2;
      minuteRotation = -((minutes + seconds / 60) / 60) * Math.PI * 2;
      hourRotation = -((hours + minutes / 60) / 12) * Math.PI * 2;
      break;

    case 'step4hz':
      // 4 Hz micro-step (8 steps per second = 28,800 vph)
      const stepsPerSecond = 8;
      const steppedSeconds = Math.floor(seconds * stepsPerSecond + milliseconds / 1000 * stepsPerSecond) / stepsPerSecond;
      secondRotation = -(steppedSeconds / 60) * Math.PI * 2;
      minuteRotation = -((minutes + steppedSeconds / 60) / 60) * Math.PI * 2;
      hourRotation = -((hours + minutes / 60) / 12) * Math.PI * 2;
      break;

    case 'warp60x':
      // 60x time lapse
      const warpFactor = 60;
      const totalSeconds = (hours * 3600 + minutes * 60 + seconds) * warpFactor + milliseconds / 1000 * warpFactor;
      const warpHours = Math.floor(totalSeconds / 3600) % 12;
      const warpMinutes = Math.floor((totalSeconds % 3600) / 60);
      const warpSeconds = totalSeconds % 60;
      
      secondRotation = -(warpSeconds / 60) * Math.PI * 2;
      minuteRotation = -((warpMinutes + warpSeconds / 60) / 60) * Math.PI * 2;
      hourRotation = -((warpHours + warpMinutes / 60) / 12) * Math.PI * 2;
      break;

    case 'crownWind':
      // Manual crown wind - hands move based on crown rotation
      // 1 full crown rotation = 1 hour forward
      const windHours = crownWindAmount * 12; // 0-12 hours
      const totalWindSeconds = windHours * 3600;
      const windH = Math.floor(totalWindSeconds / 3600) % 12;
      const windM = Math.floor((totalWindSeconds % 3600) / 60);
      const windS = totalWindSeconds % 60;
      
      secondRotation = -(windS / 60) * Math.PI * 2;
      minuteRotation = -((windM + windS / 60) / 60) * Math.PI * 2;
      hourRotation = -((windH + windM / 60) / 12) * Math.PI * 2;
      break;

    case 'live':
    default:
      // Live local time with smooth seconds
      secondRotation = -((seconds + milliseconds / 1000) / 60) * Math.PI * 2;
      minuteRotation = -((minutes + seconds / 60) / 60) * Math.PI * 2;
      hourRotation = -((hours + minutes / 60) / 12) * Math.PI * 2;
      break;
  }

  return {
    hour: hourRotation,
    minute: minuteRotation,
    second: secondRotation,
  };
}

/**
 * Get current local time as time object
 * @returns {Object} { hours, minutes, seconds, milliseconds }
 */
export function getCurrentTime() {
  const now = new Date();
  return {
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    milliseconds: now.getMilliseconds(),
  };
}

/**
 * Create complete hand set
 * @param {Object} params - Hand set parameters
 * @returns {Object} Complete hand geometries
 */
export function createCompleteHandSet(params) {
  const hourHand = createHourHand(params.hour || {});
  const minuteHand = createMinuteHand(params.minute || {});
  const secondsHand = createSecondsHand(params.seconds || {});
  const subDialHand = createSubDialHand(params.subDial || {});
  const pivot = createHandPivot(params.pivot || {});

  return {
    hourHand,
    minuteHand,
    secondsHand,
    subDialHand,
    pivot,
    calculateRotations: calculateHandRotations,
    getCurrentTime,
  };
}

export default {
  createHourHand,
  createMinuteHand,
  createSecondsHand,
  createSubDialHand,
  createHandPivot,
  calculateHandRotations,
  getCurrentTime,
  createCompleteHandSet,
  createDauphineShape,
  createNeedleShape,
};