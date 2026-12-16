/**
 * AETHEL HOROLOGY — Horology Materials
 * Three complete material palettes with PBR presets using procedural textures
 * Edition 01: "Calibre-01 Obsidian" - Brushed dark titanium, 18k rose-gold, obsidian, ruby
 * Edition 02: "Atelier-02 Heritage Brass" - Aged brass, blued steel, champagne, walnut
 * Edition 03: "Chronos-03 Skeleton Ice" - Rhodium silver, cobalt, frosted sapphire, ice-blue
 */

import * as THREE from 'three';
import { 
  MeshPhysicalMaterial, 
  MeshStandardMaterial, 
  Color,
  DoubleSide,
  LinearSRGBColorSpace,
  SRGBColorSpace,
} from 'three';
import { 
  generateGenevaStripes, 
  generatePerlage, 
  generateRadialBrushed, 
  generateDialAtlas, 
  generateWalnutGrain,
  generateKnurledGrip,
  getCachedTexture,
  disposeAllTextures,
} from './ProceduralTextures.js';

// ============================================================================
// BASE MATERIAL FACTORIES
// ============================================================================

/**
 * Create base metal material
 */
function createMetalMaterial(params) {
  const {
    color = '#ffffff',
    roughness = 0.3,
    metalness = 1.0,
    clearcoat = 0,
    clearcoatRoughness = 0,
    anisotropy = 0.5,
    envMapIntensity = 1,
    ...rest
  } = params;

  return new MeshPhysicalMaterial({
    color: new Color(color),
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    anisotropy,
    envMapIntensity,
    ...rest,
  });
}

/**
 * Create jewel material (ruby, sapphire)
 */
function createJewelMaterial(params) {
  const {
    color = '#ff0000',
    transmission = 0.9,
    ior = 1.77,
    thickness = 0.5,
    roughness = 0.05,
    ...rest
  } = params;

  return new MeshPhysicalMaterial({
    color: new Color(color),
    transmission,
    ior,
    thickness,
    roughness,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.01,
    side: DoubleSide,
    ...rest,
  });
}

/**
 * Create ceramic/stone material
 */
function createCeramicMaterial(params) {
  const {
    color = '#1a1a1a',
    roughness = 0.15,
    metalness = 0,
    clearcoat = 0.5,
    clearcoatRoughness = 0.1,
    ...rest
  } = params;

  return new MeshPhysicalMaterial({
    color: new Color(color),
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    ...rest,
  });
}

/**
 * Create wood material
 */
function createWoodMaterial(params) {
  const {
    color = '#3d2b1f',
    roughness = 0.7,
    metalness = 0,
    ...rest
  } = params;

  return new MeshStandardMaterial({
    color: new Color(color),
    roughness,
    metalness,
    ...rest,
  });
}

/**
 * Create luminous material (Super-LumiNova style)
 */
function createLuminousMaterial(params) {
  const {
    color = '#88ff88',
    emissive = '#44aa44',
    emissiveIntensity = 2,
    ...rest
  } = params;

  return new MeshStandardMaterial({
    color: new Color(color),
    emissive: new Color(emissive),
    emissiveIntensity,
    metalness: 0,
    roughness: 0.3,
    ...rest,
  });
}

// ============================================================================
// EDITION 01: CALIBRE-01 OBSIDIAN
// ============================================================================

/**
 * Create Edition 01 material palette
 * Brushed dark titanium case, 18k rose-gold gears, obsidian skeleton plates, ruby jewels
 */
