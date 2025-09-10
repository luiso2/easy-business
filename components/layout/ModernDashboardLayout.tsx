'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  Users, 
  UserCheck, 
  Settings, 
  CreditCard,
  BarChart3,
  Package,
  LogOut,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';
import { GlassSidebar } from '@/components/glass/GlassSidebar';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';

interface ModernDashboardLayoutProps {
  children: React.ReactNode;
  businessName: string;
  userName?: string;
  userEmail?: string;
  userRole?: string;
}

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: Home },
  { name: 'Clientes', href: '/admin/customers', icon: Users },
  { name: 'Empleados', href: '/admin/employees', icon: UserCheck },
  { name: 'Suscripciones', href: '/admin/subscriptions', icon: CreditCard },
  { name: 'Cupones', href: '/admin/coupons', icon: Package },
  { name: 'Reportes', href: '/admin/reports', icon: BarChart3 },
  { name: 'Configuración', href: '/admin/settings', icon: Settings },
];

export const ModernDashboardLayout: React.FC<ModernDashboardLayoutProps> = ({
  children,
  businessName,
  userName,
  userEmail,
  userRole,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen relative">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block fixed left-0 top-0 h-full z-40">
        <GlassSidebar
          defaultCollapsed={sidebarCollapsed}
          liquidEffect={true}
          floatingNav={true}
          width="280px"
        >
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {businessName}
              </h1>
            </div>

            {/* Navigation */}
            <nav className="flex-1">
              <StaggerContainer className="space-y-2">
                {navigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <StaggerItem key={item.name}>
                      <Link href={item.href}>
                        <motion.div
                          whileHover={{ x: 5 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <GlassCard
                            variant={isActive ? 'iridescent' : 'default'}
                            className={`p-3 cursor-pointer ${
                              isActive ? 'border-blue-400/50' : ''
                            }`}
                            glow={isActive}
                          >
                            <div className="flex items-center space-x-3">
                              <item.icon className={`w-5 h-5 ${
                                isActive ? 'text-blue-400' : 'text-white/70'
                              }`} />
                              <span className={`font-medium ${
                                isActive ? 'text-white' : 'text-white/70'
                              }`}>
                                {item.name}
                              </span>
                            </div>
                          </GlassCard>
                        </motion.div>
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerContainer>
            </nav>

            {/* User section */}
            <div className="mt-auto pt-4 border-t border-white/10">
              <GlassCard variant="frosted" className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {userName}
                    </p>
                    <p className="text-xs text-white/60 truncate">
                      {userEmail}
                    </p>
                  </div>
                  <GlassButton
                    onClick={handleLogout}
                    size="sm"
                    variant="danger"
                    className="ml-2"
                  >
                    <LogOut className="w-4 h-4" />
                  </GlassButton>
                </div>
              </GlassCard>
            </div>
          </div>
        </GlassSidebar>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50">
        <GlassCard variant="frosted" className="rounded-none border-b border-white/10">
          <div className="flex items-center justify-between p-4">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {businessName}
            </h1>
            <GlassButton
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              size="sm"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </GlassButton>
          </div>
        </GlassCard>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            className="lg:hidden fixed inset-0 z-40 flex"
          >
            <div className="relative flex-1 flex flex-col max-w-xs w-full">
              <GlassCard
                variant="liquid"
                className="flex-1 h-full rounded-none overflow-y-auto"
              >
                <div className="p-6">
                  <nav className="space-y-2">
                    {navigation.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <GlassCard
                            variant={isActive ? 'iridescent' : 'default'}
                            className="p-3 cursor-pointer"
                            glow={isActive}
                          >
                            <div className="flex items-center space-x-3">
                              <item.icon className={`w-5 h-5 ${
                                isActive ? 'text-blue-400' : 'text-white/70'
                              }`} />
                              <span className={`font-medium ${
                                isActive ? 'text-white' : 'text-white/70'
                              }`}>
                                {item.name}
                              </span>
                            </div>
                          </GlassCard>
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-8 pt-8 border-t border-white/10">
                    <GlassCard variant="frosted" className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">
                            {userName}
                          </p>
                          <p className="text-xs text-white/60">
                            {userRole}
                          </p>
                        </div>
                        <GlassButton
                          onClick={handleLogout}
                          size="sm"
                          variant="danger"
                        >
                          <LogOut className="w-4 h-4" />
                        </GlassButton>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              </GlassCard>
            </div>
            <div
              className="flex-shrink-0 w-14"
              onClick={() => setMobileMenuOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={`${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-80'} transition-all duration-300`}>
        <div className="p-4 lg:p-8 pt-20 lg:pt-8">
          <StaggerContainer>
            <StaggerItem>
              {children}
            </StaggerItem>
          </StaggerContainer>
        </div>
      </main>
    </div>
  );
};