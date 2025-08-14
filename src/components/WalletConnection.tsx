'use client';

import React, { useState, useEffect } from 'react';
import { useDynamicContext, DynamicWidget } from "@dynamic-labs/sdk-react-core";
import { useTheme } from './ThemeProvider';

interface WalletConnectionProps {
  userData: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  onWalletConnected: () => void;
}

export default function WalletConnection({ userData, onWalletConnected }: WalletConnectionProps) {
  const { user, primaryWallet } = useDynamicContext();
  const { theme } = useTheme();

  useEffect(() => {
    // If wallet is already connected and user matches, proceed to dashboard
    if (user && primaryWallet && user.email === userData.email) {
      console.log('Wallet connected, proceeding to dashboard');
      onWalletConnected();
    } else if (user && user.email !== userData.email) {
      // User mismatch - this should be handled by the parent component
      console.log('User mismatch in WalletConnection component');
    }
  }, [user, primaryWallet, onWalletConnected, userData.email]);

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
      <div className={`max-w-md w-full p-8 rounded-2xl shadow-lg ${
        theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
      }`}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome back, {userData.firstName || userData.email}! 
            To access the trading dashboard, please connect your wallet.
          </p>
        </div>

        <div className="space-y-4">
          {user && primaryWallet ? (
            // Wallet is connected
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-center mb-2">
                  <svg className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-green-600 dark:text-green-400 font-medium">Wallet Connected</span>
                </div>
                <p className="text-sm text-green-600 dark:text-green-400">
                  {primaryWallet.connector.name} • {primaryWallet.address?.slice(0, 6)}...{primaryWallet.address?.slice(-4)}
                </p>
              </div>
            </div>
          ) : (
            // Wallet not connected - just show the DynamicWidget
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Click below to connect your wallet:
                </p>
                <div className="flex justify-center">
                  <DynamicWidget />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              By connecting your wallet, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
