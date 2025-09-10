'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  error?: string;
  helper?: string;
  options: SelectOption[];
  placeholder?: string;
  fullWidth?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ 
    className, 
    label,
    error,
    helper,
    options,
    placeholder = 'Selecciona una opción',
    fullWidth = false,
    disabled,
    required,
    ...props 
  }, ref) => {
    return (
      <div className={cn('space-y-2', fullWidth && 'w-full')}>
        {label && (
          <label className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            className={cn(
              'block w-full px-4 py-2.5 pr-10 text-gray-900',
              'border rounded-lg bg-white appearance-none',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              !error && 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
              error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
              disabled && 'bg-gray-50 cursor-not-allowed opacity-60',
              className
            )}
            disabled={disabled}
            ref={ref}
            {...props}
          >
            <option value="" disabled>{placeholder}</option>
            {options.map((option) => (
              <option 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
            <ChevronDown size={18} />
          </div>
        </div>
        {(error || helper) && (
          <p className={cn(
            'text-sm',
            error ? 'text-red-600' : 'text-gray-500'
          )}>
            {error || helper}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';