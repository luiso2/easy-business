'use client';

import React, { useState, useEffect } from 'react';
import { Eye, Globe, Gift, Layout, Search, Sparkles, Settings } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface LandingTemplate {
  id: string;
  name: string;
  slug: string;
  description: string;
  style: string;
  primaryColor: string;
  secondaryColor: string;
  isActive: boolean;
  benefitsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export default function LandingTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<LandingTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      toast.error('Failed to load templates');
      // Mock data for demonstration
      setTemplates([
        {
          id: '1',
          name: 'Modern Business',
          slug: 'modern-business',
          description: 'Clean and professional template for modern businesses',
          style: 'modern',
          primaryColor: '#3B82F6',
          secondaryColor: '#9333EA',
          isActive: true,
          benefitsCount: 12,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          name: 'E-commerce Pro',
          slug: 'ecommerce-pro',
          description: 'Perfect for online stores and e-commerce businesses',
          style: 'ecommerce',
          primaryColor: '#10B981',
          secondaryColor: '#F59E0B',
          isActive: true,
          benefitsCount: 8,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '3',
          name: 'SaaS Startup',
          slug: 'saas-startup',
          description: 'Ideal for SaaS companies and tech startups',
          style: 'tech',
          primaryColor: '#8B5CF6',
          secondaryColor: '#EC4899',
          isActive: false,
          benefitsCount: 15,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };


  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="w-8 h-8 text-purple-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Landing Page Templates
          </h1>
        </div>
        <p className="text-gray-600">Select and customize pre-built landing page templates with your business benefits</p>
      </div>

      {/* Actions Bar */}
      <div className="glass-card p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-black placeholder-gray-400"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Sparkles className="w-4 h-4 text-purple-500" />
            <span>Select a template to customize</span>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-40 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Layout className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-black mb-2">No templates found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm ? 'Try adjusting your search terms' : 'No templates available at the moment'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="glass-card overflow-hidden group hover:shadow-xl transition-all">
              {/* Template Preview */}
              <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div
                      className="w-20 h-20 rounded-xl mx-auto mb-3"
                      style={{
                        background: `linear-gradient(135deg, ${template.primaryColor}, ${template.secondaryColor})`
                      }}
                    />
                    <p className="text-sm font-medium text-gray-600">{template.style}</p>
                  </div>
                </div>
                
                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    template.isActive 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {template.isActive ? 'Active' : 'Draft'}
                  </span>
                </div>
              </div>

              {/* Template Info */}
              <div className="p-5">
                <h3 className="text-lg font-semibold text-black mb-2">{template.name}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{template.description}</p>
                
                {/* Stats */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Gift className="w-4 h-4" />
                    <span>{template.benefitsCount || 0} benefits</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Globe className="w-4 h-4" />
                    <span>/{template.slug}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    href={`/admin/templates/${template.id}/benefits`}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <Settings className="w-4 h-4" />
                    Customize
                  </Link>
                  
                  <Link
                    href={`/landing/${template.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5 inline-flex"
                    title="Preview Landing Page"
                  >
                    <Eye className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">Preview</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Card */}
      <div className="mt-8 glass-card p-6 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Gift className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-black mb-2">Dynamic Benefits System</h3>
            <p className="text-sm text-gray-600 mb-3">
              Templates automatically extract and display benefits configured in your Benefits section. 
              Select which benefits to show, customize their presentation, and create compelling landing pages.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white/80 rounded-full text-xs font-medium text-gray-700">
                Auto-sync with Benefits
              </span>
              <span className="px-3 py-1 bg-white/80 rounded-full text-xs font-medium text-gray-700">
                Customizable Layouts
              </span>
              <span className="px-3 py-1 bg-white/80 rounded-full text-xs font-medium text-gray-700">
                AI-Enhanced Copy
              </span>
              <span className="px-3 py-1 bg-white/80 rounded-full text-xs font-medium text-gray-700">
                Live Preview
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Features Overview */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-black">Benefits Editor</h4>
          </div>
          <p className="text-sm text-gray-600">
            Select and customize benefits from your catalog. Override titles, descriptions, and presentation styles.
          </p>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Layout className="w-5 h-5 text-purple-600" />
            <h4 className="font-semibold text-black">Multiple Layouts</h4>
          </div>
          <p className="text-sm text-gray-600">
            Choose from grid, list, or carousel layouts. Customize spacing, columns, and visual hierarchy.
          </p>
        </div>
        
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-5 h-5 text-yellow-600" />
            <h4 className="font-semibold text-black">AI Enhancement</h4>
          </div>
          <p className="text-sm text-gray-600">
            Use AI to optimize benefit copy for conversion. Generate persuasive descriptions automatically.
          </p>
        </div>
      </div>
    </div>
  );
}