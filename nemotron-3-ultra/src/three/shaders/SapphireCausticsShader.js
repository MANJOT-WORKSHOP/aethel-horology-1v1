/**
 * AETHEL HOROLOGY — Sapphire Caustics Shader
 * Subtle angular iridescent rim shimmer on the sapphire crystal edge
 * Uses thin-film interference simulation for realistic optical effects
 */

import * as THREE from 'three';
import { ShaderMaterial, AdditiveBlending, DoubleSide } from 'three';

// Vertex Shader
const vertexShader = /* glsl */`
  precision highp float;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  varying vec3 vViewNormal;

  uniform float uTime;

  void main() {
    vUv = uv;
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vViewPosition = (viewMatrix * vec4(vWorldPosition, 1.0)).xyz;
    vViewNormal = normalize((viewMatrix * vec4(normal, 0.0)).xyz);
    
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPosition, 1.0);
  }
`;

// Fragment Shader - Thin-film interference for sapphire rim
const fragmentShader = /* glsl */`
  precision highp float;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  varying vec3 vViewNormal;

  uniform float uTime;
  uniform float uRimWidth;          // Width of rim effect (0-1 from edge)
  uniform float uIridescenceStrength;
  uniform float uCausticsScale;
  uniform float uCausticsSpeed;
  uniform vec3 uBaseColor;          // Base sapphire color
  uniform vec3 uRimColor;           // Rim highlight color
  uniform float uTransmission;      // Base transmission
  uniform float uThickness;         // Physical thickness
  uniform float uIor;               // Index of refraction
  uniform bool uReducedMotion;

  // Thin-film interference calculation
  // Based on "Thin Film Interference for Computer Graphics" 
  vec3 thinFilmInterference(float thickness, float ior, vec3 viewDir, vec3 normal, float n1) {
    // Simplified thin-film interference for real-time
    // thickness in nanometers (scaled)
    float d = thickness * 1000.0; // Convert to nm
    
    // View angle in film
    float cosTheta1 = max(0.0, dot(viewDir, normal));
    float sinTheta1 = sqrt(1.0 - cosTheta1 * cosTheta1);
    float sinTheta2 = sinTheta1 / ior;
    float cosTheta2 = sqrt(1.0 - sinTheta2 * sinTheta2);
    
    // Optical path difference
    float opd = 2.0 * ior * d * cosTheta2;
    
    // Phase shift
    float phase = opd * 2.0 * 3.14159 / 550.0; // 550nm reference
    
    // Wavelength-dependent interference (RGB approximation)
    // Red ~ 650nm, Green ~ 550nm, Blue ~ 450nm
    vec3 wavelengths = vec3(650.0, 550.0, 450.0);
    vec3 phases = opd * 2.0 * 3.14159 / wavelengths;
    
    // Fresnel reflection coefficients
    float r1 = (n1 - ior) / (n1 + ior);
    float r2 = (ior - 1.0) / (ior + 1.0); // Air on other side
    float R1 = r1 * r1;
    float R2 = r2 * r2;
    
    // Interference intensity
    vec3 intensity = 4.0 * R1 * R2 / ( (1.0 - R1 * R2) * (1.0 - R1 * R2) + 4.0 * R1 * R2 * vec3(1.0) );
    
    // Simplified: just use cosine interference
    vec3 interference = 0.5 + 0.5 * cos(phases + vec3(0.0, 2.09, 4.19)); // Phase shifts for RGB
    
    return interference * intensity;
  }

  // Caustics pattern
  float causticsPattern(vec2 uv, float time, float scale, float speed) {
    vec2 p = uv * scale;
    float t = time * speed;
    
    // Multiple octaves of noise for caustics
    float n = 0.0;
    float amp = 1.0;
    float freq = 1.0;
    
    for (int i = 0; i < 4; i++) {
      p = p * freq + vec2(t * 0.1, t * 0.05);
      n += amp * (sin(p.x * 12.9898 + p.y * 78.233) * sin(p.y * 39.346 + p.x * 11.135));
      amp *= 0.5;
      freq *= 2.0;
    }
    
    return n;
  }

  void main() {
    // View direction
    vec3 viewDir = normalize(-vViewPosition);
    
    // Fresnel factor for rim
    float fresnel = pow(1.0 - max(0.0, dot(vViewNormal, viewDir)), 3.0);
    
    // Distance from edge (using UV or geometry)
    // For a dome, the rim is at the bottom edge (low Y in local space)
    // We'll use the V coordinate which goes from 0 (bottom) to 1 (top)
    float rimFactor = 1.0 - smoothstep(0.0, uRimWidth, vUv.y);
    
    // Also check world position Y for more accurate rim detection
    float worldY = vWorldPosition.y;
    float rimWorld = smoothstep(-1.0, 1.0, worldY); // Adjust based on actual geometry
    
    rimFactor = max(rimFactor, rimWorld * 0.5);
    
    // Caustics animation
    float time = uReducedMotion ? 0.0 : uTime;
    float caustics = causticsPattern(vUv * 2.0, time, uCausticsScale, uCausticsSpeed);
    caustics = caustics * 0.5 + 0.5;
    
    // Thin-film interference at rim
    vec3 interference = thinFilmInterference(uThickness, uIor, viewDir, vViewNormal, 1.0);
    
    // Combine effects
    vec3 color = uBaseColor;
    
    // Rim iridescence
    vec3 iridescence = interference * uIridescenceStrength * rimFactor;
    color += iridescence;
    
    // Rim highlight
    color += uRimColor * pow(rimFactor, 2.0) * fresnel * 0.5;
    
    // Caustics shimmer on surface
    float causticsIntensity = caustics * 0.1 * (1.0 - rimFactor) * fresnel;
    color += vec3(causticsIntensity, causticsIntensity * 0.8, causticsIntensity * 0.5);
    
    // Subtle color shift based on view angle (dispersion)
    float dispersion = fresnel * 0.1;
    color.r += dispersion * 0.5;
    color.b += dispersion * 0.3;
    
    // Final alpha based on transmission and rim
    float alpha = uTransmission * (1.0 - rimFactor * 0.3);
    
    // Boost alpha at rim for visibility
    alpha = mix(alpha, 0.8, rimFactor * 0.5);
    
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Create Sapphire Caustics ShaderMaterial
 * @param {Object} params - Shader parameters
 * @returns {ShaderMaterial}
 */
export function createSapphireCausticsMaterial(params = {}) {
  const {
    baseColor = new THREE.Color(0xffffff),
    rimColor = new THREE.Color(0x88aaff),
    iridescenceStrength = 0.3,
    rimWidth = 0.15,
    causticsScale = 8.0,
    causticsSpeed = 0.15,
    transmission = 0.95,
    thickness = 0.45,
    ior = 1.77,
    reducedMotion = false,
  } = params;

  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uRimWidth: { value: rimWidth },
      uIridescenceStrength: { value: iridescenceStrength },
      uCausticsScale: { value: causticsScale },
      uCausticsSpeed: { value: causticsSpeed },
      uBaseColor: { value: baseColor },
      uRimColor: { value: rimColor },
      uTransmission: { value: transmission },
      uThickness: { value: thickness },
      uIor: { value: ior },
      uReducedMotion: { value: reducedMotion },
    },
    transparent: true,
    depthWrite: true,
    depthTest: true,
    side: DoubleSide,
  });
}

/**
 * Update Sapphire Caustics uniforms (call in render loop)
 * @param {ShaderMaterial} material - The caustics material
 * @param {number} time - Current time
 * @param {boolean} reducedMotion - Reduced motion preference
 */
export function updateSapphireCaustics(material, time, reducedMotion = false) {
  if (!material || !material.uniforms) return;
  
  material.uniforms.uTime.value = time;
  material.uniforms.uReducedMotion.value = reducedMotion;
}

/**
 * Create a complete sapphire material with caustics (for use with MeshPhysicalMaterial)
 * Returns an object with both the physical material and caustics overlay
 * @param {Object} params - Parameters
 * @returns {Object} { physicalMaterial, causticsMaterial }
 */
export function createSapphireWithCaustics(params = {}) {
  const {
    transmission = 0.95,
    ior = 1.77,
    thickness = 0.45,
    roughness = 0.03,
    clearcoat = 1.0,
    clearcoatRoughness = 0.01,
    iridescence = 0.1,
    iridescenceIOR = 1.35,
    iridescenceThicknessRange = [100, 400],
    ...causticsParams
  } = params;

  // Main physical material (uses Three.js built-in iridescence)
  const physicalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission,
    ior,
    thickness,
    roughness,
    metalness: 0,
    clearcoat,
    clearcoatRoughness,
    iridescence,
    iridescenceIOR,
    iridescenceThicknessRange,
    side: THREE.DoubleSide,
    depthWrite: true,
    transparent: true,
  });

  // Caustics overlay material
  const causticsMaterial = createSapphireCausticsMaterial(causticsParams);

  return {
    physicalMaterial,
    causticsMaterial,
    update: (time, reducedMotion) => {
      updateSapphireCaustics(causticsMaterial, time, reducedMotion);
    },
  };
}

export default {
  createSapphireCausticsMaterial,
  createSapphireWithCaustics,
  updateSapphireCaustics,
  vertexShader,
  fragmentShader,
};