'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from './ThemeProvider';
import Sidebar from './dashboard/Sidebar';
import Header from './dashboard/Header';
import PortfolioSummary from './dashboard/PortfolioSummary';
import PortfolioChart from './dashboard/PortfolioChart';
import HoldingsTable from './dashboard/HoldingsTable';
import Watchlist from './dashboard/Watchlist';
import MarketNews from './dashboard/MarketNews';
import AITradingSignals from './dashboard/AITradingSignals';
import Wallet from './dashboard/Wallet';

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  onboardingCompleted?: boolean;
}

interface DashboardContainerProps {
  userData: UserData;
  onLogout: () => Promise<void>;
  onProfileUpdate: (data: Partial<UserData>) => void;
}

export default function DashboardContainer({ userData, onLogout, onProfileUpdate }: DashboardContainerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme } = useTheme();

  const renderMainContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <PortfolioSummary />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PortfolioChart />
              <AITradingSignals />
            </div>
            <HoldingsTable />
          </div>
        );
      case 'portfolio':
        return (
          <div className="space-y-6">
            <PortfolioSummary />
            <PortfolioChart />
            <HoldingsTable />
          </div>
        );
      case 'watchlist':
        return <Watchlist userData={userData} />;
      case 'wallet':
        return <Wallet />;
      case 'news':
        return <MarketNews />;
      case 'signals':
        return <AITradingSignals />;
      default:
        return (
          <div className="space-y-6">
            <PortfolioSummary />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PortfolioChart />
              <AITradingSignals />
            </div>
            <HoldingsTable />
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        userData={userData}
        onLogout={onLogout}
      />
      
      <div className="lg:ml-64">
        <Header 
          onMenuClick={() => setSidebarOpen(true)}
          userData={userData}
          onProfileUpdate={onProfileUpdate}
        />
        
        <main className="p-6">
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
}
