import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

// Floating capsule mesh component
function FloatingCapsule({ position, color, scale = 1, speed = 1 }) {
  const meshRef = useRef();
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed;
    meshRef.current.position.y = position[1] + Math.sin(t + position[0]) * 0.4;
    meshRef.current.rotation.x = t * 0.2;
    meshRef.current.rotation.y = t * 0.35;
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <capsuleGeometry args={[0.2, 0.6, 16, 32]} />
      <meshStandardMaterial color={color} roughness={0.2} metalness={0.5} />
    </mesh>
  );
}

// DNA spiral helix particles
function DNAHelix({ position, scale = 1, speed = 0.3 }) {
  const pointsRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed;
    pointsRef.current.rotation.y = t;
    pointsRef.current.position.y = position[1] + Math.sin(t * 0.5) * 0.2;
  });

  const count = 70;
  const positions1 = [];
  const positions2 = [];
  
  for (let i = 0; i < count; i++) {
    const y = (i / count - 0.5) * 6;
    const angle = (i / count) * Math.PI * 4;
    const r = 0.9;
    positions1.push(Math.sin(angle) * r, y, Math.cos(angle) * r);
    positions2.push(Math.sin(angle + Math.PI) * r, y, Math.cos(angle + Math.PI) * r);
  }

  const geometry1 = new THREE.BufferGeometry();
  geometry1.setAttribute('position', new THREE.Float32BufferAttribute(positions1, 3));
  
  const geometry2 = new THREE.BufferGeometry();
  geometry2.setAttribute('position', new THREE.Float32BufferAttribute(positions2, 3));

  return (
    <group ref={pointsRef} position={position} scale={scale}>
      <points geometry={geometry1}>
        <pointsMaterial color="#A855F7" size={0.06} transparent opacity={0.8} />
      </points>
      <points geometry={geometry2}>
        <pointsMaterial color="#E9D5FF" size={0.06} transparent opacity={0.8} />
      </points>
    </group>
  );
}

// Light Purple and White gradient background shader
const PurpleGradientShader = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec2 uResolution;
    varying vec2 vUv;

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution.xy;
      
      // Calculate smooth ripple distortion
      float dist = distance(uv, vec2(0.5));
      float ripple = sin(dist * 15.0 - uTime * 1.5) * 0.005;
      
      // Light purple (lavender) to white gradient
      vec3 col1 = vec3(0.98, 0.96, 1.0); // Very light purple #FAF5FF
      vec3 col2 = vec3(0.94, 0.90, 0.98); // Light lavender #F3E8FF
      vec3 finalCol = mix(col1, col2, uv.y + ripple);
      
      // Add subtle soft purple glowing highlights
      float glow = 0.0;
      for (float i = 0.0; i < 4.0; i++) {
        vec2 p = vec2(
          0.5 + sin(uTime * 0.3 + i * 2.5) * 0.3,
          0.5 + cos(uTime * 0.4 + i * 2.0) * 0.3
        );
        glow += 0.0005 / distance(uv, p);
      }
      
      finalCol += vec3(0.66, 0.33, 1.0) * glow * 0.15; // Soft purple glow
      gl_FragColor = vec4(finalCol, 1.0);
    }
  `
};

function FullscreenPurpleBackground() {
  const materialRef = useRef();
  const { size } = useThree();

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      materialRef.current.uniforms.uResolution.value.set(size.width, size.height);
    }
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={PurpleGradientShader.vertexShader}
        fragmentShader={PurpleGradientShader.fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(size.width, size.height) }
        }}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function GlobalCanvas() {
  return (
    <div className="fixed inset-0 w-full h-full -z-30 bg-white overflow-hidden pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }} dpr={[1, 1.5]}>
        {/* Background shader */}
        <FullscreenPurpleBackground />

        {/* Ambient lighting */}
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 5, 2]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-3, -3, 2]} intensity={0.5} color="#C084FC" />
        
        {/* 3D Shapes floating in the background */}
        <DNAHelix position={[3.2, 0, -1]} scale={0.7} speed={0.2} />
        <DNAHelix position={[-3.2, -1, -2]} scale={0.6} speed={0.15} />

        <FloatingCapsule position={[-2.5, 1.8, -1]} color="#D8B4FE" scale={0.9} speed={0.7} />
        <FloatingCapsule position={[-1.8, -2.0, 0]} color="#FAF5FF" scale={0.7} speed={0.5} />
        <FloatingCapsule position={[2.5, 2.2, -2]} color="#E9D5FF" scale={0.8} speed={0.9} />
        <FloatingCapsule position={[1.8, -1.8, -1]} color="#FFFFFF" scale={0.6} speed={0.6} />

        {/* Slow drifting stars/dust */}
        <Stars radius={100} depth={50} count={150} factor={2} saturation={0.1} fade speed={0.5} />
      </Canvas>
    </div>
  );
}
