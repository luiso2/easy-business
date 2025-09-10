'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Settings, 
  Store, 
  Palette, 
  Mail,
  Key,
  Globe,
  Shield,
  Save,
  Upload,
  Link2,
  CreditCard,
  ShoppingBag
} from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'general', label: 'General', icon: Store },
    { id: 'branding', label: 'Branding', icon: Palette },
    { id: 'integrations', label: 'Integrations', icon: Link2 },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <StaggerContainer className="space-y-6">
        {/* Header */}
        <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Settings</h1>
            <p className="text-black mt-1">Manage your business settings</p>
          </div>
          <GlassButton 
            variant="primary" 
            size="md"
            onClick={handleSave}
            loading={loading}
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </GlassButton>
        </div>
      </StaggerItem>

      {/* Tabs */}
      <StaggerItem>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <GlassButton
              key={tab.id}
              variant={activeTab === tab.id ? 'primary' : 'default'}
              size="md"
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </GlassButton>
          ))}
        </div>
      </StaggerItem>

      {/* Content */}
      <StaggerItem>
        {activeTab === 'general' && (
          <GlassCard variant="liquid" className="p-6">
            <h2 className="text-xl font-semibold text-black mb-6">General Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  defaultValue="Easy Business"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Primary Email
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  defaultValue="admin@business.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Website
                </label>
                <input
                  type="url"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  placeholder="https://your-business.com"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-black mb-2">
                  Description
                </label>
                <textarea
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  rows={4}
                  placeholder="Describe your business..."
                />
              </div>
            </div>
          </GlassCard>
        )}

        {activeTab === 'branding' && (
          <GlassCard variant="liquid" className="p-6">
            <h2 className="text-xl font-semibold text-black mb-6">Brand Customization</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Company Logo
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 bg-white rounded-lg flex items-center justify-center">
                    <Upload className="w-8 h-8 text-black" />
                  </div>
                  <GlassButton variant="default" size="sm">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </GlassButton>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Primary Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer"
                      defaultValue="#3B82F6"
                    />
                    <input
                      type="text"
                      className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                      defaultValue="#3B82F6"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Secondary Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer"
                      defaultValue="#1E40AF"
                    />
                    <input
                      type="text"
                      className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                      defaultValue="#1E40AF"
                    />
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        )}

        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <GlassCard variant="liquid" className="p-6">
              <div className="flex items-center mb-4">
                <CreditCard className="w-6 h-6 text-blue-400 mr-3" />
                <h2 className="text-xl font-semibold text-black">Stripe</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Secret Key
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    placeholder="sk_test_..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Publishable Key
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    placeholder="pk_test_..."
                  />
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="liquid" className="p-6">
              <div className="flex items-center mb-4">
                <ShoppingBag className="w-6 h-6 text-green-400 mr-3" />
                <h2 className="text-xl font-semibold text-black">Shopify</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Store Domain
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    placeholder="my-store.myshopify.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Access Token
                  </label>
                  <input
                    type="password"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    placeholder="shpat_..."
                  />
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {activeTab === 'email' && (
          <GlassCard variant="liquid" className="p-6">
            <h2 className="text-xl font-semibold text-black mb-6">SMTP Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Host SMTP
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  placeholder="smtp.gmail.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Port
                </label>
                <input
                  type="number"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  placeholder="587"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Username
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  placeholder="your-email@gmail.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Password
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  placeholder="••••••••"
                />
              </div>
              <div className="md:col-span-2">
                <GlassButton variant="default" size="sm">
                  Send Test Email
                </GlassButton>
              </div>
            </div>
          </GlassCard>
        )}

        {activeTab === 'security' && (
          <GlassCard variant="liquid" className="p-6">
            <h2 className="text-xl font-semibold text-black mb-6">Security</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Change Password
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="password"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    placeholder="Current password"
                  />
                  <input
                    type="password"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    placeholder="New password"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-black mb-4">
                  Two-Factor Authentication
                </label>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-black">2FA Enabled</p>
                    <p className="text-black text-sm">Protect your account with an additional code</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-400"></div>
                  </label>
                </div>
              </div>
            </div>
          </GlassCard>
        )}
      </StaggerItem>
    </StaggerContainer>
  );
}