'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Float, Sphere, Torus } from '@react-three/drei';
import * as THREE from 'three';
import { BackgroundScene } from './BackgroundScene';

// Professional geometric shapes for admin portal
function GeometricGrid() {
  const group = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.y = state.clock.getElapsedTime() * 0.05;
  });

  return (
    <group ref={group}>
      {/* Create a grid of floating cubes */}
      {Array.from({ length: 3 }, (_, i) => 
        Array.from({ length: 3 }, (_, j) => (
          <Float
            key={`${i}-${j}`}
            speed={2}
            rotationIntensity={0.5}
            floatIntensity={0.5}
            floatingRange={[-0.1, 0.1]}
          >
            <mesh position={[(i - 1) * 2, 0, (j - 1) * 2]}>
              <boxGeometry args={[0.5, 0.5, 0.5]} />
              <meshPhysicalMaterial
                color="#4488ff"
                metalness={0.9}
                roughness={0.1}
                clearcoat={1}
                clearcoatRoughness={0}
                transparent
                opacity={0.3}
                envMapIntensity={1}
              />
            </mesh>
          </Float>
        ))
      )}
    </group>
  );
}

// Data visualization inspired orbs
function DataOrbs() {
  const orb1 = useRef<THREE.Mesh>(null);
  const orb2 = useRef<THREE.Mesh>(null);
  const orb3 = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    if (orb1.current) {
      orb1.current.position.x = Math.sin(t * 0.5) * 3;
      orb1.current.position.y = Math.cos(t * 0.5) * 2;
    }
    
    if (orb2.current) {
      orb2.current.position.x = Math.sin(t * 0.7 + Math.PI / 2) * 3;
      orb2.current.position.z = Math.cos(t * 0.7) * 2;
    }
    
    if (orb3.current) {
      orb3.current.position.y = Math.sin(t * 0.3) * 2;
      orb3.current.position.z = Math.cos(t * 0.3) * 3;
    }
  });

  return (
    <>
      <Sphere ref={orb1} args={[0.3, 32, 32]}>
        <MeshDistortMaterial
          color="#00ffff"
          attach="material"
          distort={0.3}
          speed={2}
          transparent
          opacity={0.6}
          roughness={0}
          metalness={0.5}
        />
      </Sphere>
      
      <Sphere ref={orb2} args={[0.25, 32, 32]}>
        <MeshDistortMaterial
          color="#ff00ff"
          attach="material"
          distort={0.4}
          speed={3}
          transparent
          opacity={0.6}
          roughness={0}
          metalness={0.5}
        />
      </Sphere>
      
      <Sphere ref={orb3} args={[0.35, 32, 32]}>
        <MeshDistortMaterial
          color="#ffff00"
          attach="material"
          distort={0.2}
          speed={1.5}
          transparent
          opacity={0.6}
          roughness={0}
          metalness={0.5}
        />
      </Sphere>
    </>
  );
}

// Rotating torus for depth
function AdminTorus() {
  const torus = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!torus.current) return;
    const t = state.clock.getElapsedTime();
    torus.current.rotation.x = t * 0.1;
    torus.current.rotation.y = t * 0.15;
  });

  return (
    <Torus ref={torus} args={[3, 0.1, 16, 100]}>
      <meshPhysicalMaterial
        color="#8844ff"
        metalness={0.9}
        roughness={0.05}
        clearcoat={1}
        clearcoatRoughness={0}
        transparent
        opacity={0.2}
        envMapIntensity={2}
      />
    </Torus>
  );
}

export const AdminBackground: React.FC = () => {
  return (
    <BackgroundScene
      cameraPosition={[0, 0, 8]}
      enableControls={false}
      fog={true}
    >
      <GeometricGrid />
      <DataOrbs />
      <AdminTorus />
    </BackgroundScene>
  );
};