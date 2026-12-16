/**
 * AETHEL HOROLOGY — Sapphire Dome Builder
 * Custom LatheGeometry curved optical sapphire crystal with physically accurate
 * optical properties: transmission=0.95, ior=1.77, thickness=0.45, roughness=0.03,
 * subtle anti-reflective blue-violet sheen
 */

import * as THREE from 'three';
import { BufferGeometry, LatheGeometry, Vector2, Shape, ExtrudeGeometry, MeshPhysicalMaterial, Color } from 'three';

/**
 * Create sapphire crystal dome profile points for LatheGeometry
 * @param {Object} params - Dome parameters
 * @returns {Vector2[]} Profile points for lathe
 */
function createDomeProfile(params) {
  const {
    baseRadius = 28,
    height = 8,
    edgeThickness = 2.5,
    curvature = 0.6, // 0 = flat, 1 = hemispherical
    antiReflectiveSteps = 3,
  } = params;

  const points = [];
  const segments = 64;

  // Outer profile (from center to edge)
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const r = baseRadius * t;
    
    // Curved profile: combination of spherical and parabolic
    let y;
    if (t < 0.05) {
      // Flat center for dial clearance
      y = height * 0.02;
    } else if (t < 0.8) {
      // Main dome curve - spherical cap
      const sphereRadius = (baseRadius * baseRadius + height * height) / (2 * height);
      const sphereCenter = sphereRadius - height;
      y = sphereCenter + Math.sqrt(Math.max(0, sphereRadius * sphereRadius - r * r));
      // Blend with parabolic for more optical accuracy
      const parabolicY = height * (1 - (1 - t) * (1 - t)) * curvature;
      y = y * 0.7 + parabolicY * 0.3;
    } else {
      // Edge roll-off
      const edgeT = (t - 0.8) / 0.2;
      const edgeY = height * (1 - edgeT * edgeT * 0.5);
      y = edgeY;
    }
    
    points.push(new Vector2(r, y));
  }

  // Add anti-reflective coating steps (very thin layers at the edge)
  // These are represented as slight variations in the profile for the material

  return points;
}

/**
 * Create the main sapphire dome geometry
 * @param {Object} params - Dome parameters
 * @returns {LatheGeometry}
 */
export function createSapphireDome(params) {
  const {
    baseRadius = 28,
    height = 8,
    radialSegments = 64,
    verticalSegments = 32,
  } = params;

  const profile = createDomeProfile({ baseRadius, height });
  
  const geometry = new LatheGeometry(profile, radialSegments, 0, Math.PI * 2);
  
  // Ensure normals point outward
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();

  // Add UV coordinates for potential coating textures
  const uvs = [];
  const posAttr = geometry.getAttribute('position');
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = posAttr.getY(i);
    
    const u = 0.5 + Math.atan2(z, x) / (Math.PI * 2);
    const v = y / height;
    uvs.push(u, v);
  }
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  return geometry;
}

/**
 * Create sapphire dome with beveled edge (for bezel seating)
 * @param {Object} params - Dome parameters
 * @returns {BufferGeometry}
 */
export function createBeveledSapphireDome(params) {
  const {
    baseRadius = 28,
    height = 8,
    bevelWidth = 1.5,
    bevelAngle = 45 * Math.PI / 180,
    radialSegments = 64,
  } = params;

  // Main dome
  const domeGeometry = createSapphireDome({ baseRadius, height, radialSegments });

  // Create bevel as separate geometry (thin ring at edge)
  const bevelProfile = [];
  const bevelHeight = bevelWidth * Math.tan(bevelAngle);
  
  // Inner edge of bevel
  bevelProfile.push(new Vector2(baseRadius - bevelWidth, height - bevelHeight));
  // Outer edge of bevel
  bevelProfile.push(new Vector2(baseRadius, height));
  // Bottom outer edge
  bevelProfile.push(new Vector2(baseRadius, height - 0.5));
  // Bottom inner edge
  bevelProfile.push(new Vector2(baseRadius - bevelWidth, height - bevelHeight - 0.5));

  const bevelGeometry = new LatheGeometry(bevelProfile, radialSegments, 0, Math.PI * 2);
  bevelGeometry.computeVertexNormals();

  // Merge geometries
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

  mergeGeom(domeGeometry);
  mergeGeom(bevelGeometry);

  mergedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(mergedPositions, 3));
  mergedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNormals, 3));
  mergedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUvs, 2));
  mergedGeometry.setIndex(mergedIndices);
  mergedGeometry.computeBoundingSphere();
  mergedGeometry.computeBoundingBox();

  return mergedGeometry;
}

