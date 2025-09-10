'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { AppleModal } from '@/components/ui/AppleModal';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Mail, 
  Send, 
  Settings, 
  FileText,
  Eye,
  Code,
  Save,
  TestTube,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  Zap
} from 'lucide-react';

export default function EmailPage() {
  const [activeTab, setActiveTab] = useState('templates');
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const emailTemplates = [
    {
      id: 1,
      name: 'Welcome Email',
      subject: 'Welcome to {{businessName}}!',
      description: 'Sent when a new customer subscribes',
      lastModified: '2024-01-15',
      status: 'active',
      sentCount: 245
    },
    {
      id: 2,
      name: 'Credit Renewal',
      subject: 'Your monthly credits have been renewed!',
      description: 'Sent when credits are renewed each month',
      lastModified: '2024-01-10',
      status: 'active',
      sentCount: 1234
    },
    {
      id: 3,
      name: 'Redemption Confirmation',
      subject: 'Your redemption code: {{redemptionCode}}',
      description: 'Sent after successful benefit redemption',
      lastModified: '2024-01-08',
      status: 'active',
      sentCount: 567
    },
    {
      id: 4,
      name: 'Low Credits Alert',
      subject: 'You have {{creditsBalance}} credits remaining',
      description: 'Sent when credits balance is low',
      lastModified: '2024-01-05',
      status: 'draft',
      sentCount: 0
    }
  ];

  const emailStats = [
    { label: 'Emails Sent Today', value: '124', icon: Send, color: 'text-blue-500' },
    { label: 'Open Rate', value: '68%', icon: Eye, color: 'text-green-500' },
    { label: 'Click Rate', value: '24%', icon: Zap, color: 'text-purple-500' },
    { label: 'Bounce Rate', value: '2.1%', icon: AlertCircle, color: 'text-yellow-500' }
  ];

  const handleSendTest = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setTestModalOpen(false);
    }, 2000);
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black">Email Management</h1>
            <p className="text-black mt-1">Configure email templates and SMTP settings</p>
          </div>
          <GlassButton variant="primary" size="md">
            <Settings className="w-4 h-4 mr-2" />
            SMTP Settings
          </GlassButton>
        </div>
      </StaggerItem>

      {/* Stats */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {emailStats.map((stat, index) => (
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

      {/* Tabs */}
      <StaggerItem>
        <div className="flex gap-2">
          <GlassButton
            variant={activeTab === 'templates' ? 'primary' : 'default'}
            onClick={() => setActiveTab('templates')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Templates
          </GlassButton>
          <GlassButton
            variant={activeTab === 'campaigns' ? 'primary' : 'default'}
            onClick={() => setActiveTab('campaigns')}
          >
            <Send className="w-4 h-4 mr-2" />
            Campaigns
          </GlassButton>
          <GlassButton
            variant={activeTab === 'automation' ? 'primary' : 'default'}
            onClick={() => setActiveTab('automation')}
          >
            <Zap className="w-4 h-4 mr-2" />
            Automation
          </GlassButton>
        </div>
      </StaggerItem>

      {/* Content */}
      <StaggerItem>
        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {emailTemplates.map((template) => (
              <GlassCard key={template.id} variant="liquid" className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-black">{template.name}</h3>
                    <p className="text-black text-sm mt-1">{template.description}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    template.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {template.status}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <p className="text-xs text-black mb-1">Subject Line:</p>
                  <p className="text-sm text-black font-mono">{template.subject}</p>
                </div>

                <div className="flex items-center justify-between text-sm text-black mb-4">
                  <span className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {template.lastModified}
                  </span>
                  <span className="flex items-center">
                    <Send className="w-4 h-4 mr-1" />
                    {template.sentCount} sent
                  </span>
                </div>

                <div className="flex gap-2">
                  <GlassButton 
                    variant="default" 
                    size="sm" 
                    fullWidth
                    onClick={() => {
                      setSelectedTemplate(template);
                      setPreviewModalOpen(true);
                    }}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </GlassButton>
                  <GlassButton variant="default" size="sm" fullWidth>
                    <Code className="w-4 h-4 mr-1" />
                    Edit
                  </GlassButton>
                  <GlassButton 
                    variant="primary" 
                    size="sm"
                    onClick={() => {
                      setSelectedTemplate(template);
                      setTestModalOpen(true);
                    }}
                  >
                    <TestTube className="w-4 h-4" />
                  </GlassButton>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {activeTab === 'campaigns' && (
          <GlassCard variant="liquid" className="p-8">
            <div className="text-center">
              <Send className="w-16 h-16 text-black mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-black mb-2">Email Campaigns</h3>
              <p className="text-black mb-6">
                Create and manage email campaigns to engage your subscribers
              </p>
              <GlassButton variant="primary">
                Create New Campaign
              </GlassButton>
            </div>
          </GlassCard>
        )}

        {activeTab === 'automation' && (
          <div className="space-y-4">
            <GlassCard variant="liquid" className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-black">Welcome Series</h3>
                  <p className="text-black text-sm mt-1">
                    3 emails sent over 7 days to new subscribers
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-black">
                    <Users className="w-4 h-4 inline mr-1" />
                    1,234 enrolled
                  </span>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    <span className="text-sm text-green-600">Active</span>
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="liquid" className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-black">Credit Reminder</h3>
                  <p className="text-black text-sm mt-1">
                    Sent when customer has unused credits before renewal
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-black">
                    <Users className="w-4 h-4 inline mr-1" />
                    567 enrolled
                  </span>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    <span className="text-sm text-green-600">Active</span>
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard variant="liquid" className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-black">Re-engagement Campaign</h3>
                  <p className="text-black text-sm mt-1">
                    Target inactive customers after 30 days
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-black">
                    <Users className="w-4 h-4 inline mr-1" />
                    89 enrolled
                  </span>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                    <span className="text-sm text-yellow-600">Paused</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </StaggerItem>

      {/* Test Email Modal */}
      <AppleModal
        isOpen={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        title="Send Test Email"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Template
            </label>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="font-medium text-black">{selectedTemplate?.name}</p>
              <p className="text-sm text-black">{selectedTemplate?.subject}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Send Test To
            </label>
            <input
              type="email"
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-black placeholder-gray-400 focus:outline-none focus:border-blue-400"
              placeholder="test@example.com"
            />
          </div>

          <div className="bg-blue-50 p-3 rounded-lg flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-black">
              Test emails will use sample data and won't affect your email statistics.
            </p>
          </div>

          <div className="flex gap-2 justify-end">
            <GlassButton
              variant="default"
              onClick={() => setTestModalOpen(false)}
            >
              Cancel
            </GlassButton>
            <GlassButton
              variant="primary"
              onClick={handleSendTest}
              loading={loading}
            >
              Send Test
            </GlassButton>
          </div>
        </div>
      </AppleModal>

      {/* Preview Modal */}
      <AppleModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        title="Email Preview"
        size="lg"
      >
        <div className="space-y-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-black mb-2">Subject:</p>
            <p className="font-medium text-black">{selectedTemplate?.subject}</p>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-black mb-4">
                Welcome to Easy Business!
              </h2>
              <p className="text-black mb-4">
                Hi John,
              </p>
              <p className="text-black mb-4">
                Thank you for subscribing to our Premium Plan! You now have access to exclusive benefits and rewards.
              </p>
              <div className="bg-white p-4 rounded-lg mb-4">
                <p className="font-semibold text-black mb-2">Your subscription includes:</p>
                <ul className="list-disc list-inside text-black space-y-1">
                  <li>30 credits per month</li>
                  <li>Access to all premium benefits</li>
                  <li>Priority customer support</li>
                  <li>Exclusive member discounts</li>
                </ul>
              </div>
              <div className="text-center">
                <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium">
                  View Your Benefits
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <GlassButton
              variant="default"
              onClick={() => setPreviewModalOpen(false)}
            >
              Close
            </GlassButton>
          </div>
        </div>
      </AppleModal>
    </StaggerContainer>
  );
}