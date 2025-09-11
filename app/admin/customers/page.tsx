'use client';

import React, { useState, useEffect } from 'react';
import { Users, Mail, Calendar, CreditCard, Search, Filter, Download, CheckCircle, XCircle, Clock, DollarSign, RefreshCw, X, User, Activity, Package, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';

interface StripeSubscription {
  id: string;
  status: string;
  price: {
    product: string;
    unit_amount: number;
    recurring: {
      interval: string;
    };
  };
  current_period_end: number;
  created: number;
}

interface StripeCustomer {
  id: string;
  email: string;
  name: string | null;
  created: number;
  metadata?: Record<string, string>;
  subscriptions?: {
    data: StripeSubscription[];
  };
  currency?: string;
  balance?: number;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<StripeCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState<StripeCustomer | null>(null);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [customerPayments, setCustomerPayments] = useState<any[]>([]);

  useEffect(() => {
    fetchStripeCustomers();
  }, []);

  const fetchStripeCustomers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/stripe/customers');
      if (!response.ok) throw new Error('Failed to fetch customers');
      const data = await response.json();
      
      // Filter only customers with paid subscriptions
      const paidCustomers = data.customers?.filter((customer: StripeCustomer) => 
        customer.subscriptions?.data && customer.subscriptions.data.length > 0
      ) || [];
      
      setCustomers(paidCustomers);
      
      // Calculate total revenue
      const revenue = paidCustomers.reduce((sum: number, customer: StripeCustomer) => {
        const customerRevenue = customer.subscriptions?.data.reduce((subSum: number, sub: StripeSubscription) => {
          return subSum + ((sub.price?.unit_amount || 0) / 100);
        }, 0) || 0;
        return sum + customerRevenue;
      }, 0);
      setTotalRevenue(revenue);
      
    } catch (error) {
      console.error('Error fetching Stripe customers:', error);
      toast.error('Failed to load Stripe customers');
      // Mock data for demonstration
      setCustomers([
        {
          id: 'cus_mock1',
          email: 'john.doe@example.com',
          name: 'John Doe',
          created: Date.now() / 1000 - 30 * 24 * 60 * 60,
          subscriptions: {
            data: [{
              id: 'sub_mock1',
              status: 'active',
              price: {
                product: 'Professional Plan',
                unit_amount: 4999,
                recurring: { interval: 'month' }
              },
              current_period_end: Date.now() / 1000 + 15 * 24 * 60 * 60,
              created: Date.now() / 1000 - 30 * 24 * 60 * 60
            }]
          }
        },
        {
          id: 'cus_mock2',
          email: 'jane.smith@company.com',
          name: 'Jane Smith',
          created: Date.now() / 1000 - 60 * 24 * 60 * 60,
          subscriptions: {
            data: [{
              id: 'sub_mock2',
              status: 'active',
              price: {
                product: 'Enterprise Plan',
                unit_amount: 9999,
                recurring: { interval: 'month' }
              },
              current_period_end: Date.now() / 1000 + 20 * 24 * 60 * 60,
              created: Date.now() / 1000 - 60 * 24 * 60 * 60
            }]
          }
        },
        {
          id: 'cus_mock3',
          email: 'mike.wilson@startup.io',
          name: 'Mike Wilson',
          created: Date.now() / 1000 - 15 * 24 * 60 * 60,
          subscriptions: {
            data: [{
              id: 'sub_mock3',
              status: 'canceled',
              price: {
                product: 'Basic Plan',
                unit_amount: 1999,
                recurring: { interval: 'month' }
              },
              current_period_end: Date.now() / 1000 - 5 * 24 * 60 * 60,
              created: Date.now() / 1000 - 15 * 24 * 60 * 60
            }]
          }
        }
      ]);
      setTotalRevenue(169.97);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerPayments = async (customerId: string) => {
    setLoadingPayments(true);
    try {
      const response = await fetch(`/api/stripe/customers/${customerId}/payments`);
      if (!response.ok) throw new Error('Failed to fetch payments');
      const data = await response.json();
      setCustomerPayments(data.payments || []);
    } catch (error) {
      console.error('Error fetching customer payments:', error);
      setCustomerPayments([]);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleCustomerClick = async (customer: StripeCustomer) => {
    setSelectedCustomer(customer);
    await fetchCustomerPayments(customer.id);
  };

  const closeModal = () => {
    setSelectedCustomer(null);
    setCustomerPayments([]);
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      (customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    
    const hasActiveSubscription = customer.subscriptions?.data.some(sub => sub.status === 'active');
    if (filterStatus === 'active') return matchesSearch && hasActiveSubscription;
    if (filterStatus === 'inactive') return matchesSearch && !hasActiveSubscription;
    
    return matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
            <CheckCircle className="w-3 h-3" />
            Active
          </span>
        );
      case 'canceled':
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-full">
            <XCircle className="w-3 h-3" />
            Canceled
          </span>
        );
      case 'past_due':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 rounded-full">
            <Clock className="w-3 h-3" />
            Past Due
          </span>
        );
      case 'trialing':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
            <Clock className="w-3 h-3" />
            Trial
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
            {status}
          </span>
        );
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const exportToCSV = () => {
    const headers = ['Customer ID', 'Name', 'Email', 'Status', 'Plan', 'Monthly Amount', 'Next Billing', 'Customer Since'];
    const rows = filteredCustomers.map(customer => {
      const subscription = customer.subscriptions?.data[0];
      return [
        customer.id,
        customer.name || 'N/A',
        customer.email,
        subscription?.status || 'No subscription',
        subscription?.price?.product || 'N/A',
        subscription?.price?.unit_amount ? formatCurrency(subscription.price.unit_amount / 100) : 'N/A',
        subscription ? formatDate(subscription.current_period_end) : 'N/A',
        formatDate(customer.created)
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stripe_customers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Customers exported successfully');
  };

  const activeCustomers = customers.filter(c => 
    c.subscriptions?.data.some(s => s.status === 'active')
  ).length;

  const monthlyRecurringRevenue = customers.reduce((sum, customer) => {
    const activeRevenue = customer.subscriptions?.data
      .filter(sub => sub.status === 'active')
      .reduce((subSum, sub) => subSum + ((sub.price?.unit_amount || 0) / 100), 0) || 0;
    return sum + activeRevenue;
  }, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Stripe Paying Customers
          </h1>
          <p className="text-gray-600">Customers with paid subscriptions from Stripe</p>
        </div>
        <button
          onClick={fetchStripeCustomers}
          className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Total Paying Customers</p>
          <p className="text-2xl font-bold text-black">{customers.length}</p>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Active Subscriptions</p>
          <p className="text-2xl font-bold text-black">{activeCustomers}</p>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Monthly Recurring Revenue</p>
          <p className="text-2xl font-bold text-black">{formatCurrency(monthlyRecurringRevenue)}</p>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Avg. Revenue per User</p>
          <p className="text-2xl font-bold text-black">
            {formatCurrency(monthlyRecurringRevenue / (activeCustomers || 1))}
          </p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="glass-card p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, email, or customer ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-black placeholder-gray-400"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-black"
            >
              <option value="all">All Customers</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
            
            <button
              onClick={exportToCSV}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Subscription
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Next Billing
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Customer Since
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Stripe ID
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || filterStatus !== 'all' 
                      ? 'No customers found matching your filters'
                      : 'No paying customers yet. Customers with active Stripe subscriptions will appear here.'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const subscription = customer.subscriptions?.data[0];
                  return (
                    <tr 
                      key={customer.id} 
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => handleCustomerClick(customer)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {(customer.name || customer.email).charAt(0).toUpperCase()}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-black">
                              {customer.name || 'No name'}
                            </div>
                            <div className="text-sm text-gray-500">{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {subscription ? (
                          <div>
                            <div className="text-sm font-medium text-black">
                              {subscription.price?.product || 'Unknown Product'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {subscription.price?.recurring?.interval || 'month'}ly
                            </div>
                            <div className="mt-1">
                              {getStatusBadge(subscription.status)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-500">No active subscription</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {subscription && subscription.price?.unit_amount && (
                          <div className="text-sm font-medium text-black">
                            {formatCurrency(subscription.price.unit_amount / 100)}
                            <span className="text-gray-500">/{subscription.price?.recurring?.interval || 'month'}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {subscription && subscription.status === 'active' ? (
                          <div className="text-sm text-black">
                            {formatDate(subscription.current_period_end)}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-black">{formatDate(customer.created)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-700">
                          {customer.id}
                        </code>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Note */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="w-5 h-5 text-blue-600 mt-0.5">
            <svg fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm text-blue-900 font-medium">Stripe Integration</p>
            <p className="text-sm text-blue-700 mt-1">
              This page displays customers who have active or past paid subscriptions through Stripe. 
              The data is fetched directly from your Stripe account.
            </p>
          </div>
        </div>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Customer Details</h2>
                  <p className="mt-1 opacity-90">{selectedCustomer.email}</p>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-100px)]">
              <div className="p-6 space-y-6">
                {/* Customer Info Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {(selectedCustomer.name || selectedCustomer.email).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {selectedCustomer.name || 'No name provided'}
                        </h3>
                        <p className="text-sm text-gray-500">{selectedCustomer.email}</p>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">Customer ID:</span>
                        <code className="text-xs bg-gray-200 px-2 py-1 rounded">{selectedCustomer.id}</code>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">Member Since:</span>
                        <span className="text-sm font-medium">{formatDate(selectedCustomer.created)}</span>
                      </div>
                      {selectedCustomer.balance && (
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">Balance:</span>
                          <span className="text-sm font-medium">{formatCurrency(selectedCustomer.balance / 100)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Subscription Info */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Active Subscriptions
                    </h4>
                    {selectedCustomer.subscriptions?.data && selectedCustomer.subscriptions.data.length > 0 ? (
                      <div className="space-y-3">
                        {selectedCustomer.subscriptions.data.map((sub) => (
                          <div key={sub.id} className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-gray-900">
                                  {sub.price?.product || 'Unknown Product'}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                  {sub.price?.unit_amount ? formatCurrency(sub.price.unit_amount / 100) : 'N/A'} / {sub.price?.recurring?.interval || 'month'}
                                </p>
                              </div>
                              <div>{getStatusBadge(sub.status)}</div>
                            </div>
                            {sub.status === 'active' && (
                              <div className="mt-3 text-sm text-gray-600">
                                <p>Next billing: {formatDate(sub.current_period_end)}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">No active subscriptions</p>
                    )}
                  </div>
                </div>

                {/* Payment History Section */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Receipt className="w-4 h-4" />
                    Recent Payments
                  </h4>
                  {loadingPayments ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : customerPayments.length > 0 ? (
                    <div className="bg-gray-50 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Amount</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Description</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {customerPayments.map((payment: any) => (
                            <tr key={payment.id}>
                              <td className="px-4 py-2 text-sm text-gray-900">
                                {formatDate(payment.created)}
                              </td>
                              <td className="px-4 py-2 text-sm font-medium text-gray-900">
                                {formatCurrency(payment.amount / 100)}
                              </td>
                              <td className="px-4 py-2 text-sm">
                                {payment.status === 'succeeded' ? (
                                  <span className="text-green-600">Paid</span>
                                ) : (
                                  <span className="text-red-600">{payment.status}</span>
                                )}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-600">
                                {payment.description || 'Subscription payment'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm bg-gray-50 rounded-lg p-4">No payment history available</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedCustomer.email);
                      toast.success('Email copied to clipboard');
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    Copy Email
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedCustomer.id);
                      toast.success('Customer ID copied to clipboard');
                    }}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                  >
                    <User className="w-4 h-4" />
                    Copy ID
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}