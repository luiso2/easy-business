'use client';

import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Users, 
  CreditCard, 
  Tag, 
  UserCheck,
  Plus,
  Settings,
  TrendingUp,
  Activity,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    employees: 0,
    subscriptions: 0,
    coupons: 0,
    customers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated data - replace with real API calls
    setTimeout(() => {
      setStats({
        employees: 3,
        subscriptions: 45,
        coupons: 12,
        customers: 89,
      });
      setLoading(false);
    }, 1000);
  }, []);

  const statCards = [
    {
      title: 'Employees',
      value: stats.employees,
      icon: Users,
      color: 'from-blue-400 to-blue-600',
      glowColor: 'blue',
      href: '/admin/employees'
    },
    {
      title: 'Subscriptions',
      value: stats.subscriptions,
      icon: CreditCard,
      color: 'from-green-400 to-green-600',
      glowColor: 'green',
      href: '/admin/subscriptions'
    },
    {
      title: 'Coupons',
      value: stats.coupons,
      icon: Tag,
      color: 'from-purple-400 to-purple-600',
      glowColor: 'purple',
      href: '/admin/coupons'
    },
    {
      title: 'Customers',
      value: stats.customers,
      icon: UserCheck,
      color: 'from-orange-400 to-orange-600',
      glowColor: 'orange',
      href: '/admin/customers'
    },
  ];

  const quickActions = [
    {
      title: 'Add Employee',
      description: 'Create new employee account',
      icon: Users,
      color: 'blue',
      href: '/admin/employees'
    },
    {
      title: 'Create Coupon',
      description: 'Generate new discount coupon',
      icon: Tag,
      color: 'green',
      href: '/admin/coupons'
    },
    {
      title: 'Configure Integration',
      description: 'Setup third-party APIs',
      icon: Settings,
      color: 'purple',
      href: '/admin/integrations'
    }
  ];

  const recentActivity = [
    {
      type: 'subscription',
      title: 'New subscription created',
      description: 'Customer: john@example.com',
      time: '2 hours ago',
      icon: CheckCircle,
      color: 'green'
    },
    {
      type: 'coupon',
      title: 'Coupon used',
      description: 'Code: DISCOUNT20',
      time: '4 hours ago',
      icon: Tag,
      color: 'blue'
    },
    {
      type: 'employee',
      title: 'New employee registered',
      description: 'anna@yourcompany.com',
      time: '1 day ago',
      icon: Users,
      color: 'orange'
    }
  ];

  if (loading) {
    return (
      <StaggerContainer className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <GlassCard key={i} variant="frosted" className="p-6 animate-pulse">
              <div className="h-4 bg-white/20 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-white/20 rounded w-1/2"></div>
            </GlassCard>
          ))}
        </div>
      </StaggerContainer>
    );
  }

  return (
    <StaggerContainer className="space-y-6">
      {/* Welcome Section with Glass Effect */}
      <StaggerItem>
        <GlassCard variant="liquid" glow className="p-8">
          <div className="relative">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
            <h1 className="text-3xl font-bold text-black mb-2">Welcome to your Dashboard!</h1>
            <p className="text-black/70 text-lg">
              Manage your subscription program from here. Review key metrics and administer your business.
            </p>
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Stats Cards with Glass Effect */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <GlassCard
                key={index}
                variant="frosted"
                glow
                className="p-6 cursor-pointer transform transition-all duration-300 hover:scale-105"
                onClick={() => window.location.href = card.href}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-black/60 text-sm font-medium mb-1">{card.title}</p>
                    <p className="text-3xl font-bold bg-gradient-to-r text-transparent bg-clip-text" 
                       style={{backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))`}}
                       className={`bg-gradient-to-r ${card.color}`}>
                      {card.value}
                    </p>
                  </div>
                  <div className={`w-14 h-14 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center shadow-lg`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-500">+12%</span>
                  <span className="text-black/50 ml-2">from last month</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </StaggerItem>

      {/* Quick Actions with Glass Effect */}
      <StaggerItem>
        <GlassCard variant="liquid" className="p-6">
          <h3 className="text-xl font-bold text-black mb-6 flex items-center">
            <Activity className="w-6 h-6 mr-2 text-blue-500" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <GlassButton
                  key={index}
                  variant="default"
                  className="p-6 text-left hover:scale-[1.02] transition-all duration-200"
                  onClick={() => window.location.href = action.href}
                >
                  <div className="flex items-start">
                    <div className={`w-12 h-12 bg-${action.color}-100 rounded-xl flex items-center justify-center mr-4`}>
                      <Icon className={`w-6 h-6 text-${action.color}-600`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-black mb-1">{action.title}</p>
                      <p className="text-sm text-black/60">{action.description}</p>
                    </div>
                  </div>
                </GlassButton>
              );
            })}
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Recent Activity with Glass Effect */}
      <StaggerItem>
        <GlassCard variant="frosted" className="p-6">
          <h3 className="text-xl font-bold text-black mb-6 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-purple-500" />
            Recent Activity
          </h3>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div key={index} className="flex items-center p-4 bg-white/30 backdrop-blur-sm rounded-xl hover:bg-white/40 transition-all duration-200">
                  <div className={`w-10 h-10 bg-${activity.color}-100 rounded-full flex items-center justify-center mr-4`}>
                    <Icon className={`w-5 h-5 text-${activity.color}-600`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-black">{activity.title}</p>
                    <p className="text-sm text-black/60">{activity.description}</p>
                  </div>
                  <p className="text-xs text-black/50">{activity.time}</p>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Performance Chart Placeholder */}
      <StaggerItem>
        <GlassCard variant="liquid" glow className="p-6">
          <h3 className="text-xl font-bold text-black mb-6">Performance Overview</h3>
          <div className="h-64 bg-gradient-to-br from-white/20 to-white/10 rounded-xl flex items-center justify-center">
            <p className="text-black/40">Chart visualization coming soon...</p>
          </div>
        </GlassCard>
      </StaggerItem>
    </StaggerContainer>
  );
}