export function createEdition01Materials() {
  const textures = {
    // Geneva stripes for bridges
    geneva: getCachedTexture('ed01_geneva', generateGenevaStripes, {
      baseColor: '#1a1a1a',
      highlightColor: '#2a2a2a',
      shadowColor: '#0a0a0a',
      roughnessBase: 0.25,
      roughnessVariation: 0.1,
    }),
    
    // Perlage for mainplate
    perlage: getCachedTexture('ed01_perlage', generatePerlage, {
      baseColor: '#151515',
      highlightColor: '#252525',
      shadowColor: '#0a0a0a',
      roughnessBase: 0.35,
      roughnessVariation: 0.15,
    }),
    
    // Radial brushed for case
    radialBrushed: getCachedTexture('ed01_radial', generateRadialBrushed, {
      baseColor: '#2a2a2a',
      highlightColor: '#3a3a3a',
      shadowColor: '#1a1a1a',
      roughnessBase: 0.3,
      roughnessVariation: 0.1,
    }),
    
    // Dial atlas
    dial: getCachedTexture('ed01_dial', generateDialAtlas, {
      backgroundColor: '#0a0a0a',
      minuteTrackColor: '#c9a86a',
      hourIndexColor: '#c9a86a',
      hourIndexType: 'baton',
      brandColor: '#c9a86a',
      subSecondsColor: '#c9a86a',
    }),
    
    // Knurled crown
    knurled: getCachedTexture('ed01_knurled', generateKnurledGrip, {
      baseColor: '#2a2a2a',
      highlightColor: '#3a3a3a',
      shadowColor: '#1a1a1a',
    }),
  };

  const materials = {
    // Case: Brushed dark titanium
    case: createMetalMaterial({
      color: '#1e1e1e',
      roughness: 0.35,
      metalness: 0.95,
      clearcoat: 0.2,
      clearcoatRoughness: 0.2,
      normalMap: textures.radialBrushed.bumpTexture,
      roughnessMap: textures.radialBrushed.roughnessTexture,
    }),

    // Bezel: Polished dark titanium
    bezel: createMetalMaterial({
      color: '#252525',
      roughness: 0.15,
      metalness: 0.98,
      clearcoat: 0.8,
      clearcoatRoughness: 0.05,
    }),

    // Crown: Knurled titanium
    crown: createMetalMaterial({
      color: '#222222',
      roughness: 0.4,
      metalness: 0.95,
      normalMap: textures.knurled.bumpTexture,
    }),

    // Screws: Polished steel
    screws: createMetalMaterial({
      color: '#3a3a3a',
      roughness: 0.1,
      metalness: 1.0,
      clearcoat: 0.9,
      clearcoatRoughness: 0.02,
    }),

    // Plinth: Obsidian ceramic
    plinth: createCeramicMaterial({
      color: '#080808',
      roughness: 0.1,
      clearcoat: 0.6,
      clearcoatRoughness: 0.05,
    }),

    // Mainplate: Perlage obsidian
    mainplate: createCeramicMaterial({
      color: '#0d0d0d',
      roughness: 0.35,
      normalMap: textures.perlage.bumpTexture,
      roughnessMap: textures.perlage.roughnessTexture,
    }),

    // Bridges: Geneva stripes rose gold
    bridges: createMetalMaterial({
      color: '#c9a86a', // Champagne/rose gold
      roughness: 0.25,
      metalness: 0.9,
      normalMap: textures.geneva.bumpTexture,
      roughnessMap: textures.geneva.roughnessTexture,
      clearcoat: 0.3,
      clearcoatRoughness: 0.15,
    }),

    // Gear wheels: 18k rose gold
    gears: createMetalMaterial({
      color: '#c9a86a',
      roughness: 0.2,
      metalness: 0.95,
      clearcoat: 0.4,
      clearcoatRoughness: 0.1,
    }),

    // Gear spokes: Darker rose gold
    gearSpokes: createMetalMaterial({
      color: '#b8965a',
      roughness: 0.25,
      metalness: 0.9,
    }),

    // Mainspring barrel: Brushed steel
    barrel: createMetalMaterial({
      color: '#4a4a4a',
      roughness: 0.3,
      metalness: 0.9,
    }),

    // Escape wheel: Steel with gold accents
    escapeWheel: createMetalMaterial({
      color: '#5a5a5a',
      roughness: 0.2,
      metalness: 0.95,
    }),

    // Pallet fork: Steel
    palletFork: createMetalMaterial({
      color: '#4a4a4a',
      roughness: 0.15,
      metalness: 0.98,
    }),

    // Pallet jewels: Ruby
    palletJewels: createJewelMaterial({
      color: '#9e1b32',
      transmission: 0.85,
      thickness: 0.4,
    }),

    // Balance wheel: Rose gold with blued screws
    balanceWheel: createMetalMaterial({
      color: '#c9a86a',
      roughness: 0.2,
      metalness: 0.9,
    }),

    // Balance screws: Blued steel
    balanceScrews: createMetalMaterial({
      color: '#1a3a5c',
      roughness: 0.1,
      metalness: 0.95,
      clearcoat: 0.8,
      clearcoatRoughness: 0.05,
    }),

    // Hairspring: Blued steel (thin)
    hairspring: createMetalMaterial({
      color: '#1a4a7a',
      roughness: 0.15,
      metalness: 0.9,
      transmission: 0.1,
      thickness: 0.05,
    }),

    // Tourbillon cage: Titanium
    tourbillonCage: createMetalMaterial({
      color: '#3a3a3a',
      roughness: 0.25,
      metalness: 0.9,
    }),

    // Dial: Black with champagne indices
    dial: new MeshPhysicalMaterial({
      color: new Color('#0a0a0a'),
      roughness: 0.1,
      metalness: 0,
      clearcoat: 0.8,
      clearcoatRoughness: 0.05,
      map: textures.dial.colorTexture,
      alphaMap: textures.dial.opacityTexture,
      transparent: true,
      side: DoubleSide,
    }),

    // Dial chapter ring: Gold
    chapterRing: createMetalMaterial({
      color: '#c9a86a',
      roughness: 0.15,
      metalness: 0.9,
    }),

    // Hour/Minute hands: Rose gold
    hands: createMetalMaterial({
      color: '#c9a86a',
      roughness: 0.15,
      metalness: 0.95,
      clearcoat: 0.5,
      clearcoatRoughness: 0.05,
    }),

    // Seconds hand: Blued steel
    secondsHand: createMetalMaterial({
      color: '#1a3a5c',
      roughness: 0.1,
      metalness: 0.95,
      clearcoat: 0.8,
      clearcoatRoughness: 0.02,
    }),

    // Jewels: Ruby
    jewels: createJewelMaterial({
      color: '#9e1b32',
      transmission: 0.9,
      thickness: 0.45,
    }),

    // Sapphire crystal
    sapphire: createJewelMaterial({
      color: '#ffffff',
      transmission: 0.95,
      ior: 1.77,
      thickness: 0.45,
      roughness: 0.03,
      iridescence: 0.1,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [100, 400],
    }),

    // Luminous material (Super-LumiNova)
    luminous: createLuminousMaterial({
      color: '#c9a86a',
      emissive: '#c9a86a',
      emissiveIntensity: 1.5,
    }),

    textures,
  };

  return materials;
}

