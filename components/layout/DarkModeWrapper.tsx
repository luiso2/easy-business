'use client';

import React, { useEffect } from 'react';

interface DarkModeWrapperProps {
  children: React.ReactNode;
  forceDark?: boolean;
}

export const DarkModeWrapper: React.FC<DarkModeWrapperProps> = ({ 
  children, 
  forceDark = true 
}) => {
  useEffect(() => {
    if (forceDark) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark', 'bg-black');
    }
    
    return () => {
      if (forceDark) {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark', 'bg-black');
      }
    };
  }, [forceDark]);

  return <>{children}</>;
};