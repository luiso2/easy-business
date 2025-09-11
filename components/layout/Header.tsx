'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { User, ChevronDown, Settings, HelpCircle, LogOut } from 'lucide-react';
import { Menu, Transition } from '@headlessui/react';
import { Fragment } from 'react';

interface HeaderProps {
  userName?: string;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({
  userName = 'Admin User',
  userEmail = 'admin@example.com'
}) => {

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-end h-16">
          {/* User Menu */}
          <div className="flex items-center gap-4">
            {/* User Menu */}
            <Menu as="div" className="relative">
              <Menu.Button className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-700">{userName}</p>
                  <p className="text-xs text-gray-500">{userEmail}</p>
                </div>
                <ChevronDown size={16} className="text-gray-400" />
              </Menu.Button>

              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="p-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={cn(
                            'flex items-center gap-3 w-full px-3 py-2 text-sm rounded-lg',
                            active ? 'bg-gray-100' : ''
                          )}
                        >
                          <User size={16} />
                          Mi Perfil
                        </button>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={cn(
                            'flex items-center gap-3 w-full px-3 py-2 text-sm rounded-lg',
                            active ? 'bg-gray-100' : ''
                          )}
                        >
                          <Settings size={16} />
                          Configuración
                        </button>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={cn(
                            'flex items-center gap-3 w-full px-3 py-2 text-sm rounded-lg',
                            active ? 'bg-gray-100' : ''
                          )}
                        >
                          <HelpCircle size={16} />
                          Ayuda
                        </button>
                      )}
                    </Menu.Item>
                    <div className="border-t border-gray-100 my-1"></div>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          className={cn(
                            'flex items-center gap-3 w-full px-3 py-2 text-sm rounded-lg text-red-600',
                            active ? 'bg-red-50' : ''
                          )}
                        >
                          <LogOut size={16} />
                          Cerrar Sesión
                        </button>
                      )}
                    </Menu.Item>
                  </div>
                </Menu.Items>
              </Transition>
            </Menu>
          </div>
        </div>
      </div>
    </header>
  );
};