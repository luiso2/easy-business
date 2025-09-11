'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GlobalAIAssistant } from '@/components/ai/GlobalAIAssistant';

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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-black font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Get current page name from pathname
  const getCurrentPage = () => {
    const path = pathname?.split('/').pop() || 'dashboard';
    return path === 'admin' ? 'dashboard' : path;
  };

  return (
    <>
      <DashboardLayout
        businessName={business?.name || 'Easy Business'}
        userName={user?.name}
        userEmail={user?.email}
        userRole={user?.role}
      >
        {children}
      </DashboardLayout>
      <GlobalAIAssistant 
        currentPage={getCurrentPage()}
        context={{
          user,
          business,
          currentPath: pathname
        }}
      />
    </>
  );
}