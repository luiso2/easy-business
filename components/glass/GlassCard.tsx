'use client';

import React, { ReactNode, useRef, useEffect, useState } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface GlassCardProps extends MotionProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'liquid' | 'iridescent' | 'frosted';
  intensity?: 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  glow?: boolean;
  liquidBorder?: boolean;
  shimmer?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  variant = 'default',
  intensity = 'md',
  interactive = true,
  glow = false,
  liquidBorder = false,
  shimmer = false,
  ...motionProps
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!cardRef.current || !isHovered) return;
      
      const rect = cardRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isHovered]);

  const getVariantClass = () => {
    switch (variant) {
      case 'liquid':
        return 'liquid-glass';
      case 'iridescent':
        return 'iridescent-glass';
      case 'frosted':
        return 'frosted-glass';
      default:
        return 'glass';
    }
  };

  const getIntensityClass = () => {
    switch (intensity) {
      case 'sm':
        return 'glass-sm';
      case 'lg':
        return 'glass-lg';
      case 'xl':
        return 'glass-xl';
      default:
        return '';
    }
  };

  return (
    <motion.div
      ref={cardRef}
      className={cn(
        getVariantClass(),
        getIntensityClass(),
        interactive && 'glass-hover',
        glow && 'glass-glow',
        liquidBorder && 'liquid-border',
        shimmer && 'shimmer',
        'relative rounded-2xl p-6 overflow-hidden',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={interactive ? { scale: 1.02 } : {}}
      whileTap={interactive ? { scale: 0.98 } : {}}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 17
      }}
      {...motionProps}
    >
      {interactive && isHovered && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: `${mousePosition.x}%`,
            top: `${mousePosition.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        </div>
      )}
      
      <div className="relative z-10">
        {children}
      </div>

      {/* Liquid animation bubbles */}
      {variant === 'liquid' && (
        <>
          <div className="bubble w-6 h-6 left-10 animation-delay-100" />
          <div className="bubble w-4 h-4 left-20 animation-delay-300" />
          <div className="bubble w-8 h-8 left-32 animation-delay-500" />
          <div className="bubble w-5 h-5 left-44 animation-delay-200" />
        </>
      )}

      {/* Particle effects */}
      {glow && (
        <>
          <div className="particle top-10 left-10 animation-delay-100" />
          <div className="particle top-20 right-10 animation-delay-300" />
          <div className="particle bottom-10 left-20 animation-delay-500" />
        </>
      )}
    </motion.div>
  );
};