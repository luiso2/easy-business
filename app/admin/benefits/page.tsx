'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { AppleModal } from '@/components/ui/AppleModal';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Gift, 
  Plus, 
  Edit,
  Trash2,
  CreditCard,
  Tag,
  Image,
  MoreVertical,
  Coffee,
  ShoppingBag,
  Zap,
  Award,
  Star,
  TrendingUp,
  Package,
  Search,
  Filter
} from 'lucide-react';

export default function BenefitsPage() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Categories', icon: Package },
    { id: 'beverages', name: 'Beverages', icon: Coffee },
    { id: 'food', name: 'Food', icon: ShoppingBag },
    { id: 'services', name: 'Services', icon: Zap },
    { id: 'discounts', name: 'Discounts', icon: Tag },
    { id: 'special', name: 'Special', icon: Star }
  ];

  const benefits = [
    {
      id: 1,
      name: 'Free Coffee',
      description: 'Any coffee drink of your choice',
      category: 'beverages',
      creditCost: 2,
      icon: '☕',
      image: '/api/placeholder/200/150',
      active: true,
      redemptions: 156,
      maxPerCustomer: 5,
      value: '$5.00'
    },
    {
      id: 2,
      name: '20% Discount',
      description: 'Get 20% off your next purchase',
      category: 'discounts',
      creditCost: 5,
      icon: '🏷️',
      image: '/api/placeholder/200/150',
      active: true,
      redemptions: 89,
      maxPerCustomer: 2,
      value: 'Up to $20'
    },
    {
      id: 3,
      name: 'Priority Service',
      description: 'Skip the line with VIP treatment',
      category: 'services',
      creditCost: 3,
      icon: '⚡',
      image: '/api/placeholder/200/150',
      active: true,
      redemptions: 234,
      maxPerCustomer: null,
      value: 'Priceless'
    },
    {
      id: 4,
      name: 'Free Dessert',
      description: 'Complimentary dessert with any meal',
      category: 'food',
      creditCost: 4,
      icon: '🍰',
      image: '/api/placeholder/200/150',
      active: true,
      redemptions: 67,
      maxPerCustomer: 3,
      value: '$8.00'
    },
    {
      id: 5,
      name: 'Birthday Special',
      description: 'Exclusive birthday month reward',
      category: 'special',
      creditCost: 0,
      icon: '🎂',
      image: '/api/placeholder/200/150',
      active: true,
      redemptions: 45,
      maxPerCustomer: 1,
      value: '$25.00'
    },
    {
      id: 6,
      name: 'Gift Voucher',
      description: '$10 voucher for any purchase',
      category: 'discounts',
      creditCost: 10,
      icon: '🎁',
      image: '/api/placeholder/200/150',
      active: false,
      redemptions: 12,
      maxPerCustomer: 1,
      value: '$10.00'
    }
  ];

  const stats = [
    { label: 'Active Benefits', value: benefits.filter(b => b.active).length, icon: Gift, color: 'text-green-500' },
    { label: 'Total Redemptions', value: '1,234', icon: TrendingUp, color: 'text-blue-500' },
    { label: 'Avg Credit Cost', value: '4.2', icon: CreditCard, color: 'text-purple-500' },
    { label: 'Most Popular', value: 'Free Coffee', icon: Award, color: 'text-yellow-500' }
  ];

  const filteredBenefits = benefits.filter(benefit => {
    const matchesSearch = benefit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          benefit.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || benefit.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Benefits Catalog</h1>
            <p className="text-black mt-1">Manage rewards and benefits for your subscription plans</p>
          </div>
          <GlassButton 
            variant="primary" 
            size="md"
            onClick={() => setCreateModalOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Benefit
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

      {/* Filters */}
      <StaggerItem>
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-black" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search benefits..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {categories.map(category => (
              <GlassButton
                key={category.id}
                variant={selectedCategory === category.id ? 'primary' : 'default'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
              >
                <category.icon className="w-4 h-4 mr-1" />
                {category.name}
              </GlassButton>
            ))}
          </div>
        </div>
      </StaggerItem>

      {/* Benefits Grid */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBenefits.map((benefit) => (
            <GlassCard key={benefit.id} variant="liquid" className="overflow-hidden">
              {/* Image */}
              <div className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <span className="text-5xl">{benefit.icon}</span>
              </div>
              
              {/* Content */}
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-black">{benefit.name}</h3>
                    <p className="text-sm text-black mt-1">{benefit.description}</p>
                  </div>
                  <div className="relative">
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="w-5 h-5 text-black" />
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Credit Cost</span>
                    <span className="font-semibold text-black">{benefit.creditCost} credits</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Value</span>
                    <span className="font-semibold text-black">{benefit.value}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Redemptions</span>
                    <span className="font-semibold text-black">{benefit.redemptions}</span>
                  </div>
                  {benefit.maxPerCustomer && (
                    <div className="flex justify-between text-sm">
                      <span className="text-black">Max/Customer</span>
                      <span className="font-semibold text-black">{benefit.maxPerCustomer}</span>
                    </div>
                  )}
                </div>

                {/* Status Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    benefit.active 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-black'
                  }`}>
                    {benefit.active ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-xs text-black capitalize bg-gray-100 px-2 py-1 rounded">
                    {benefit.category}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <GlassButton 
                    variant="default" 
                    size="sm" 
                    fullWidth
                    onClick={() => {
                      setSelectedBenefit(benefit);
                      setEditModalOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </GlassButton>
                  <GlassButton variant="danger" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </StaggerItem>

      {/* Create/Edit Modal */}
      <AppleModal
        isOpen={createModalOpen || editModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setEditModalOpen(false);
          setSelectedBenefit(null);
        }}
        title={editModalOpen ? 'Edit Benefit' : 'Create New Benefit'}
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Benefit Name
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="e.g., Free Coffee"
                defaultValue={selectedBenefit?.name}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Category
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black">
                <option value="beverages">Beverages</option>
                <option value="food">Food</option>
                <option value="services">Services</option>
                <option value="discounts">Discounts</option>
                <option value="special">Special</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Description
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              rows={3}
              placeholder="Describe this benefit..."
              defaultValue={selectedBenefit?.description}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Credit Cost
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="5"
                defaultValue={selectedBenefit?.creditCost}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Monetary Value
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="$10.00"
                defaultValue={selectedBenefit?.value}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Max per Customer
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="Unlimited"
                defaultValue={selectedBenefit?.maxPerCustomer}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Upload Image
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer">
              <Image className="w-12 h-12 text-black mx-auto mb-2" />
              <p className="text-sm text-black">Drop image here or click to upload</p>
              <p className="text-xs text-black mt-1">PNG, JPG up to 2MB</p>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="active"
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              defaultChecked={selectedBenefit?.active ?? true}
            />
            <label htmlFor="active" className="ml-2 text-sm text-black">
              Active (available for redemption)
            </label>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              onClick={() => {
                setCreateModalOpen(false);
                setEditModalOpen(false);
                setSelectedBenefit(null);
              }}
              className="px-4 py-2 text-black border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              {editModalOpen ? 'Save Changes' : 'Create Benefit'}
            </button>
          </div>
        </div>
      </AppleModal>
    </StaggerContainer>
  );
}