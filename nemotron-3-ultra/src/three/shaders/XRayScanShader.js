/**
 * AETHEL HOROLOGY — X-Ray Scan Shader
 * Toggleable Fresnel holographic blueprint / cutaway scanline sweep shader
 * Used in the Atelier Configurator for X-Ray mode
 */

import * as THREE from 'three';
import { ShaderMaterial, AdditiveBlending, Vector3, BackSide, FrontSide, DoubleSide } from 'three';

// Vertex Shader
const vertexShader = /* glsl */`
  precision highp float;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uScanProgress; // 0-1 scanline position
  uniform float uScanWidth;    // Width of scanline
  uniform vec3 uScanDirection; // Direction of scan
  uniform float uXrayIntensity;
  uniform float uFresnelPower;
  uniform bool uReducedMotion;

  void main() {
    vUv = uv;
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vViewPosition = (viewMatrix * vec4(vWorldPosition, 1.0)).xyz;
    
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
  }
`;

// Fragment Shader
const fragmentShader = /* glsl */`
  precision highp float;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uScanProgress;
  uniform float uScanWidth;
  uniform vec3 uScanDirection;
  uniform float uXrayIntensity;
  uniform float uFresnelPower;
  uniform bool uReducedMotion;
  uniform vec3 uBaseColor;
  uniform vec3 uWireframeColor;
  uniform vec3 uGlowColor;
  uniform vec3 uBackgroundColor;
  uniform float uOpacity;
  uniform float uWireframeOpacity;
  uniform float uGlowIntensity;

  // Noise functions
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  float fbm(vec2 p, int octaves) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 6; i++) {
      if (i >= octaves) break;
      value += amplitude * noise(p * frequency);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    return value;
  }

  void main() {
    // View direction
    vec3 viewDir = normalize(-vViewPosition);
    
    // Fresnel factor
    float fresnel = pow(1.0 - max(0.0, dot(vWorldNormal, viewDir)), uFresnelPower);
    
    // Scanline position in world space
    float scanPos = dot(vWorldPosition, normalize(uScanDirection));
    float scanMin = uScanProgress * 100.0 - 50.0; // Assuming 100 unit world
    float scanMax = scanMin + uScanWidth;
    
    // Scanline factor
    float scanFactor = smoothstep(scanMin, scanMin + 0.5, scanPos) * 
                       (1.0 - smoothstep(scanMax - 0.5, scanMax, scanPos));
    
    // Animated scanline shimmer
    float time = uReducedMotion ? 0.0 : uTime;
    float shimmer = sin(scanPos * 20.0 - time * 10.0) * 0.5 + 0.5;
    scanFactor *= shimmer;
    
    // Wireframe pattern (based on UV or world position)
    vec3 worldPosScaled = vWorldPosition * 0.5;
    float wireU = abs(sin(worldPosScaled.x * 10.0)) < 0.02 ? 1.0 : 0.0;
    float wireV = abs(sin(worldPosScaled.y * 10.0)) < 0.02 ? 1.0 : 0.0;
    float wireW = abs(sin(worldPosScaled.z * 10.0)) < 0.02 ? 1.0 : 0.0;
    float wireframe = max(wireU, max(wireV, wireW));
    
    // Add noise to wireframe for blueprint feel
    float wireNoise = fbm(vWorldPosition.xz * 0.1 + time * 0.1, 3);
    wireframe = mix(wireframe, wireNoise, 0.3);
    
    // Base x-ray color (transparent with wireframe)
    vec3 color = uBaseColor * (1.0 - uXrayIntensity * 0.5);
    
    // Wireframe overlay
    color += uWireframeColor * wireframe * uWireframeOpacity * uXrayIntensity;
    
    // Fresnel glow
    float fresnelGlow = fresnel * uXrayIntensity;
    color += uGlowColor * fresnelGlow * uGlowIntensity;
    
    // Scanline highlight
    color += uGlowColor * scanFactor * uXrayIntensity * 2.0;
    
    // Scanline data readout effect (scrolling numbers/lines)
    float dataLines = sin(scanPos * 5.0 - time * 3.0) * 0.5 + 0.5;
    dataLines = step(0.95, dataLines); // Thin lines
    color += uGlowColor * dataLines * scanFactor * uXrayIntensity * 0.5;
    
    // Opacity
    float alpha = uOpacity * (0.3 + uXrayIntensity * 0.7);
    alpha *= (0.5 + fresnel * 0.5); // More visible at edges
    
    // Discard if too transparent
    if (alpha < 0.01) discard;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Create X-Ray Scan ShaderMaterial
 * @param {Object} params - Shader parameters
 * @returns {ShaderMaterial}
 */
export function createXRayScanMaterial(params = {}) {
  const {
    baseColor = new THREE.Color(0x001122),
    wireframeColor = new THREE.Color(0x00ffff),
    glowColor = new THREE.Color(0x00aaff),
    backgroundColor = new THREE.Color(0x000810),
    opacity = 0.6,
    wireframeOpacity = 0.8,
    glowIntensity = 1.5,
    scanProgress = 0,
    scanWidth = 2.0,
    scanDirection = new THREE.Vector3(0, 1, 0),
    xrayIntensity = 1.0,
    fresnelPower = 3.0,
    reducedMotion = false,
  } = params;

  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uScanProgress: { value: scanProgress },
      uScanWidth: { value: scanWidth },
      uScanDirection: { value: scanDirection },
      uXrayIntensity: { value: xrayIntensity },
      uFresnelPower: { value: fresnelPower },
      uReducedMotion: { value: reducedMotion },
      uBaseColor: { value: baseColor },
      uWireframeColor: { value: wireframeColor },
      uGlowColor: { value: glowColor },
      uBackgroundColor: { value: backgroundColor },
      uOpacity: { value: opacity },
      uWireframeOpacity: { value: wireframeOpacity },
      uGlowIntensity: { value: glowIntensity },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: DoubleSide,
    blending: AdditiveBlending,
  });
}

/**
 * Create X-Ray Scan material for a specific mesh (applied as second material)
 * @param {Object} params - Parameters
 * @returns {ShaderMaterial}
 */
export function createXRayOverlayMaterial(params = {}) {
  return createXRayScanMaterial({
    ...params,
    baseColor: new THREE.Color(0x000000),
    wireframeColor: new THREE.Color(0x00ffff),
    glowColor: new THREE.Color(0x0088ff),
    opacity: 0.4,
    wireframeOpacity: 0.6,
    glowIntensity: 2.0,
  });
}

/**
 * Update X-Ray scan uniforms (call in render loop)
 * @param {ShaderMaterial} material - The X-Ray material
 * @param {number} time - Current time
 * @param {number} scanProgress - Scan progress (0-1, or -1 for disabled)
 * @param {boolean} reducedMotion - Reduced motion
 */
export function updateXRayScan(material, time, scanProgress, reducedMotion = false) {
  if (!material || !material.uniforms) return;
  
  material.uniforms.uTime.value = time;
  material.uniforms.uScanProgress.value = scanProgress;
  material.uniforms.uReducedMotion.value = reducedMotion;
  
  // Animate scanline automatically if enabled
  if (scanProgress >= 0 && !reducedMotion) {
    // Ping-pong scan
    const autoScan = (Math.sin(time * 0.5) * 0.5 + 0.5);
    material.uniforms.uScanProgress.value = autoScan;
  }
}

/**
 * Create a complete X-Ray effect for a mesh (original + overlay)
 * @param {Mesh} mesh - The mesh to apply X-Ray to
 * @param {Object} params - Parameters
 * @returns {Object} { originalMaterial, xrayMaterial }
 */
export function createXRayEffect(mesh, params = {}) {
  const originalMaterial = mesh.material;
  const xrayMaterial = createXRayOverlayMaterial(params);
  
  // Store original
  mesh.userData.xrayOriginalMaterial = originalMaterial;
  mesh.userData.xrayMaterial = xrayMaterial;
  mesh.userData.xrayEnabled = false;
  
  return {
    originalMaterial,
    xrayMaterial,
    enable: () => {
      mesh.material = xrayMaterial;
      mesh.userData.xrayEnabled = true;
    },
    disable: () => {
      mesh.material = originalMaterial;
      mesh.userData.xrayEnabled = false;
    },
    toggle: () => {
      if (mesh.userData.xrayEnabled) {
        mesh.material = originalMaterial;
      } else {
        mesh.material = xrayMaterial;
      }
      mesh.userData.xrayEnabled = !mesh.userData.xrayEnabled;
    },
    setIntensity: (intensity) => {
      xrayMaterial.uniforms.uXrayIntensity.value = intensity;
    },
    setScanProgress: (progress) => {
      xrayMaterial.uniforms.uScanProgress.value = progress;
    },
  };
}

export default {
  createXRayScanMaterial,
  createXRayOverlayMaterial,
  createXRayEffect,
  updateXRayScan,
  vertexShader,
  fragmentShader,
};