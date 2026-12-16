/**
 * AETHEL HOROLOGY — Procedural Texture Generators
 * 1024x1024 CanvasTexture generators for:
 * 1. Côtes de Genève metallic striping + bump/roughness
 * 2. Perlage overlapping circular graining
 * 3. Radial brushed titanium/brass
 * 4. High-resolution dial chapter ring with minute tracks, sub-seconds, Roman/baton indices
 * 5. Deep walnut wood grain for Edition 02
 */

import * as THREE from 'three';
import { CanvasTexture, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, LinearSRGBColorSpace } from 'three';

/**
 * Create a canvas for offscreen rendering
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @returns {HTMLCanvasElement}
 */
function createCanvas(width = 1024, height = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Generate Côtes de Genève (Geneva stripes) texture
 * @param {Object} params - Generation parameters
 * @returns {Object} { colorTexture, bumpTexture, roughnessTexture }
 */
export function generateGenevaStripes(params = {}) {
  const {
    width = 1024,
    height = 1024,
    stripeWidth = 8,
    stripeGap = 2,
    angle = 0, // radians
    baseColor = '#2a2a2a',
    highlightColor = '#3a3a3a',
    shadowColor = '#1a1a1a',
    roughnessBase = 0.3,
    roughnessVariation = 0.15,
    bumpStrength = 0.02,
    seed = 42,
  } = params;

  // Color texture
  const colorCanvas = createCanvas(width, height);
  const colorCtx = colorCanvas.getContext('2d');

  // Fill base
  colorCtx.fillStyle = baseColor;
  colorCtx.fillRect(0, 0, width, height);

  // Draw stripes
  const stripeCount = Math.ceil(width / (stripeWidth + stripeGap)) + 2;
  
  for (let i = -1; i < stripeCount; i++) {
    const x = i * (stripeWidth + stripeGap);
    
    // Create gradient for each stripe
    const gradient = colorCtx.createLinearGradient(x, 0, x + stripeWidth, 0);
    gradient.addColorStop(0, shadowColor);
    gradient.addColorStop(0.3, baseColor);
    gradient.addColorStop(0.5, highlightColor);
    gradient.addColorStop(0.7, baseColor);
    gradient.addColorStop(1, shadowColor);
    
    colorCtx.fillStyle = gradient;
    colorCtx.fillRect(x, 0, stripeWidth, height);
  }

  // Add subtle noise for realism
  const imageData = colorCtx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const rand = mulberry32(seed);
  
  for (let i = 0; i < data.length; i += 4) {
    const noise = (rand() - 0.5) * 8;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  colorCtx.putImageData(imageData, 0, 0);

  const colorTexture = new CanvasTexture(colorCanvas);
  colorTexture.wrapS = RepeatWrapping;
  colorTexture.wrapT = RepeatWrapping;
  colorTexture.colorSpace = SRGBColorSpace;
  colorTexture.anisotropy = 16;
  colorTexture.needsUpdate = true;

  // Roughness texture
  const roughCanvas = createCanvas(width, height);
  const roughCtx = roughCanvas.getContext('2d');
  
  for (let i = -1; i < stripeCount; i++) {
    const x = i * (stripeWidth + stripeGap);
    const gradient = roughCtx.createLinearGradient(x, 0, x + stripeWidth, 0);
    gradient.addColorStop(0, '#' + Math.floor((roughnessBase + roughnessVariation) * 255).toString(16).padStart(2, '0').repeat(3));
    gradient.addColorStop(0.5, '#' + Math.floor((roughnessBase - roughnessVariation * 0.5) * 255).toString(16).padStart(2, '0').repeat(3));
    gradient.addColorStop(1, '#' + Math.floor((roughnessBase + roughnessVariation) * 255).toString(16).padStart(2, '0').repeat(3));
    roughCtx.fillStyle = gradient;
    roughCtx.fillRect(x, 0, stripeWidth, height);
  }

  const roughnessTexture = new CanvasTexture(roughCanvas);
  roughnessTexture.wrapS = RepeatWrapping;
  roughnessTexture.wrapT = RepeatWrapping;
  roughnessTexture.colorSpace = LinearSRGBColorSpace;
  roughnessTexture.anisotropy = 16;
  roughnessTexture.needsUpdate = true;

  // Bump/Normal texture (simulated via height map)
  const bumpCanvas = createCanvas(width, height);
  const bumpCtx = bumpCanvas.getContext('2d');
  
  for (let i = -1; i < stripeCount; i++) {
    const x = i * (stripeWidth + stripeGap);
    const gradient = bumpCtx.createLinearGradient(x, 0, x + stripeWidth, 0);
    gradient.addColorStop(0, '#808080');
    gradient.addColorStop(0.3, '#a0a0a0');
    gradient.addColorStop(0.5, '#ffffff');
    gradient.addColorStop(0.7, '#a0a0a0');
    gradient.addColorStop(1, '#808080');
    bumpCtx.fillStyle = gradient;
    bumpCtx.fillRect(x, 0, stripeWidth, height);
  }

  const bumpTexture = new CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = RepeatWrapping;
  bumpTexture.wrapT = RepeatWrapping;
  bumpTexture.colorSpace = LinearSRGBColorSpace;
  bumpTexture.anisotropy = 16;
  bumpTexture.needsUpdate = true;

  return { colorTexture, roughnessTexture, bumpTexture, dispose: () => { colorTexture.dispose(); roughnessTexture.dispose(); bumpTexture.dispose(); } };
}

/**
 * Generate Perlage (circular graining) texture
 * @param {Object} params - Generation parameters
 * @returns {Object} { colorTexture, bumpTexture, roughnessTexture }
 */
export function generatePerlage(params = {}) {
  const {
    width = 1024,
    height = 1024,
    circleRadius = 12,
    overlap = 0.3,
    baseColor = '#2a2a2a',
    highlightColor = '#3a3a3a',
    shadowColor = '#1a1a1a',
    roughnessBase = 0.4,
    roughnessVariation = 0.2,
    seed = 42,
  } = params;

  const colorCanvas = createCanvas(width, height);
  const colorCtx = colorCanvas.getContext('2d');

  colorCtx.fillStyle = baseColor;
  colorCtx.fillRect(0, 0, width, height);

  const spacing = circleRadius * 2 * (1 - overlap);
  const cols = Math.ceil(width / spacing) + 1;
  const rows = Math.ceil(height / spacing) + 1;

  const rand = mulberry32(seed);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * spacing + (row % 2) * spacing * 0.5;
      const y = row * spacing;

      // Create radial gradient for each circle
      const gradient = colorCtx.createRadialGradient(x, y, 0, x, y, circleRadius);
      gradient.addColorStop(0, highlightColor);
      gradient.addColorStop(0.4, baseColor);
      gradient.addColorStop(0.7, shadowColor);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      
      colorCtx.beginPath();
      colorCtx.arc(x, y, circleRadius, 0, Math.PI * 2);
      colorCtx.fillStyle = gradient;
      colorCtx.fill();
    }
  }

  // Add noise
  const imageData = colorCtx.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (rand() - 0.5) * 6;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  colorCtx.putImageData(imageData, 0, 0);

  const colorTexture = new CanvasTexture(colorCanvas);
  colorTexture.wrapS = RepeatWrapping;
  colorTexture.wrapT = RepeatWrapping;
  colorTexture.colorSpace = SRGBColorSpace;
  colorTexture.anisotropy = 16;
  colorTexture.needsUpdate = true;

  // Roughness
  const roughCanvas = createCanvas(width, height);
  const roughCtx = roughCanvas.getContext('2d');
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * spacing + (row % 2) * spacing * 0.5;
      const y = row * spacing;
      
      const gradient = roughCtx.createRadialGradient(x, y, 0, x, y, circleRadius);
      const r1 = roughnessBase + roughnessVariation;
      const r2 = roughnessBase - roughnessVariation * 0.3;
      gradient.addColorStop(0, gray(r1));
      gradient.addColorStop(0.5, gray(r2));
      gradient.addColorStop(1, gray(r1));
      
      roughCtx.beginPath();
      roughCtx.arc(x, y, circleRadius, 0, Math.PI * 2);
      roughCtx.fillStyle = gradient;
      roughCtx.fill();
    }
  }

  const roughnessTexture = new CanvasTexture(roughCanvas);
  roughnessTexture.wrapS = RepeatWrapping;
  roughnessTexture.wrapT = RepeatWrapping;
  roughnessTexture.colorSpace = LinearSRGBColorSpace;
  roughnessTexture.anisotropy = 16;
  roughnessTexture.needsUpdate = true;

  // Bump
  const bumpCanvas = createCanvas(width, height);
  const bumpCtx = bumpCanvas.getContext('2d');
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * spacing + (row % 2) * spacing * 0.5;
      const y = row * spacing;
      
      const gradient = bumpCtx.createRadialGradient(x, y, 0, x, y, circleRadius);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.5, '#a0a0a0');
      gradient.addColorStop(1, '#808080');
      
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, circleRadius, 0, Math.PI * 2);
      bumpCtx.fillStyle = gradient;
      bumpCtx.fill();
    }
  }

  const bumpTexture = new CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = RepeatWrapping;
  bumpTexture.wrapT = RepeatWrapping;
  bumpTexture.colorSpace = LinearSRGBColorSpace;
  bumpTexture.anisotropy = 16;
  bumpTexture.needsUpdate = true;

  return { colorTexture, roughnessTexture, bumpTexture, dispose: () => { colorTexture.dispose(); roughnessTexture.dispose(); bumpTexture.dispose(); } };
}

