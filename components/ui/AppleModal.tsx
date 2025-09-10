'use client';

import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';

interface AppleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const AppleModal: React.FC<AppleModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl'
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        {/* Backdrop with blur */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/20 backdrop-blur-xl" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-500"
              enterFrom="opacity-0 scale-95 translate-y-4"
              enterTo="opacity-100 scale-100 translate-y-0"
              leave="ease-in duration-300"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className={`w-full ${sizeClasses[size]} transform transition-all`}>
                {/* Glass card with Apple-style design */}
                <div className="relative overflow-hidden rounded-2xl">
                  {/* Background with gradient and blur */}
                  <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/90 to-white/85 backdrop-blur-2xl" />
                  
                  {/* Subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-50/20 via-transparent to-purple-50/20" />
                  
                  {/* Glass border effect */}
                  <div className="absolute inset-0 rounded-2xl ring-1 ring-white/50 ring-inset" />
                  
                  {/* Content */}
                  <div className="relative">
                    {/* Header */}
                    <div className="px-6 pt-6 pb-2">
                      {title && (
                        <div className="pr-8">
                          <Dialog.Title className="text-xl font-semibold bg-gradient-to-b from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            {title}
                          </Dialog.Title>
                          {subtitle && (
                            <p className="mt-1 text-sm text-gray-500">
                              {subtitle}
                            </p>
                          )}
                        </div>
                      )}
                      
                      {/* Close button with glass effect */}
                      <button
                        type="button"
                        className="absolute right-4 top-4 rounded-full p-1.5 bg-white/50 backdrop-blur-md hover:bg-white/70 transition-all duration-200 group"
                        onClick={onClose}
                      >
                        <X className="h-5 w-5 text-gray-500 group-hover:text-gray-700 transition-colors" />
                      </button>
                    </div>
                    
                    {/* Body */}
                    <div className="px-6 pb-6">
                      {children}
                    </div>
                  </div>
                  
                  {/* Bottom reflection effect */}
                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};