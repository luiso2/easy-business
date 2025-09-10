'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { BackgroundScene } from './BackgroundScene';

// Dynamic liquid sphere
function LiquidSphere() {
  const mesh = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  
  useFrame((state) => {
    if (!mesh.current) return;
    
    const t = state.clock.getElapsedTime();
    mesh.current.rotation.x = Math.sin(t * 0.2) * 0.1;
    mesh.current.rotation.y = t * 0.1;
    
    // Animate material properties
    if (materialRef.current) {
      materialRef.current.thickness = 0.5 + Math.sin(t) * 0.2;
      materialRef.current.roughness = 0.1 + Math.sin(t * 0.5) * 0.05;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={mesh} position={[0, 0, 0]}>
        <sphereGeometry args={[2, 64, 64]} />
        <MeshTransmissionMaterial
          ref={materialRef}
          backside
          samples={16}
          resolution={512}
          transmission={0.95}
          roughness={0.1}
          thickness={0.5}
          ior={1.5}
          chromaticAberration={0.06}
          anisotropy={0.1}
          distortion={0.5}
          distortionScale={0.3}
          temporalDistortion={0.1}
          clearcoat={1}
          attenuationDistance={0.5}
          attenuationColor="#ffffff"
          color="#88ccff"
        />
      </mesh>
    </Float>
  );
}

// Orbiting rings
function OrbitingRings() {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    if (ring1.current) {
      ring1.current.rotation.x = t * 0.3;
      ring1.current.rotation.z = t * 0.2;
    }
    
    if (ring2.current) {
      ring2.current.rotation.y = t * 0.4;
      ring2.current.rotation.x = t * 0.1;
    }
    
    if (ring3.current) {
      ring3.current.rotation.z = t * 0.25;
      ring3.current.rotation.y = t * 0.15;
    }
  });

  return (
    <>
      <mesh ref={ring1}>
        <torusGeometry args={[3, 0.05, 16, 100]} />
        <meshPhysicalMaterial
          color="#ff0080"
          metalness={0.9}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0}
          transparent
          opacity={0.6}
          emissive="#ff0080"
          emissiveIntensity={0.2}
        />
      </mesh>
      
      <mesh ref={ring2}>
        <torusGeometry args={[3.5, 0.05, 16, 100]} />
        <meshPhysicalMaterial
          color="#00ff80"
          metalness={0.9}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0}
          transparent
          opacity={0.5}
          emissive="#00ff80"
          emissiveIntensity={0.2}
        />
      </mesh>
      
      <mesh ref={ring3}>
        <torusGeometry args={[4, 0.05, 16, 100]} />
        <meshPhysicalMaterial
          color="#8000ff"
          metalness={0.9}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0}
          transparent
          opacity={0.4}
          emissive="#8000ff"
          emissiveIntensity={0.2}
        />
      </mesh>
    </>
  );
}

// Floating light beams
function LightBeams() {
  const beams = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      position: new THREE.Vector3(
        Math.sin((i / 6) * Math.PI * 2) * 5,
        -5,
        Math.cos((i / 6) * Math.PI * 2) * 5
      ),
      color: new THREE.Color().setHSL((i / 6), 0.7, 0.5),
      intensity: Math.random() * 0.5 + 0.5,
    }));
  }, []);

  return (
    <>
      {beams.map((beam, i) => (
        <mesh key={i} position={beam.position}>
          <cylinderGeometry args={[0.1, 0.5, 10, 8]} />
          <meshPhysicalMaterial
            color={beam.color}
            emissive={beam.color}
            emissiveIntensity={beam.intensity}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}

// Particle field
function ParticleField() {
  const particles = useRef<THREE.Points>(null);
  
  const [positions, sizes] = useMemo(() => {
    const positions = new Float32Array(500 * 3);
    const sizes = new Float32Array(500);
    
    for (let i = 0; i < 500; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15;
      sizes[i] = Math.random() * 0.05 + 0.01;
    }
    
    return [positions, sizes];
  }, []);
  
  useFrame((state) => {
    if (!particles.current) return;
    
    const t = state.clock.getElapsedTime();
    particles.current.rotation.y = t * 0.02;
    
    // Pulse effect
    const material = particles.current.material as THREE.PointsMaterial;
    material.opacity = 0.6 + Math.sin(t * 2) * 0.2;
  });

  return (
    <points ref={particles}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.03}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export const LandingBackground: React.FC = () => {
  return (
    <BackgroundScene
      cameraPosition={[0, 0, 8]}
      enableControls={false}
      fog={true}
    >
      <LiquidSphere />
      <OrbitingRings />
      <LightBeams />
      <ParticleField />
    </BackgroundScene>
  );
};