/**
 * Generate Radial Brushed Metal texture
 * @param {Object} params - Generation parameters
 * @returns {Object} { colorTexture, roughnessTexture, bumpTexture }
 */
export function generateRadialBrushed(params = {}) {
  const {
    width = 1024,
    height = 1024,
    centerX = width / 2,
    centerY = height / 2,
    maxRadius = Math.min(width, height) / 2,
    brushDensity = 0.5,
    baseColor = '#b8b8b8',
    highlightColor = '#d0d0d0',
    shadowColor = '#909090',
    roughnessBase = 0.2,
    roughnessVariation = 0.1,
    seed = 42,
  } = params;

  const colorCanvas = createCanvas(width, height);
  const colorCtx = colorCanvas.getContext('2d');

  colorCtx.fillStyle = baseColor;
  colorCtx.fillRect(0, 0, width, height);

  const rand = mulberry32(seed);
  const maxR = maxRadius;
  const strokeCount = Math.floor(maxR * brushDensity * 2);

  for (let i = 0; i < strokeCount; i++) {
    const angle = rand() * Math.PI * 2;
    const r = rand() * maxR;
    const length = rand() * 30 + 10;
    const width_ = rand() * 1.5 + 0.5;
    const opacity = rand() * 0.3 + 0.1;

    colorCtx.save();
    colorCtx.translate(centerX, centerY);
    colorCtx.rotate(angle);
    
    const gradient = colorCtx.createLinearGradient(r, -width_/2, r + length, -width_/2);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.2, hexToRgba(shadowColor, opacity));
    gradient.addColorStop(0.5, hexToRgba(highlightColor, opacity * 1.5));
    gradient.addColorStop(0.8, hexToRgba(shadowColor, opacity));
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    
    colorCtx.fillStyle = gradient;
    colorCtx.fillRect(r, -width_/2, length, width_);
    colorCtx.restore();
  }

  // Add circular highlight at center
  const centerGradient = colorCtx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxR * 0.3);
  centerGradient.addColorStop(0, 'rgba(255,255,255,0.15)');
  centerGradient.addColorStop(1, 'rgba(255,255,255,0)');
  colorCtx.fillStyle = centerGradient;
  colorCtx.fillRect(0, 0, width, height);

  const colorTexture = new CanvasTexture(colorCanvas);
  colorTexture.wrapS = ClampToEdgeWrapping;
  colorTexture.wrapT = ClampToEdgeWrapping;
  colorTexture.colorSpace = SRGBColorSpace;
  colorTexture.anisotropy = 16;
  colorTexture.needsUpdate = true;

  // Roughness
  const roughCanvas = createCanvas(width, height);
  const roughCtx = roughCanvas.getContext('2d');
  
  for (let i = 0; i < strokeCount; i++) {
    const angle = rand() * Math.PI * 2;
    const r = rand() * maxR;
    const length = rand() * 30 + 10;
    const width_ = rand() * 1.5 + 0.5;
    
    roughCtx.save();
    roughCtx.translate(centerX, centerY);
    roughCtx.rotate(angle);
    
    const roughness = roughnessBase + (rand() - 0.5) * roughnessVariation * 2;
    roughCtx.fillStyle = gray(roughness);
    roughCtx.fillRect(r, -width_/2, length, width_);
    roughCtx.restore();
  }

  const roughnessTexture = new CanvasTexture(roughCanvas);
  roughnessTexture.wrapS = ClampToEdgeWrapping;
  roughnessTexture.wrapT = ClampToEdgeWrapping;
  roughnessTexture.colorSpace = LinearSRGBColorSpace;
  roughnessTexture.anisotropy = 16;
  roughnessTexture.needsUpdate = true;

  // Bump (simulated)
  const bumpCanvas = createCanvas(width, height);
  const bumpCtx = bumpCanvas.getContext('2d');
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, width, height);

  const bumpTexture = new CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = ClampToEdgeWrapping;
  bumpTexture.wrapT = ClampToEdgeWrapping;
  bumpTexture.colorSpace = LinearSRGBColorSpace;
  bumpTexture.anisotropy = 16;
  bumpTexture.needsUpdate = true;

  return { colorTexture, roughnessTexture, bumpTexture, dispose: () => { colorTexture.dispose(); roughnessTexture.dispose(); bumpTexture.dispose(); } };
}

