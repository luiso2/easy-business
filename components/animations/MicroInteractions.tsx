'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

// Hover scale with glow
export const HoverScale: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  return (
    <motion.div
      whileHover={{ 
        scale: 1.05,
        filter: 'brightness(1.1)',
      }}
      whileTap={{ scale: 0.95 }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 17,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Magnetic hover effect
export const MagneticHover: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
    
    e.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
  };
  
  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'translate(0, 0)';
  };
  
  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transition: 'transform 0.2s ease-out' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Pulse animation
export const Pulse: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  return (
    <motion.div
      animate={{
        scale: [1, 1.05, 1],
      }}
      transition={{
        duration: 2,
        ease: 'easeInOut',
        repeat: Infinity,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Shake animation
export const Shake: React.FC<{ 
  children: ReactNode; 
  className?: string;
  trigger?: boolean;
}> = ({ 
  children, 
  className,
  trigger = false
}) => {
  return (
    <motion.div
      animate={trigger ? {
        x: [-10, 10, -10, 10, -5, 5, -2, 2, 0],
      } : {}}
      transition={{
        duration: 0.5,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Liquid hover
export const LiquidHover: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  return (
    <motion.div
      whileHover={{
        scale: [1, 1.02, 0.98, 1.01, 1],
        rotate: [0, -1, 1, -1, 0],
      }}
      transition={{
        duration: 0.5,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Tilt on hover
export const TiltHover: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  return (
    <motion.div
      whileHover={{
        rotateX: -10,
        rotateY: 10,
        scale: 1.05,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      style={{
        transformPerspective: 1000,
        transformStyle: 'preserve-3d',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Glow pulse
export const GlowPulse: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  return (
    <motion.div
      animate={{
        boxShadow: [
          '0 0 20px rgba(88, 130, 255, 0)',
          '0 0 40px rgba(88, 130, 255, 0.5)',
          '0 0 20px rgba(88, 130, 255, 0)',
        ],
      }}
      transition={{
        duration: 2,
        ease: 'easeInOut',
        repeat: Infinity,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Bounce in
export const BounceIn: React.FC<{ children: ReactNode; className?: string; delay?: number }> = ({ 
  children, 
  className,
  delay = 0
}) => {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 20,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Morph background
export const MorphBackground: React.FC<{ children: ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => {
  return (
    <motion.div
      animate={{
        background: [
          'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
          'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
          'linear-gradient(45deg, #4facfe 0%, #00f2fe 100%)',
          'linear-gradient(45deg, #667eea 0%, #764ba2 100%)',
        ],
      }}
      transition={{
        duration: 10,
        ease: 'linear',
        repeat: Infinity,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};