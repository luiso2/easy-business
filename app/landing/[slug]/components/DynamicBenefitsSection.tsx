'use client';

import React from 'react';
import { CheckCircle, Star, Zap, Gift } from 'lucide-react';

interface Benefit {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
}

interface TemplateBenefit {
  id: string;
  benefitId: string;
  benefit: Benefit;
  displayOrder: number;
  isVisible: boolean;
  customTitle?: string;
  customDesc?: string;
  layoutStyle: string;
  iconOverride?: string;
  emphasized: boolean;
}

interface BenefitsConfig {
  layout: 'grid' | 'list' | 'carousel';
  showCategories: boolean;
  itemsPerRow: number;
  showIcons: boolean;
  animationStyle?: string;
}

interface DynamicBenefitsSectionProps {
  benefits: TemplateBenefit[];
  config: BenefitsConfig;
  title?: string;
  subtitle?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function DynamicBenefitsSection({
  benefits,
  config,
  title = 'Our Benefits',
  subtitle = 'Experience the advantages we offer',
  primaryColor = '#3B82F6',
  secondaryColor = '#9333EA'
}: DynamicBenefitsSectionProps) {
  
  // Filter and sort visible benefits
  const visibleBenefits = benefits
    .filter(b => b.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  // Group benefits by category if needed
  const groupedBenefits = config.showCategories
    ? visibleBenefits.reduce((acc, benefit) => {
        const category = benefit.benefit.category;
        if (!acc[category]) acc[category] = [];
        acc[category].push(benefit);
        return acc;
      }, {} as Record<string, TemplateBenefit[]>)
    : { all: visibleBenefits };

  const renderBenefitCard = (benefit: TemplateBenefit) => {
    const title = benefit.customTitle || benefit.benefit.name;
    const description = benefit.customDesc || benefit.benefit.description;
    const icon = benefit.iconOverride || benefit.benefit.icon;

    if (benefit.layoutStyle === 'minimal') {
      return (
        <div 
          key={benefit.id}
          className={`flex items-start gap-3 p-4 rounded-lg transition-all ${
            benefit.emphasized 
              ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200' 
              : 'hover:bg-gray-50'
          }`}
        >
          {config.showIcons && (
            <div className="flex-shrink-0">
              {icon ? (
                <span className="text-2xl">{icon}</span>
              ) : (
                <CheckCircle className="w-6 h-6" style={{ color: primaryColor }} />
              )}
            </div>
          )}
          <div>
            <h4 className="font-semibold text-gray-900">{title}</h4>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          </div>
        </div>
      );
    }

    return (
      <div
        key={benefit.id}
        className={`p-6 bg-white rounded-xl transition-all ${
          benefit.emphasized
            ? 'shadow-xl ring-2 ring-blue-500 transform scale-105'
            : 'shadow-lg hover:shadow-xl hover:transform hover:scale-105'
        }`}
      >
        {benefit.emphasized && (
          <div className="absolute -top-3 -right-3">
            <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
          </div>
        )}
        
        {config.showIcons && (
          <div className="mb-4">
            {icon ? (
              <span className="text-4xl block">{icon}</span>
            ) : (
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-white"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
                }}
              >
                <Gift className="w-6 h-6" />
              </div>
            )}
          </div>
        )}
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
        
        {config.showCategories && (
          <span className="inline-block mt-3 px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
            {benefit.benefit.category}
          </span>
        )}
      </div>
    );
  };

  const renderGridLayout = () => {
    const gridCols = {
      2: 'md:grid-cols-2',
      3: 'md:grid-cols-3',
      4: 'md:grid-cols-4'
    }[config.itemsPerRow] || 'md:grid-cols-3';

    return (
      <div className={`grid grid-cols-1 ${gridCols} gap-6`}>
        {visibleBenefits.map(renderBenefitCard)}
      </div>
    );
  };

  const renderListLayout = () => {
    return (
      <div className="space-y-4 max-w-3xl mx-auto">
        {Object.entries(groupedBenefits).map(([category, categoryBenefits]) => (
          <div key={category}>
            {config.showCategories && category !== 'all' && (
              <h3 className="text-lg font-semibold text-gray-900 mb-4 capitalize">
                {category}
              </h3>
            )}
            <div className="space-y-3">
              {categoryBenefits.map(benefit => (
                <div
                  key={benefit.id}
                  className={`flex items-start gap-4 p-5 bg-white rounded-xl shadow-md hover:shadow-lg transition-all ${
                    benefit.emphasized ? 'ring-2 ring-blue-500' : ''
                  }`}
                >
                  {config.showIcons && (
                    <div className="flex-shrink-0">
                      {benefit.iconOverride || benefit.benefit.icon ? (
                        <span className="text-3xl">
                          {benefit.iconOverride || benefit.benefit.icon}
                        </span>
                      ) : (
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                          style={{ background: primaryColor }}
                        >
                          <Zap className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {benefit.customTitle || benefit.benefit.name}
                      </h4>
                      {benefit.emphasized && (
                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
                          FEATURED
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mt-1">
                      {benefit.customDesc || benefit.benefit.description}
                    </p>
                    {config.showCategories && (
                      <span className="inline-block mt-2 px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                        {benefit.benefit.category}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCarouselLayout = () => {
    return (
      <div className="relative overflow-hidden">
        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
          {visibleBenefits.map(benefit => (
            <div
              key={benefit.id}
              className="flex-shrink-0 w-80 snap-center"
            >
              {renderBenefitCard(benefit)}
            </div>
          ))}
        </div>
        
        {/* Carousel Indicators */}
        <div className="flex justify-center gap-2 mt-6">
          {visibleBenefits.map((_, index) => (
            <button
              key={index}
              className="w-2 h-2 rounded-full bg-gray-300 hover:bg-gray-500 transition-colors"
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderLayout = () => {
    switch (config.layout) {
      case 'list':
        return renderListLayout();
      case 'carousel':
        return renderCarouselLayout();
      case 'grid':
      default:
        return renderGridLayout();
    }
  };

  if (visibleBenefits.length === 0) {
    return null;
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{title}</h2>
          {subtitle && (
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
          )}
        </div>

        {/* Benefits Content */}
        {renderLayout()}

        {/* Call to Action */}
        {visibleBenefits.length > 0 && (
          <div className="text-center mt-12">
            <button
              className="px-8 py-3 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
              }}
            >
              Get All Benefits
            </button>
          </div>
        )}
      </div>
    </section>
  );
}