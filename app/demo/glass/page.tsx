'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassModal } from '@/components/glass/GlassModal';
import { 
  LiquidSpinner, 
  GlassMorphLoader, 
  LiquidWaveLoader,
  GlassSkeleton,
  LiquidProgress,
  PulsingDots
} from '@/components/animations/LoadingStates';
import {
  HoverScale,
  MagneticHover,
  Pulse,
  LiquidHover,
  TiltHover,
  GlowPulse,
  BounceIn
} from '@/components/animations/MicroInteractions';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';

// Dynamic import for Three.js backgrounds
const LandingBackground = dynamic(
  () => import('@/components/three/LandingBackground').then(mod => mod.LandingBackground),
  { ssr: false }
);

export default function GlassDemoPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [progress, setProgress] = useState(65);

  return (
    <>
      <LandingBackground />
      
      <div className="min-h-screen p-8 relative z-10">
        <StaggerContainer className="max-w-7xl mx-auto">
          
          {/* Header */}
          <StaggerItem>
            <div className="text-center mb-12">
              <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Liquid Glass UI Components
              </h1>
              <p className="text-xl text-white/80">
                Modernización completa con efectos glassmorphism y animaciones Three.js
              </p>
            </div>
          </StaggerItem>

          {/* Glass Card Variants */}
          <StaggerItem>
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-white">Glass Cards</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <GlassCard variant="default">
                  <h3 className="font-semibold mb-2">Default Glass</h3>
                  <p className="text-sm text-white/70">Efecto glass básico con blur suave</p>
                </GlassCard>
                
                <GlassCard variant="liquid" glow>
                  <h3 className="font-semibold mb-2">Liquid Glass</h3>
                  <p className="text-sm text-white/70">Animación líquida con glow</p>
                </GlassCard>
                
                <GlassCard variant="iridescent" shimmer>
                  <h3 className="font-semibold mb-2">Iridescent</h3>
                  <p className="text-sm text-white/70">Efecto iridiscente con shimmer</p>
                </GlassCard>
                
                <GlassCard variant="frosted" liquidBorder>
                  <h3 className="font-semibold mb-2">Frosted</h3>
                  <p className="text-sm text-white/70">Vidrio esmerilado con borde líquido</p>
                </GlassCard>
              </div>
            </section>
          </StaggerItem>

          {/* Glass Buttons */}
          <StaggerItem>
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-white">Glass Buttons</h2>
              <div className="flex flex-wrap gap-4">
                <GlassButton variant="default">Default</GlassButton>
                <GlassButton variant="primary">Primary</GlassButton>
                <GlassButton variant="secondary">Secondary</GlassButton>
                <GlassButton variant="success">Success</GlassButton>
                <GlassButton variant="danger">Danger</GlassButton>
                <GlassButton variant="primary" size="lg">Large Button</GlassButton>
                <GlassButton variant="secondary" loading>Loading...</GlassButton>
                <GlassButton variant="default" disabled>Disabled</GlassButton>
              </div>
            </section>
          </StaggerItem>

          {/* Loading States */}
          <StaggerItem>
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-white">Loading States</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                <GlassCard className="flex items-center justify-center h-32">
                  <LiquidSpinner />
                </GlassCard>
                <GlassCard className="flex items-center justify-center h-32">
                  <GlassMorphLoader />
                </GlassCard>
                <GlassCard className="flex items-center justify-center h-32">
                  <LiquidWaveLoader />
                </GlassCard>
                <GlassCard className="flex items-center justify-center h-32">
                  <PulsingDots />
                </GlassCard>
                <GlassCard className="flex flex-col gap-2 justify-center h-32">
                  <GlassSkeleton height={10} />
                  <GlassSkeleton height={10} width="80%" />
                  <GlassSkeleton height={10} width="60%" />
                </GlassCard>
                <GlassCard className="flex items-center justify-center h-32 p-4">
                  <div className="w-full">
                    <LiquidProgress progress={progress} />
                    <div className="flex gap-2 mt-2">
                      <button 
                        className="text-xs text-white/60"
                        onClick={() => setProgress(Math.max(0, progress - 10))}
                      >
                        -10%
                      </button>
                      <button 
                        className="text-xs text-white/60"
                        onClick={() => setProgress(Math.min(100, progress + 10))}
                      >
                        +10%
                      </button>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </section>
          </StaggerItem>

          {/* Micro Interactions */}
          <StaggerItem>
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-white">Micro Interactions</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                <HoverScale>
                  <GlassCard className="text-center">
                    <p className="font-semibold">Hover Scale</p>
                  </GlassCard>
                </HoverScale>
                
                <MagneticHover>
                  <GlassCard className="text-center">
                    <p className="font-semibold">Magnetic</p>
                  </GlassCard>
                </MagneticHover>
                
                <Pulse>
                  <GlassCard className="text-center">
                    <p className="font-semibold">Pulse</p>
                  </GlassCard>
                </Pulse>
                
                <LiquidHover>
                  <GlassCard className="text-center">
                    <p className="font-semibold">Liquid Hover</p>
                  </GlassCard>
                </LiquidHover>
                
                <TiltHover>
                  <GlassCard className="text-center">
                    <p className="font-semibold">3D Tilt</p>
                  </GlassCard>
                </TiltHover>
                
                <GlowPulse>
                  <GlassCard className="text-center">
                    <p className="font-semibold">Glow Pulse</p>
                  </GlassCard>
                </GlowPulse>
                
                <BounceIn delay={0.5}>
                  <GlassCard className="text-center">
                    <p className="font-semibold">Bounce In</p>
                  </GlassCard>
                </BounceIn>
                
                <GlassCard className="text-center animate-liquid-float">
                  <p className="font-semibold">Float</p>
                </GlassCard>
              </div>
            </section>
          </StaggerItem>

          {/* Modal Demo */}
          <StaggerItem>
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-white">Glass Modal</h2>
              <GlassButton
                variant="primary"
                size="lg"
                onClick={() => setModalOpen(true)}
              >
                Abrir Modal Liquid Glass
              </GlassButton>
              
              <GlassModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Modal con Efecto Liquid Glass"
                size="lg"
              >
                <div className="space-y-4">
                  <p className="text-white/80">
                    Este es un modal con efectos glassmorphism y animaciones líquidas.
                    El fondo se difumina automáticamente y tiene transiciones suaves.
                  </p>
                  
                  <GlassCard variant="frosted" className="p-4">
                    <h4 className="font-semibold mb-2">Contenido anidado</h4>
                    <p className="text-sm text-white/70">
                      Los componentes Glass se pueden anidar para crear interfaces complejas
                      manteniendo la coherencia visual.
                    </p>
                  </GlassCard>
                  
                  <div className="flex gap-2 justify-end">
                    <GlassButton
                      variant="default"
                      onClick={() => setModalOpen(false)}
                    >
                      Cancelar
                    </GlassButton>
                    <GlassButton
                      variant="primary"
                      onClick={() => setModalOpen(false)}
                    >
                      Confirmar
                    </GlassButton>
                  </div>
                </div>
              </GlassModal>
            </section>
          </StaggerItem>

          {/* Features Grid */}
          <StaggerItem>
            <section>
              <h2 className="text-2xl font-bold mb-6 text-white">Características Implementadas</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <GlassCard variant="liquid" glow>
                  <h3 className="font-semibold mb-2 text-blue-400">✨ Glassmorphism</h3>
                  <ul className="text-sm text-white/70 space-y-1">
                    <li>• Backdrop filter con blur adaptativo</li>
                    <li>• Bordes líquidos animados</li>
                    <li>• Efectos iridiscentes</li>
                    <li>• Compatibilidad cross-browser</li>
                  </ul>
                </GlassCard>
                
                <GlassCard variant="liquid" glow>
                  <h3 className="font-semibold mb-2 text-purple-400">🎨 Three.js</h3>
                  <ul className="text-sm text-white/70 space-y-1">
                    <li>• Escenas 3D diferenciadas</li>
                    <li>• Partículas flotantes</li>
                    <li>• Geometrías líquidas</li>
                    <li>• Performance optimizada</li>
                  </ul>
                </GlassCard>
                
                <GlassCard variant="liquid" glow>
                  <h3 className="font-semibold mb-2 text-pink-400">🎭 Animaciones</h3>
                  <ul className="text-sm text-white/70 space-y-1">
                    <li>• Framer Motion integrado</li>
                    <li>• Micro-interacciones</li>
                    <li>• Transiciones líquidas</li>
                    <li>• Estados de carga animados</li>
                  </ul>
                </GlassCard>
              </div>
            </section>
          </StaggerItem>

        </StaggerContainer>
      </div>
    </>
  );
}