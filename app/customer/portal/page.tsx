'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassModal } from '@/components/glass/GlassModal';
import { 
  CreditCard, 
  Gift,
  History,
  TrendingUp,
  Calendar,
  Star,
  ShoppingBag,
  Zap,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

export default function CustomerPortal() {
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBenefit, setSelectedBenefit] = useState<any>(null);
  const [redeemModalOpen, setRedeemModalOpen] = useState(false);
  const [redemptionCode, setRedemptionCode] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    // Simulate fetching customer data
    setTimeout(() => {
      setCustomer({
        name: 'John Doe',
        email: 'john@example.com',
        memberSince: '2023-06-15',
        tier: 'Premium',
        subscription: {
          plan: 'Premium Monthly',
          creditsBalance: 45,
          creditsUsed: 25,
          totalCredits: 70,
          nextRenewal: '2024-02-15',
          price: '$29.99/month'
        },
        availableBenefits: [
          { 
            id: 1, 
            name: 'Free Coffee', 
            creditCost: 2, 
            category: 'Beverages',
            description: 'Enjoy a complimentary coffee of your choice',
            icon: '☕'
          },
          { 
            id: 2, 
            name: '20% Discount', 
            creditCost: 5, 
            category: 'Discounts',
            description: 'Get 20% off your next purchase',
            icon: '🏷️'
          },
          { 
            id: 3, 
            name: 'Priority Service', 
            creditCost: 3, 
            category: 'Services',
            description: 'Skip the line with priority service',
            icon: '⚡'
          },
          { 
            id: 4, 
            name: 'Free Dessert', 
            creditCost: 4, 
            category: 'Food',
            description: 'Complimentary dessert with any meal',
            icon: '🍰'
          },
          { 
            id: 5, 
            name: 'Gift Voucher', 
            creditCost: 10, 
            category: 'Vouchers',
            description: '$10 gift voucher for any purchase',
            icon: '🎁'
          },
          { 
            id: 6, 
            name: 'Exclusive Access', 
            creditCost: 8, 
            category: 'Special',
            description: 'Early access to new products and sales',
            icon: '👑'
          }
        ],
        transactionHistory: [
          { 
            date: '2024-01-20', 
            type: 'redemption', 
            description: 'Free Coffee', 
            credits: -2,
            code: 'RED-ABC123'
          },
          { 
            date: '2024-01-15', 
            type: 'earned', 
            description: 'Monthly Credits', 
            credits: 30 
          },
          { 
            date: '2024-01-10', 
            type: 'redemption', 
            description: '20% Discount', 
            credits: -5,
            code: 'RED-XYZ789'
          },
          { 
            date: '2024-01-05', 
            type: 'bonus', 
            description: 'Welcome Bonus', 
            credits: 10 
          }
        ],
        stats: {
          totalSaved: '$245.50',
          benefitsRedeemed: 12,
          favoriteCategory: 'Beverages'
        }
      });
      setLoading(false);
    }, 1000);
  }, []);

  const handleRedeem = async (benefit: any) => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const code = `RED-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    setRedemptionCode(code);
    
    // Update local state
    setCustomer({
      ...customer,
      subscription: {
        ...customer.subscription,
        creditsBalance: customer.subscription.creditsBalance - benefit.creditCost,
        creditsUsed: customer.subscription.creditsUsed + benefit.creditCost
      }
    });
    
    setRedeemModalOpen(false);
    setShowSuccess(true);
    setLoading(false);
    
    // Hide success message after 5 seconds
    setTimeout(() => setShowSuccess(false), 5000);
  };

  if (loading && !customer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your subscription...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Subscription</h1>
              <p className="text-gray-600">Welcome back, {customer?.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full text-sm font-semibold">
                {customer?.tier} Member
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Alert */}
        {showSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
            <div>
              <p className="font-semibold text-gray-900">Redemption Successful!</p>
              <p className="text-gray-600">Your code: <span className="font-mono font-bold">{redemptionCode}</span></p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Available Credits</p>
                <p className="text-3xl font-bold text-gray-900">{customer?.subscription.creditsBalance}</p>
              </div>
              <CreditCard className="w-10 h-10 text-indigo-500" />
            </div>
          </GlassCard>

          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Saved</p>
                <p className="text-2xl font-bold text-gray-900">{customer?.stats.totalSaved}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500" />
            </div>
          </GlassCard>

          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Benefits Used</p>
                <p className="text-2xl font-bold text-gray-900">{customer?.stats.benefitsRedeemed}</p>
              </div>
              <Award className="w-10 h-10 text-purple-500" />
            </div>
          </GlassCard>

          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Next Renewal</p>
                <p className="text-lg font-bold text-gray-900">Feb 15</p>
              </div>
              <Calendar className="w-10 h-10 text-blue-500" />
            </div>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Available Benefits */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Benefits</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customer?.availableBenefits.map((benefit: any) => (
                <GlassCard 
                  key={benefit.id} 
                  variant="liquid"
                  className={`p-6 cursor-pointer transition-all ${
                    customer.subscription.creditsBalance >= benefit.creditCost
                      ? 'hover:scale-105'
                      : 'opacity-60 cursor-not-allowed'
                  }`}
                  onClick={() => {
                    if (customer.subscription.creditsBalance >= benefit.creditCost) {
                      setSelectedBenefit(benefit);
                      setRedeemModalOpen(true);
                    }
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-3xl">{benefit.icon}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      customer.subscription.creditsBalance >= benefit.creditCost
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {benefit.creditCost} credits
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{benefit.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{benefit.description}</p>
                  <span className="text-xs text-gray-500">{benefit.category}</span>
                </GlassCard>
              ))}
            </div>
          </div>

          {/* Transaction History */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <GlassCard variant="frosted" className="p-6">
              <div className="space-y-4">
                {customer?.transactionHistory.map((transaction: any, index: number) => (
                  <div key={index} className="flex items-center justify-between pb-3 border-b last:border-0">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                        transaction.type === 'redemption' 
                          ? 'bg-red-100' 
                          : transaction.type === 'earned'
                          ? 'bg-green-100'
                          : 'bg-blue-100'
                      }`}>
                        {transaction.type === 'redemption' ? (
                          <Gift className="w-5 h-5 text-red-600" />
                        ) : transaction.type === 'earned' ? (
                          <CreditCard className="w-5 h-5 text-green-600" />
                        ) : (
                          <Star className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{transaction.description}</p>
                        <p className="text-xs text-gray-500">{transaction.date}</p>
                        {transaction.code && (
                          <p className="text-xs text-gray-500">Code: {transaction.code}</p>
                        )}
                      </div>
                    </div>
                    <span className={`font-bold ${
                      transaction.credits > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.credits > 0 ? '+' : ''}{transaction.credits}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Subscription Info */}
            <GlassCard variant="liquid" className="p-6 mt-4">
              <h3 className="font-semibold text-gray-900 mb-3">Subscription Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Plan</span>
                  <span className="font-medium text-gray-900">{customer?.subscription.plan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Price</span>
                  <span className="font-medium text-gray-900">{customer?.subscription.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Credits/Month</span>
                  <span className="font-medium text-gray-900">30</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Member Since</span>
                  <span className="font-medium text-gray-900">June 2023</span>
                </div>
              </div>
              <GlassButton variant="primary" fullWidth className="mt-4">
                Upgrade Plan
              </GlassButton>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Redemption Modal */}
      <GlassModal
        isOpen={redeemModalOpen}
        onClose={() => setRedeemModalOpen(false)}
        title="Redeem Benefit"
        size="md"
      >
        {selectedBenefit && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <span className="text-5xl mb-4 block">{selectedBenefit.icon}</span>
              <h3 className="text-xl font-semibold text-gray-900">{selectedBenefit.name}</h3>
              <p className="text-gray-600 mt-2">{selectedBenefit.description}</p>
            </div>

            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Credit Cost</span>
                <span className="text-2xl font-bold text-indigo-600">{selectedBenefit.creditCost}</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-gray-700">Your Balance</span>
                <span className="font-medium text-gray-900">{customer?.subscription.creditsBalance}</span>
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t">
                <span className="text-gray-700">After Redemption</span>
                <span className="font-medium text-gray-900">
                  {customer?.subscription.creditsBalance - selectedBenefit.creditCost}
                </span>
              </div>
            </div>

            <div className="bg-yellow-50 p-3 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                You'll receive a redemption code to show at the store or use online.
              </p>
            </div>

            <div className="flex gap-2 justify-end">
              <GlassButton
                variant="default"
                onClick={() => setRedeemModalOpen(false)}
              >
                Cancel
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={() => handleRedeem(selectedBenefit)}
                loading={loading}
              >
                Confirm Redemption
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}