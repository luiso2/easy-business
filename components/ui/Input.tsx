'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  helper?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ 
    className, 
    type = 'text',
    label,
    error,
    success,
    helper,
    icon,
    fullWidth = false,
    disabled,
    required,
    ...props 
  }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === 'password';

    return (
      <div className={cn('space-y-2', fullWidth && 'w-full')}>
        {label && (
          <label className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              {icon}
            </div>
          )}
          <input
            type={isPassword && showPassword ? 'text' : type}
            className={cn(
              'block w-full px-4 py-2.5 text-gray-900 placeholder-gray-400',
              'border rounded-lg bg-white',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              !error && !success && 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
              error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
              success && 'border-green-300 focus:border-green-500 focus:ring-green-500',
              disabled && 'bg-gray-50 cursor-not-allowed opacity-60',
              icon && 'pl-10',
              isPassword && 'pr-10',
              className
            )}
            disabled={disabled}
            ref={ref}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
          {error && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500">
              <AlertCircle size={18} />
            </div>
          )}
          {success && !isPassword && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500">
              <Check size={18} />
            </div>
          )}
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

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helper?: string;
  fullWidth?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ 
    className, 
    label,
    error,
    helper,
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
        <textarea
          className={cn(
            'block w-full px-4 py-2.5 text-gray-900 placeholder-gray-400',
            'border rounded-lg bg-white resize-none',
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
        />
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

Textarea.displayName = 'Textarea';