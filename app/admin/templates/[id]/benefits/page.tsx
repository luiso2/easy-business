'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Gift, Save, Eye, ChevronLeft, Plus, Trash2, GripVertical, 
  Check, X, Layout, Grid3x3, List, Image, Sparkles, RefreshCw,
  Settings, Palette, Type, AlignLeft, Upload, ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

interface Benefit {
  id: string;
  name: string;
  description: string;
  category: string;
  creditCost?: number;
  icon?: string;
  isActive: boolean;
}

interface TemplateBenefit {
  id: string;
  benefitId: string;
  benefit: Benefit;
  displayOrder: number;
  isVisible: boolean;
  customTitle?: string;
  customDesc?: string;
  layoutStyle: 'card' | 'list' | 'minimal';
  iconOverride?: string;
  emphasized: boolean;
}

interface BenefitsConfig {
  layout: 'grid' | 'list' | 'carousel';
  showCategories: boolean;
  itemsPerRow: number;
  showIcons: boolean;
  animationStyle: string;
  colorPalette?: ColorPalette;
}

interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  border: string;
}

export default function TemplateBenefitsEditor() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [availableBenefits, setAvailableBenefits] = useState<Benefit[]>([]);
  const [templateBenefits, setTemplateBenefits] = useState<TemplateBenefit[]>([]);
  const [benefitsConfig, setBenefitsConfig] = useState<BenefitsConfig>({
    layout: 'grid',
    showCategories: true,
    itemsPerRow: 3,
    showIcons: true,
    animationStyle: 'fade-in',
    colorPalette: {
      primary: '#3B82F6',
      secondary: '#8B5CF6',
      accent: '#10B981',
      background: '#FFFFFF',
      text: '#1F2937',
      border: '#E5E7EB'
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showColorPalette, setShowColorPalette] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState<TemplateBenefit | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [logoUrl, setLogoUrl] = useState<string>('');

  useEffect(() => {
    fetchBenefits();
    fetchTemplateBenefits();
  }, [templateId]);

  const fetchBenefits = async () => {
    try {
      // Always fetch all benefits (suggested mode not implemented yet)
      const response = await fetch('/api/benefits');
      if (response.ok) {
        const data = await response.json();
        setAvailableBenefits(data.benefits || []);
      } else {
        throw new Error('Failed to fetch benefits');
      }
    } catch (error) {
      console.error('Error fetching benefits:', error);
      // Mock data for demonstration
      setAvailableBenefits([
        { id: '1', name: 'Free Shipping', description: 'Free delivery on all orders', category: 'shipping', isActive: true, icon: '🚚' },
        { id: '2', name: 'Priority Support', description: '24/7 customer service', category: 'support', isActive: true, icon: '💬' },
        { id: '3', name: 'Early Access', description: 'Get new products first', category: 'access', isActive: true, icon: '⚡' },
        { id: '4', name: 'Member Discounts', description: 'Exclusive member prices', category: 'pricing', isActive: true, icon: '🏷️' },
        { id: '5', name: 'Loyalty Points', description: 'Earn points with purchases', category: 'rewards', isActive: true, icon: '🎯' },
        { id: '6', name: 'Gift Wrapping', description: 'Free gift wrap service', category: 'service', isActive: true, icon: '🎁' },
        { id: '7', name: 'Extended Warranty', description: '2-year warranty coverage', category: 'warranty', isActive: true, icon: '🛡️' },
        { id: '8', name: 'Free Returns', description: '30-day return policy', category: 'returns', isActive: true, icon: '↩️' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplateBenefits = async () => {
    try {
      const response = await fetch(`/api/templates/${templateId}/benefits`);
      if (response.ok) {
        const data = await response.json();
        setTemplateBenefits(data.templateBenefits || []);
        setBenefitsConfig(data.config || benefitsConfig);
      }
    } catch (error) {
      console.error('Error fetching template benefits:', error);
    }
  };

  const handleAddBenefit = (benefit: Benefit) => {
    // Check if already added
    if (templateBenefits.find(tb => tb.benefitId === benefit.id)) {
      toast.error('Benefit already added');
      return;
    }

    const newTemplateBenefit: TemplateBenefit = {
      id: `tb_${Date.now()}`,
      benefitId: benefit.id,
      benefit: benefit,
      displayOrder: templateBenefits.length,
      isVisible: true,
      layoutStyle: 'card',
      emphasized: false
    };

    setTemplateBenefits([...templateBenefits, newTemplateBenefit]);
    toast.success('Benefit added');
  };

  const handleRemoveBenefit = (templateBenefitId: string) => {
    setTemplateBenefits(templateBenefits.filter(tb => tb.id !== templateBenefitId));
    toast.success('Benefit removed');
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(templateBenefits);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update display order
    const updatedItems = items.map((item, index) => ({
      ...item,
      displayOrder: index
    }));

    setTemplateBenefits(updatedItems);
  };

  const handleUpdateBenefit = (id: string, updates: Partial<TemplateBenefit>) => {
    setTemplateBenefits(templateBenefits.map(tb => 
      tb.id === id ? { ...tb, ...updates } : tb
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/templates/${templateId}/benefits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateBenefits,
          config: benefitsConfig
        })
      });

      if (response.ok) {
        toast.success('Benefits saved successfully');
      } else {
        toast.error('Failed to save benefits');
      }
    } catch (error) {
      console.error('Error saving benefits:', error);
      toast.error('Failed to save benefits');
    } finally {
      setSaving(false);
    }
  };

  const enhanceWithAI = async (benefit: TemplateBenefit) => {
    try {
      const response = await fetch('/api/ai/enhance-benefit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: benefit.customTitle || benefit.benefit.name,
          description: benefit.customDesc || benefit.benefit.description,
          industry: 'general'
        })
      });

      if (response.ok) {
        const data = await response.json();
        handleUpdateBenefit(benefit.id, {
          customTitle: data.title,
          customDesc: data.description
        });
        toast.success('Benefit enhanced with AI');
      }
    } catch (error) {
      console.error('Error enhancing with AI:', error);
      toast.error('Failed to enhance with AI');
    }
  };

  const filteredAvailableBenefits = availableBenefits.filter(benefit => {
    const matchesSearch = benefit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         benefit.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || benefit.category === selectedCategory;
    const notAdded = !templateBenefits.find(tb => tb.benefitId === benefit.id);
    
    return matchesSearch && matchesCategory && notAdded;
  });

  const extractColorsFromImage = async (file: File) => {
    // Supported formats by OpenAI Vision API
    const SUPPORTED_FORMATS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
    
    // Validate file format
    if (!SUPPORTED_FORMATS.includes(file.type)) {
      toast.error(
        `Unsupported format: ${file.type}. Please use JPEG, PNG, WebP, or GIF`,
        { duration: 5000 }
      );
      return;
    }
    
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      toast.error(
        `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maximum size is 20MB`,
        { duration: 5000 }
      );
      return;
    }
    
    // Show loading state
    const loadingToast = toast.loading('Analyzing logo with AI...');
    
    try {
      // Create FormData to send the image
      const formData = new FormData();
      formData.append('image', file);
      
      // Call the OpenAI API endpoint
      const response = await fetch('/api/ai/extract-colors', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        toast.dismiss(loadingToast);
        
        // Show specific error messages
        if (data.error === 'Unsupported image format') {
          toast.error(data.message || 'Please upload a JPEG, PNG, WebP, or GIF image', { duration: 5000 });
        } else if (data.error === 'File too large') {
          toast.error(data.message || 'Image must be less than 20MB', { duration: 5000 });
        } else if (data.error === 'OpenAI API key is invalid or not configured') {
          toast.error('AI service not configured. Please contact support.', { duration: 5000 });
        } else if (data.error === 'Rate limit exceeded. Please try again later.') {
          toast.error('Too many requests. Please wait a moment and try again.', { duration: 5000 });
        } else {
          toast.error(data.message || 'Failed to extract colors from logo', { duration: 5000 });
        }
        return;
      }
      
      // Update color palette with AI-extracted colors
      if (data.colors) {
        setBenefitsConfig(prev => ({
          ...prev,
          colorPalette: data.colors
        }));
        
        // Set logo preview
        const reader = new FileReader();
        reader.onload = (e) => {
          setLogoUrl(e.target?.result as string);
        };
        reader.readAsDataURL(file);
        
        toast.dismiss(loadingToast);
        toast.success('Colors extracted successfully using AI!', {
          duration: 4000,
          icon: '🎨'
        });
      } else {
        toast.dismiss(loadingToast);
        toast.error('Could not extract colors from the image');
      }
      
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error('Error extracting colors:', error);
      toast.error('Network error. Please check your connection and try again.', { duration: 5000 });
    }
  };
  
  const rgbToHex = (r: number, g: number, b: number) => {
    return ((r << 16) | (g << 8) | b).toString(16);
  };
  
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    // Clear the input value to allow re-uploading the same file
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    if (file && file.type.startsWith('image/')) {
      await extractColorsFromImage(file);
    } else if (file) {
      toast.error('Please upload a valid image file');
    }
  };

  const categories = ['all', ...Array.from(new Set(availableBenefits.map(b => b.category)))];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Hidden file input for logo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleLogoUpload}
        onBlur={() => {
          // Clean up on blur to prevent conflicts
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }}
        className="hidden"
      />
      
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/admin/templates')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-black">Benefits Editor</h1>
            <p className="text-sm text-gray-600">Select and customize benefits for your landing page</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Ensure no file dialog is open before triggering
              setTimeout(() => {
                fileInputRef.current?.click();
              }, 0);
            }}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload Logo
          </button>
          <button
            onClick={() => setShowColorPalette(!showColorPalette)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
            style={{ borderColor: benefitsConfig.colorPalette?.primary }}
          >
            <Palette className="w-4 h-4" />
            Colors
          </button>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            {showPreview ? 'Hide' : 'Show'} Preview
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 text-white rounded-lg hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
            style={{ 
              background: `linear-gradient(135deg, ${benefitsConfig.colorPalette?.primary} 0%, ${benefitsConfig.colorPalette?.secondary} 100%)`
            }}
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Color Palette Editor */}
      {showColorPalette && (
        <div className="mb-6 p-6 bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-black flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Color Palette
            </h3>
            {logoUrl && (
              <img src={logoUrl} alt="Logo" className="h-10 w-auto" />
            )}
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Object.entries(benefitsConfig.colorPalette || {}).map(([key, value]) => (
              <div key={key} className="space-y-2">
                <label className="text-xs font-medium text-gray-700 capitalize">
                  {key}
                </label>
                <div className="relative">
                  <input
                    type="color"
                    value={value}
                    onChange={(e) => {
                      setBenefitsConfig(prev => ({
                        ...prev,
                        colorPalette: {
                          ...prev.colorPalette!,
                          [key]: e.target.value
                        }
                      }));
                    }}
                    className="w-full h-10 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => {
                      setBenefitsConfig(prev => ({
                        ...prev,
                        colorPalette: {
                          ...prev.colorPalette!,
                          [key]: e.target.value
                        }
                      }));
                    }}
                    className="mt-1 w-full px-2 py-1 text-xs border border-gray-200 rounded"
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => {
                setBenefitsConfig(prev => ({
                  ...prev,
                  colorPalette: {
                    primary: '#3B82F6',
                    secondary: '#8B5CF6',
                    accent: '#10B981',
                    background: '#FFFFFF',
                    text: '#1F2937',
                    border: '#E5E7EB'
                  }
                }));
              }}
              className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
            >
              Reset to Default
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 rounded transition-colors flex items-center gap-1"
              title="Upload JPEG, PNG, WebP, or GIF (max 20MB)"
            >
              <Upload className="w-3 h-3" />
              Extract from Logo
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            <span className="font-medium">AI-Powered:</span> Upload your logo (JPEG, PNG, WebP, or GIF - max 20MB) and our AI will intelligently extract a color palette
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Available Benefits */}
        <div className="glass-card p-6" style={{ borderColor: benefitsConfig.colorPalette?.border }}>
          <h2 className="text-lg font-semibold text-black mb-4">Available Benefits</h2>
          
          {/* Search and Filter */}
          <div className="space-y-3 mb-4">
            <input
              type="text"
              placeholder="Search benefits..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm text-black placeholder-gray-400"
            />
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm text-black"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Benefits List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredAvailableBenefits.map(benefit => (
              <div
                key={benefit.id}
                className="p-3 bg-white border border-gray-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer"
                onClick={() => handleAddBenefit(benefit)}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">{benefit.icon || '✨'}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-black">{benefit.name}</p>
                    <p className="text-xs text-gray-600">{benefit.description}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">
                      {benefit.category}
                    </span>
                  </div>
                  <Plus className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Middle Panel - Selected Benefits */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-black mb-4">
            Selected Benefits ({templateBenefits.length})
          </h2>
          
          {templateBenefits.length === 0 ? (
            <div className="text-center py-12">
              <Gift className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No benefits selected</p>
              <p className="text-xs text-gray-400 mt-1">Click benefits from the left to add them</p>
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="benefits">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-2 max-h-96 overflow-y-auto"
                  >
                    {templateBenefits
                      .sort((a, b) => a.displayOrder - b.displayOrder)
                      .map((tb, index) => (
                        <Draggable key={tb.id} draggableId={tb.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className={`p-3 bg-white border rounded-lg ${
                                snapshot.isDragging ? 'shadow-lg' : 'border-gray-200'
                              } ${selectedBenefit?.id === tb.id ? 'border-blue-500' : ''}`}
                            >
                              <div className="flex items-start gap-2">
                                <div
                                  {...provided.dragHandleProps}
                                  className="mt-1 cursor-grab"
                                >
                                  <GripVertical className="w-4 h-4 text-gray-400" />
                                </div>
                                
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-lg">{tb.iconOverride || tb.benefit?.icon || '✨'}</span>
                                    <p className="font-medium text-sm text-black">
                                      {tb.customTitle || tb.benefit?.name || 'Untitled Benefit'}
                                    </p>
                                    {tb.emphasized && (
                                      <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">
                                        Featured
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-gray-600">
                                    {tb.customDesc || tb.benefit?.description || ''}
                                  </p>
                                  
                                  <div className="flex items-center gap-2 mt-2">
                                    <button
                                      onClick={() => setSelectedBenefit(tb)}
                                      className="text-xs text-blue-600 hover:text-blue-700"
                                    >
                                      Customize
                                    </button>
                                    <button
                                      onClick={() => enhanceWithAI(tb)}
                                      className="text-xs text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                    >
                                      <Sparkles className="w-3 h-3" />
                                      Enhance
                                    </button>
                                    <button
                                      onClick={() => handleUpdateBenefit(tb.id, { isVisible: !tb.isVisible })}
                                      className="text-xs text-gray-600 hover:text-gray-700"
                                    >
                                      {tb.isVisible ? <Eye className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                    </button>
                                  </div>
                                </div>
                                
                                <button
                                  onClick={() => handleRemoveBenefit(tb.id)}
                                  className="p-1 text-red-500 hover:bg-red-50 rounded"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>

        {/* Right Panel - Configuration */}
        <div className="space-y-4">
          {/* Layout Configuration */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-black mb-4 flex items-center gap-2">
              <Layout className="w-5 h-5" />
              Layout Options
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-black mb-2 block">Layout Style</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setBenefitsConfig({ ...benefitsConfig, layout: 'grid' })}
                    className={`p-2 border rounded-lg transition-colors ${
                      benefitsConfig.layout === 'grid' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Grid3x3 className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-xs">Grid</span>
                  </button>
                  <button
                    onClick={() => setBenefitsConfig({ ...benefitsConfig, layout: 'list' })}
                    className={`p-2 border rounded-lg transition-colors ${
                      benefitsConfig.layout === 'list' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <List className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-xs">List</span>
                  </button>
                  <button
                    onClick={() => setBenefitsConfig({ ...benefitsConfig, layout: 'carousel' })}
                    className={`p-2 border rounded-lg transition-colors ${
                      benefitsConfig.layout === 'carousel' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Image className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-xs">Carousel</span>
                  </button>
                </div>
              </div>

              {benefitsConfig.layout === 'grid' && (
                <div>
                  <label className="text-sm font-medium text-black mb-2 block">Items per Row</label>
                  <select
                    value={benefitsConfig.itemsPerRow}
                    onChange={(e) => setBenefitsConfig({ ...benefitsConfig, itemsPerRow: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm text-black"
                  >
                    <option value={2}>2 columns</option>
                    <option value={3}>3 columns</option>
                    <option value={4}>4 columns</option>
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={benefitsConfig.showCategories}
                    onChange={(e) => setBenefitsConfig({ ...benefitsConfig, showCategories: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-black">Show categories</span>
                </label>
                
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={benefitsConfig.showIcons}
                    onChange={(e) => setBenefitsConfig({ ...benefitsConfig, showIcons: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-black">Show icons</span>
                </label>
              </div>
            </div>
          </div>

          {/* Benefit Customization */}
          {selectedBenefit && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-black mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Customize Benefit
              </h3>
              
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-black mb-1 block">Custom Title</label>
                  <input
                    type="text"
                    value={selectedBenefit.customTitle || ''}
                    onChange={(e) => handleUpdateBenefit(selectedBenefit.id, { customTitle: e.target.value })}
                    placeholder={selectedBenefit.benefit.name}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm text-black"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-black mb-1 block">Custom Description</label>
                  <textarea
                    value={selectedBenefit.customDesc || ''}
                    onChange={(e) => handleUpdateBenefit(selectedBenefit.id, { customDesc: e.target.value })}
                    placeholder={selectedBenefit.benefit.description}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm text-black resize-none"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-black mb-1 block">Display Style</label>
                  <select
                    value={selectedBenefit.layoutStyle}
                    onChange={(e) => handleUpdateBenefit(selectedBenefit.id, { layoutStyle: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 text-sm text-black"
                  >
                    <option value="card">Card</option>
                    <option value="list">List</option>
                    <option value="minimal">Minimal</option>
                  </select>
                </div>
                
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedBenefit.emphasized}
                    onChange={(e) => handleUpdateBenefit(selectedBenefit.id, { emphasized: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-black">Emphasize this benefit</span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Preview Panel */}
      {showPreview && (
        <div className="mt-6 glass-card p-6">
          <h3 className="text-lg font-semibold text-black mb-4">Preview</h3>
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-center text-black mb-8">Our Benefits</h2>
            
            {benefitsConfig.layout === 'grid' && (
              <div className={`grid grid-cols-1 md:grid-cols-${benefitsConfig.itemsPerRow} gap-6`}>
                {templateBenefits
                  .filter(tb => tb.isVisible)
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map(tb => (
                    <div key={tb.id} className={`p-4 bg-white rounded-lg shadow-sm ${tb.emphasized ? 'ring-2 ring-blue-500' : ''}`}>
                      {benefitsConfig.showIcons && (
                        <span className="text-2xl mb-2 block">{tb.iconOverride || tb.benefit?.icon || '✨'}</span>
                      )}
                      <h3 className="font-semibold text-black mb-1">
                        {tb.customTitle || tb.benefit?.name || 'Untitled Benefit'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {tb.customDesc || tb.benefit?.description || ''}
                      </p>
                      {benefitsConfig.showCategories && (
                        <span className="inline-block mt-2 px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                          {tb.benefit?.category || 'general'}
                        </span>
                      )}
                    </div>
                  ))}
              </div>
            )}
            
            {benefitsConfig.layout === 'list' && (
              <div className="space-y-4">
                {templateBenefits
                  .filter(tb => tb.isVisible)
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map(tb => (
                    <div key={tb.id} className={`flex items-start gap-4 p-4 bg-white rounded-lg ${tb.emphasized ? 'ring-2 ring-blue-500' : ''}`}>
                      {benefitsConfig.showIcons && (
                        <span className="text-2xl">{tb.iconOverride || tb.benefit?.icon || '✨'}</span>
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-black mb-1">
                          {tb.customTitle || tb.benefit?.name || 'Untitled Benefit'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {tb.customDesc || tb.benefit?.description || ''}
                        </p>
                        {benefitsConfig.showCategories && (
                          <span className="inline-block mt-2 px-2 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                            {tb.benefit?.category || 'general'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}