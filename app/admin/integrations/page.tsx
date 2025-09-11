'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { AppleModal } from '@/components/ui/AppleModal';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Link2, 
  CreditCard, 
  ShoppingBag,
  Package,
  Settings,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Key,
  RefreshCw,
  TestTube,
  Globe,
  Zap,
  Shield,
  Activity
} from 'lucide-react';

export default function IntegrationsPage() {
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<any>({});

  const integrations = [
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Payment processing and subscription management',
      icon: CreditCard,
      color: 'from-purple-500 to-indigo-600',
      status: 'connected',
      category: 'Payments',
      features: [
        'Subscription billing',
        'One-time payments',
        'Automated invoicing',
        'Payment method management'
      ],
      config: {
        secretKey: 'sk_test_••••••••••••••••',
        publishableKey: 'pk_test_••••••••••••••••',
        webhookSecret: 'whsec_••••••••••••••••'
      },
      stats: {
        lastSync: '2 minutes ago',
        totalProcessed: '$125,430',
        activeSubscriptions: 342
      }
    },
    {
      id: 'shopify',
      name: 'Shopify',
      description: 'E-commerce platform integration for coupons and products',
      icon: ShoppingBag,
      color: 'from-green-500 to-emerald-600',
      status: 'connected',
      category: 'E-commerce',
      features: [
        'Automatic coupon creation',
        'Product sync',
        'Order tracking',
        'Customer data sync'
      ],
      config: {
        domain: 'mystore.myshopify.com',
        accessToken: 'shpat_••••••••••••••••',
        apiVersion: '2024-01'
      },
      stats: {
        lastSync: '1 hour ago',
        couponsCreated: 156,
        productssynced: 1234
      }
    },
    {
      id: 'woocommerce',
      name: 'WooCommerce',
      description: 'WordPress e-commerce integration',
      icon: Package,
      color: 'from-purple-500 to-pink-600',
      status: 'disconnected',
      category: 'E-commerce',
      features: [
        'REST API integration',
        'Coupon management',
        'Customer sync',
        'Order webhooks'
      ],
      config: {
        url: '',
        consumerKey: '',
        consumerSecret: ''
      },
      stats: null
    },
    {
      id: 'mailchimp',
      name: 'Mailchimp',
      description: 'Email marketing and automation',
      icon: Zap,
      color: 'from-yellow-500 to-orange-600',
      status: 'disconnected',
      category: 'Marketing',
      features: [
        'Email campaigns',
        'Audience segmentation',
        'Marketing automation',
        'Analytics tracking'
      ],
      config: {
        apiKey: '',
        listId: ''
      },
      stats: null
    },
    {
      id: 'twilio',
      name: 'Twilio',
      description: 'SMS notifications and communications',
      icon: Activity,
      color: 'from-red-500 to-rose-600',
      status: 'disconnected',
      category: 'Communications',
      features: [
        'SMS notifications',
        'WhatsApp messaging',
        'Voice calls',
        'Two-factor authentication'
      ],
      config: {
        accountSid: '',
        authToken: '',
        phoneNumber: ''
      },
      stats: null
    },
    {
      id: 'zapier',
      name: 'Zapier',
      description: 'Connect with 5000+ apps and automate workflows',
      icon: Globe,
      color: 'from-orange-500 to-amber-600',
      status: 'available',
      category: 'Automation',
      features: [
        'Workflow automation',
        'Multi-app integration',
        'Custom triggers',
        'Data synchronization'
      ],
      config: null,
      stats: null
    }
  ];

  const categories = [...new Set(integrations.map(i => i.category))];

  const handleTestConnection = async (integration: any) => {
    setTestingConnection(true);
    setConnectionStatus({ ...connectionStatus, [integration.id]: 'testing' });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const success = integration.status === 'connected';
    setConnectionStatus({ 
      ...connectionStatus, 
      [integration.id]: success ? 'success' : 'failed' 
    });
    
    setTestingConnection(false);
    
    // Clear status after 3 seconds
    setTimeout(() => {
      setConnectionStatus({ ...connectionStatus, [integration.id]: null });
    }, 3000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected':
        return (
          <div className="flex items-center text-green-600">
            <CheckCircle className="w-4 h-4 mr-1" />
            <span className="text-sm font-medium">Connected</span>
          </div>
        );
      case 'disconnected':
        return (
          <div className="flex items-center text-black">
            <XCircle className="w-4 h-4 mr-1" />
            <span className="text-sm font-medium">Not Connected</span>
          </div>
        );
      case 'available':
        return (
          <div className="flex items-center text-blue-600">
            <AlertCircle className="w-4 h-4 mr-1" />
            <span className="text-sm font-medium">Available</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Integrations</h1>
            <p className="text-black mt-1">Connect your favorite tools and services</p>
          </div>
          <div className="flex gap-2">
            <GlassButton variant="default" size="md">
              <Globe className="w-4 h-4 mr-2" />
              Browse Marketplace
            </GlassButton>
            <GlassButton variant="primary" size="md">
              <Zap className="w-4 h-4 mr-2" />
              API Documentation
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
                <p className="text-black text-sm">Active Integrations</p>
                <p className="text-2xl font-bold text-black mt-1">
                  {integrations.filter(i => i.status === 'connected').length}
                </p>
              </div>
              <Link2 className="w-8 h-8 text-green-500" />
            </div>
          </GlassCard>

          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Available</p>
                <p className="text-2xl font-bold text-black mt-1">
                  {integrations.filter(i => i.status !== 'connected').length}
                </p>
              </div>
              <Package className="w-8 h-8 text-blue-500" />
            </div>
          </GlassCard>

          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">API Calls Today</p>
                <p className="text-2xl font-bold text-black mt-1">12.5K</p>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
          </GlassCard>

          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Last Sync</p>
                <p className="text-xl font-bold text-black mt-1">2 min ago</p>
              </div>
              <RefreshCw className="w-8 h-8 text-indigo-500" />
            </div>
          </GlassCard>
        </div>
      </StaggerItem>

      {/* Integrations Grid */}
      <StaggerItem>
        {categories.map(category => (
          <div key={category} className="mb-8">
            <h2 className="text-lg font-semibold text-black mb-4">{category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {integrations
                .filter(i => i.category === category)
                .map(integration => (
                  <div
                    key={integration.id}
                    onClick={() => {
                      setSelectedIntegration(integration);
                      setConfigModalOpen(true);
                    }}
                    className="cursor-pointer"
                  >
                    <GlassCard 
                      variant="liquid"
                      className="p-6 hover:scale-105 transition-transform"
                    >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${integration.color} flex items-center justify-center`}>
                        <integration.icon className="w-6 h-6 text-white" />
                      </div>
                      {getStatusBadge(integration.status)}
                    </div>

                    <h3 className="font-semibold text-black mb-2">{integration.name}</h3>
                    <p className="text-sm text-black mb-4">{integration.description}</p>

                    {integration.stats && (
                      <div className="space-y-1 mb-4 pt-3 border-t">
                        {integration.stats.lastSync && (
                          <div className="flex justify-between text-xs">
                            <span className="text-black">Last sync:</span>
                            <span className="text-black">{integration.stats.lastSync}</span>
                          </div>
                        )}
                        {Object.entries(integration.stats)
                          .filter(([key]) => key !== 'lastSync')
                          .slice(0, 2)
                          .map(([key, value]) => (
                            <div key={key} className="flex justify-between text-xs">
                              <span className="text-black capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:
                              </span>
                              <span className="text-black font-medium">{value as string}</span>
                            </div>
                          ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      {integration.status === 'connected' ? (
                        <>
                          <GlassButton variant="default" size="sm" fullWidth>
                            <Settings className="w-4 h-4 mr-1" />
                            Configure
                          </GlassButton>
                          <div onClick={(e) => e.stopPropagation()}>
                            <GlassButton 
                              variant="default" 
                              size="sm"
                              onClick={() => {
                                handleTestConnection(integration);
                              }}
                            >
                            {connectionStatus[integration.id] === 'testing' ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : connectionStatus[integration.id] === 'success' ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : connectionStatus[integration.id] === 'failed' ? (
                              <XCircle className="w-4 h-4 text-red-600" />
                            ) : (
                              <TestTube className="w-4 h-4" />
                            )}
                          </GlassButton>
                          </div>
                        </>
                      ) : (
                        <GlassButton variant="primary" size="sm" fullWidth>
                          <Link2 className="w-4 h-4 mr-1" />
                          Connect
                        </GlassButton>
                      )}
                    </div>
                  </GlassCard>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </StaggerItem>

      {/* Configuration Modal */}
      <AppleModal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        title={`Configure ${selectedIntegration?.name}`}
        size="lg"
      >
        {selectedIntegration && (
          <div className="space-y-6">
            {/* Integration Header */}
            <div className="flex items-center gap-4 pb-4 border-b">
              <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${selectedIntegration.color} flex items-center justify-center`}>
                <selectedIntegration.icon className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-black">{selectedIntegration.name}</h3>
                <p className="text-sm text-black">{selectedIntegration.description}</p>
              </div>
              {getStatusBadge(selectedIntegration.status)}
            </div>

            {/* Features */}
            <div>
              <h4 className="font-medium text-black mb-3">Features</h4>
              <div className="grid grid-cols-2 gap-2">
                {selectedIntegration.features.map((feature: string, index: number) => (
                  <div key={index} className="flex items-center text-sm text-black">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {/* Configuration Fields */}
            {selectedIntegration.config && (
              <div>
                <h4 className="font-medium text-black mb-3">Configuration</h4>
                <div className="space-y-4">
                  {Object.entries(selectedIntegration.config).map(([key, value]) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-black mb-2 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <div className="relative">
                        <input
                          type={key.toLowerCase().includes('secret') || key.toLowerCase().includes('token') ? 'password' : 'text'}
                          className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400 pr-10"
                          placeholder={`Enter ${key.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}`}
                          defaultValue={value as string}
                        />
                        {key.toLowerCase().includes('key') && (
                          <Key className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documentation Link */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-black">
                    Need help? Check our integration guide for {selectedIntegration.name}.
                  </p>
                  <a href="#" className="text-sm text-blue-600 hover:underline mt-1 inline-flex items-center">
                    View Documentation
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <GlassButton
                variant="default"
                onClick={() => setConfigModalOpen(false)}
              >
                Cancel
              </GlassButton>
              {selectedIntegration.status === 'connected' ? (
                <>
                  <GlassButton variant="danger">
                    Disconnect
                  </GlassButton>
                  <GlassButton variant="primary">
                    Save Changes
                  </GlassButton>
                </>
              ) : (
                <GlassButton variant="primary">
                  Connect {selectedIntegration.name}
                </GlassButton>
              )}
            </div>
          </div>
        )}
      </AppleModal>
    </StaggerContainer>
  );
}