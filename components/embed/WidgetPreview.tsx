'use client';

import React from 'react';
import { Check } from 'lucide-react';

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

interface WidgetPreviewProps {
  plans: Plan[];
  config: WidgetConfig;
}

export const WidgetPreview: React.FC<WidgetPreviewProps> = ({ plans, config }) => {
  const borderRadiusMap = {
    none: '0',
    sm: '0.375rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.5rem'
  };

  const borderRadius = borderRadiusMap[config.borderRadius];

  return (
    <div 
      className={`
        ${config.layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4' : 'flex flex-col'} 
        gap-4
      `}
    >
      {plans.slice(0, 4).map((plan) => (
        <div
          key={plan.id}
          className={`
            relative overflow-hidden
            ${config.animation ? 'transition-all duration-300 hover:scale-105 hover:shadow-2xl' : ''}
          `}
          style={{
            borderRadius,
            background: config.glassEffect 
              ? 'rgba(255, 255, 255, 0.95)' 
              : 'white',
            backdropFilter: config.glassEffect ? 'blur(20px)' : 'none',
            WebkitBackdropFilter: config.glassEffect ? 'blur(20px)' : 'none',
            border: `1px solid ${plan.recommended ? config.primaryColor : 'rgba(229, 231, 235, 0.5)'}`,
            boxShadow: config.glassEffect 
              ? '0 8px 32px rgba(0, 0, 0, 0.1)' 
              : '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}
        >
          {/* Glass effect overlay */}
          {config.glassEffect && (
            <>
              <div 
                className="absolute inset-0 opacity-10"
                style={{
                  background: `linear-gradient(135deg, ${config.primaryColor}, #8B5CF6)`
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-white/50 via-transparent to-white/30" />
            </>
          )}

          <div className="relative p-6">
            {/* Recommended badge */}
            {plan.recommended && (
              <div 
                className="absolute -top-1 -right-1 px-3 py-1 text-xs font-semibold text-white rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${config.primaryColor}, #8B5CF6)`
                }}
              >
                Recommended
              </div>
            )}

            {/* Plan name */}
            <h3 className="text-xl font-bold mb-2" style={{
              color: config.theme === 'dark' ? '#ffffff' : '#111827'
            }}>
              {plan.name}
            </h3>

            {/* Price */}
            <div className="mb-4">
              {plan.price === 0 ? (
                <span 
                  className="text-3xl font-bold"
                  style={{
                    background: `linear-gradient(135deg, #10B981, #059669)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}
                >
                  FREE
                </span>
              ) : (
                <>
                  <span 
                    className="text-3xl font-bold"
                    style={{
                      background: `linear-gradient(135deg, ${config.primaryColor}, #8B5CF6)`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}
                  >
                    {config.showCurrency && '$'}{plan.price}
                  </span>
                  {config.showInterval && (
                    <span className="text-sm ml-1" style={{
                      color: config.theme === 'dark' ? '#9CA3AF' : '#6B7280'
                    }}>
                      /{plan.interval === 'monthly' ? 'month' : 'year'}
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Features */}
            <ul className="space-y-3 mb-6">
              {(plan.features || []).slice(0, 4).map((feature, idx) => (
                <li key={idx} className="flex items-start">
                  <Check 
                    className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" 
                    style={{ color: config.primaryColor }}
                  />
                  <span className="text-sm" style={{
                    color: config.theme === 'dark' ? '#D1D5DB' : '#4B5563'
                  }}>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            {/* Button */}
            <button
              className="w-full py-3 px-4 font-semibold text-white transition-all duration-200"
              style={{
                background: plan.price === 0 
                  ? `linear-gradient(135deg, #10B981, #059669)` 
                  : `linear-gradient(135deg, ${config.primaryColor}, #8B5CF6)`,
                borderRadius: borderRadiusMap[config.borderRadius === 'xl' ? 'lg' : config.borderRadius],
                transform: config.animation ? undefined : 'none'
              }}
              onMouseEnter={(e) => {
                if (config.animation) {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.boxShadow = plan.price === 0 
                    ? `0 10px 25px #10B98140`
                    : `0 10px 25px ${config.primaryColor}40`;
                }
              }}
              onMouseLeave={(e) => {
                if (config.animation) {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
            >
              {plan.price === 0 ? 'Start Free' : 'Select Plan'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};