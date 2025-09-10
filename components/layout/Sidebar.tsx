'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CreditCard,
  Tag,
  Settings,
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Package,
  BarChart3,
  Mail,
  Zap,
  Code
} from 'lucide-react';

interface SidebarItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  children?: SidebarItem[];
}

interface SidebarProps {
  businessName?: string;
  userRole?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  businessName = 'Easy Business',
  userRole = 'super_admin'
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const sidebarItems: SidebarItem[] = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: <LayoutDashboard size={20} />
    },
    {
      name: 'Employees',
      href: '/admin/employees',
      icon: <Users size={20} />
    },
    {
      name: 'Customers',
      href: '/admin/customers',
      icon: <UserCheck size={20} />
    },
    {
      name: 'Subscriptions',
      href: '/admin/subscriptions',
      icon: <CreditCard size={20} />,
      badge: 'NEW'
    },
    {
      name: 'Coupons',
      href: '/admin/coupons',
      icon: <Tag size={20} />
    },
    {
      name: 'Benefits',
      href: '/admin/benefits',
      icon: <Package size={20} />
    },
    {
      name: 'Reports',
      href: '/admin/reports',
      icon: <BarChart3 size={20} />
    },
    {
      name: 'Integrations',
      href: '/admin/integrations',
      icon: <Zap size={20} />
    },
    {
      name: 'Email',
      href: '/admin/email',
      icon: <Mail size={20} />
    },
    {
      name: 'HTML Embed',
      href: '/admin/embed',
      icon: <Code size={20} />,
      badge: 'AI'
    },
    {
      name: 'Settings',
      href: '/admin/settings',
      icon: <Settings size={20} />
    }
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg"
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed left-0 top-0 h-full bg-gradient-to-b from-gray-900 to-gray-800 text-white transition-all duration-300 z-40',
        'flex flex-col',
        collapsed ? 'w-20' : 'w-64',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Header */}
        <div className={cn(
          'flex items-center justify-between p-4 border-b border-gray-700',
          collapsed && 'justify-center'
        )}>
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Building2 size={24} />
              </div>
              <div>
                <h2 className="font-semibold text-sm">{businessName}</h2>
                <p className="text-xs text-gray-400">{userRole}</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:block p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {sidebarItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                    'hover:bg-gray-700',
                    isActive(item.href) 
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg' 
                      : 'hover:translate-x-1',
                    collapsed && 'justify-center'
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className={cn(
                    'flex-shrink-0',
                    isActive(item.href) && 'text-white'
                  )}>
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-sm font-medium">
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-700 p-3">
          <button className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg',
            'hover:bg-gray-700 transition-colors text-red-400',
            collapsed && 'justify-center'
          )}>
            <LogOut size={20} />
            {!collapsed && <span className="text-sm font-medium">Cerrar Sesión</span>}
          </button>
        </div>
      </aside>
    </>
  );
};