// ============================================================================
// EDITION 02: ATELIER-02 HERITAGE BRASS
// ============================================================================

/**
 * Create Edition 02 material palette
 * Aged architectural brass case, blued-steel hands, warm champagne gears, walnut plinth
 */
export function createEdition02Materials() {
  const textures = {
    geneva: getCachedTexture('ed02_geneva', generateGenevaStripes, {
      baseColor: '#8b6b3a',
      highlightColor: '#a68555',
      shadowColor: '#6b4f2a',
      roughnessBase: 0.3,
      roughnessVariation: 0.12,
    }),
    
    perlage: getCachedTexture('ed02_perlage', generatePerlage, {
      baseColor: '#7a5c30',
      highlightColor: '#96764a',
      shadowColor: '#5a4220',
      roughnessBase: 0.4,
      roughnessVariation: 0.15,
    }),
    
    radialBrushed: getCachedTexture('ed02_radial', generateRadialBrushed, {
      baseColor: '#b8965a',
      highlightColor: '#d4b878',
      shadowColor: '#9a7a4a',
      roughnessBase: 0.35,
      roughnessVariation: 0.1,
    }),
    
    dial: getCachedTexture('ed02_dial', generateDialAtlas, {
      backgroundColor: '#f5f0e8',
      minuteTrackColor: '#3d2b1f',
      hourIndexColor: '#3d2b1f',
      hourIndexType: 'roman',
      brandColor: '#3d2b1f',
      subSecondsColor: '#3d2b1f',
    }),
    
    walnut: getCachedTexture('ed02_walnut', generateWalnutGrain, {}),
    
    knurled: getCachedTexture('ed02_knurled', generateKnurledGrip, {
      baseColor: '#8b6b3a',
      highlightColor: '#a68555',
      shadowColor: '#6b4f2a',
    }),
  };

  const materials = {
    // Case: Aged brass
    case: createMetalMaterial({
      color: '#b8965a',
      roughness: 0.4,
      metalness: 0.9,
      normalMap: textures.radialBrushed.bumpTexture,
      roughnessMap: textures.radialBrushed.roughnessTexture,
    }),

    // Bezel: Polished aged brass
    bezel: createMetalMaterial({
      color: '#c9a86a',
      roughness: 0.2,
      metalness: 0.95,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1,
    }),

    // Crown: Knurled brass
    crown: createMetalMaterial({
      color: '#a68555',
      roughness: 0.45,
      metalness: 0.9,
      normalMap: textures.knurled.bumpTexture,
    }),

    // Screws: Blued steel
    screws: createMetalMaterial({
      color: '#1a3a5c',
      roughness: 0.1,
      metalness: 0.98,
      clearcoat: 0.9,
      clearcoatRoughness: 0.02,
    }),

    // Plinth: Walnut wood
    plinth: createWoodMaterial({
      color: '#3d2b1f',
      roughness: 0.7,
      map: textures.walnut.colorTexture,
      normalMap: textures.walnut.bumpTexture,
      roughnessMap: textures.walnut.roughnessTexture,
    }),

    // Mainplate: Perlage brass
    mainplate: createMetalMaterial({
      color: '#8b6b3a',
      roughness: 0.4,
      metalness: 0.85,
      normalMap: textures.perlage.bumpTexture,
      roughnessMap: textures.perlage.roughnessTexture,
    }),

    // Bridges: Geneva stripes warm champagne
    bridges: createMetalMaterial({
      color: '#d4b878',
      roughness: 0.3,
      metalness: 0.9,
      normalMap: textures.geneva.bumpTexture,
      roughnessMap: textures.geneva.roughnessTexture,
    }),

    // Gear wheels: Warm champagne brass
    gears: createMetalMaterial({
      color: '#d4b878',
      roughness: 0.25,
      metalness: 0.9,
    }),

    // Gear spokes: Darker brass
    gearSpokes: createMetalMaterial({
      color: '#a68555',
      roughness: 0.3,
      metalness: 0.88,
    }),

    // Mainspring barrel: Brass
    barrel: createMetalMaterial({
      color: '#9a7a4a',
      roughness: 0.35,
      metalness: 0.88,
    }),

    // Escape wheel: Steel
    escapeWheel: createMetalMaterial({
      color: '#4a4a4a',
      roughness: 0.2,
      metalness: 0.95,
    }),

    // Pallet fork: Steel
    palletFork: createMetalMaterial({
      color: '#3a3a3a',
      roughness: 0.15,
      metalness: 0.98,
    }),

    // Pallet jewels: Ruby
    palletJewels: createJewelMaterial({
      color: '#9e1b32',
      transmission: 0.85,
      thickness: 0.4,
    }),

    // Balance wheel: Brass with blued screws
    balanceWheel: createMetalMaterial({
      color: '#c9a86a',
      roughness: 0.25,
      metalness: 0.9,
    }),

    // Balance screws: Blued steel
    balanceScrews: createMetalMaterial({
      color: '#1a3a5c',
      roughness: 0.1,
      metalness: 0.95,
      clearcoat: 0.8,
      clearcoatRoughness: 0.05,
    }),

    // Hairspring: Blued steel
    hairspring: createMetalMaterial({
      color: '#1a4a7a',
      roughness: 0.15,
      metalness: 0.9,
    }),

    // Tourbillon cage: Brass
    tourbillonCage: createMetalMaterial({
      color: '#b8965a',
      roughness: 0.3,
      metalness: 0.9,
    }),

    // Dial: Cream with roman numerals
    dial: new MeshPhysicalMaterial({
      color: new Color('#f5f0e8'),
      roughness: 0.15,
      metalness: 0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1,
      map: textures.dial.colorTexture,
      alphaMap: textures.dial.opacityTexture,
      transparent: true,
      side: DoubleSide,
    }),

    // Chapter ring: Brass
    chapterRing: createMetalMaterial({
      color: '#b8965a',
      roughness: 0.2,
      metalness: 0.9,
    }),

    // Hour/Minute hands: Blued steel
    hands: createMetalMaterial({
      color: '#1a3a5c',
      roughness: 0.1,
      metalness: 0.98,
      clearcoat: 0.8,
      clearcoatRoughness: 0.02,
    }),

    // Seconds hand: Blued steel (thinner)
    secondsHand: createMetalMaterial({
      color: '#1a3a5c',
      roughness: 0.1,
      metalness: 0.98,
      clearcoat: 0.8,
      clearcoatRoughness: 0.02,
    }),

    // Jewels: Ruby
    jewels: createJewelMaterial({
      color: '#9e1b32',
      transmission: 0.9,
      thickness: 0.45,
    }),

    // Sapphire crystal
    sapphire: createJewelMaterial({
      color: '#ffffff',
      transmission: 0.95,
      ior: 1.77,
      thickness: 0.45,
      roughness: 0.03,
      iridescence: 0.15,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [150, 500],
    }),

    // Luminous: Warm vintage
    luminous: createLuminousMaterial({
      color: '#e8d4a0',
      emissive: '#d4b878',
      emissiveIntensity: 1.2,
    }),

    textures,
  };

  return materials;
}

