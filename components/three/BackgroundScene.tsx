'use client';

import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Preload, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface BackgroundSceneProps {
  children?: React.ReactNode;
  className?: string;
  cameraPosition?: [number, number, number];
  enableControls?: boolean;
  fog?: boolean;
}

// Animated floating particles
function Particles({ count = 100 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();
  
  const particles = Array.from({ length: count }, () => ({
    position: [
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 10,
    ],
    scale: Math.random() * 0.5 + 0.5,
    speed: Math.random() * 0.02 + 0.01,
  }));

  useFrame((state) => {
    if (!mesh.current) return;
    
    particles.forEach((particle, i) => {
      const t = state.clock.getElapsedTime();
      
      dummy.position.set(
        particle.position[0] + Math.sin(t * particle.speed) * 0.5,
        particle.position[1] + Math.cos(t * particle.speed * 0.8) * 0.5,
        particle.position[2] + Math.sin(t * particle.speed * 1.2) * 0.5
      );
      
      dummy.scale.setScalar(particle.scale * (1 + Math.sin(t * 2) * 0.1));
      dummy.updateMatrix();
      
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.05, 16, 16]} />
      <meshStandardMaterial
        color="#88ccff"
        emissive="#4488ff"
        emissiveIntensity={0.5}
        transparent
        opacity={0.6}
      />
    </instancedMesh>
  );
}

// Liquid blob mesh
function LiquidBlob({ color = '#4488ff' }: { color?: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!mesh.current) return;
    
    const t = state.clock.getElapsedTime();
    mesh.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    mesh.current.rotation.y = t * 0.2;
    
    // Morph the geometry
    const geometry = mesh.current.geometry as THREE.SphereGeometry;
    const positions = geometry.attributes.position;
    
    for (let i = 0; i < positions.count; i++) {
      const vertex = new THREE.Vector3(
        positions.getX(i),
        positions.getY(i),
        positions.getZ(i)
      );
      
      vertex.normalize();
      const noise = Math.sin(t + vertex.x * 3) * 0.1 +
                    Math.sin(t * 1.5 + vertex.y * 4) * 0.05 +
                    Math.sin(t * 2 + vertex.z * 5) * 0.03;
      
      vertex.multiplyScalar(1 + noise);
      
      positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[1.5, 64, 64]} />
      <meshPhysicalMaterial
        color={color}
        roughness={0.1}
        metalness={0.8}
        clearcoat={1}
        clearcoatRoughness={0.1}
        transparent
        opacity={0.7}
        envMapIntensity={1}
      />
    </mesh>
  );
}

export const BackgroundScene: React.FC<BackgroundSceneProps> = ({
  children,
  className = '',
  cameraPosition = [0, 0, 5],
  enableControls = false,
  fog = true,
}) => {
  return (
    <div className={`fixed inset-0 -z-10 ${className}`}>
      <Canvas
        camera={{ position: cameraPosition, fov: 50 }}
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        }}
      >
        <Suspense fallback={null}>
          {fog && <fog attach="fog" args={['#000011', 5, 15]} />}
          
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff0080" />
          
          <Particles count={50} />
          
          {children}
          
          <Environment preset="night" />
          {enableControls && <OrbitControls enableZoom={false} enablePan={false} />}
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
};