'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '../ThemeProvider';

interface Position {
  symbol: string;
  qty: string;
  market_value: string;
  unrealized_pl: string;
  unrealized_plpc: string;
  current_price: string;
  avg_entry_price: string;
}

export default function HoldingsTable() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      const response = await fetch('/api/alpaca/positions');
      if (response.ok) {
        const data = await response.json();
        setPositions(data);
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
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

  const formatPercentage = (value: string) => {
    return `${(parseFloat(value) * 100).toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-lg shadow-lg ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-gray-300 dark:bg-gray-600 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-lg shadow-lg ${
      theme === 'dark' ? 'bg-gray-800' : 'bg-white'
    }`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Holdings</h2>
        <button
          onClick={fetchPositions}
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>
      
      {positions.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">📊</div>
          <p className="text-gray-500 dark:text-gray-400">No positions found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <th className="text-left py-3 px-4 font-semibold">Symbol</th>
                <th className="text-right py-3 px-4 font-semibold">Quantity</th>
                <th className="text-right py-3 px-4 font-semibold">Market Value</th>
                <th className="text-right py-3 px-4 font-semibold">Unrealized P/L</th>
                <th className="text-right py-3 px-4 font-semibold">P/L %</th>
                <th className="text-right py-3 px-4 font-semibold">Current Price</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((position, index) => (
                <tr
                  key={index}
                  className={`border-b ${
                    theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                  } hover:bg-gray-50 dark:hover:bg-gray-700`}
                >
                  <td className="py-3 px-4 font-semibold">{position.symbol}</td>
                  <td className="py-3 px-4 text-right">{position.qty}</td>
                  <td className="py-3 px-4 text-right">{formatCurrency(position.market_value)}</td>
                  <td className={`py-3 px-4 text-right ${
                    parseFloat(position.unrealized_pl) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(position.unrealized_pl)}
                  </td>
                  <td className={`py-3 px-4 text-right ${
                    parseFloat(position.unrealized_plpc) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatPercentage(position.unrealized_plpc)}
                  </td>
                  <td className="py-3 px-4 text-right">{formatCurrency(position.current_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
