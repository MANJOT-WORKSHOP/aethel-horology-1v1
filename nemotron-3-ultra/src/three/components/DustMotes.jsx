/**
 * AETHEL HOROLOGY — Dust Motes Component
 * Subtle studio volumetric dust particles drifting through key light beams
 * Under 400 particles for ultra-low GPU cost
 */

import * as THREE from 'three';
import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, BufferGeometry, Float32BufferAttribute, AdditiveBlending } from 'three';
import { createDustMotes, createDustMoteLayers, updateDustMotes } from '../shaders/DustMotesShader.js';
import { useHorologyStore } from '../../store/useHorologyStore.js';

/**
 * Dust Motes particle system
 */
export function DustMotes({ 
  enabled = true, 
  particleCount = 300,
  lightDirection = [0.5, 1, 0.3],
  lightIntensity = 1.0,
}) {
  const { reducedMotion } = useHorologyStore();
  const pointsRef = useRef(null);
  const layersRef = useRef([]);
  const timeRef = useRef(0);

  // Create dust mote layers on mount
  useEffect(() => {
    if (!enabled) return;

    const layers = createDustMoteLayers({
      particleCount,
      lightDirection: new THREE.Vector3(...lightDirection).normalize(),
      lightIntensity,
    });

    layersRef.current = layers;
    pointsRef.current = layers[0]; // Primary layer

    return () => {
      // Dispose geometries and materials
      layers.forEach(layer => {
        layer.geometry?.dispose();
        layer.material?.dispose();
      });
    };
  }, [enabled, particleCount, lightDirection.join(','), lightIntensity]);

  // Update animation
  useFrame((state, delta) => {
    if (!enabled || reducedMotion) return;
    
    timeRef.current += delta;
    
    layersRef.current.forEach(layer => {
      if (layer.material) {
        updateDustMotes(layer, timeRef.current, reducedMotion);
      }
    });
  });

  if (!enabled) return null;

  return (
    <group name="dust-motes">
      {layersRef.current.map((layer, i) => (
        <primitive 
          key={i} 
          object={layer} 
          dispose={null} 
        />
      ))}
    </group>
  );
}

/**
 * Single dust mote layer (simpler version)
 */
export function DustMoteLayer({ 
  count = 150, 
  size = 0.15, 
  color = 0xffd700,
  opacity = 0.3,
  speed = 0.2,
}) {
  const { reducedMotion } = useHorologyStore();
  const pointsRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const geometry = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    // Seed for consistent distribution
    let seed = 12345;
    function rand() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }

    const volumeRadius = 40;

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = volumeRadius * Math.cbrt(rand());
      
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      
      sizes[i] = size * (0.5 + rand() * 0.5);
      speeds[i] = speed * (0.5 + rand() * 0.5);
      phases[i] = rand() * Math.PI * 2;
    }

    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1));
    geometry.setAttribute('speed', new Float32BufferAttribute(speeds, 1));
    geometry.setAttribute('phase', new Float32BufferAttribute(phases, 1));

    const material = new THREE.PointsMaterial({
      color,
      size: size,
      transparent: true,
      opacity,
      blending: AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const points = new Points(geometry, material);
    points.frustumCulled = false;
    pointsRef.current = points;

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [count, size, color, opacity, speed]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    
    timeRef.current += delta;
    const points = pointsRef.current;
    const positions = points.geometry.attributes.position.array;
    const sizes = points.geometry.attributes.size.array;
    const speeds = points.geometry.attributes.speed.array;
    const phases = points.geometry.attributes.phase.array;

    for (let i = 0; i < count; i++) {
      const t = timeRef.current * speeds[i] + phases[i];
      
      // Gentle drift
      positions[i * 3] += Math.sin(t * 0.5) * 0.001;
      positions[i * 3 + 1] += Math.cos(t * 0.3) * 0.001;
      positions[i * 3 + 2] += Math.sin(t * 0.7) * 0.001;
      
      // Gentle float
      positions[i * 3 + 1] += Math.sin(t) * 0.0005;
    }

    points.geometry.attributes.position.needsUpdate = true;
  });

  return pointsRef.current ? <primitive object={pointsRef.current} dispose={null} /> : null;
}

export default DustMotes;