'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '../ThemeProvider';

interface PortfolioData {
  portfolio_value: string;
  equity: string;
  cash: string;
  buying_power: string;
  long_market_value: string;
  short_market_value: string;
}

export default function PortfolioSummary() {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      const response = await fetch('/api/alpaca/account');
      if (response.ok) {
        const data = await response.json();
        setPortfolioData(data);
      }
    } catch (error) {
      console.error('Error fetching portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(value));
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-lg shadow-lg ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded"></div>
            <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded"></div>
            <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-lg shadow-lg ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <h2 className="text-xl font-semibold mb-4">Portfolio Summary</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
        }`}>
          <div className="text-sm text-gray-500 dark:text-gray-400">Total Value</div>
          <div className="text-2xl font-bold text-green-600">
            {portfolioData ? formatCurrency(portfolioData.portfolio_value) : '$0.00'}
          </div>
        </div>
        
        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
        }`}>
          <div className="text-sm text-gray-500 dark:text-gray-400">Cash</div>
          <div className="text-2xl font-bold text-blue-600">
            {portfolioData ? formatCurrency(portfolioData.cash) : '$0.00'}
          </div>
        </div>
        
        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
        }`}>
          <div className="text-sm text-gray-500 dark:text-gray-400">Buying Power</div>
          <div className="text-2xl font-bold text-purple-600">
            {portfolioData ? formatCurrency(portfolioData.buying_power) : '$0.00'}
          </div>
        </div>
        
        <div className={`p-4 rounded-lg ${
          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
        }`}>
          <div className="text-sm text-gray-500 dark:text-gray-400">Invested</div>
          <div className="text-2xl font-bold text-orange-600">
            {portfolioData ? formatCurrency(portfolioData.long_market_value) : '$0.00'}
          </div>
        </div>
      </div>
      
      <div className="mt-6 flex justify-between items-center">
        <button
          onClick={fetchPortfolioData}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
        
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
