'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshWobbleMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { BackgroundScene } from './BackgroundScene';

// Soft flowing waves for employee portal
function FlowingWaves() {
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(20, 20, 50, 50);
    return geo;
  }, []);

  useFrame((state) => {
    if (!mesh.current) return;
    
    const t = state.clock.getElapsedTime();
    const positions = geometry.attributes.position;
    
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      
      const waveX = Math.sin(x * 0.5 + t) * 0.3;
      const waveY = Math.sin(y * 0.5 + t * 0.8) * 0.3;
      const waveZ = (waveX + waveY) * 0.5;
      
      positions.setZ(i, waveZ);
    }
    
    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    
    mesh.current.rotation.x = -Math.PI / 4;
  });

  return (
    <mesh ref={mesh} geometry={geometry} position={[0, -2, -5]}>
      <meshPhysicalMaterial
        color="#6699ff"
        metalness={0.2}
        roughness={0.4}
        transparent
        opacity={0.3}
        side={THREE.DoubleSide}
        envMapIntensity={0.5}
      />
    </mesh>
  );
}

// Friendly floating shapes
function FriendlyShapes() {
  return (
    <>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
        <RoundedBox args={[1, 1, 1]} radius={0.2} position={[-2, 0, 0]}>
          <MeshWobbleMaterial
            attach="material"
            color="#88ff88"
            speed={2}
            factor={0.4}
            transparent
            opacity={0.6}
          />
        </RoundedBox>
      </Float>
      
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.8}>
        <mesh position={[2, 0.5, 0]}>
          <dodecahedronGeometry args={[0.7]} />
          <MeshWobbleMaterial
            attach="material"
            color="#ff8888"
            speed={3}
            factor={0.3}
            transparent
            opacity={0.6}
          />
        </mesh>
      </Float>
      
      <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.9}>
        <mesh position={[0, -0.5, 1]}>
          <tetrahedronGeometry args={[0.8]} />
          <MeshWobbleMaterial
            attach="material"
            color="#ffff88"
            speed={2.5}
            factor={0.35}
            transparent
            opacity={0.6}
          />
        </mesh>
      </Float>
    </>
  );
}

// Ambient particles
function SoftParticles() {
  const particles = useRef<THREE.Points>(null);
  
  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(200 * 3);
    const colors = new Float32Array(200 * 3);
    
    for (let i = 0; i < 200; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      
      const color = new THREE.Color();
      color.setHSL(Math.random(), 0.7, 0.6);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    
    return [positions, colors];
  }, []);
  
  useFrame((state) => {
    if (!particles.current) return;
    particles.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    particles.current.rotation.x = state.clock.getElapsedTime() * 0.03;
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
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

export const EmployeeBackground: React.FC = () => {
  return (
    <BackgroundScene
      cameraPosition={[0, 0, 6]}
      enableControls={false}
      fog={true}
    >
      <FlowingWaves />
      <FriendlyShapes />
      <SoftParticles />
    </BackgroundScene>
  );
};