// ============================================================================
// EDITION 03: CHRONOS-03 SKELETON ICE
// ============================================================================

/**
 * Create Edition 03 material palette
 * Mirror-polished rhodium silver case, cobalt luminous accents, frosted sapphire bridge, ice-blue gears
 */
export function createEdition03Materials() {
  const textures = {
    geneva: getCachedTexture('ed03_geneva', generateGenevaStripes, {
      baseColor: '#d0d8e0',
      highlightColor: '#e8f0f8',
      shadowColor: '#b0c0d0',
      roughnessBase: 0.15,
      roughnessVariation: 0.08,
    }),
    
    perlage: getCachedTexture('ed03_perlage', generatePerlage, {
      baseColor: '#c8d4e0',
      highlightColor: '#e0ecf8',
      shadowColor: '#a8bcc8',
      roughnessBase: 0.25,
      roughnessVariation: 0.1,
    }),
    
    radialBrushed: getCachedTexture('ed03_radial', generateRadialBrushed, {
      baseColor: '#e8ecef',
      highlightColor: '#f8faff',
      shadowColor: '#d0d8e0',
      roughnessBase: 0.1,
      roughnessVariation: 0.05,
    }),
    
    dial: getCachedTexture('ed03_dial', generateDialAtlas, {
      backgroundColor: '#f0f4f8',
      minuteTrackColor: '#1a4a7a',
      hourIndexColor: '#1a4a7a',
      hourIndexType: 'baton',
      brandColor: '#1a4a7a',
      subSecondsColor: '#1a4a7a',
    }),
    
    knurled: getCachedTexture('ed03_knurled', generateKnurledGrip, {
      baseColor: '#d0d8e0',
      highlightColor: '#e8f0f8',
      shadowColor: '#b0c0d0',
    }),
  };

  const materials = {
    // Case: Mirror-polished rhodium silver
    case: createMetalMaterial({
      color: '#e8ecef',
      roughness: 0.05,
      metalness: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      normalMap: textures.radialBrushed.bumpTexture,
    }),

    // Bezel: Ultra-polished rhodium
    bezel: createMetalMaterial({
      color: '#f0f2f5',
      roughness: 0.02,
      metalness: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.005,
    }),

    // Crown: Knurled rhodium
    crown: createMetalMaterial({
      color: '#d8dce0',
      roughness: 0.15,
      metalness: 1.0,
      normalMap: textures.knurled.bumpTexture,
    }),

    // Screws: Polished rhodium
    screws: createMetalMaterial({
      color: '#e8ecef',
      roughness: 0.03,
      metalness: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
    }),

    // Plinth: Frosted glass/ceramic
    plinth: createCeramicMaterial({
      color: '#e8f0f8',
      roughness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.02,
    }),

    // Mainplate: Frosted perlage
    mainplate: createMetalMaterial({
      color: '#d0d8e0',
      roughness: 0.25,
      metalness: 0.8,
      normalMap: textures.perlage.bumpTexture,
      roughnessMap: textures.perlage.roughnessTexture,
    }),

    // Bridges: Frosted sapphire/glass
    bridges: createMetalMaterial({
      color: '#c8d4e0',
      roughness: 0.3,
      metalness: 0.3,
      transmission: 0.3,
      thickness: 0.5,
      ior: 1.5,
      normalMap: textures.geneva.bumpTexture,
      roughnessMap: textures.geneva.roughnessTexture,
    }),

    // Gear wheels: Ice blue
    gears: createMetalMaterial({
      color: '#a8d0e6',
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 0.5,
      clearcoatRoughness: 0.05,
    }),

    // Gear spokes: Lighter ice blue
    gearSpokes: createMetalMaterial({
      color: '#c8e8f8',
      roughness: 0.2,
      metalness: 0.8,
    }),

    // Mainspring barrel: Rhodium
    barrel: createMetalMaterial({
      color: '#d0d8e0',
      roughness: 0.15,
      metalness: 0.95,
    }),

    // Escape wheel: Rhodium
    escapeWheel: createMetalMaterial({
      color: '#d8dce0',
      roughness: 0.1,
      metalness: 0.98,
    }),

    // Pallet fork: Rhodium
    palletFork: createMetalMaterial({
      color: '#d0d8e0',
      roughness: 0.08,
      metalness: 0.98,
    }),

    // Pallet jewels: Synthetic ruby (pink)
    palletJewels: createJewelMaterial({
      color: '#ff6b8a',
      transmission: 0.9,
      thickness: 0.4,
    }),

    // Balance wheel: Ice blue with cobalt screws
    balanceWheel: createMetalMaterial({
      color: '#a8d0e6',
      roughness: 0.15,
      metalness: 0.85,
    }),

    // Balance screws: Cobalt
    balanceScrews: createMetalMaterial({
      color: '#1a4a7a',
      roughness: 0.05,
      metalness: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
    }),

    // Hairspring: Cobalt blue
    hairspring: createMetalMaterial({
      color: '#1a4a7a',
      roughness: 0.1,
      metalness: 0.9,
      transmission: 0.2,
      thickness: 0.05,
    }),

    // Tourbillon cage: Frosted sapphire
    tourbillonCage: createMetalMaterial({
      color: '#c8d4e0',
      roughness: 0.25,
      metalness: 0.2,
      transmission: 0.4,
      thickness: 0.5,
      ior: 1.5,
    }),

    // Dial: Frosted minimal
    dial: new MeshPhysicalMaterial({
      color: new Color('#f0f4f8'),
      roughness: 0.2,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.1,
      transmission: 0.1,
      thickness: 0.3,
      map: textures.dial.colorTexture,
      alphaMap: textures.dial.opacityTexture,
      transparent: true,
      side: DoubleSide,
    }),

    // Chapter ring: Rhodium
    chapterRing: createMetalMaterial({
      color: '#e8ecef',
      roughness: 0.08,
      metalness: 0.98,
    }),

    // Hour/Minute hands: Rhodium with cobalt tips
    hands: createMetalMaterial({
      color: '#e8ecef',
      roughness: 0.08,
      metalness: 0.98,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
    }),

    // Seconds hand: Cobalt
    secondsHand: createMetalMaterial({
      color: '#1a4a7a',
      roughness: 0.05,
      metalness: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
    }),

    // Jewels: Pink ruby
    jewels: createJewelMaterial({
      color: '#ff6b8a',
      transmission: 0.95,
      thickness: 0.45,
    }),

    // Sapphire crystal
    sapphire: createJewelMaterial({
      color: '#ffffff',
      transmission: 0.98,
      ior: 1.77,
      thickness: 0.45,
      roughness: 0.01,
      iridescence: 0.25,
      iridescenceIOR: 1.25,
      iridescenceThicknessRange: [80, 300],
    }),

    // Luminous: Cobalt/ice blue
    luminous: createLuminousMaterial({
      color: '#a8d0e6',
      emissive: '#1a4a7a',
      emissiveIntensity: 2.5,
    }),

    textures,
  };

  return materials;
}

