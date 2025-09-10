'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassModal } from '@/components/glass/GlassModal';
import { 
  CreditCard, 
  Search, 
  CheckCircle, 
  XCircle,
  Gift,
  User,
  Hash,
  Clock,
  AlertCircle
} from 'lucide-react';

export default function EmployeePortal() {
  const [customerCode, setCustomerCode] = useState('');
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [redeemModalOpen, setRedeemModalOpen] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<any>(null);
  const [creditsToUse, setCreditsToUse] = useState(1);
  const [notes, setNotes] = useState('');
  const [redemptionSuccess, setRedemptionSuccess] = useState<any>(null);

  const searchCustomer = async () => {
    if (!customerCode) return;
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock customer data
      setCustomer({
        id: '123',
        name: 'Juan Pérez',
        email: 'juan@example.com',
        customerCode: 'CUST-001',
        subscription: {
          planName: 'Premium',
          creditsBalance: 30,
          creditsUsed: 15,
          nextRenewal: '2024-03-01'
        },
        availableBenefits: [
          { id: 1, name: 'Free Coffee', creditCost: 2, category: 'Beverages' },
          { id: 2, name: '10% Discount', creditCost: 5, category: 'Discounts' },
          { id: 3, name: 'Free Dessert', creditCost: 3, category: 'Food' },
          { id: 4, name: 'Express Service', creditCost: 1, category: 'Services' }
        ],
        recentRedemptions: [
          { date: '2024-01-15', benefit: 'Free Coffee', credits: 2 },
          { date: '2024-01-10', benefit: '10% Discount', credits: 5 }
        ]
      });
    } catch (error) {
      console.error('Error searching customer:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!selectedBenefit || !customer) return;
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const redemptionCode = `RED-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
      
      setRedemptionSuccess({
        code: redemptionCode,
        benefit: selectedBenefit.name,
        creditsUsed: selectedBenefit.creditCost,
        newBalance: customer.subscription.creditsBalance - selectedBenefit.creditCost
      });
      
      // Update local customer data
      setCustomer({
        ...customer,
        subscription: {
          ...customer.subscription,
          creditsBalance: customer.subscription.creditsBalance - selectedBenefit.creditCost,
          creditsUsed: customer.subscription.creditsUsed + selectedBenefit.creditCost
        }
      });
      
      setRedeemModalOpen(false);
      setSelectedBenefit(null);
      setNotes('');
      
    } catch (error) {
      console.error('Error processing redemption:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Employee Portal</h1>
          <p className="text-gray-600 mt-2">Validate and redeem customer benefits</p>
        </div>

        {/* Search Section */}
        <GlassCard variant="frosted" className="p-6 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer Code or Email
              </label>
              <input
                type="text"
                value={customerCode}
                onChange={(e) => setCustomerCode(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchCustomer()}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-400"
                placeholder="CUST-001 or customer@email.com"
              />
            </div>
            <div className="flex items-end">
              <GlassButton 
                variant="primary" 
                onClick={searchCustomer}
                loading={loading}
              >
                <Search className="w-4 h-4 mr-2" />
                Search Customer
              </GlassButton>
            </div>
          </div>
        </GlassCard>

        {/* Customer Info */}
        {customer && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Customer Details */}
              <GlassCard variant="liquid" className="p-6">
                <div className="flex items-center mb-4">
                  <User className="w-8 h-8 text-purple-500 mr-3" />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">{customer.name}</h2>
                    <p className="text-gray-600">{customer.email}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Code:</span>
                    <span className="font-mono text-gray-900">{customer.customerCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Plan:</span>
                    <span className="text-gray-900 font-medium">{customer.subscription.planName}</span>
                  </div>
                </div>
              </GlassCard>

              {/* Credits Balance */}
              <GlassCard variant="liquid" className="p-6">
                <div className="text-center">
                  <CreditCard className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <p className="text-gray-600 text-sm">Available Credits</p>
                  <p className="text-4xl font-bold text-gray-900 mt-2">
                    {customer.subscription.creditsBalance}
                  </p>
                  <div className="mt-4">
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full"
                        style={{ 
                          width: `${(customer.subscription.creditsBalance / 
                            (customer.subscription.creditsBalance + customer.subscription.creditsUsed)) * 100}%` 
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {customer.subscription.creditsUsed} credits used this month
                    </p>
                  </div>
                </div>
              </GlassCard>

              {/* Recent Activity */}
              <GlassCard variant="liquid" className="p-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-blue-500" />
                  Recent Redemptions
                </h3>
                <div className="space-y-2">
                  {customer.recentRedemptions.map((redemption: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600">{redemption.benefit}</span>
                      <span className="text-gray-900">-{redemption.credits}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Available Benefits */}
            <GlassCard variant="frosted" className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Available Benefits
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {customer.availableBenefits.map((benefit: any) => (
                  <div
                    key={benefit.id}
                    className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      customer.subscription.creditsBalance >= benefit.creditCost
                        ? 'border-green-200 bg-green-50 hover:border-green-400'
                        : 'border-red-200 bg-red-50 opacity-50 cursor-not-allowed'
                    }`}
                    onClick={() => {
                      if (customer.subscription.creditsBalance >= benefit.creditCost) {
                        setSelectedBenefit(benefit);
                        setRedeemModalOpen(true);
                      }
                    }}
                  >
                    <Gift className="w-8 h-8 text-purple-500 mb-2" />
                    <h4 className="font-semibold text-gray-900">{benefit.name}</h4>
                    <p className="text-xs text-gray-600 mb-2">{benefit.category}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-gray-900">
                        {benefit.creditCost} credits
                      </span>
                      {customer.subscription.creditsBalance >= benefit.creditCost ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </>
        )}

        {/* Redemption Success Alert */}
        {redemptionSuccess && (
          <div className="fixed bottom-6 right-6 max-w-md">
            <GlassCard variant="liquid" className="p-6 bg-green-50">
              <div className="flex items-start">
                <CheckCircle className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Successful Redemption!</h3>
                  <p className="text-gray-600 mt-1">
                    Code: <span className="font-mono font-bold">{redemptionSuccess.code}</span>
                  </p>
                  <p className="text-gray-600">
                    {redemptionSuccess.benefit} - {redemptionSuccess.creditsUsed} credits
                  </p>
                  <p className="text-gray-600">
                    New balance: {redemptionSuccess.newBalance} credits
                  </p>
                  <GlassButton
                    variant="default"
                    size="sm"
                    className="mt-3"
                    onClick={() => setRedemptionSuccess(null)}
                  >
                    Close
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* Redemption Modal */}
        <GlassModal
          isOpen={redeemModalOpen}
          onClose={() => setRedeemModalOpen(false)}
          title="Confirm Redemption"
          size="md"
        >
          {selectedBenefit && (
            <div className="space-y-4">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900">{selectedBenefit.name}</h3>
                <p className="text-gray-600">{selectedBenefit.category}</p>
                <p className="text-2xl font-bold text-purple-600 mt-2">
                  {selectedBenefit.creditCost} credits
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-400"
                  rows={3}
                  placeholder="Add notes about this redemption..."
                />
              </div>

              <div className="bg-yellow-50 p-3 rounded-lg flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <p>Current balance: {customer.subscription.creditsBalance} credits</p>
                  <p>After redemption: {customer.subscription.creditsBalance - selectedBenefit.creditCost} credits</p>
                </div>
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
                  onClick={handleRedeem}
                  loading={loading}
                >
                  Confirm Redemption
                </GlassButton>
              </div>
            </div>
          )}
        </GlassModal>
      </div>
    </div>
  );
}