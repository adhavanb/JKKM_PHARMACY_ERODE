import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

// Floating capsule mesh component
function FloatingCapsule({ position, color, scale = 1, speed = 1 }) {
  const meshRef = useRef();
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed;
    meshRef.current.position.y = position[1] + Math.sin(t + position[0]) * 0.3;
    meshRef.current.rotation.x = t * 0.3;
    meshRef.current.rotation.y = t * 0.45;
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <capsuleGeometry args={[0.22, 0.65, 16, 32]} />
      <meshStandardMaterial color={color} roughness={0.1} metalness={0.7} />
    </mesh>
  );
}

// Centered interactive DNA spiral helix
function CenteredDNA({ speed = 0.4 }) {
  const pointsRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed;
    pointsRef.current.rotation.y = t;
  });

  const count = 50;
  const positions1 = [];
  const positions2 = [];
  
  for (let i = 0; i < count; i++) {
    const y = (i / count - 0.5) * 3.5;
    const angle = (i / count) * Math.PI * 3;
    const r = 0.65;
    positions1.push(Math.sin(angle) * r, y, Math.cos(angle) * r);
    positions2.push(Math.sin(angle + Math.PI) * r, y, Math.cos(angle + Math.PI) * r);
  }

  const geometry1 = new THREE.BufferGeometry();
  geometry1.setAttribute('position', new THREE.Float32BufferAttribute(positions1, 3));
  
  const geometry2 = new THREE.BufferGeometry();
  geometry2.setAttribute('position', new THREE.Float32BufferAttribute(positions2, 3));

  return (
    <group ref={pointsRef}>
      <points geometry={geometry1}>
        <pointsMaterial color="#A855F7" size={0.065} />
      </points>
      <points geometry={geometry2}>
        <pointsMaterial color="#E9D5FF" size={0.065} />
      </points>
    </group>
  );
}

export default function Hero3D() {
  return (
    <div className="w-full h-full min-h-[300px] sm:min-h-[400px] relative overflow-hidden bg-transparent">
      <Canvas camera={{ position: [0, 0, 3.5], fov: 50 }} dpr={[1, 1.5]}>
        {/* Ambient lighting */}
        <ambientLight intensity={0.9} />
        <directionalLight position={[1, 3, 1]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-2, -2, 1]} intensity={0.8} color="#C084FC" />
        
        {/* Interactive 3D group */}
        <group position={[0, 0, 0]}>
          <CenteredDNA speed={0.5} />
          <FloatingCapsule position={[-0.8, 0.8, 0]} color="#A855F7" scale={1.1} speed={1.2} />
          <FloatingCapsule position={[0.8, -0.8, 0.5]} color="#FAF5FF" scale={0.8} speed={0.9} />
        </group>

        {/* Slow drifting stars for overlay depth */}
        <Stars radius={50} depth={20} count={60} factor={1.5} saturation={0.1} fade speed={1.0} />

        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}

