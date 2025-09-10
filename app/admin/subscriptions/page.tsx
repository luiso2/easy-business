'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { GlassSkeleton } from '@/components/animations/LoadingStates';
import { AppleModal } from '@/components/ui/AppleModal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import { 
  CreditCard, 
  Users, 
  TrendingUp, 
  Calendar,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Edit,
  Plus,
  X
} from 'lucide-react';

interface Subscription {
  id: string;
  customer: string;
  customerId: string;
  plan: string;
  planId: string;
  amount: number;
  currency: string;
  status: 'active' | 'cancelled' | 'pending' | 'expired';
  startDate: string;
  nextBilling: string;
  credits?: number;
}

export default function SubscriptionsPage() {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  
  const [newSubscription, setNewSubscription] = useState({
    customerId: '',
    planId: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  const [editingSubscription, setEditingSubscription] = useState<Partial<Subscription>>({});

  // Mock data - replace with API calls
  const plans = [
    { id: '1', name: 'Basic', price: 29, credits: 10 },
    { id: '2', name: 'Pro', price: 59, credits: 30 },
    { id: '3', name: 'Premium', price: 99, credits: 50 },
    { id: '4', name: 'Enterprise', price: 199, credits: 100 },
  ];

  const customers = [
    { id: '1', name: 'John Doe', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
    { id: '4', name: 'Alice Brown', email: 'alice@example.com' },
    { id: '5', name: 'Charlie Wilson', email: 'charlie@example.com' },
  ];

  // Stats
  const stats = [
    { label: 'Active Subscriptions', value: subscriptions.filter(s => s.status === 'active').length.toString(), change: '+12%', icon: CreditCard, color: 'text-green-400' },
    { label: 'Monthly Revenue', value: `$${subscriptions.filter(s => s.status === 'active').reduce((sum, s) => sum + s.amount, 0).toLocaleString()}`, change: '+8%', icon: TrendingUp, color: 'text-blue-400' },
    { label: 'New Subscribers', value: '56', change: '+23%', icon: Users, color: 'text-purple-400' },
    { label: 'Retention Rate', value: '94.2%', change: '+2%', icon: RefreshCw, color: 'text-cyan-400' },
  ];

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setSubscriptions([
        { id: '1', customer: 'John Doe', customerId: '1', plan: 'Premium', planId: '3', amount: 99, currency: 'USD', status: 'active', startDate: '2024-01-15', nextBilling: '2024-02-15', credits: 50 },
        { id: '2', customer: 'Jane Smith', customerId: '2', plan: 'Basic', planId: '1', amount: 29, currency: 'USD', status: 'active', startDate: '2024-01-10', nextBilling: '2024-02-10', credits: 10 },
        { id: '3', customer: 'Bob Johnson', customerId: '3', plan: 'Pro', planId: '2', amount: 59, currency: 'USD', status: 'active', startDate: '2024-01-20', nextBilling: '2024-02-20', credits: 30 },
        { id: '4', customer: 'Alice Brown', customerId: '4', plan: 'Premium', planId: '3', amount: 99, currency: 'USD', status: 'cancelled', startDate: '2023-12-01', nextBilling: '-', credits: 0 },
        { id: '5', customer: 'Charlie Wilson', customerId: '5', plan: 'Basic', planId: '1', amount: 29, currency: 'USD', status: 'active', startDate: '2024-01-25', nextBilling: '2024-02-25', credits: 10 },
      ]);
      setLoading(false);
    }, 1000);
  };

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const customer = customers.find(c => c.id === newSubscription.customerId);
    const plan = plans.find(p => p.id === newSubscription.planId);
    
    if (!customer || !plan) {
      toast.error('Please select a customer and plan');
      return;
    }

    const subscription: Subscription = {
      id: Date.now().toString(),
      customer: customer.name,
      customerId: customer.id,
      plan: plan.name,
      planId: plan.id,
      amount: plan.price,
      currency: 'USD',
      status: 'active',
      startDate: newSubscription.startDate,
      nextBilling: new Date(new Date(newSubscription.startDate).setMonth(new Date(newSubscription.startDate).getMonth() + 1)).toISOString().split('T')[0],
      credits: plan.credits
    };

    setSubscriptions([...subscriptions, subscription]);
    toast.success('Subscription created successfully');
    setShowCreateModal(false);
    setNewSubscription({ customerId: '', planId: '', startDate: new Date().toISOString().split('T')[0] });
  };

  const handleEditSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSubscription) return;

    const updatedSubscriptions = subscriptions.map(sub => 
      sub.id === selectedSubscription.id 
        ? { ...sub, ...editingSubscription }
        : sub
    );

    setSubscriptions(updatedSubscriptions);
    toast.success('Subscription updated successfully');
    setShowEditModal(false);
    setSelectedSubscription(null);
    setEditingSubscription({});
  };

  const handleExport = () => {
    const csvContent = [
      ['Customer', 'Plan', 'Amount', 'Status', 'Start Date', 'Next Billing', 'Credits'],
      ...subscriptions.map(s => [
        s.customer,
        s.plan,
        `$${s.amount}`,
        s.status,
        s.startDate,
        s.nextBilling,
        s.credits?.toString() || '0'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscriptions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Subscriptions exported successfully');
  };

  const filteredSubscriptions = subscriptions.filter(sub =>
    sub.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.plan.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Subscriptions</h1>
            <p className="text-black mt-1">Manage all your customer subscriptions</p>
          </div>
          <div className="flex gap-2">
            <GlassButton variant="default" size="md" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </GlassButton>
            <GlassButton variant="primary" size="md" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Subscription
            </GlassButton>
          </div>
        </div>
      </StaggerItem>

      {/* Stats */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <GlassCard key={index} variant="frosted" className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-black text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-black mt-1">{stat.value}</p>
                  <p className="text-green-400 text-sm mt-2">{stat.change}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </GlassCard>
          ))}
        </div>
      </StaggerItem>

      {/* Filters */}
      <StaggerItem>
        <GlassCard variant="default" className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search subscriptions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <GlassButton variant="default" size="md">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </GlassButton>
              <GlassButton variant="default" size="md">
                <Calendar className="w-4 h-4 mr-2" />
                Date
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Table */}
      <StaggerItem>
        <GlassCard variant="liquid" className="overflow-hidden">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-black mb-4">Recent Subscriptions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-t border-gray-200">
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Plan</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Credits</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Next Billing</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-black">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8">
                      <div className="space-y-3">
                        <GlassSkeleton height={40} />
                        <GlassSkeleton height={40} />
                        <GlassSkeleton height={40} />
                      </div>
                    </td>
                  </tr>
                ) : filteredSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-black">
                      No subscriptions found
                    </td>
                  </tr>
                ) : (
                  filteredSubscriptions.map((subscription) => (
                    <tr key={subscription.id} className="border-t border-gray-200 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-black">{subscription.customer}</td>
                      <td className="px-6 py-4 text-black">{subscription.plan}</td>
                      <td className="px-6 py-4 text-black">${subscription.amount}/month</td>
                      <td className="px-6 py-4">
                        <Badge variant={
                          subscription.status === 'active' ? 'success' : 
                          subscription.status === 'cancelled' ? 'danger' :
                          subscription.status === 'pending' ? 'warning' : 'secondary'
                        }>
                          {subscription.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-black">{subscription.credits || 0}</td>
                      <td className="px-6 py-4 text-black">{subscription.nextBilling}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              setSelectedSubscription(subscription);
                              setShowViewModal(true);
                            }}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedSubscription(subscription);
                              setEditingSubscription(subscription);
                              setShowEditModal(true);
                            }}
                            className="text-black hover:text-gray-700"
                          >
                            <Edit size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Create Subscription Modal */}
      <AppleModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Subscription"
        size="md"
      >
        <p className="text-sm text-gray-600 mb-6">Add a new subscription for a customer</p>
        <form onSubmit={handleCreateSubscription} className="space-y-5">
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Customer
            </label>
            <select
              value={newSubscription.customerId}
              onChange={(e) => setNewSubscription({ ...newSubscription, customerId: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              required
            >
              <option value="">Select a customer</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Plan
            </label>
            <select
              value={newSubscription.planId}
              onChange={(e) => setNewSubscription({ ...newSubscription, planId: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              required
            >
              <option value="">Select a plan</option>
              {plans.map(plan => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} - ${plan.price}/month ({plan.credits} credits)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={newSubscription.startDate}
              onChange={(e) => setNewSubscription({ ...newSubscription, startDate: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Subscription
            </button>
          </div>
        </form>
      </AppleModal>

      {/* View Subscription Modal */}
      <AppleModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedSubscription(null);
        }}
        title="Subscription Details"
        size="md"
      >
        {selectedSubscription && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-black font-medium">Customer</p>
                <p className="text-black">{selectedSubscription.customer}</p>
              </div>
              <div>
                <p className="text-sm text-black font-medium">Plan</p>
                <p className="text-black">{selectedSubscription.plan}</p>
              </div>
              <div>
                <p className="text-sm text-black font-medium">Amount</p>
                <p className="text-black">${selectedSubscription.amount}/month</p>
              </div>
              <div>
                <p className="text-sm text-black font-medium">Status</p>
                <Badge variant={
                  selectedSubscription.status === 'active' ? 'success' : 
                  selectedSubscription.status === 'cancelled' ? 'danger' :
                  selectedSubscription.status === 'pending' ? 'warning' : 'secondary'
                }>
                  {selectedSubscription.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-black font-medium">Credits</p>
                <p className="text-black">{selectedSubscription.credits || 0}</p>
              </div>
              <div>
                <p className="text-sm text-black font-medium">Start Date</p>
                <p className="text-black">{selectedSubscription.startDate}</p>
              </div>
              <div>
                <p className="text-sm text-black font-medium">Next Billing</p>
                <p className="text-black">{selectedSubscription.nextBilling}</p>
              </div>
            </div>
            <div className="flex justify-end pt-6">
              <button 
                onClick={() => setShowViewModal(false)}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </AppleModal>

      {/* Edit Subscription Modal */}
      <AppleModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedSubscription(null);
          setEditingSubscription({});
        }}
        title="Edit Subscription"
        size="md"
      >
        {selectedSubscription && (
          <form onSubmit={handleEditSubscription} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Plan
              </label>
              <select
                value={editingSubscription.planId}
                onChange={(e) => {
                  const plan = plans.find(p => p.id === e.target.value);
                  if (plan) {
                    setEditingSubscription({
                      ...editingSubscription,
                      planId: plan.id,
                      plan: plan.name,
                      amount: plan.price,
                      credits: plan.credits
                    });
                  }
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              >
                {plans.map(plan => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} - ${plan.price}/month ({plan.credits} credits)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Status
              </label>
              <select
                value={editingSubscription.status}
                onChange={(e) => setEditingSubscription({ ...editingSubscription, status: e.target.value as Subscription['status'] })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-900 bg-white focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
                <option value="pending">Pending</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedSubscription(null);
                  setEditingSubscription({});
                }}
                className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </AppleModal>
    </StaggerContainer>
  );
}