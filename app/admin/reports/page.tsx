'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Calendar,
  DollarSign,
  Users,
  ShoppingCart,
  Activity
} from 'lucide-react';

export default function ReportsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const metrics = [
    { label: 'Total Revenue', value: '$125,430', change: '+15.3%', icon: DollarSign, color: 'text-green-400' },
    { label: 'New Customers', value: '1,234', change: '+22.5%', icon: Users, color: 'text-blue-400' },
    { label: 'Conversion Rate', value: '3.4%', change: '+0.8%', icon: ShoppingCart, color: 'text-purple-400' },
    { label: 'Churn Rate', value: '5.2%', change: '-1.2%', icon: Activity, color: 'text-yellow-400' },
  ];

  const chartData = [
    { month: 'Jan', revenue: 45000, customers: 320 },
    { month: 'Feb', revenue: 52000, customers: 380 },
    { month: 'Mar', revenue: 48000, customers: 350 },
    { month: 'Apr', revenue: 61000, customers: 420 },
    { month: 'May', revenue: 55000, customers: 390 },
    { month: 'Jun', revenue: 67000, customers: 450 },
  ];

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Reports</h1>
            <p className="text-black mt-1">Business analytics and metrics</p>
          </div>
          <div className="flex gap-2">
            <select 
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-black focus:outline-none focus:border-blue-400"
            >
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">Last Year</option>
            </select>
            <GlassButton variant="primary" size="md">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </GlassButton>
          </div>
        </div>
      </StaggerItem>

      {/* Metrics */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, index) => (
            <GlassCard key={index} variant="frosted" className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">{metric.label}</p>
                  <p className="text-2xl font-bold text-black mt-1">{metric.value}</p>
                  <p className={`text-sm mt-2 ${metric.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                    {metric.change} vs previous period
                  </p>
                </div>
                <metric.icon className={`w-8 h-8 ${metric.color}`} />
              </div>
            </GlassCard>
          ))}
        </div>
      </StaggerItem>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StaggerItem>
          <GlassCard variant="liquid" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-black">Monthly Revenue</h2>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="h-64 flex items-end justify-between gap-2">
              {chartData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-gradient-to-t from-blue-400 to-purple-400 rounded-t" 
                    style={{ height: `${(data.revenue / 70000) * 100}%` }}
                  />
                  <p className="text-xs text-black mt-2">{data.month}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </StaggerItem>

        <StaggerItem>
          <GlassCard variant="liquid" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-black">New Customers</h2>
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div className="h-64 flex items-end justify-between gap-2">
              {chartData.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-gradient-to-t from-green-400 to-cyan-400 rounded-t" 
                    style={{ height: `${(data.customers / 500) * 100}%` }}
                  />
                  <p className="text-xs text-black mt-2">{data.month}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </StaggerItem>
      </div>

      {/* Top Products */}
      <StaggerItem>
        <GlassCard variant="liquid" className="p-6">
          <h2 className="text-xl font-semibold text-black mb-4">Best Selling Products</h2>
          <div className="space-y-4">
            {[
              { name: 'Premium Plan', sales: 450, revenue: '$44,550' },
              { name: 'Pro Plan', sales: 320, revenue: '$18,880' },
              { name: 'Basic Plan', sales: 890, revenue: '$25,810' },
              { name: 'Storage Addon', sales: 120, revenue: '$2,400' },
            ].map((product, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-black font-medium">{product.name}</p>
                  <p className="text-black text-sm">{product.sales} sales</p>
                </div>
                <div className="text-right">
                  <p className="text-black font-semibold">{product.revenue}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Quick Actions */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassButton variant="default" size="lg" fullWidth>
            <BarChart3 className="w-5 h-5 mr-2" />
            Generate Monthly Report
          </GlassButton>
          <GlassButton variant="default" size="lg" fullWidth>
            <Calendar className="w-5 h-5 mr-2" />
            Schedule Report
          </GlassButton>
          <GlassButton variant="default" size="lg" fullWidth>
            <Download className="w-5 h-5 mr-2" />
            Download Data
          </GlassButton>
        </div>
      </StaggerItem>
    </StaggerContainer>
  );
}