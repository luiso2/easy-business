'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LiquidSpinner } from '@/components/animations/LoadingStates';
import { LiquidTransition } from '@/components/animations/PageTransitions';
import { GlassCard } from '@/components/glass/GlassCard';

// Dynamic import to avoid SSR issues with Three.js
const AdminBackground = dynamic(
  () => import('@/components/three/AdminBackground').then(mod => mod.AdminBackground),
  { ssr: false }
);

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Business {
  id: string;
  name: string;
  email: string;
  primaryColor: string;
}

export default function ModernAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        
        if (!response.ok) {
          router.push('/auth/login');
          return;
        }

        const data = await response.json();
        setUser(data.data.user);
        setBusiness(data.data.business);
      } catch (error) {
        router.push('/auth/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AdminBackground />
        <GlassCard variant="frosted" className="p-8">
          <div className="flex flex-col items-center space-y-4">
            <LiquidSpinner size={60} />
            <p className="text-white/80 font-medium animate-pulse">Cargando panel administrativo...</p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <AdminBackground />
      <LiquidTransition>
        <DashboardLayout
          businessName={business?.name || 'Easy Business'}
          userName={user?.name}
          userEmail={user?.email}
          userRole={user?.role}
        >
          {children}
        </DashboardLayout>
      </LiquidTransition>
    </>
  );
}