/**
 * Generate Dial Chapter Ring with minute tracks, sub-seconds, Roman/baton indices
 * @param {Object} params - Generation parameters
 * @returns {Object} { colorTexture, opacityTexture }
 */
export function generateDialAtlas(params = {}) {
  const {
    width = 2048,
    height = 2048,
    outerRadius = 0.95,
    innerRadius = 0.65,
    minuteTrackWidth = 0.015,
    minuteTrackColor = '#000000',
    hourIndexColor = '#000000',
    hourIndexType = 'roman', // 'roman', 'baton', 'arabic'
    subSecondsRadius = 0.35,
    subSecondsTrackWidth = 0.01,
    subSecondsColor = '#000000',
    brandText = 'AETHEL',
    brandColor = '#000000',
    swissMade = true,
    backgroundColor = '#ffffff',
  } = params;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  const cx = width / 2;
  const cy = height / 2;
  const rOuter = outerRadius * Math.min(cx, cy);
  const rInner = innerRadius * Math.min(cx, cy);
  const rMid = (rOuter + rInner) / 2;

  // Background
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // Outer minute track ring
  ctx.strokeStyle = minuteTrackColor;
  ctx.lineWidth = minuteTrackWidth * Math.min(cx, cy);
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter - ctx.lineWidth / 2, 0, Math.PI * 2);
  ctx.stroke();

  // Inner minute track ring
  ctx.beginPath();
  ctx.arc(cx, cy, rInner + ctx.lineWidth / 2, 0, Math.PI * 2);
  ctx.stroke();

  // Minute marks (60)
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const markLength = isHour ? (rOuter - rInner) * 0.3 : (rOuter - rInner) * 0.15;
    const markWidth = isHour ? 3 : 1.5;
    
    ctx.strokeStyle = minuteTrackColor;
    ctx.lineWidth = markWidth;
    ctx.beginPath();
    ctx.moveTo(
      cx + (rOuter - markLength) * Math.cos(angle),
      cy + (rOuter - markLength) * Math.sin(angle)
    );
    ctx.lineTo(
      cx + rOuter * Math.cos(angle),
      cy + rOuter * Math.sin(angle)
    );
    ctx.stroke();
  }

  // Hour indices
  ctx.fillStyle = hourIndexColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const indexRadius = (rOuter + rInner) / 2;
  const fontSize = Math.min(cx, cy) * 0.08;
  ctx.font = `bold ${fontSize}px Georgia, serif`;

  const romanNumerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const arabicNumerals = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x = cx + indexRadius * Math.cos(angle);
    const y = cy + indexRadius * Math.sin(angle);
    
    let text;
    if (hourIndexType === 'roman') text = romanNumerals[i];
    else if (hourIndexType === 'arabic') text = arabicNumerals[i];
    else text = '▮'; // baton
    
    ctx.fillText(text, x, y);
  }

  // Sub-seconds dial at 6 o'clock
  const subCx = cx;
  const subCy = cy + (rOuter + rInner) / 4;
  const subROuter = subSecondsRadius * Math.min(cx, cy);
  const subRInner = subROuter * 0.6;

  // Sub-seconds track
  ctx.strokeStyle = subSecondsColor;
  ctx.lineWidth = subSecondsTrackWidth * Math.min(cx, cy);
  ctx.beginPath();
  ctx.arc(subCx, subCy, subROuter, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(subCx, subCy, subRInner, 0, Math.PI * 2);
  ctx.stroke();

  // Sub-seconds marks (60)
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 5 === 0;
    const markLength = isMajor ? (subROuter - subRInner) * 0.4 : (subROuter - subRInner) * 0.2;
    const markWidth = isMajor ? 2 : 1;
    
    ctx.strokeStyle = subSecondsColor;
    ctx.lineWidth = markWidth;
    ctx.beginPath();
    ctx.moveTo(
      subCx + (subROuter - markLength) * Math.cos(angle),
      subCy + (subROuter - markLength) * Math.sin(angle)
    );
    ctx.lineTo(
      subCx + subROuter * Math.cos(angle),
      subCy + subROuter * Math.sin(angle)
    );
    ctx.stroke();
  }

  // Brand text at 12 o'clock
  ctx.fillStyle = brandColor;
  ctx.font = `bold ${fontSize * 0.7}px Georgia, serif`;
  ctx.fillText(brandText, cx, cy - indexRadius * 0.6);

  // Swiss Made at 6 o'clock
  if (swissMade) {
    ctx.font = `${fontSize * 0.35}px Georgia, serif`;
    ctx.fillText('SWISS MADE', cx, cy + indexRadius * 0.7);
  }

  // Power reserve indicator at 12 o'clock (small arc)
  const prRadius = indexRadius * 0.4;
  ctx.strokeStyle = '#cccccc';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy - indexRadius * 0.6, prRadius, -Math.PI * 0.8, -Math.PI * 0.2);
  ctx.stroke();

  const colorTexture = new CanvasTexture(canvas);
  colorTexture.wrapS = ClampToEdgeWrapping;
  colorTexture.wrapT = ClampToEdgeWrapping;
  colorTexture.colorSpace = SRGBColorSpace;
  colorTexture.anisotropy = 16;
  colorTexture.needsUpdate = true;

  // Opacity mask (for transparency on dial)
  const opacityCanvas = createCanvas(width, height);
  const opacityCtx = opacityCanvas.getContext('2d');
  opacityCtx.fillStyle = 'white';
  opacityCtx.fillRect(0, 0, width, height);
  
  // Make center transparent
  const opacityGradient = opacityCtx.createRadialGradient(cx, cy, 0, cx, cy, rInner * 0.9);
  opacityGradient.addColorStop(0, 'rgba(255,255,255,0)');
  opacityGradient.addColorStop(0.8, 'rgba(255,255,255,0)');
  opacityGradient.addColorStop(1, 'rgba(255,255,255,1)');
  opacityCtx.fillStyle = opacityGradient;
  opacityCtx.fillRect(0, 0, width, height);

  const opacityTexture = new CanvasTexture(opacityCanvas);
  opacityTexture.wrapS = ClampToEdgeWrapping;
  opacityTexture.wrapT = ClampToEdgeWrapping;
  opacityTexture.colorSpace = LinearSRGBColorSpace;
  opacityTexture.anisotropy = 16;
  opacityTexture.needsUpdate = true;

  return { colorTexture, opacityTexture, dispose: () => { colorTexture.dispose(); opacityTexture.dispose(); } };
}

