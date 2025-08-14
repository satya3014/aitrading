'use client';

import React, { useState } from 'react';
import { useTheme } from '../ThemeProvider';
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  onboardingCompleted?: boolean;
}

interface HeaderProps {
  onMenuClick: () => void;
  userData: UserData;
  onProfileUpdate: (data: Partial<UserData>) => void;
}

export default function Header({ onMenuClick, userData, onProfileUpdate }: HeaderProps) {
  const { theme } = useTheme();
  const { user } = useDynamicContext();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className={`sticky top-0 z-30 border-b ${
      theme === 'dark' 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-center justify-between px-6 py-4">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Page title */}
        <div className="flex-1 lg:ml-0">
          <h1 className="text-xl font-semibold">Dashboard</h1>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Wallet Status */}
          <div className="hidden md:flex items-center space-x-2 px-3 py-1 rounded-lg border ${
            user 
              ? 'bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
              : 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800'
          }">
            <div className={`w-2 h-2 rounded-full ${
              user ? 'bg-green-500' : 'bg-red-500'
            }`}></div>
            <span className={`text-xs font-medium ${
              user 
                ? 'text-green-700 dark:text-green-400' 
                : 'text-red-700 dark:text-red-400'
            }`}>
              {user ? '💰 Connected' : '💰 Disconnected'}
            </span>
          </div>

          {/* Notifications */}
          <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 relative">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM10.5 3.75a6 6 0 0 1 6 6v4.5l2.5 2.5H2.5L5 14.25V9.75a6 6 0 0 1 6-6z" />
            </svg>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Profile dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {userData.firstName?.[0] || userData.email[0].toUpperCase()}
              </div>
              <span className="hidden md:block text-sm font-medium">
                {userData.firstName} {userData.lastName}
              </span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showProfileMenu && (
              <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-lg py-1 z-50 ${
                theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              }`}>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    // Handle profile settings
                  }}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  Profile Settings
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    // Handle account settings
                  }}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  Account Settings
                </button>
                <hr className={`my-1 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`} />
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    // Handle help
                  }}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  Help & Support
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