/**
 * Create anti-reflective coating layers as thin geometries
 * @param {Object} params - Dome parameters
 * @returns {BufferGeometry[]} Array of coating layer geometries
 */
export function createARCoatingLayers(params) {
  const { baseRadius = 28, height = 8, layerCount = 3 } = params;
  const layers = [];

  for (let i = 0; i < layerCount; i++) {
    // Each layer is a slightly larger dome
    const scale = 1 + (i + 1) * 0.0001; // Extremely thin - nanometer scale represented symbolically
    const profile = createDomeProfile({ baseRadius, height });
    
    // Scale profile slightly
    const scaledProfile = profile.map(pt => new Vector2(pt.x * scale, pt.y * scale));
    
    const geometry = new LatheGeometry(scaledProfile, 64, 0, Math.PI * 2);
    geometry.computeVertexNormals();
    geometry.scale(scale, scale, scale);
    layers.push(geometry);
  }

  return layers;
}

/**
 * Create sapphire material parameters for MeshPhysicalMaterial
 * @param {Object} options - Material options
 * @returns {Object} Material parameters
 */
export function getSapphireMaterialParams(options = {}) {
  const {
    edition = 0, // 0: standard, 1: warm, 2: cool
    transmission = 0.95,
    ior = 1.77,
    thickness = 0.45,
    roughness = 0.03,
    metalness = 0,
    clearcoat = 1.0,
    clearcoatRoughness = 0.01,
  } = options;

  // Subtle anti-reflective blue-violet sheen based on edition
  let iridescence = 0.1; // Default for edition 0
  let iridescenceIOR = 1.3;
  let iridescenceThicknessRange = [100, 400];

  if (edition === 1) {
    // Heritage Brass - warm AR coating
    iridescence = 0.15;
    iridescenceIOR = 1.35;
    iridescenceThicknessRange = [150, 500];
  } else if (edition === 2) {
    // Skeleton Ice - cool AR coating
    iridescence = 0.25;
    iridescenceIOR = 1.25;
    iridescenceThicknessRange = [80, 300];
  }

  return {
    transmission,
    ior,
    thickness,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    iridescence,
    iridescenceIOR,
    iridescenceThicknessRange,
    side: THREE.DoubleSide,
    depthWrite: true,
    transparent: true,
    opacity: 1,
  };
}

/**
 * Create complete sapphire assembly with dome, bevel, and AR coatings
 * @param {Object} params - Parameters
 * @returns {Object} { domeGeometry, bevelGeometry, coatingGeometries, materialParams }
 */
export function createCompleteSapphire(params) {
  const domeGeometry = createSapphireDome(params);
  const bevelGeometry = createBeveledSapphireDome(params);
  const coatingGeometries = createARCoatingLayers(params);
  const materialParams = getSapphireMaterialParams({ edition: params.edition || 0 });

  return {
    domeGeometry,
    bevelGeometry,
    coatingGeometries,
    materialParams,
    dimensions: {
      baseRadius: params.baseRadius || 28,
      height: params.height || 8,
    },
  };
}

export default {
  createSapphireDome,
  createBeveledSapphireDome,
  createARCoatingLayers,
  getSapphireMaterialParams,
  createCompleteSapphire,
  createDomeProfile,
};