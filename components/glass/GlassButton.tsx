'use client';

import React, { ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface GlassButtonProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  liquidEffect?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  className,
  variant = 'default',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  liquidEffect = true,
  onClick,
  type = 'button',
}) => {
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;

    // Create ripple effect
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();

    setRipples(prev => [...prev, { x, y, id }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== id));
    }, 600);

    onClick?.();
  };

  const getVariantClasses = () => {
    const base = 'glass glass-hover';
    
    switch (variant) {
      case 'primary':
        return `${base} bg-blue-500/20 hover:bg-blue-500/30 border-blue-400/30`;
      case 'secondary':
        return `${base} bg-purple-500/20 hover:bg-purple-500/30 border-purple-400/30`;
      case 'danger':
        return `${base} bg-red-500/20 hover:bg-red-500/30 border-red-400/30`;
      case 'success':
        return `${base} bg-green-500/20 hover:bg-green-500/30 border-green-400/30`;
      default:
        return `${base} bg-white/10 hover:bg-white/20`;
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-sm';
      case 'lg':
        return 'px-8 py-3 text-lg';
      default:
        return 'px-5 py-2.5 text-base';
    }
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={handleClick}
      className={cn(
        getVariantClasses(),
        getSizeClasses(),
        'relative rounded-xl font-medium',
        'transition-all duration-300',
        'active:scale-95',
        fullWidth && 'w-full',
        (disabled || loading) && 'opacity-50 cursor-not-allowed',
        liquidEffect && 'overflow-hidden',
        'ripple-container',
        className
      )}
      whileHover={{ scale: disabled || loading ? 1 : 1.05 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.95 }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 17
      }}
    >
      {/* Liquid background effect */}
      {liquidEffect && !disabled && (
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
              'linear-gradient(45deg, transparent, rgba(255,255,255,0.2), transparent)',
              'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      {/* Ripple effects */}
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
          }}
        />
      ))}

      {/* Loading spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
            animate={{ rotate: 360 }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        </div>
      )}

      {/* Button content */}
      <span className={cn('relative z-10', loading && 'invisible')}>
        {children}
      </span>

      {/* Shimmer effect on hover */}
      {!disabled && !loading && (
        <div className="absolute inset-0 -top-1 -left-1 -right-1 -bottom-1 opacity-0 hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-0 shimmer" />
        </div>
      )}
    </motion.button>
  );
};