// ============================================================================
// MATERIAL REGISTRY
// ============================================================================

const editionFactories = {
  0: createEdition01Materials,
  1: createEdition02Materials,
  2: createEdition03Materials,
};

const editionNames = [
  'Calibre-01 Obsidian',
  'Atelier-02 Heritage Brass',
  'Chronos-03 Skeleton Ice',
];

const editionDescriptions = [
  'Brushed dark titanium case, 18k rose-gold gears, obsidian skeleton plates, ruby jewels',
  'Aged architectural brass case, blued-steel hands, warm champagne gears, walnut plinth',
  'Mirror-polished rhodium silver case, cobalt luminous accents, frosted sapphire bridge, ice-blue gears',
];

let currentEditionMaterials = null;
let currentEditionIndex = 0;

/**
 * Get materials for specific edition
 * @param {number} editionIndex - 0, 1, or 2
 * @returns {Object} Complete material set
 */
export function getEditionMaterials(editionIndex) {
  const index = Math.max(0, Math.min(2, Math.floor(editionIndex)));
  if (currentEditionIndex !== index || !currentEditionMaterials) {
    currentEditionIndex = index;
    currentEditionMaterials = editionFactories[index]();
  }
  return currentEditionMaterials;
}

/**
 * Get current edition materials
 * @returns {Object}
 */
