/**
 * AETHEL HOROLOGY — Dust Motes Shader
 * Subtle studio volumetric dust particles drifting slowly through key light beams
 * Instanced/Points, under 400 particles for ultra-low GPU cost
 */

import * as THREE from 'three';
import { ShaderMaterial, AdditiveBlending, Vector3, InstancedBufferAttribute, InstancedMesh, BufferGeometry, Points, Float32BufferAttribute } from 'three';

// Vertex Shader
const vertexShader = /* glsl */`
  precision highp float;

  attribute vec3 instancePosition;
  attribute float instanceSize;
  attribute float instanceSpeed;
  attribute float instancePhase;
  attribute vec3 instanceDrift;

  uniform float uTime;
  uniform vec3 uLightDirection;
  uniform float uLightIntensity;
  uniform float uGlobalScale;
  uniform bool uReducedMotion;

  varying float vOpacity;
  varying float vSize;
  varying vec3 vWorldPosition;
  varying float vLightFactor;

  // Simple hash function
  float hash(float x) {
    return fract(sin(x * 12.9898) * 43758.5453);
  }

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vWorldPosition = instancePosition + vec3(0.0, 0.0, 0.0);
    
    // Calculate particle animation
    float time = uReducedMotion ? 0.0 : uTime;
    
    // Slow drift
    vec3 drift = instanceDrift * time * instanceSpeed * 0.1;
    
    // Gentle vertical float
    float floatY = sin(time * instanceSpeed + instancePhase) * 0.05;
    
    // Subtle horizontal sway
    float swayX = cos(time * instanceSpeed * 0.7 + instancePhase * 1.3) * 0.03;
    float swayZ = sin(time * instanceSpeed * 0.5 + instancePhase * 0.9) * 0.03;
    
    vec3 animatedPosition = instancePosition + drift + vec3(swayX, floatY, swayZ);
    
    // Project to clip space
    vec4 mvPosition = modelViewMatrix * vec4(animatedPosition, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation with distance
    vSize = instanceSize * uGlobalScale * (300.0 / -mvPosition.z);
    gl_PointSize = max(1.0, vSize);
    
    // Calculate lighting (volumetric scattering)
    vec3 viewDir = normalize(-mvPosition.xyz);
    float lightDot = max(0.0, dot(normalize(uLightDirection), viewDir));
    float backlight = max(0.0, dot(normalize(-uLightDirection), viewDir));
    
    // Henyey-Greenstein phase function approximation for volumetric scattering
    float g = 0.7; // Forward scattering
    float phase = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * lightDot, 1.5);
    
    vLightFactor = (phase * 0.5 + backlight * 0.3) * uLightIntensity;
    
    // Opacity based on light scattering and distance
    float distFade = smoothstep(50.0, 5.0, -mvPosition.z);
    vOpacity = (0.15 + vLightFactor * 2.0) * distFade;
    vOpacity *= hash(instancePhase * 100.0) * 0.5 + 0.5; // Random variation
  }
`;

// Fragment Shader
const fragmentShader = /* glsl */`
  precision highp float;

  varying float vOpacity;
  varying float vSize;
  varying vec3 vWorldPosition;
  varying float vLightFactor;

  uniform vec3 uDustColor;
  uniform vec3 uLightColor;

  void main() {
    // Circular point with soft falloff
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    
    if (dist > 0.5) discard;
    
    // Soft circular falloff
    float alpha = smoothstep(0.5, 0.1, dist);
    
    // Add subtle noise for organic feel
    float noise = sin(vWorldPosition.x * 10.0) * cos(vWorldPosition.y * 10.0) * sin(vWorldPosition.z * 10.0);
    alpha *= 0.8 + noise * 0.2;
    
    // Color: warm dust tinted by light
    vec3 color = mix(uDustColor, uLightColor, vLightFactor * 0.5);
    
    // Add subtle rainbow shimmer at edges (Mie scattering)
    float shimmer = sin(dist * 50.0 + vWorldPosition.x * 5.0) * 0.02;
    color += vec3(shimmer, shimmer * 0.5, 0.0);
    
    gl_FragColor = vec4(color, alpha * vOpacity);
  }
`;

/**
 * Create Dust Motes ShaderMaterial
 * @param {Object} params - Shader parameters
 * @returns {ShaderMaterial}
 */
