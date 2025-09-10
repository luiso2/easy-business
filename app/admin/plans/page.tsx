'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { AppleModal } from '@/components/ui/AppleModal';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Package, 
  Plus, 
  Edit,
  Trash2,
  CreditCard,
  Gift,
  Users,
  TrendingUp,
  Calendar,
  Check,
  X,
  Star,
  Zap,
  DollarSign,
  Settings,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

export default function SubscriptionPlansPage() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [benefitsModalOpen, setBenefitsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [planForm, setPlanForm] = useState({
    name: '',
    description: '',
    price: '',
    billingCycle: 'monthly',
    creditsPerCycle: '',
    features: []
  });

  const availableBenefits = [
    { id: '1', name: 'Free Coffee', creditCost: 2, icon: '☕', category: 'Beverages' },
    { id: '2', name: '20% Discount', creditCost: 5, icon: '🏷️', category: 'Discounts' },
    { id: '3', name: 'Priority Service', creditCost: 3, icon: '⚡', category: 'Services' },
    { id: '4', name: 'Free Dessert', creditCost: 4, icon: '🍰', category: 'Food' },
    { id: '5', name: 'Birthday Special', creditCost: 0, icon: '🎂', category: 'Special' },
    { id: '6', name: 'Gift Voucher', creditCost: 10, icon: '🎁', category: 'Vouchers' },
    { id: '7', name: 'VIP Access', creditCost: 8, icon: '👑', category: 'Special' },
    { id: '8', name: 'Free Shipping', creditCost: 3, icon: '📦', category: 'Services' }
  ];

  const plans = [
    {
      id: 1,
      name: 'Basic',
      description: 'Perfect for individuals just getting started',
      price: 9.99,
      billingCycle: 'monthly',
      creditsPerCycle: 10,
      subscribers: 156,
      active: true,
      color: 'from-blue-500 to-cyan-600',
      features: [
        '10 credits per month',
        'Access to basic benefits',
        'Email support',
        'Member dashboard'
      ],
      includedBenefits: ['1', '3', '4']
    },
    {
      id: 2,
      name: 'Premium',
      description: 'Most popular plan for regular customers',
      price: 29.99,
      billingCycle: 'monthly',
      creditsPerCycle: 30,
      subscribers: 342,
      active: true,
      popular: true,
      color: 'from-purple-500 to-indigo-600',
      features: [
        '30 credits per month',
        'All benefits included',
        'Priority support',
        'Exclusive offers',
        'Birthday rewards'
      ],
      includedBenefits: ['1', '2', '3', '4', '5', '7']
    },
    {
      id: 3,
      name: 'Business',
      description: 'For businesses and heavy users',
      price: 59.99,
      billingCycle: 'monthly',
      creditsPerCycle: 75,
      subscribers: 89,
      active: true,
      color: 'from-amber-500 to-orange-600',
      features: [
        '75 credits per month',
        'All premium benefits',
        'Dedicated account manager',
        'Custom benefits',
        'Analytics dashboard',
        'Team sharing'
      ],
      includedBenefits: ['1', '2', '3', '4', '5', '6', '7', '8']
    },
    {
      id: 4,
      name: 'Annual Premium',
      description: 'Save 20% with annual billing',
      price: 287.88,
      billingCycle: 'yearly',
      creditsPerCycle: 360,
      subscribers: 67,
      active: true,
      color: 'from-green-500 to-emerald-600',
      features: [
        '360 credits per year',
        '20% discount',
        'All premium benefits',
        'Bonus credits quarterly'
      ],
      includedBenefits: ['1', '2', '3', '4', '5', '6', '7']
    }
  ];

  const stats = [
    { label: 'Active Plans', value: plans.filter(p => p.active).length, icon: Package, color: 'text-green-500' },
    { label: 'Total Subscribers', value: plans.reduce((acc, p) => acc + p.subscribers, 0), icon: Users, color: 'text-blue-500' },
    { label: 'Monthly Revenue', value: '$18,234', icon: DollarSign, color: 'text-purple-500' },
    { label: 'Avg Plan Value', value: '$31.99', icon: TrendingUp, color: 'text-yellow-500' }
  ];

  const toggleBenefit = (benefitId: string) => {
    setSelectedBenefits(prev => 
      prev.includes(benefitId) 
        ? prev.filter(id => id !== benefitId)
        : [...prev, benefitId]
    );
  };

  const handleCreatePlan = () => {
    // Here you would call the API to create the plan
    console.log('Creating plan:', { ...planForm, includedBenefits: selectedBenefits });
    setCreateModalOpen(false);
    setBenefitsModalOpen(false);
    // Reset form
    setPlanForm({
      name: '',
      description: '',
      price: '',
      billingCycle: 'monthly',
      creditsPerCycle: '',
      features: []
    });
    setSelectedBenefits([]);
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Subscription Plans</h1>
            <p className="text-black mt-1">Create and manage subscription plans with benefits</p>
          </div>
          <GlassButton 
            variant="primary" 
            size="md"
            onClick={() => setCreateModalOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Plan
          </GlassButton>
        </div>
      </StaggerItem>

      {/* Stats */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <GlassCard key={index} variant="frosted" className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-black mt-1">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </GlassCard>
          ))}
        </div>
      </StaggerItem>

      {/* Plans Grid */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <GlassCard 
              key={plan.id} 
              variant="liquid" 
              className="relative overflow-hidden"
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 text-xs font-bold rounded-bl-lg">
                  MOST POPULAR
                </div>
              )}
              
              <div className={`h-2 bg-gradient-to-r ${plan.color}`} />
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-black mb-2">{plan.name}</h3>
                <p className="text-sm text-black mb-4">{plan.description}</p>
                
                <div className="mb-4">
                  <span className="text-3xl font-bold text-black">
                    ${plan.price}
                  </span>
                  <span className="text-black text-sm">
                    /{plan.billingCycle === 'yearly' ? 'year' : 'month'}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-black">Credits</span>
                    <span className="font-semibold text-black">
                      {plan.creditsPerCycle}/{plan.billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-black">Subscribers</span>
                    <span className="font-semibold text-black">{plan.subscribers}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4 max-h-32 overflow-y-auto">
                  {plan.features.slice(0, 3).map((feature, index) => (
                    <div key={index} className="flex items-start text-xs">
                      <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                      <span className="text-black">{feature}</span>
                    </div>
                  ))}
                  {plan.features.length > 3 && (
                    <span className="text-xs text-black ml-6">
                      +{plan.features.length - 3} more
                    </span>
                  )}
                </div>

                <div className="mb-4">
                  <p className="text-xs text-black mb-2">Included Benefits:</p>
                  <div className="flex flex-wrap gap-1">
                    {plan.includedBenefits.map(benefitId => {
                      const benefit = availableBenefits.find(b => b.id === benefitId);
                      return benefit ? (
                        <span key={benefitId} className="text-lg" title={benefit.name}>
                          {benefit.icon}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <GlassButton 
                    variant="default" 
                    size="sm" 
                    fullWidth
                    onClick={() => {
                      setSelectedPlan(plan);
                      setSelectedBenefits(plan.includedBenefits);
                      setCreateModalOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </GlassButton>
                  <GlassButton variant="default" size="sm">
                    <Settings className="w-4 h-4" />
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </StaggerItem>

      {/* Create Plan Modal */}
      <AppleModal
        isOpen={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setSelectedPlan(null);
        }}
        title={selectedPlan ? 'Edit Plan' : 'Create New Subscription Plan'}
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Plan Name
              </label>
              <input
                type="text"
                value={planForm.name}
                onChange={(e) => setPlanForm({...planForm, name: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="e.g., Premium"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Billing Cycle
              </label>
              <select 
                value={planForm.billingCycle}
                onChange={(e) => setPlanForm({...planForm, billingCycle: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="quarterly">Quarterly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Description
            </label>
            <textarea
              value={planForm.description}
              onChange={(e) => setPlanForm({...planForm, description: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              rows={2}
              placeholder="Brief description of this plan..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Price ($)
              </label>
              <input
                type="number"
                value={planForm.price}
                onChange={(e) => setPlanForm({...planForm, price: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="29.99"
                step="0.01"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Credits per Cycle
              </label>
              <input
                type="number"
                value={planForm.creditsPerCycle}
                onChange={(e) => setPlanForm({...planForm, creditsPerCycle: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="30"
              />
            </div>
          </div>

          {/* Benefits Selection */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Included Benefits
            </label>
            <button
              onClick={() => setBenefitsModalOpen(true)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between text-black"
            >
              <div className="flex items-center">
                <Gift className="w-4 h-4 mr-2" />
                Select Benefits ({selectedBenefits.length} selected)
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
            
            {selectedBenefits.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedBenefits.map(benefitId => {
                  const benefit = availableBenefits.find(b => b.id === benefitId);
                  return benefit ? (
                    <span key={benefitId} className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                      <span className="mr-1">{benefit.icon}</span>
                      {benefit.name}
                    </span>
                  ) : null;
                })}
              </div>
            )}
          </div>

          <div className="bg-blue-50 p-3 rounded-lg flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-black">
              <p className="font-medium mb-1">Credit System</p>
              <p>Customers will receive {planForm.creditsPerCycle || '0'} credits per {planForm.billingCycle} to redeem selected benefits.</p>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              onClick={() => {
                setCreateModalOpen(false);
                setSelectedPlan(null);
              }}
              className="px-4 py-2 text-black border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleCreatePlan}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {selectedPlan ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </div>
      </AppleModal>

      {/* Benefits Selection Modal */}
      <AppleModal
        isOpen={benefitsModalOpen}
        onClose={() => setBenefitsModalOpen(false)}
        title="Select Benefits for Plan"
        size="lg"
      >
        <div className="space-y-6">
          <p className="text-sm text-black">
            Choose which benefits customers can redeem with their credits in this plan.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
            {availableBenefits.map(benefit => (
              <div
                key={benefit.id}
                onClick={() => toggleBenefit(benefit.id)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedBenefits.includes(benefit.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start">
                    <span className="text-2xl mr-3">{benefit.icon}</span>
                    <div>
                      <h4 className="font-medium text-black">{benefit.name}</h4>
                      <p className="text-xs text-black mt-1">
                        {benefit.category} • {benefit.creditCost} credits
                      </p>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedBenefits.includes(benefit.id)
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {selectedBenefits.includes(benefit.id) && (
                      <Check className="w-3 h-3 text-white" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-black">
              Total selected: {selectedBenefits.length} benefits
            </span>
            <span className="text-sm text-black">
              Total credit value: {
                selectedBenefits.reduce((acc, id) => {
                  const benefit = availableBenefits.find(b => b.id === id);
                  return acc + (benefit?.creditCost || 0);
                }, 0)
              } credits
            </span>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              onClick={() => setBenefitsModalOpen(false)}
              className="px-4 py-2 text-black border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => setBenefitsModalOpen(false)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Confirm Selection
            </button>
          </div>
        </div>
      </AppleModal>
    </StaggerContainer>
  );
}