import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';

interface GiftBoxProps {
  onOpen: () => void;
  isOpened: boolean;
}

export const GiftBox: React.FC<GiftBoxProps> = ({ onOpen, isOpened }) => {
  const containerRef = useRef<THREE.Group | null>(null);
  const baseRef = useRef<THREE.Mesh | null>(null);
  const lidGroupRef = useRef<THREE.Group | null>(null);
  const ribbonsRef = useRef<THREE.Group | null>(null);

  const [hovered, setHovered] = useState(false);

  // Set cursor based on hover state
  useEffect(() => {
    document.body.style.cursor = hovered && !isOpened ? 'pointer' : 'default';
    return () => {
      document.body.style.cursor = 'default';
    };
  }, [hovered, isOpened]);

  // Handle sinusoidal hovering and gentle rotation when not opened
  useFrame((state) => {
    if (isOpened) return;

    const time = state.clock.getElapsedTime();

    if (containerRef.current) {
      // Sinusoidal floating
      containerRef.current.position.y = Math.sin(time * 1.5) * 0.18;

      // Slow idle rotation
      const idleRotationSpeed = hovered ? 1.2 : 0.4;
      containerRef.current.rotation.y = time * idleRotationSpeed;

      // Gentle pulsing effect using hover scale throb
      const throb = Math.sin(time * 4) * 0.02;
      const baseScale = hovered ? 1.15 : 1.0;
      containerRef.current.scale.setScalar(baseScale + throb);
    }
  });

  // Handle the spectacular opening animation using GSAP
  useEffect(() => {
    if (isOpened && containerRef.current && lidGroupRef.current && baseRef.current && ribbonsRef.current) {
      const tl = gsap.timeline({
        onComplete: () => {
          // Hide box items completely after animation
          if (containerRef.current) containerRef.current.visible = false;
        }
      });

      // Lid flies straight up, spins wildly, and scales down
      tl.to(lidGroupRef.current.position, {
        y: 6.0,
        x: -2.0,
        duration: 1.4,
        ease: "power3.out"
      }, 0);

      tl.to(lidGroupRef.current.rotation, {
        x: Math.PI * 2.5,
        z: -Math.PI * 1.5,
        y: Math.PI * 2,
        duration: 1.4,
        ease: "power3.out"
      }, 0);

      tl.to(lidGroupRef.current.scale, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.2,
        ease: "power2.in"
      }, 0.2);

      // Ribbons scale down and burst outwards
      tl.to(ribbonsRef.current.scale, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.8,
        ease: "power4.in"
      }, 0);

      tl.to(ribbonsRef.current.rotation, {
        y: Math.PI * 2,
        duration: 0.8
      }, 0);

      // Box Base bounces down, then shrinks to 0
      tl.to(baseRef.current.scale, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.0,
        ease: "back.in(1.7)"
      }, 0.1);
    }
  }, [isOpened]);

  const handleBoxClick = () => {
    if (isOpened) return;
    onOpen();
  };

  // Materials & Colors
  const boxColor = '#ff6b8b'; // beautiful vivid pastel rose pink
  const ribbonColor = '#ffd54f'; // shiny gold

  return (
    <group 
      ref={containerRef}
      onClick={handleBoxClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      position={[0, 0, 0]}
    >
      {/* GLOWING LIGHT INSIDE THE BOX */}
      <pointLight 
        color="#ffe57f" 
        intensity={hovered ? 2.5 : 1.2} 
        distance={6} 
        position={[0, 0.5, 0]} 
      />

      {/* 1. GIFT BOX BASE */}
      <mesh 
        ref={baseRef} 
        position={[0, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.5, 1.2, 1.5]} />
        <meshPhysicalMaterial
          color={boxColor}
          roughness={0.2}
          metalness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.15}
          bumpScale={0.05}
        />
      </mesh>

      {/* 2. BASE RIBBONS (wrapped around base) */}
      <group ref={ribbonsRef}>
        {/* Vertical Ribbon X */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.54, 1.22, 0.22]} />
          <meshStandardMaterial
            color={ribbonColor}
            roughness={0.3}
            metalness={0.8} // Metallic gold look
          />
        </mesh>
        {/* Vertical Ribbon Z */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.22, 1.22, 1.54]} />
          <meshStandardMaterial
            color={ribbonColor}
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* 3. GIFT BOX LID (Group containing lid, lid ribbons, and bow) */}
      <group ref={lidGroupRef} position={[0, 0.65, 0]}>
        {/* Lid Mesh */}
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[1.62, 0.3, 1.62]} />
          <meshPhysicalMaterial
            color={boxColor}
            roughness={0.2}
            metalness={0.05}
            clearcoat={1.0}
            clearcoatRoughness={0.15}
          />
        </mesh>

        {/* Lid Ribbon X */}
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[1.64, 0.32, 0.24]} />
          <meshStandardMaterial
            color={ribbonColor}
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>

        {/* Lid Ribbon Z */}
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.24, 0.32, 1.64]} />
          <meshStandardMaterial
            color={ribbonColor}
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>

        {/* ELEGANT BOW (using decorative Three.js meshes on top of the lid) */}
        <group position={[0, 0.35, 0]}>
          {/* Bow Loop Left */}
          <mesh position={[-0.2, 0.12, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <torusGeometry args={[0.25, 0.06, 8, 32]} />
            <meshStandardMaterial
              color={ribbonColor}
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
          {/* Bow Loop Right */}
          <mesh position={[0.2, 0.12, 0]} rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[0.25, 0.06, 8, 32]} />
            <meshStandardMaterial
              color={ribbonColor}
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
          {/* Bow Loop Back */}
          <mesh position={[0, 0.12, -0.2]} rotation={[Math.PI / 4, 0, 0]}>
            <torusGeometry args={[0.25, 0.06, 8, 32]} />
            <meshStandardMaterial
              color={ribbonColor}
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
          {/* Bow Loop Front */}
          <mesh position={[0, 0.12, 0.2]} rotation={[-Math.PI / 4, 0, 0]}>
            <torusGeometry args={[0.25, 0.06, 8, 32]} />
            <meshStandardMaterial
              color={ribbonColor}
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
          {/* Bow Knot Center */}
          <mesh position={[0, 0.1, 0]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial
              color={ribbonColor}
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