/**
 * Generate Walnut Wood Grain texture
 * @param {Object} params - Generation parameters
 * @returns {Object} { colorTexture, roughnessTexture, bumpTexture }
 */
export function generateWalnutGrain(params = {}) {
  const {
    width = 1024,
    height = 1024,
    baseColor = '#3d2b1f',
    grainColor = '#5c4330',
    darkGrainColor = '#2a1f16',
    knotCount = 8,
    grainScale = 1.0,
    roughnessBase = 0.6,
    roughnessVariation = 0.2,
    seed = 42,
  } = params;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);

  const rand = mulberry32(seed);

  // Generate wood grain lines using Perlin-like noise
  const grainLines = Math.floor(height / (4 * grainScale));
  
  for (let i = 0; i < grainLines; i++) {
    const y = i * 4 * grainScale + rand() * 4 * grainScale;
    const thickness = rand() * 2 + 0.5;
    const opacity = rand() * 0.15 + 0.05;
    const color = rand() > 0.5 ? grainColor : darkGrainColor;
    
    ctx.strokeStyle = hexToRgba(color, opacity);
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(0, y);
    
    // Wavy line
    for (let x = 0; x < width; x += 20) {
      const wave = Math.sin(x * 0.01 + y * 0.05) * 15 + rand() * 5 - 2.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Add knots
  for (let i = 0; i < knotCount; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const radius = rand() * 30 + 15;
    
    const knotGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    knotGradient.addColorStop(0, hexToRgba(darkGrainColor, 0.4));
    knotGradient.addColorStop(0.5, hexToRgba(grainColor, 0.2));
    knotGradient.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = knotGradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Ring lines around knot
    for (let r = 1; r < 5; r++) {
      ctx.strokeStyle = hexToRgba(darkGrainColor, 0.1);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, radius + r * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Add subtle color variation
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const variation = (rand() - 0.5) * 12;
    data[i] = Math.max(0, Math.min(255, data[i] + variation));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + variation * 0.7));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + variation * 0.5));
  }
  ctx.putImageData(imageData, 0, 0);

  const colorTexture = new CanvasTexture(canvas);
  colorTexture.wrapS = RepeatWrapping;
  colorTexture.wrapT = RepeatWrapping;
  colorTexture.colorSpace = SRGBColorSpace;
  colorTexture.anisotropy = 16;
  colorTexture.needsUpdate = true;

  // Roughness - wood has varying roughness
  const roughCanvas = createCanvas(width, height);
  const roughCtx = roughCanvas.getContext('2d');
  
  for (let i = 0; i < grainLines; i++) {
    const y = i * 4 * grainScale + rand() * 4 * grainScale;
    const thickness = rand() * 2 + 0.5;
    const roughness = roughnessBase + (rand() - 0.5) * roughnessVariation * 2;
    
    roughCtx.strokeStyle = gray(roughness);
    roughCtx.lineWidth = thickness;
    roughCtx.beginPath();
    roughCtx.moveTo(0, y);
    for (let x = 0; x < width; x += 20) {
      const wave = Math.sin(x * 0.01 + y * 0.05) * 15 + rand() * 5 - 2.5;
      roughCtx.lineTo(x, y + wave);
    }
    roughCtx.stroke();
  }

  const roughnessTexture = new CanvasTexture(roughCanvas);
  roughnessTexture.wrapS = RepeatWrapping;
  roughnessTexture.wrapT = RepeatWrapping;
  roughnessTexture.colorSpace = LinearSRGBColorSpace;
  roughnessTexture.anisotropy = 16;
  roughnessTexture.needsUpdate = true;

  // Bump
  const bumpCanvas = createCanvas(width, height);
  const bumpCtx = bumpCanvas.getContext('2d');
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, width, height);

  // Add grain bumps
  for (let i = 0; i < grainLines / 2; i++) {
    const y = i * 8 * grainScale + rand() * 8 * grainScale;
    const thickness = rand() * 3 + 1;
    
    const bumpGradient = bumpCtx.createLinearGradient(0, y - thickness, 0, y + thickness);
    bumpGradient.addColorStop(0, '#606060');
    bumpGradient.addColorStop(0.5, '#a0a0a0');
    bumpGradient.addColorStop(1, '#606060');
    
    bumpCtx.strokeStyle = bumpGradient;
    bumpCtx.lineWidth = thickness;
    bumpCtx.beginPath();
    bumpCtx.moveTo(0, y);
    for (let x = 0; x < width; x += 20) {
      const wave = Math.sin(x * 0.01 + y * 0.05) * 10;
      bumpCtx.lineTo(x, y + wave);
    }
    bumpCtx.stroke();
  }

  const bumpTexture = new CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = RepeatWrapping;
  bumpTexture.wrapT = RepeatWrapping;
  bumpTexture.colorSpace = LinearSRGBColorSpace;
  bumpTexture.anisotropy = 16;
  bumpTexture.needsUpdate = true;

  return { colorTexture, roughnessTexture, bumpTexture, dispose: () => { colorTexture.dispose(); roughnessTexture.dispose(); bumpTexture.dispose(); } };
}

