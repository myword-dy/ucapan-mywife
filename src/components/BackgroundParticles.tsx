import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const BackgroundParticles: React.FC = () => {
  const particlesRef = useRef<THREE.Points | null>(null);
  
  // R3F mouse coordinates
  const mouseRef = useRef({ x: 0, y: 0 });

  // Handle window mouse move to capture cursor offsets
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize from -1 to 1
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // 1. Create standard background star/dust particles (glowing points)
  const particleCount = 400;
  const [positions, speeds, colors] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const spd = new Float32Array(particleCount);
    const cols = new Float32Array(particleCount * 3);

    const colorOptions = [
      new THREE.Color('#ffb3c6'), // rose pastel
      new THREE.Color('#c8b6ff'), // purple pastel
      new THREE.Color('#f6be1a'), // gold
      new THREE.Color('#ffffff'), // pure light
    ];

    for (let i = 0; i < particleCount; i++) {
      // Scatter over a wide cuboid bounds
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30 - 10;

      spd[i] = 0.02 + Math.random() * 0.04;

      // Pick a beautiful color
      const chosenColor = colorOptions[Math.floor(Math.random() * colorOptions.length)];
      cols[i * 3] = chosenColor.r;
      cols[i * 3 + 1] = chosenColor.g;
      cols[i * 3 + 2] = chosenColor.b;
    }

    return [pos, spd, cols];
  }, []);

  // 2. Create 3D Heart Geometry to distribute around
  const heartGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    // Classic mathematical heart path, scaled down and centered
    shape.moveTo(0, -0.3);
    shape.bezierCurveTo(-0.5, 0.25, -0.75, 0.75, 0, 1.25);
    shape.bezierCurveTo(0.75, 0.75, 0.5, 0.25, 0, -0.3);

    // Extrude geometry to give it a 3D blocky, elegant crystal look
    const extrudeSettings = {
      depth: 0.15,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05,
    };

    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center(); // Center local pivot
    // Rotate to orient upright
    geom.rotateZ(Math.PI);
    return geom;
  }, []);

  // Set up data for 25 floating 3D hearts
  const heartCount = 22;
  const hearts = useMemo(() => {
    const arr = [];
    const colorOptions = ['#ff7597', '#ffb3c6', '#b388ff', '#ffd54f'];
    for (let i = 0; i < heartCount; i++) {
      arr.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 15 - 5
        ),
        speed: 0.005 + Math.random() * 0.012,
        rotationSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          0.01 + Math.random() * 0.02,
          (Math.random() - 0.5) * 0.02
        ),
        scale: 0.4 + Math.random() * 0.5,
        color: colorOptions[Math.floor(Math.random() * colorOptions.length)],
        floatOffset: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  // Keep references to heart meshes to animate them individually in the loop
  const heartRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // 1. Animate background point particles (slow drift and mouse lag)
    if (particlesRef.current) {
      const positionsArray = particlesRef.current.geometry.attributes.position.array as Float32Array;
      
      // subtle camera mouse lag influence on particles
      const targetMouseX = mouseRef.current.x * 2.0;
      const targetMouseY = mouseRef.current.y * 2.0;
      
      particlesRef.current.position.x = THREE.MathUtils.lerp(particlesRef.current.position.x, targetMouseX, 0.05);
      particlesRef.current.position.y = THREE.MathUtils.lerp(particlesRef.current.position.y, targetMouseY, 0.05);

      for (let i = 0; i < particleCount; i++) {
        // Drift upwards
        positionsArray[i * 3 + 1] += speeds[i];
        
        // Horizontal wave
        positionsArray[i * 3] += Math.sin(time + i) * 0.002;

        // Reset if drifted too high
        if (positionsArray[i * 3 + 1] > 20) {
          positionsArray[i * 3 + 1] = -20;
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // 2. Animate 3D Hearts (sinusoidal floating, rotational spin, and mouse reactive leaning)
    heartRefs.current.forEach((heartMesh, index) => {
      if (!heartMesh) return;
      const config = hearts[index];

      // Slow upward float
      config.position.y += config.speed;
      if (config.position.y > 10) {
        config.position.y = -10;
      }

      // Sine wave left-to-right float
      heartMesh.position.x = config.position.x + Math.sin(time * 0.5 + config.floatOffset) * 1.5;
      heartMesh.position.y = config.position.y + Math.cos(time * 0.5 + config.floatOffset) * 0.5;

      // Base rotations
      heartMesh.rotation.x += config.rotationSpeed.x;
      heartMesh.rotation.y += config.rotationSpeed.y;
      heartMesh.rotation.z += config.rotationSpeed.z;

      // React to mouse: tilt slightly towards mouse
      heartMesh.rotation.y += (mouseRef.current.x * 0.5 - heartMesh.rotation.y) * 0.03;
      heartMesh.rotation.x += (-mouseRef.current.y * 0.3 - heartMesh.rotation.x) * 0.03;
    });
  });

  return (
    <group>
      {/* 1. Dust / Stars System */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          vertexColors
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* 2. Floating 3D Hearts */}
      {hearts.map((h, i) => (
        <mesh
          key={i}
          ref={(el) => { heartRefs.current[i] = el; }}
          geometry={heartGeometry}
          position={h.position}
          scale={h.scale}
        >
          <meshPhysicalMaterial
            color={h.color}
            roughness={0.15}
            metalness={0.1}
            clearcoat={1.0}
            clearcoatRoughness={0.1}
            transmission={0.3} // Semi-translucent candy/glass crystal look
            ior={1.3}
            thickness={0.5}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  );
};