export function createDustMotesMaterial(params = {}) {
  const {
    particleCount = 300,
    size = 0.15,
    color = new THREE.Color(0xffd700).multiplyScalar(0.3), // Warm gold dust
    lightColor = new THREE.Color(0xfff8e7), // Warm light
    lightDirection = new THREE.Vector3(0.5, 1, 0.3).normalize(),
    lightIntensity = 1.0,
    globalScale = 1.0,
    reducedMotion = false,
  } = params;

  // Generate particle data
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const speeds = new Float32Array(particleCount);
  const phases = new Float32Array(particleCount);
  const drifts = new Float32Array(particleCount * 3);

  // Use a seedable random for consistent distribution
  let seed = 12345;
  function rand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  const volumeRadius = 40; // Particle volume radius

  for (let i = 0; i < particleCount; i++) {
    // Spherical distribution with concentration near light beams
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = volumeRadius * Math.cbrt(rand()); // Uniform in sphere
    
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    sizes[i] = size * (0.5 + rand() * 0.5);
    speeds[i] = 0.1 + rand() * 0.3; // 0.1 to 0.4
    phases[i] = rand() * Math.PI * 2;
    
    // Drift vectors
    drifts[i * 3] = (rand() - 0.5) * 0.02;
    drifts[i * 3 + 1] = (rand() - 0.5) * 0.01;
    drifts[i * 3 + 2] = (rand() - 0.5) * 0.02;
  }

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uLightDirection: { value: lightDirection },
      uLightIntensity: { value: lightIntensity },
      uGlobalScale: { value: globalScale },
      uReducedMotion: { value: reducedMotion },
      uDustColor: { value: color },
      uLightColor: { value: lightColor },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: AdditiveBlending,
    vertexColors: false,
  });

  // Store particle data for potential updates
  material.userData = {
    particleCount,
    positions,
    sizes,
    speeds,
    phases,
    drifts,
  };

  return material;
}

/**
 * Create Dust Motes Points mesh
 * @param {Object} params - Parameters
 * @returns {Points}
 */
export function createDustMotes(params = {}) {
  const material = createDustMotesMaterial(params);
  const { particleCount, positions, sizes, speeds, phases, drifts } = material.userData;

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('instancePosition', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('instanceSize', new Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('instanceSpeed', new Float32BufferAttribute(speeds, 1));
  geometry.setAttribute('instancePhase', new Float32BufferAttribute(phases, 1));
  geometry.setAttribute('instanceDrift', new Float32BufferAttribute(drifts, 3));

  const points = new Points(geometry, material);
  points.frustumCulled = false; // Prevent culling since particles animate in shader

  return points;
}

/**
 * Update dust motes uniforms (call in render loop)
 * @param {Points} dustMotes - The dust motes Points mesh
 * @param {number} time - Current time in seconds
 * @param {boolean} reducedMotion - Reduced motion preference
 */
export function updateDustMotes(dustMotes, time, reducedMotion = false) {
  if (!dustMotes || !dustMotes.material) return;
  
  dustMotes.material.uniforms.uTime.value = time;
  dustMotes.material.uniforms.uReducedMotion.value = reducedMotion;
}

/**
 * Create multiple dust mote layers for depth
 * @param {Object} params - Parameters
 * @returns {Points[]} Array of dust mote layers
 */
export function createDustMoteLayers(params = {}) {
  const layers = [];
  
  // Layer 1: Fine dust near camera
  layers.push(createDustMotes({
    ...params,
    particleCount: 150,
    size: 0.08,
    color: new THREE.Color(0xffd700).multiplyScalar(0.2),
    lightIntensity: 0.8,
  }));
  
  // Layer 2: Medium dust in mid-ground
  layers.push(createDustMotes({
    ...params,
    particleCount: 100,
    size: 0.15,
    color: new THREE.Color(0xffd700).multiplyScalar(0.3),
    lightIntensity: 1.0,
  }));
  
  // Layer 3: Larger motes in background
  layers.push(createDustMotes({
    ...params,
    particleCount: 50,
    size: 0.25,
    color: new THREE.Color(0xffd700).multiplyScalar(0.4),
    lightIntensity: 0.6,
  }));

  return layers;
}

export default {
  createDustMotesMaterial,
  createDustMotes,
  createDustMoteLayers,
  updateDustMotes,
  vertexShader,
  fragmentShader,
};