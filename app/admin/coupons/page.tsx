'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassModal } from '@/components/glass/GlassModal';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Ticket, 
  Plus, 
  Copy, 
  Trash2,
  Calendar,
  Percent,
  DollarSign,
  ShoppingBag,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Send,
  CreditCard
} from 'lucide-react';
import toast from 'react-hot-toast';

interface StripeCoupon {
  id: string;
  name: string | null;
  percentOff: number | null;
  amountOff: number | null;
  currency: string | null;
  duration: string;
  durationInMonths: number | null;
  maxRedemptions: number | null;
  timesRedeemed: number;
  redeemBy: number | null;
  valid: boolean;
  created: number;
  promotionCodes: Array<{
    id: string;
    code: string;
    active: boolean;
    maxRedemptions: number | null;
    timesRedeemed: number;
    expiresAt: number | null;
    minimumAmount: number | null;
  }>;
}

export default function CouponsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [coupons, setCoupons] = useState<StripeCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    value: '',
    valueType: 'percentage',
    duration: 'once',
    durationInMonths: '',
    expiresAt: '',
    usageLimit: '',
    minimumAmount: '',
    firstTimeTransaction: false,
  });

  // Fetch coupons from Stripe
  const fetchCoupons = async () => {
    try {
      setRefreshing(true);
      const response = await fetch('/api/stripe/coupons');
      if (response.ok) {
        const data = await response.json();
        setCoupons(data.coupons || []);
      } else {
        const error = await response.json();
        if (error.message?.includes('No API key')) {
          toast.error('Please configure your Stripe API key first');
        } else {
          toast.error(error.message || 'Failed to fetch coupons');
        }
      }
    } catch (error) {
      console.error('Error fetching coupons:', error);
      toast.error('Failed to load coupons from Stripe');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // Create new coupon in Stripe
  const handleCreateCoupon = async () => {
    try {
      if (!formData.code || !formData.value) {
        toast.error('Please fill in required fields');
        return;
      }

      const response = await fetch('/api/stripe/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: formData.code.toUpperCase(),
          name: formData.name || formData.code,
          value: parseFloat(formData.value),
          valueType: formData.valueType,
          duration: formData.duration,
          durationInMonths: formData.durationInMonths ? parseInt(formData.durationInMonths) : undefined,
          expiresAt: formData.expiresAt || undefined,
          usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
          minimumAmount: formData.minimumAmount ? parseFloat(formData.minimumAmount) : undefined,
          firstTimeTransaction: formData.firstTimeTransaction,
          currency: 'usd',
        }),
      });

      if (response.ok) {
        toast.success('Coupon created successfully in Stripe!');
        setModalOpen(false);
        setFormData({
          code: '',
          name: '',
          value: '',
          valueType: 'percentage',
          duration: 'once',
          durationInMonths: '',
          expiresAt: '',
          usageLimit: '',
          minimumAmount: '',
          firstTimeTransaction: false,
        });
        fetchCoupons();
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to create coupon');
      }
    } catch (error) {
      console.error('Error creating coupon:', error);
      toast.error('Failed to create coupon');
    }
  };

  // Delete coupon from Stripe
  const handleDeleteCoupon = async (couponId: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;

    try {
      const response = await fetch('/api/stripe/coupons', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ couponId }),
      });

      if (response.ok) {
        toast.success('Coupon deleted successfully');
        fetchCoupons();
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to delete coupon');
      }
    } catch (error) {
      console.error('Error deleting coupon:', error);
      toast.error('Failed to delete coupon');
    }
  };

  // Copy discount code to clipboard
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Copied ${code} to clipboard`);
  };

  // Format discount value
  const formatDiscount = (coupon: StripeCoupon) => {
    if (coupon.percentOff) {
      return `${coupon.percentOff}%`;
    } else if (coupon.amountOff) {
      return `$${(coupon.amountOff / 100).toFixed(2)} ${coupon.currency?.toUpperCase()}`;
    }
    return 'N/A';
  };

  // Get coupon status
  const getCouponStatus = (coupon: StripeCoupon) => {
    if (!coupon.valid) return 'invalid';
    if (coupon.redeemBy && new Date(coupon.redeemBy * 1000) < new Date()) return 'expired';
    if (coupon.maxRedemptions && coupon.timesRedeemed >= coupon.maxRedemptions) return 'exhausted';
    return 'active';
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'expired':
      case 'exhausted':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'invalid':
        return <XCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  // Calculate statistics
  const stats = {
    total: coupons.length,
    active: coupons.filter(c => getCouponStatus(c) === 'active').length,
    expired: coupons.filter(c => getCouponStatus(c) === 'expired' || getCouponStatus(c) === 'exhausted').length,
    totalUses: coupons.reduce((sum, c) => sum + c.timesRedeemed, 0),
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-blue-600" />
              Stripe Coupons
            </h1>
            <p className="text-black mt-1">Manage discount codes directly in your Stripe account</p>
          </div>
          <div className="flex gap-3">
            <GlassButton 
              variant="secondary" 
              size="md"
              onClick={fetchCoupons}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </GlassButton>
            <GlassButton 
              variant="primary" 
              size="md"
              onClick={() => setModalOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Coupon
            </GlassButton>
          </div>
        </div>
      </StaggerItem>

      {/* Stats */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Total Coupons</p>
                <p className="text-2xl font-bold text-black mt-1">{stats.total}</p>
              </div>
              <Ticket className="w-8 h-8 text-blue-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Active</p>
                <p className="text-2xl font-bold text-black mt-1">{stats.active}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Total Uses</p>
                <p className="text-2xl font-bold text-black mt-1">{stats.totalUses}</p>
              </div>
              <ShoppingBag className="w-8 h-8 text-purple-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Expired</p>
                <p className="text-2xl font-bold text-black mt-1">{stats.expired}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
          </GlassCard>
        </div>
      </StaggerItem>

      {/* Coupons List */}
      <StaggerItem>
        <GlassCard variant="liquid" className="overflow-hidden">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-black mb-4">Discount Codes</h2>
          </div>
          
          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-3" />
              <p className="text-gray-600">Loading coupons from Stripe...</p>
            </div>
          ) : coupons.length === 0 ? (
            <div className="p-12 text-center">
              <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No coupons found</p>
              <p className="text-sm text-gray-500 mt-2">Create your first coupon to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Code</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Discount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Usage</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Expires</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white/30 divide-y divide-gray-200">
                  {coupons.map((coupon) => {
                    const status = getCouponStatus(coupon);
                    const codes = coupon.promotionCodes || [];
                    
                    return (
                      <tr key={coupon.id} className="hover:bg-white/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            {codes.length > 0 ? (
                              codes.map(code => (
                                <div key={code.id} className="flex items-center">
                                  <span className="text-sm font-medium text-black">{code.code}</span>
                                  <button
                                    onClick={() => handleCopyCode(code.code)}
                                    className="ml-2 text-gray-400 hover:text-gray-600"
                                  >
                                    <Copy className="w-4 h-4" />
                                  </button>
                                </div>
                              ))
                            ) : (
                              <span className="text-sm text-gray-500">{coupon.name || coupon.id}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {coupon.percentOff ? (
                              <>
                                <Percent className="w-4 h-4 text-green-500 mr-1" />
                                <span className="text-sm text-black">{formatDiscount(coupon)}</span>
                              </>
                            ) : (
                              <>
                                <DollarSign className="w-4 h-4 text-green-500 mr-1" />
                                <span className="text-sm text-black">{formatDiscount(coupon)}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-black capitalize">
                            {coupon.duration}
                            {coupon.durationInMonths ? ` (${coupon.durationInMonths} months)` : ''}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(status)}
                            <span className="text-sm text-black capitalize">{status}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-black">
                            {coupon.timesRedeemed} / {coupon.maxRedemptions || '∞'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-black">
                            {coupon.redeemBy ? new Date(coupon.redeemBy * 1000).toLocaleDateString() : 'Never'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleDeleteCoupon(coupon.id)}
                            className="text-red-600 hover:text-red-900 ml-3"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      </StaggerItem>

      {/* Create Coupon Modal */}
      <GlassModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Stripe Coupon"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Coupon Code *
              </label>
              <input
                type="text"
                placeholder="e.g., SAVE20"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Summer Sale"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Discount Type *
              </label>
              <select
                value={formData.valueType}
                onChange={(e) => setFormData({ ...formData, valueType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount (USD)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Value *
              </label>
              <input
                type="number"
                placeholder={formData.valueType === 'percentage' ? '20' : '10.00'}
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Duration
              </label>
              <select
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              >
                <option value="once">Once</option>
                <option value="forever">Forever</option>
                <option value="repeating">Repeating</option>
              </select>
            </div>

            {formData.duration === 'repeating' && (
              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Duration (Months)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 3"
                  value={formData.durationInMonths}
                  onChange={(e) => setFormData({ ...formData, durationInMonths: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-1">
              Minimum Purchase Amount (USD)
            </label>
            <input
              type="number"
              placeholder="e.g., 50.00"
              value={formData.minimumAmount}
              onChange={(e) => setFormData({ ...formData, minimumAmount: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Max Uses
              </label>
              <input
                type="number"
                placeholder="Unlimited"
                value={formData.usageLimit}
                onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-1">
                Expires On
              </label>
              <input
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-black"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.firstTimeTransaction}
                onChange={(e) => setFormData({ ...formData, firstTimeTransaction: e.target.checked })}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-black">First-time customers only</span>
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <GlassButton
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              onClick={handleCreateCoupon}
            >
              <Send className="w-4 h-4 mr-2" />
              Create in Stripe
            </GlassButton>
          </div>
        </div>
      </GlassModal>
    </StaggerContainer>
  );
}