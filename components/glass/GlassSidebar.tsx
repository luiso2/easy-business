'use client';

import React, { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { GlassButton } from './GlassButton';

interface GlassSidebarProps {
  children: ReactNode;
  className?: string;
  position?: 'left' | 'right';
  defaultCollapsed?: boolean;
  collapsible?: boolean;
  width?: string;
  collapsedWidth?: string;
  liquidEffect?: boolean;
  floatingNav?: boolean;
}

export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  children,
  className,
  position = 'left',
  defaultCollapsed = false,
  collapsible = true,
  width = '280px',
  collapsedWidth = '80px',
  liquidEffect = true,
  floatingNav = false,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isHovered, setIsHovered] = useState(false);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const sidebarVariants = {
    expanded: {
      width,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      },
    },
    collapsed: {
      width: collapsedWidth,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      },
    },
  };

  const contentVariants = {
    expanded: {
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.2,
        duration: 0.3,
      },
    },
    collapsed: {
      opacity: 0,
      x: position === 'left' ? -20 : 20,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <motion.aside
      variants={sidebarVariants}
      animate={isCollapsed ? 'collapsed' : 'expanded'}
      initial={false}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'relative h-full',
        floatingNav ? 'p-4' : '',
        position === 'left' ? 'border-r' : 'border-l',
        'border-white/10',
        className
      )}
    >
      <div
        className={cn(
          liquidEffect ? 'liquid-glass' : 'frosted-glass',
          'h-full relative overflow-hidden',
          floatingNav && 'rounded-2xl shadow-2xl',
          'transition-all duration-300'
        )}
      >
        {/* Liquid background effect */}
        {liquidEffect && (
          <>
            <motion.div
              className="absolute inset-0 opacity-20"
              animate={{
                background: isHovered
                  ? 'linear-gradient(180deg, rgba(88, 130, 255, 0.2) 0%, transparent 100%)'
                  : 'linear-gradient(180deg, transparent 0%, transparent 100%)',
              }}
              transition={{ duration: 0.5 }}
            />
            
            {/* Floating orbs */}
            <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-liquid-float" />
            <div className="absolute bottom-10 right-10 w-24 h-24 bg-purple-500/10 rounded-full blur-3xl animate-liquid-float animation-delay-500" />
          </>
        )}

        {/* Collapse button */}
        {collapsible && (
          <motion.div
            className={cn(
              'absolute top-4 z-20',
              position === 'left' ? 'right-2' : 'left-2'
            )}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <GlassButton
              onClick={toggleCollapse}
              size="sm"
              className="rounded-full p-1.5"
              liquidEffect={false}
            >
              {position === 'left' ? (
                isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />
              ) : (
                isCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
              )}
            </GlassButton>
          </motion.div>
        )}

        {/* Sidebar content */}
        <div className="relative z-10 h-full p-4 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!isCollapsed ? (
              <motion.div
                key="expanded"
                variants={contentVariants}
                initial="collapsed"
                animate="expanded"
                exit="collapsed"
              >
                {children}
              </motion.div>
            ) : (
              <motion.div
                key="collapsed"
                className="flex flex-col items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Collapsed content - icons only */}
                <div className="space-y-4">
                  {/* This should be replaced with icon-only navigation items */}
                  <div className="w-10 h-10 rounded-lg bg-white/10 animate-pulse" />
                  <div className="w-10 h-10 rounded-lg bg-white/10 animate-pulse animation-delay-100" />
                  <div className="w-10 h-10 rounded-lg bg-white/10 animate-pulse animation-delay-200" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Interactive glow effect */}
        {isHovered && !isCollapsed && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-transparent" />
          </motion.div>
        )}

        {/* Shimmer effect */}
        {!isCollapsed && (
          <div className="absolute inset-0 shimmer pointer-events-none" />
        )}
      </div>
    </motion.aside>
  );
};