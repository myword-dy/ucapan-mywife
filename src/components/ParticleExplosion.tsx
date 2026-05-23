import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleExplosionProps {
  isTriggered: boolean;
}

export const ParticleExplosion: React.FC<ParticleExplosionProps> = ({ isTriggered }) => {
  const pointsRef = useRef<THREE.Points | null>(null);
  
  const particleCount = 250;
  
  // Store dynamic state of particles (positions, velocities, colors, sizes, lives)
  const particleData = useMemo(() => {
    const pos = new Float32Array(particleCount * 3); // x, y, z
    const vel = new Float32Array(particleCount * 3); // vx, vy, vz
    const cols = new Float32Array(particleCount * 3); // r, g, b
    const lives = new Float32Array(particleCount); // remaining lifetime

    const colorPalette = [
      new THREE.Color('#ff0055'), // rich hot pink
      new THREE.Color('#ffb3c6'), // soft pink
      new THREE.Color('#c8b6ff'), // lavender
      new THREE.Color('#f6be1a'), // shiny gold
      new THREE.Color('#ffffff'), // brilliant white
    ];

    for (let i = 0; i < particleCount; i++) {
      // Start all particles at the center of the gift box (0, 0.5, 0)
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0.5;
      pos[i * 3 + 2] = 0;

      // Shoot out in a sphere with random speeds
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const speed = 0.08 + Math.random() * 0.16;

      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i * 3 + 1] = (Math.sin(phi) * Math.sin(theta) * speed) + 0.05; // biased upwards
      vel[i * 3 + 2] = Math.cos(phi) * speed;

      // Color choice
      const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;

      // Lifetime in seconds
      lives[i] = 1.0 + Math.random() * 1.5;
    }

    return { pos, vel, cols, lives };
  }, [isTriggered]); // Regenerate when triggered changes

  // Trigger effect reset
  useEffect(() => {
    if (isTriggered && pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        // Reset positions to origin
        positions[i * 3] = 0;
        positions[i * 3 + 1] = 0.5;
        positions[i * 3 + 2] = 0;
        
        // Reset lives
        particleData.lives[i] = 1.0 + Math.random() * 1.5;
      }
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  }, [isTriggered, particleData]);

  useFrame(() => {
    if (!isTriggered || !pointsRef.current) return;

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const { vel, lives } = particleData;
    let particlesStillAlive = false;

    for (let i = 0; i < particleCount; i++) {
      if (lives[i] <= 0) continue;

      particlesStillAlive = true;
      lives[i] -= 0.016; // decrement lifetime based on roughly 60fps frame duration

      // Apply positions from velocities
      positions[i * 3] += vel[i * 3];
      positions[i * 3 + 1] += vel[i * 3 + 1];
      positions[i * 3 + 2] += vel[i * 3 + 2];

      // Damping / Air drag (slow down)
      vel[i * 3] *= 0.96;
      vel[i * 3 + 1] *= 0.96;
      vel[i * 3 + 2] *= 0.96;

      // Apply gravity (pull down)
      vel[i * 3 + 1] -= 0.003;
    }

    if (particlesStillAlive) {
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  if (!isTriggered) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particleData.pos, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[particleData.cols, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        vertexColors
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
