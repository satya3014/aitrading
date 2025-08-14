'use client';

import React, { useState, useEffect } from 'react';
import LoginForm from '@/components/LoginForm';
import OnboardingContainer from '@/components/OnboardingContainer';
import DashboardContainer from '@/components/DashboardContainer';
import WalletConnection from '@/components/WalletConnection';
import { useTheme } from '@/components/ThemeProvider';
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  onboardingCompleted?: boolean;
}

export default function Home() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWalletConnection, setShowWalletConnection] = useState(false);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const { user, handleLogOut } = useDynamicContext();

  useEffect(() => {
    // Check for existing session on app load
    const savedUser = localStorage.getItem('userData');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        validateSession(user);
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('userData');
        setLoading(false);
      }
    } else {
      // If no saved user, clear any existing Dynamic.xyz session
      if (handleLogOut) {
        handleLogOut().catch(error => {
          console.log('No existing Dynamic session to clear');
        });
      }
      setLoading(false);
    }
  }, [handleLogOut]);

  // Check if user has both email login and wallet connection
  useEffect(() => {
    if (userData && user) {
      // Both email and wallet are connected, proceed to dashboard
      setShowWalletConnection(false);
    } else if (userData && !user) {
      // Email logged in but wallet not connected
      setShowWalletConnection(true);
    } else if (userData && user && user.email !== userData.email) {
      // Dynamic.xyz user doesn't match email user - clear Dynamic session
      console.log('User mismatch detected, clearing Dynamic session');
      if (handleLogOut) {
        handleLogOut().catch(error => {
          console.log('Error clearing Dynamic session:', error);
        });
      }
      setShowWalletConnection(true);
    }
  }, [userData, user, handleLogOut]);

  const validateSession = async (user: UserData) => {
    try {
      const res = await fetch(`/api/onboarding/${encodeURIComponent(user.email)}`);
      if (res.ok) {
        const userData = await res.json();
        setUserData(userData);
        localStorage.setItem('userData', JSON.stringify(userData));
      } else {
        localStorage.removeItem('userData');
      }
    } catch (error) {
      console.error('Session validation error:', error);
      localStorage.removeItem('userData');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = (user: UserData) => {
    setUserData(user);
    setShowOnboarding(false);
    localStorage.setItem('userData', JSON.stringify(user));
  };

  const handleLogin = async (user: UserData) => {
    // Clear any existing Dynamic.xyz session when a new user logs in
    if (handleLogOut) {
      try {
        await handleLogOut();
      } catch (error) {
        console.log('No existing Dynamic session to clear');
      }
    }
    
    setUserData(user);
    localStorage.setItem('userData', JSON.stringify(user));
  };

  const handleLogout = async () => {
    // Clear user data and localStorage immediately to go to login page
    setUserData(null);
    setShowOnboarding(false);
    setShowWalletConnection(false);
    localStorage.removeItem('userData');
    
    // Clear Dynamic.xyz session on logout (after clearing local state)
    if (handleLogOut) {
      try {
        await handleLogOut();
      } catch (error) {
        console.log('Error clearing Dynamic session:', error);
      }
    }
  };

  const handleProfileUpdate = (updatedData: Partial<UserData>) => {
    if (userData) {
      const updatedUser = { ...userData, ...updatedData };
      setUserData(updatedUser);
      localStorage.setItem('userData', JSON.stringify(updatedUser));
    }
  };

  const handleWalletConnected = () => {
    // Wallet is connected, proceed to dashboard
    setShowWalletConnection(false);
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  if (showOnboarding) {
    return <OnboardingContainer onComplete={handleOnboardingComplete} onBack={() => setShowOnboarding(false)} />;
  }

  if (showWalletConnection && userData) {
    return <WalletConnection userData={userData} onWalletConnected={handleWalletConnected} />;
  }

  if (userData && user) {
    return <DashboardContainer userData={userData} onLogout={handleLogout} onProfileUpdate={handleProfileUpdate} />;
  }

  return (
    <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
      <LoginForm onLogin={handleLogin} onShowOnboarding={() => setShowOnboarding(true)} />
    </div>
  );
}
