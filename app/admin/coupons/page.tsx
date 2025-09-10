'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassModal } from '@/components/glass/GlassModal';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Ticket, 
  Plus, 
  Copy, 
  Trash2,
  Edit,
  Calendar,
  Percent,
  DollarSign,
  ShoppingBag
} from 'lucide-react';

export default function CouponsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);

  const coupons = [
    {
      id: 1,
      code: 'WELCOME20',
      type: 'percentage',
      value: 20,
      description: 'Welcome discount',
      platform: 'shopify',
      uses: 45,
      maxUses: 100,
      expires: '2024-03-01',
      active: true
    },
    {
      id: 2,
      code: 'SAVE10',
      type: 'fixed',
      value: 10,
      description: 'Save $10 on your purchase',
      platform: 'woocommerce',
      uses: 23,
      maxUses: 50,
      expires: '2024-02-15',
      active: true
    },
    {
      id: 3,
      code: 'PREMIUM50',
      type: 'percentage',
      value: 50,
      description: 'Exclusive premium discount',
      platform: 'stripe',
      uses: 5,
      maxUses: 10,
      expires: '2024-02-28',
      active: false
    },
  ];

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Coupons</h1>
            <p className="text-black mt-1">Manage discount coupons for your platforms</p>
          </div>
          <GlassButton 
            variant="primary" 
            size="md"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Coupon
          </GlassButton>
        </div>
      </StaggerItem>

      {/* Stats */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Active Coupons</p>
                <p className="text-2xl font-bold text-black mt-1">12</p>
              </div>
              <Ticket className="w-8 h-8 text-green-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Total Uses</p>
                <p className="text-2xl font-bold text-black mt-1">1,234</p>
              </div>
              <ShoppingBag className="w-8 h-8 text-blue-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Average Discount</p>
                <p className="text-2xl font-bold text-black mt-1">25%</p>
              </div>
              <Percent className="w-8 h-8 text-purple-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Total Savings</p>
                <p className="text-2xl font-bold text-black mt-1">$15,432</p>
              </div>
              <DollarSign className="w-8 h-8 text-yellow-400" />
            </div>
          </GlassCard>
        </div>
      </StaggerItem>

      {/* Coupons Grid */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((coupon) => (
            <GlassCard 
              key={coupon.id} 
              variant="liquid" 
              glow={coupon.active}
              className="p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-black font-mono">{coupon.code}</h3>
                  <p className="text-black text-sm mt-1">{coupon.description}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  coupon.active 
                    ? 'bg-green-400/20 text-green-400' 
                    : 'bg-gray-400/20 text-black'
                }`}>
                  {coupon.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-black">
                  {coupon.type === 'percentage' ? (
                    <>
                      <Percent className="w-4 h-4 mr-2 text-purple-400" />
                      <span>{coupon.value}% discount</span>
                    </>
                  ) : (
                    <>
                      <DollarSign className="w-4 h-4 mr-2 text-green-400" />
                      <span>${coupon.value} discount</span>
                    </>
                  )}
                </div>
                
                <div className="flex items-center text-black">
                  <Calendar className="w-4 h-4 mr-2 text-blue-400" />
                  <span className="text-sm">Expires: {coupon.expires}</span>
                </div>
                
                <div className="flex items-center text-black">
                  <ShoppingBag className="w-4 h-4 mr-2 text-yellow-400" />
                  <span className="text-sm">Platform: {coupon.platform}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-black">
                  Uses: <span className="text-black font-medium">{coupon.uses}/{coupon.maxUses}</span>
                </div>
                <div className="w-full max-w-[100px] h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"
                    style={{ width: `${(coupon.uses / coupon.maxUses) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <GlassButton variant="default" size="sm" fullWidth>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </GlassButton>
                <GlassButton variant="default" size="sm" fullWidth>
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </GlassButton>
                <GlassButton variant="danger" size="sm">
                  <Trash2 className="w-4 h-4" />
                </GlassButton>
              </div>
            </GlassCard>
          ))}
        </div>
      </StaggerItem>

      {/* Modal */}
      <GlassModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Coupon"
        size="lg"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Coupon Code
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="e.g., WELCOME20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Discount Type
              </label>
              <select className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors">
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Value
              </label>
              <input
                type="number"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Platform
            </label>
            <select className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors">
              <option value="shopify">Shopify</option>
              <option value="woocommerce">WooCommerce</option>
              <option value="stripe">Stripe</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={() => setModalOpen(false)}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Coupon
            </button>
          </div>
        </div>
      </GlassModal>
    </StaggerContainer>
  );
}