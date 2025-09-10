'use client';

import React from 'react';
import { motion } from 'framer-motion';

// Liquid loading spinner
export const LiquidSpinner: React.FC<{ size?: number; className?: string }> = ({ 
  size = 40, 
  className 
}) => {
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(45deg, #667eea, #764ba2, #f093fb, #667eea)',
          backgroundSize: '300% 300%',
        }}
        animate={{
          rotate: 360,
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          rotate: {
            duration: 1,
            ease: 'linear',
            repeat: Infinity,
          },
          backgroundPosition: {
            duration: 3,
            ease: 'linear',
            repeat: Infinity,
          },
        }}
      />
      <div 
        className="absolute inset-1 rounded-full bg-black/90"
        style={{ backdropFilter: 'blur(10px)' }}
      />
    </div>
  );
};

// Glass morphing loader
export const GlassMorphLoader: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`flex space-x-2 ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-3 h-3 rounded-full glass"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  );
};

// Liquid wave loader
export const LiquidWaveLoader: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`relative w-32 h-32 ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <linearGradient id="liquid-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#667eea" />
            <stop offset="50%" stopColor="#764ba2" />
            <stop offset="100%" stopColor="#f093fb" />
          </linearGradient>
        </defs>
        <motion.path
          d="M 20,50 Q 35,30 50,50 T 80,50"
          fill="none"
          stroke="url(#liquid-gradient)"
          strokeWidth="3"
          strokeLinecap="round"
          animate={{
            d: [
              'M 20,50 Q 35,30 50,50 T 80,50',
              'M 20,50 Q 35,70 50,50 T 80,50',
              'M 20,50 Q 35,30 50,50 T 80,50',
            ],
          }}
          transition={{
            duration: 2,
            ease: 'easeInOut',
            repeat: Infinity,
          }}
        />
      </svg>
    </div>
  );
};

// Skeleton loader with glass effect
export const GlassSkeleton: React.FC<{ 
  width?: string | number; 
  height?: string | number; 
  className?: string;
  rounded?: boolean;
}> = ({ 
  width = '100%', 
  height = 20, 
  className,
  rounded = false
}) => {
  return (
    <motion.div
      className={`glass overflow-hidden ${rounded ? 'rounded-full' : 'rounded-lg'} ${className}`}
      style={{ width, height }}
      animate={{
        background: [
          'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
        ],
        backgroundPosition: ['-100% 0', '200% 0'],
      }}
      transition={{
        duration: 1.5,
        ease: 'linear',
        repeat: Infinity,
      }}
    />
  );
};

// Progress bar with liquid fill
export const LiquidProgress: React.FC<{ 
  progress: number; 
  className?: string;
}> = ({ 
  progress, 
  className 
}) => {
  return (
    <div className={`relative w-full h-2 rounded-full glass overflow-hidden ${className}`}>
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{
          background: 'linear-gradient(90deg, #667eea, #764ba2, #f093fb)',
          backgroundSize: '200% 100%',
        }}
        initial={{ width: 0 }}
        animate={{ 
          width: `${progress}%`,
          backgroundPosition: ['0% 50%', '100% 50%'],
        }}
        transition={{
          width: {
            duration: 0.5,
            ease: 'easeOut',
          },
          backgroundPosition: {
            duration: 2,
            ease: 'linear',
            repeat: Infinity,
          },
        }}
      />
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full opacity-50"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
          width: '30%',
        }}
        animate={{
          x: ['0%', `${(progress * 100) / 30}%`],
        }}
        transition={{
          duration: 1,
          ease: 'linear',
          repeat: Infinity,
        }}
      />
    </div>
  );
};

// Pulsing dots loader
export const PulsingDots: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`flex space-x-1 ${className}`}>
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-white/60"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 1, 0.3],
          }}
          transition={{
            duration: 1,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: i * 0.1,
          }}
        />
      ))}
    </div>
  );
};