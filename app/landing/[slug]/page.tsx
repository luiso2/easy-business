'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DynamicBenefitsSection from './components/DynamicBenefitsSection';
import { ChevronRight, Star, CheckCircle, ArrowRight, Sparkles, Zap, Shield, Globe, ArrowLeft } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  benefitsTitle: string;
  benefitsSubtitle: string;
  benefitsConfig: any;
}

interface TemplateBenefit {
  id: string;
  benefitId: string;
  benefit: {
    id: string;
    name: string;
    description: string;
    category: string;
    icon?: string;
  };
  displayOrder: number;
  isVisible: boolean;
  customTitle?: string;
  customDesc?: string;
  layoutStyle: string;
  iconOverride?: string;
  emphasized: boolean;
}

export default function LandingPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  
  const [template, setTemplate] = useState<Template | null>(null);
  const [benefits, setBenefits] = useState<TemplateBenefit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplateData();
  }, [slug]);

  const fetchTemplateData = async () => {
    try {
      // Fetch template by slug
      const templateResponse = await fetch(`/api/templates/slug/${slug}`);
      if (templateResponse.ok) {
        const templateData = await templateResponse.json();
        setTemplate(templateData);
        
        // Fetch template benefits
        const benefitsResponse = await fetch(`/api/templates/${templateData.id}/benefits`);
        if (benefitsResponse.ok) {
          const benefitsData = await benefitsResponse.json();
          setBenefits(benefitsData.templateBenefits || []);
        }
      }
    } catch (error) {
      console.error('Error fetching template data:', error);
      // Mock data for demonstration
      setTemplate({
        id: '1',
        name: 'Modern Business',
        slug: 'modern-business',
        description: 'Professional template for modern businesses',
        style: 'modern',
        primaryColor: '#3B82F6',
        secondaryColor: '#9333EA',
        benefitsTitle: 'Why Choose Us',
        benefitsSubtitle: 'Experience the benefits that set us apart',
        benefitsConfig: {
          layout: 'grid',
          showCategories: false,
          itemsPerRow: 3,
          showIcons: true
        }
      });
      
      setBenefits([
        {
          id: '1',
          benefitId: 'b1',
          benefit: {
            id: 'b1',
            name: 'Premium Support',
            description: '24/7 dedicated support team ready to help',
            category: 'support',
            icon: '💬'
          },
          displayOrder: 0,
          isVisible: true,
          layoutStyle: 'card',
          emphasized: true
        },
        {
          id: '2',
          benefitId: 'b2',
          benefit: {
            id: 'b2',
            name: 'Fast Delivery',
            description: 'Get your products delivered within 24 hours',
            category: 'shipping',
            icon: '🚚'
          },
          displayOrder: 1,
          isVisible: true,
          layoutStyle: 'card',
          emphasized: false
        },
        {
          id: '3',
          benefitId: 'b3',
          benefit: {
            id: 'b3',
            name: 'Secure Payments',
            description: 'Your transactions are protected with bank-level security',
            category: 'security',
            icon: '🔒'
          },
          displayOrder: 2,
          isVisible: true,
          layoutStyle: 'card',
          emphasized: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Template Not Found</h1>
          <p className="text-gray-600">The requested landing page could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Back Button Header */}
      <header className="absolute top-0 left-0 right-0 z-50 p-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => {
              // Check if there's history to go back to
              if (window.history.length > 1) {
                router.back();
              } else {
                // Fallback to templates page if no history
                router.push('/admin/templates');
              }
            }}
            className="group flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-lg shadow-md hover:shadow-lg transition-all hover:bg-white"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700 group-hover:-translate-x-1 transition-transform" />
            <span className="text-gray-700 font-medium">Back</span>
          </button>
        </div>
      </header>
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20">
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            background: `linear-gradient(135deg, ${template.primaryColor}, ${template.secondaryColor})`
          }}
        />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full mb-6">
              <Sparkles className="w-4 h-4" style={{ color: template.primaryColor }} />
              <span className="text-sm font-medium text-gray-700">{template.style} Template</span>
            </div>
            
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              {template.name}
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              {template.description}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                className="px-8 py-4 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${template.primaryColor}, ${template.secondaryColor})`
                }}
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all border border-gray-200">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div 
                className="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center text-white"
                style={{ background: template.primaryColor }}
              >
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Lightning Fast</h3>
              <p className="text-gray-600">Experience blazing fast performance with our optimized platform</p>
            </div>
            
            <div className="text-center">
              <div 
                className="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center text-white"
                style={{ background: template.secondaryColor }}
              >
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure & Reliable</h3>
              <p className="text-gray-600">Your data is protected with enterprise-grade security measures</p>
            </div>
            
            <div className="text-center">
              <div 
                className="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center text-white"
                style={{
                  background: `linear-gradient(135deg, ${template.primaryColor}, ${template.secondaryColor})`
                }}
              >
                <Globe className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Global Reach</h3>
              <p className="text-gray-600">Connect with customers worldwide through our platform</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Benefits Section */}
      <DynamicBenefitsSection
        benefits={benefits}
        config={template.benefitsConfig}
        title={template.benefitsTitle}
        subtitle={template.benefitsSubtitle}
        primaryColor={template.primaryColor}
        secondaryColor={template.secondaryColor}
      />

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600">Choose the plan that works best for you</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Basic Plan */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Basic</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$19</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">All basic features</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Up to 10 users</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Email support</span>
                </li>
              </ul>
              <button className="w-full py-3 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors">
                Get Started
              </button>
            </div>
            
            {/* Pro Plan */}
            <div 
              className="bg-white rounded-2xl shadow-xl p-8 relative"
              style={{
                background: `linear-gradient(135deg, ${template.primaryColor}15, ${template.secondaryColor}15)`
              }}
            >
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  MOST POPULAR
                </span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Professional</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$49</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Everything in Basic</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Unlimited users</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Priority support</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Advanced analytics</span>
                </li>
              </ul>
              <button 
                className="w-full py-3 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
                style={{
                  background: `linear-gradient(135deg, ${template.primaryColor}, ${template.secondaryColor})`
                }}
              >
                Get Started
              </button>
            </div>
            
            {/* Enterprise Plan */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Enterprise</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$99</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Everything in Pro</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Custom integrations</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">Dedicated support</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <span className="text-gray-700">SLA guarantee</span>
                </li>
              </ul>
              <button className="w-full py-3 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of satisfied customers using our platform
          </p>
          <button 
            className="px-8 py-4 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all inline-flex items-center gap-2"
            style={{
              background: `linear-gradient(135deg, ${template.primaryColor}, ${template.secondaryColor})`
            }}
          >
            Start Your Free Trial
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <p className="mb-4">© 2024 {template.name}. All rights reserved.</p>
            <p className="text-sm text-gray-400">
              <a href="https://merktopai.com" target="_blank" rel="noopener noreferrer">Powered by <span className="text-blue-400 hover:text-blue-300">Merktop AI</span></a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}