'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '../ThemeProvider';

interface TradingSignal {
  id: string;
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  price: number;
  reasoning: string;
  timestamp: string;
}

interface AISignalsResponse {
  signals: TradingSignal[];
  total: number;
  error?: string;
}

export default function AITradingSignals() {
  const [signals, setSignals] = useState<TradingSignal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [priceLoading, setPriceLoading] = useState(false);
  const [expandedSignals, setExpandedSignals] = useState<Set<string>>(new Set());
  const { theme } = useTheme();

  const fetchAISignals = async (filter: string = 'all') => {
    try {
      setLoading(true);
      setPriceLoading(true);
      setError(null);
      
      let url = '/api/ai-signals?limit=10';
      
      if (filter === 'buy') {
        url += '&signal=BUY';
      } else if (filter === 'sell') {
        url += '&signal=SELL';
      } else if (filter === 'hold') {
        url += '&signal=HOLD';
      } else if (filter === 'high-confidence') {
        url += '&minConfidence=80';
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch AI signals');
      }
      
      const data: AISignalsResponse = await response.json();
      setSignals(data.signals);
      
      if (data.error) {
        setError(data.error);
      }
    } catch (err) {
      console.error('Error fetching AI signals:', err);
      setError('Failed to load AI signals. Please try again later.');
    } finally {
      setLoading(false);
      setPriceLoading(false);
    }
  };

  useEffect(() => {
    fetchAISignals(selectedFilter);
  }, [selectedFilter]);

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BUY':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'SELL':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'HOLD':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatReasoning = (reasoning: string) => {
    // Split by ** headers and format them
    const parts = reasoning.split(/(\*\*[^*]+\*\*)/);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        // This is a header
        const headerText = part.slice(2, -2);
        return (
          <div key={index} className="font-semibold text-blue-600 dark:text-blue-400 mb-2 mt-3 first:mt-0">
            {headerText}
          </div>
        );
      } else if (part.trim()) {
        // This is content - check for numbered lists
        const content = part.trim();
        const lines = content.split('\n');
        
        return (
          <div key={index} className="text-sm text-gray-600 dark:text-gray-300 mb-2 leading-relaxed">
            {lines.map((line, lineIndex) => {
              const trimmedLine = line.trim();
              
              // Check for numbered list items (e.g., "1. ", "2. ", "3. ")
              const numberedListMatch = trimmedLine.match(/^(\d+)\.\s+(.+)$/);
              if (numberedListMatch) {
                const [, number, text] = numberedListMatch;
                return (
                  <div key={lineIndex} className="flex items-start mb-1">
                    <span className="font-medium text-blue-600 dark:text-blue-400 mr-2 min-w-[20px]">
                      {number}.
                    </span>
                    <span>{text}</span>
                  </div>
                );
              }
              
              // Check for bullet points (e.g., "• ", "- ", "* ")
              const bulletMatch = trimmedLine.match(/^[•\-*]\s+(.+)$/);
              if (bulletMatch) {
                const [, text] = bulletMatch;
                return (
                  <div key={lineIndex} className="flex items-start mb-1">
                    <span className="text-blue-600 dark:text-blue-400 mr-2">•</span>
                    <span>{text}</span>
                  </div>
                );
              }
              
              // Regular text
              if (trimmedLine) {
                return (
                  <div key={lineIndex} className="mb-1">
                    {trimmedLine}
                  </div>
                );
              }
              
              return null;
            })}
          </div>
        );
      }
      return null;
    });
  };

  const truncateReasoning = (reasoning: string, maxLength: number = 200) => {
    if (reasoning.length <= maxLength) return reasoning;
    return reasoning.substring(0, maxLength) + '...';
  };

  const toggleExpanded = (signalId: string) => {
    const newExpanded = new Set(expandedSignals);
    if (newExpanded.has(signalId)) {
      newExpanded.delete(signalId);
    } else {
      newExpanded.add(signalId);
    }
    setExpandedSignals(newExpanded);
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-lg shadow-lg ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i}>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-full mb-2"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
              </div>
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">AI Trading Signals</h2>
        <div className="flex items-center space-x-2">
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className={`px-3 py-1 text-sm border rounded ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-gray-50 border-gray-300 text-gray-900'
            }`}
          >
            <option value="all">All Signals</option>
            <option value="buy">Buy Signals</option>
            <option value="sell">Sell Signals</option>
            <option value="hold">Hold Signals</option>
            <option value="high-confidence">High Confidence (80%+)</option>
          </select>
          <button
            onClick={() => fetchAISignals(selectedFilter)}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {signals.map((signal) => (
          <div
            key={signal.id}
            className={`p-4 rounded-lg border ${
              theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'
            }`}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center space-x-3">
                <span className="font-semibold text-lg">{signal.symbol}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSignalColor(signal.signal)}`}>
                  {signal.signal}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Confidence: <span className={`font-medium ${getConfidenceColor(signal.confidence)}`}>
                    {signal.confidence}%
                  </span>
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500">
                  {formatDate(signal.timestamp)}
                </div>
              </div>
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Current Price:</span>
                  {priceLoading ? (
                    <span className="ml-2 text-gray-400 dark:text-gray-500">Loading...</span>
                  ) : signal.price > 0 ? (
                    <span className="ml-2 font-bold text-lg text-green-600 dark:text-green-400">
                      {signal.price < 0.000001 ? `$${signal.price.toFixed(8)}` :
                       signal.price < 0.0001 ? `$${signal.price.toFixed(6)}` : 
                       signal.price < 0.01 ? `$${signal.price.toFixed(4)}` : 
                       `$${signal.price.toFixed(2)}`}
                    </span>
                  ) : (
                    <span className="ml-2 text-red-500 dark:text-red-400">Price unavailable</span>
                  )}
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500">
                  {signal.price > 0 ? 'Live from Finnhub' : 'Price data unavailable'}
                </div>
              </div>
            </div>

            <div className="mb-3">
              <div className="text-sm text-gray-600 dark:text-gray-300">
                {expandedSignals.has(signal.id) ? (
                  <div>
                    {formatReasoning(signal.reasoning)}
                  </div>
                ) : (
                  <div>
                    {formatReasoning(truncateReasoning(signal.reasoning))}
                  </div>
                )}
              </div>
              
              {signal.reasoning.length > 200 && (
                <button
                  onClick={() => toggleExpanded(signal.id)}
                  className="text-blue-600 dark:text-blue-400 text-xs font-medium hover:underline mt-2"
                >
                  {expandedSignals.has(signal.id) ? 'Show Less' : 'Read More'}
                </button>
              )}
            </div>

            <div className="flex space-x-2">
              <button className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                Execute Trade
              </button>
              <button className="px-3 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">⚠️</div>
          <p className="text-red-500 dark:text-red-400 mb-2">{error}</p>
          <button
            onClick={() => fetchAISignals(selectedFilter)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      )}

      {!error && signals.length === 0 && !loading && (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🤖</div>
          <p className="text-gray-500 dark:text-gray-400">No AI signals available</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            AI analysis is being performed on your watchlist
          </p>
        </div>
      )}
    </div>
  );
}