/**
 * Generate Knurled Grip texture (for crown)
 * @param {Object} params - Generation parameters
 * @returns {Object} { colorTexture, bumpTexture }
 */
export function generateKnurledGrip(params = {}) {
  const {
    width = 512,
    height = 512,
    diamondSize = 8,
    depth = 0.5,
    baseColor = '#4a4a4a',
    highlightColor = '#6a6a6a',
    shadowColor = '#2a2a2a',
  } = params;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);

  const cols = Math.ceil(width / diamondSize);
  const rows = Math.ceil(height / diamondSize);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * diamondSize;
      const y = row * diamondSize;
      
      // Diamond pattern
      ctx.beginPath();
      ctx.moveTo(x + diamondSize / 2, y);
      ctx.lineTo(x + diamondSize, y + diamondSize / 2);
      ctx.lineTo(x + diamondSize / 2, y + diamondSize);
      ctx.lineTo(x, y + diamondSize / 2);
      ctx.closePath();
      
      // Alternate highlight/shadow
      const isHighlight = (row + col) % 2 === 0;
      ctx.fillStyle = isHighlight ? highlightColor : shadowColor;
      ctx.fill();
    }
  }

  const colorTexture = new CanvasTexture(canvas);
  colorTexture.wrapS = RepeatWrapping;
  colorTexture.wrapT = RepeatWrapping;
  colorTexture.colorSpace = SRGBColorSpace;
  colorTexture.anisotropy = 16;
  colorTexture.needsUpdate = true;

  // Bump map
  const bumpCanvas = createCanvas(width, height);
  const bumpCtx = bumpCanvas.getContext('2d');
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * diamondSize;
      const y = row * diamondSize;
      
      const gradient = bumpCtx.createRadialGradient(
        x + diamondSize / 2, y + diamondSize / 2, 0,
        x + diamondSize / 2, y + diamondSize / 2, diamondSize / 2
      );
      const isHighlight = (row + col) % 2 === 0;
      gradient.addColorStop(0, isHighlight ? '#ffffff' : '#404040');
      gradient.addColorStop(1, '#808080');
      
      bumpCtx.fillStyle = gradient;
      bumpCtx.beginPath();
      bumpCtx.arc(x + diamondSize / 2, y + diamondSize / 2, diamondSize / 2, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  }

  const bumpTexture = new CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = RepeatWrapping;
  bumpTexture.wrapT = RepeatWrapping;
  bumpTexture.colorSpace = LinearSRGBColorSpace;
  bumpTexture.anisotropy = 16;
  bumpTexture.needsUpdate = true;

  return { colorTexture, bumpTexture, dispose: () => { colorTexture.dispose(); bumpTexture.dispose(); } };
}

// Helper functions
function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function gray(value) {
  const v = Math.floor(Math.max(0, Math.min(255, value * 255)));
  const hex = v.toString(16).padStart(2, '0');
  return `#${hex}${hex}${hex}`;
}

/**
 * Texture cache to avoid regenerating
 */
const textureCache = new Map();

/**
 * Get or create texture with caching
 * @param {string} key - Cache key
 * @param {Function} generator - Generator function
 * @param {Object} params - Generator parameters
 * @returns {Object} Texture set
 */
export function getCachedTexture(key, generator, params) {
  if (textureCache.has(key)) {
    return textureCache.get(key);
  }
  const textures = generator(params);
  textureCache.set(key, textures);
  return textures;
}

/**
 * Dispose all cached textures
 */
export function disposeAllTextures() {
  for (const [, textures] of textureCache) {
    if (textures.dispose) textures.dispose();
  }
  textureCache.clear();
}

export default {
  generateGenevaStripes,
  generatePerlage,
  generateRadialBrushed,
  generateDialAtlas,
  generateWalnutGrain,
  generateKnurledGrip,
  getCachedTexture,
  disposeAllTextures,
  createCanvas,
};