export function getCurrentEditionMaterials() {
  return currentEditionMaterials || createEdition01Materials();
}

/**
 * Set edition index
 * @param {number} index - Edition index
 */
export function setEdition(index) {
  currentEditionIndex = Math.max(0, Math.min(2, Math.floor(index)));
  currentEditionMaterials = editionFactories[currentEditionIndex]();
  return currentEditionMaterials;
}

/**
 * Get edition info
 * @param {number} index - Edition index
 * @returns {Object} { name, description }
 */
export function getEditionInfo(index) {
  const i = Math.max(0, Math.min(2, Math.floor(index)));
  return {
    name: editionNames[i],
    description: editionDescriptions[i],
  };
}

/**
 * Get all edition names
 * @returns {string[]}
 */
export function getAllEditionNames() {
  return [...editionNames];
}

/**
 * Dispose all materials and textures
 */
export function disposeAllMaterials() {
  if (currentEditionMaterials) {
    for (const [, material] of Object.entries(currentEditionMaterials)) {
      if (material && material.dispose) {
        material.dispose();
      }
    }
    if (currentEditionMaterials.textures) {
      for (const [, tex] of Object.entries(currentEditionMaterials.textures)) {
        if (tex && tex.dispose) tex.dispose();
      }
    }
  }
  disposeAllTextures();
  currentEditionMaterials = null;
}

export default {
  createEdition01Materials,
  createEdition02Materials,
  createEdition03Materials,
  getEditionMaterials,
  getCurrentEditionMaterials,
  setEdition,
  getEditionInfo,
  getAllEditionNames,
  disposeAllMaterials,
  editionNames,
  editionDescriptions,
};