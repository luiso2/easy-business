'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassButton } from '@/components/glass/GlassButton';
import { AppleModal } from '@/components/ui/AppleModal';
import { WidgetPreview } from '@/components/embed/WidgetPreview';
import { StaggerContainer, StaggerItem } from '@/components/animations/PageTransitions';
import { 
  Code, 
  Eye, 
  Copy, 
  Check,
  Download,
  Palette,
  Layout,
  Sparkles,
  Settings,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  Wand2,
  Package,
  Gift
} from 'lucide-react';
import toast from 'react-hot-toast';

interface Plan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  recommended?: boolean;
}

interface WidgetConfig {
  theme: 'light' | 'dark' | 'auto';
  primaryColor: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  showCurrency: boolean;
  showInterval: boolean;
  layout: 'grid' | 'list' | 'carousel';
  maxWidth: string;
  animation: boolean;
  glassEffect: boolean;
}

export default function EmbedPage() {
  // Sample data for preview
  const samplePlans: Plan[] = [
    {
      id: '0',
      name: 'Free',
      price: 0,
      currency: 'USD',
      interval: 'monthly',
      features: [
        '1 User',
        '5 GB Storage',
        'Basic Features',
        'Community Support'
      ]
    },
    {
      id: '1',
      name: 'Basic',
      price: 29,
      currency: 'USD',
      interval: 'monthly',
      features: [
        '10 Users',
        '100 GB Storage',
        'Email Support',
        'Basic Analytics'
      ]
    },
    {
      id: '2',
      name: 'Professional',
      price: 79,
      currency: 'USD',
      interval: 'monthly',
      features: [
        'Unlimited Users',
        '1 TB Storage',
        '24/7 Priority Support',
        'Advanced Analytics',
        'API Access',
        'Premium Integrations'
      ],
      recommended: true
    },
    {
      id: '3',
      name: 'Enterprise',
      price: 199,
      currency: 'USD',
      interval: 'monthly',
      features: [
        'Everything in Professional',
        'Unlimited Storage',
        'Dedicated Support',
        '99.9% SLA',
        'Full Customization',
        'Advanced Security'
      ]
    }
  ];

  const [plans, setPlans] = useState<Plan[]>(samplePlans);
  const [benefits, setBenefits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [generatingCode, setGeneratingCode] = useState(false);
  
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig>({
    theme: 'light',
    primaryColor: '#3B82F6',
    borderRadius: 'lg',
    showCurrency: true,
    showInterval: true,
    layout: 'grid',
    maxWidth: '1200px',
    animation: true,
    glassEffect: true
  });

  const [generatedHTML, setGeneratedHTML] = useState('');

  useEffect(() => {
    fetchPlansAndBenefits();
  }, []);

  const fetchPlansAndBenefits = async () => {
    try {
      // Fetch plans
      const plansRes = await fetch('/api/plans');
      if (plansRes.ok) {
        const plansData = await plansRes.json();
        if (plansData.data && plansData.data.length > 0) {
          setPlans(plansData.data);
        }
        // Si no hay planes, mantiene los de ejemplo
      }

      // Fetch benefits
      const benefitsRes = await fetch('/api/benefits');
      if (benefitsRes.ok) {
        const benefitsData = await benefitsRes.json();
        setBenefits(benefitsData.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      // Si hay error, mantiene los planes de ejemplo
    } finally {
      setLoading(false);
    }
  };

  const generateHTMLWithAI = async () => {
    setGeneratingCode(true);
    
    // Simulate AI generation with actual data
    setTimeout(() => {
      const html = `<!-- Easy Business Subscription Widget -->
<!-- Generated with AI for your business -->
<div id="ebs-widget-container"></div>
<style>
  /* Apple Glass Effect Styles */
  .ebs-widget {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    max-width: ${widgetConfig.maxWidth};
    margin: 0 auto;
    padding: 2rem;
  }
  
  .ebs-plans-grid {
    display: ${widgetConfig.layout === 'grid' ? 'grid' : 'flex'};
    ${widgetConfig.layout === 'grid' ? 'grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));' : 'flex-direction: column;'}
    gap: 1.5rem;
    ${widgetConfig.animation ? 'animation: fadeIn 0.5s ease-in;' : ''}
  }
  
  .ebs-plan-card {
    ${widgetConfig.glassEffect ? `
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.5);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    ` : `
    background: white;
    border: 1px solid #e5e7eb;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    `}
    border-radius: ${widgetConfig.borderRadius === 'none' ? '0' : widgetConfig.borderRadius === 'sm' ? '0.375rem' : widgetConfig.borderRadius === 'md' ? '0.75rem' : widgetConfig.borderRadius === 'lg' ? '1rem' : '1.5rem'};
    padding: 1.5rem;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  
  .ebs-plan-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  }
  
  .ebs-plan-card.recommended {
    border-color: ${widgetConfig.primaryColor};
    ${widgetConfig.glassEffect ? `
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1));
    ` : ''}
  }
  
  .ebs-plan-badge {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: linear-gradient(135deg, ${widgetConfig.primaryColor}, #8B5CF6);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
  }
  
  .ebs-plan-name {
    font-size: 1.5rem;
    font-weight: 700;
    color: ${widgetConfig.theme === 'dark' ? '#ffffff' : '#111827'};
    margin-bottom: 0.5rem;
  }
  
  .ebs-plan-price {
    font-size: 2.5rem;
    font-weight: 800;
    background: linear-gradient(135deg, ${widgetConfig.primaryColor}, #8B5CF6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 0.5rem;
  }
  
  .ebs-plan-interval {
    color: ${widgetConfig.theme === 'dark' ? '#9CA3AF' : '#6B7280'};
    font-size: 0.875rem;
    margin-bottom: 1.5rem;
  }
  
  .ebs-plan-features {
    list-style: none;
    padding: 0;
    margin: 0 0 1.5rem 0;
  }
  
  .ebs-plan-feature {
    display: flex;
    align-items: center;
    margin-bottom: 0.75rem;
    color: ${widgetConfig.theme === 'dark' ? '#D1D5DB' : '#4B5563'};
    font-size: 0.875rem;
  }
  
  .ebs-plan-feature::before {
    content: '✓';
    color: ${widgetConfig.primaryColor};
    font-weight: 700;
    margin-right: 0.5rem;
  }
  
  .ebs-plan-button {
    width: 100%;
    padding: 0.75rem 1.5rem;
    background: linear-gradient(135deg, ${widgetConfig.primaryColor}, #8B5CF6);
    color: white;
    border: none;
    border-radius: ${widgetConfig.borderRadius === 'none' ? '0' : widgetConfig.borderRadius === 'sm' ? '0.25rem' : widgetConfig.borderRadius === 'md' ? '0.5rem' : widgetConfig.borderRadius === 'lg' ? '0.75rem' : '1rem'};
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  
  .ebs-plan-button:hover {
    transform: scale(1.02);
    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
  }
  
  ${widgetConfig.animation ? `
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  ` : ''}
</style>
<script>
  (function() {
    const plans = ${JSON.stringify(plans.map(plan => ({
      id: plan.id,
      name: plan.name,
      price: plan.price,
      currency: plan.currency || 'USD',
      interval: plan.interval,
      features: plan.features || [],
      recommended: plan.recommended || false
    })))};
    
    const container = document.getElementById('ebs-widget-container');
    
    const widget = document.createElement('div');
    widget.className = 'ebs-widget';
    
    const grid = document.createElement('div');
    grid.className = 'ebs-plans-grid';
    
    plans.forEach(plan => {
      const card = document.createElement('div');
      card.className = 'ebs-plan-card' + (plan.recommended ? ' recommended' : '');
      
      if (plan.recommended) {
        const badge = document.createElement('div');
        badge.className = 'ebs-plan-badge';
        badge.textContent = 'Recommended';
        card.appendChild(badge);
      }
      
      const name = document.createElement('h3');
      name.className = 'ebs-plan-name';
      name.textContent = plan.name;
      card.appendChild(name);
      
      const price = document.createElement('div');
      price.className = 'ebs-plan-price';
      price.textContent = ${widgetConfig.showCurrency ? "'$' + plan.price" : "plan.price"};
      card.appendChild(price);
      
      ${widgetConfig.showInterval ? `
      const interval = document.createElement('div');
      interval.className = 'ebs-plan-interval';
      interval.textContent = '/' + (plan.interval === 'monthly' ? 'month' : 'year');
      card.appendChild(interval);
      ` : ''}
      
      const features = document.createElement('ul');
      features.className = 'ebs-plan-features';
      plan.features.forEach(feature => {
        const li = document.createElement('li');
        li.className = 'ebs-plan-feature';
        li.textContent = feature;
        features.appendChild(li);
      });
      card.appendChild(features);
      
      const button = document.createElement('button');
      button.className = 'ebs-plan-button';
      button.textContent = 'Select Plan';
      button.onclick = function() {
        // Redirect to your subscription page
        window.location.href = 'YOUR_SUBSCRIPTION_URL?plan=' + plan.id;
      };
      card.appendChild(button);
      
      grid.appendChild(card);
    });
    
    widget.appendChild(grid);
    container.appendChild(widget);
  })();
</script>`;
      
      setGeneratedHTML(html);
      setGeneratingCode(false);
      toast.success('HTML code generated with AI!');
    }, 2000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedHTML);
    setCopied(true);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadHTML = () => {
    const blob = new Blob([generatedHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subscription-widget.html';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('HTML file downloaded');
  };

  const deviceSizes = {
    desktop: 'w-full',
    tablet: 'max-w-2xl',
    mobile: 'max-w-sm'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-black flex items-center gap-2">
              <Sparkles className="w-8 h-8 text-purple-500" />
              AI HTML Generator
            </h1>
            <p className="text-black mt-1">
              Generate custom HTML code to integrate your plans on any website
            </p>
          </div>
          <div className="flex gap-3">
            <GlassButton 
              variant="default" 
              size="md"
              onClick={() => setShowCustomizeModal(true)}
            >
              <Palette className="w-4 h-4 mr-2" />
              Customize
            </GlassButton>
            <GlassButton 
              variant="primary" 
              size="md"
              onClick={generateHTMLWithAI}
              disabled={generatingCode}
            >
              {generatingCode ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Generate with AI
                </>
              )}
            </GlassButton>
          </div>
        </div>
      </StaggerItem>

      {/* Info Cards */}
      <StaggerItem>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Active Plans</p>
                <p className="text-2xl font-bold text-black mt-1">{plans.length}</p>
              </div>
              <Package className="w-8 h-8 text-blue-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Benefits</p>
                <p className="text-2xl font-bold text-black mt-1">{benefits.length}</p>
              </div>
              <Gift className="w-8 h-8 text-green-400" />
            </div>
          </GlassCard>
          
          <GlassCard variant="frosted" className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-black text-sm">Style</p>
                <p className="text-2xl font-bold text-black mt-1">Apple Glass</p>
              </div>
              <Sparkles className="w-8 h-8 text-purple-400" />
            </div>
          </GlassCard>
        </div>
      </StaggerItem>

      {/* Preview Section */}
      <StaggerItem>
        <GlassCard variant="liquid" glow className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-black flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Preview
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedDevice('desktop')}
                className={`p-2 rounded-lg transition-colors ${
                  selectedDevice === 'desktop' 
                    ? 'bg-blue-500/20 text-blue-500' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <Monitor className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSelectedDevice('tablet')}
                className={`p-2 rounded-lg transition-colors ${
                  selectedDevice === 'tablet' 
                    ? 'bg-blue-500/20 text-blue-500' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <Tablet className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSelectedDevice('mobile')}
                className={`p-2 rounded-lg transition-colors ${
                  selectedDevice === 'mobile' 
                    ? 'bg-blue-500/20 text-blue-500' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                <Smartphone className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className={`mx-auto ${deviceSizes[selectedDevice]} transition-all duration-300`}>
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-8">
              <WidgetPreview plans={plans} config={widgetConfig} />
            </div>
          </div>
        </GlassCard>
      </StaggerItem>

      {/* Generated Code Section */}
      {generatedHTML && (
        <StaggerItem>
          <GlassCard variant="liquid" className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black flex items-center gap-2">
                <Code className="w-5 h-5" />
                Generated HTML Code
              </h2>
              <div className="flex gap-2">
                <GlassButton
                  variant="default"
                  size="sm"
                  onClick={copyToClipboard}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-1" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1" />
                      Copy
                    </>
                  )}
                </GlassButton>
                <GlassButton
                  variant="default"
                  size="sm"
                  onClick={downloadHTML}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </GlassButton>
              </div>
            </div>
            
            <div className="relative">
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto max-h-96">
                <code>{generatedHTML}</code>
              </pre>
            </div>

            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">📝 Installation Instructions:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
                <li>Copy the generated HTML code</li>
                <li>Paste it in the section where you want to display the plans on your website</li>
                <li>Replace 'YOUR_SUBSCRIPTION_URL' with your subscription page URL</li>
                <li>The widget will automatically adapt to your site's design</li>
              </ol>
            </div>
          </GlassCard>
        </StaggerItem>
      )}

      {/* Customize Modal */}
      <AppleModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        title="Customize Widget"
        subtitle="Adjust the widget's design and style"
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Theme
            </label>
            <select
              value={widgetConfig.theme}
              onChange={(e) => setWidgetConfig({ ...widgetConfig, theme: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Color
            </label>
            <input
              type="color"
              value={widgetConfig.primaryColor}
              onChange={(e) => setWidgetConfig({ ...widgetConfig, primaryColor: e.target.value })}
              className="w-full h-10 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Layout
            </label>
            <select
              value={widgetConfig.layout}
              onChange={(e) => setWidgetConfig({ ...widgetConfig, layout: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="grid">Grid</option>
              <option value="list">List</option>
              <option value="carousel">Carousel</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Border Radius
            </label>
            <select
              value={widgetConfig.borderRadius}
              onChange={(e) => setWidgetConfig({ ...widgetConfig, borderRadius: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="none">None</option>
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
              <option value="xl">Extra Large</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={widgetConfig.showCurrency}
                onChange={(e) => setWidgetConfig({ ...widgetConfig, showCurrency: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show currency symbol</span>
            </label>
            
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={widgetConfig.showInterval}
                onChange={(e) => setWidgetConfig({ ...widgetConfig, showInterval: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show payment interval</span>
            </label>
            
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={widgetConfig.animation}
                onChange={(e) => setWidgetConfig({ ...widgetConfig, animation: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Animations</span>
            </label>
            
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={widgetConfig.glassEffect}
                onChange={(e) => setWidgetConfig({ ...widgetConfig, glassEffect: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Glass Effect (Apple Style)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setShowCustomizeModal(false)}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setShowCustomizeModal(false);
                generateHTMLWithAI();
              }}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Apply and Generate
            </button>
          </div>
        </div>
      </AppleModal>
    </StaggerContainer>
  );
}