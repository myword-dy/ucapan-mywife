import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

interface FloatingPhotoProps {
  isTriggered: boolean;
}

export const FloatingPhoto: React.FC<FloatingPhotoProps> = ({ isTriggered }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  
  // Load the texture. We assume it's in the public folder as foto_kita.png
  const texture = useTexture(`${import.meta.env.BASE_URL}foto_kita.png`);
  texture.colorSpace = THREE.SRGBColorSpace;

  // Portrait aspect ratio (approximate, e.g., 3:4)
  const width = 2;
  const height = 2.66;

  useEffect(() => {
    if (isTriggered && groupRef.current) {
      // Animate the photo popping up and rotating smoothly into view
      gsap.fromTo(groupRef.current.position, 
        { y: -2, z: 0 }, 
        { y: 1.5, z: -1, duration: 2, ease: "power3.out", delay: 0.5 }
      );
      
      gsap.fromTo(groupRef.current.rotation,
        { y: Math.PI },
        { y: 0.2, duration: 2.5, ease: "power3.out", delay: 0.5 }
      );

      gsap.fromTo(groupRef.current.scale,
        { x: 0, y: 0, z: 0 },
        { x: 1, y: 1, z: 1, duration: 1.5, ease: "back.out(1.2)", delay: 0.5 }
      );
    }
  }, [isTriggered]);

  useFrame((state) => {
    if (!isTriggered || !groupRef.current) return;
    
    // Smooth idle floating and swaying after it has appeared
    const time = state.clock.getElapsedTime();
    groupRef.current.position.y += Math.sin(time * 1.5) * 0.002;
    groupRef.current.rotation.z = Math.sin(time * 0.8) * 0.02;
    groupRef.current.rotation.x = Math.sin(time * 1.2) * 0.02;
  });

  if (!isTriggered) return null;

  return (
    <group ref={groupRef} position={[0, -5, 0]} scale={[0, 0, 0]}>
      {/* The Photo Itself */}
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[width * 0.9, height * 0.9]} />
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} transparent opacity={0.95} />
      </mesh>

      {/* The Frame Background (Glass/Polaroid effect) */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[width, height + 0.3, 0.1]} />
        <meshPhysicalMaterial 
          color="#ffffff" 
          roughness={0.1} 
          metalness={0.1}
          transmission={0.5}
          ior={1.5}
          thickness={0.2}
          clearcoat={1}
        />
      </mesh>
    </group>
  );
};
