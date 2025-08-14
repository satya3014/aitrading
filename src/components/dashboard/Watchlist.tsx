'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '../ThemeProvider';

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  onboardingCompleted?: boolean;
}

interface WatchlistItem {
  symbol: string;
  price: number;
  change: number | null;
  changePercent: number | null;
  previousClose?: number;
  open?: number;
  high?: number;
  low?: number;
  volume?: number;
}

interface CompanyNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

interface CompanyProfile {
  country: string;
  currency: string;
  exchange: string;
  ipo: string;
  marketCapitalization: number;
  name: string;
  phone: string;
  shareOutstanding: number;
  ticker: string;
  weburl: string;
  logo: string;
  finnhubIndustry: string;
}

interface FinnhubQuote {
  c: number;      // Current price
  d: number;      // Change
  dp: number;     // Percent change
  h: number;      // High price of the day
  l: number;      // Low price of the day
  o: number;      // Open price of the day
  pc: number;     // Previous close price
  v?: number;     // Volume
}

interface WatchlistProps {
  userData: UserData;
}

export default function Watchlist({ userData }: WatchlistProps) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newSymbol, setNewSymbol] = useState('');
  const [addingSymbol, setAddingSymbol] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [companyNews, setCompanyNews] = useState<CompanyNews[]>([]);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const { theme } = useTheme();

  const fetchQuote = async (symbol: string): Promise<WatchlistItem | null> => {
    try {
      const response = await fetch(`/api/finnhub/quote?symbol=${symbol}`);
      
      if (response.status === 429) {
        console.warn(`Rate limit hit for ${symbol}, skipping...`);
        return null;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to fetch quote for ${symbol}`);
      }
      
      const data: FinnhubQuote = await response.json();
      
      // Check if we got valid data (price should be greater than 0)
      if (!data.c || data.c <= 0) {
        console.warn(`Invalid or unavailable data for ${symbol}: price = ${data.c}`);
        return null;
      }
      
      return {
        symbol: symbol.toUpperCase(),
        price: data.c || 0,
        change: data.d !== undefined ? data.d : null,
        changePercent: data.dp !== undefined ? data.dp : null,
        previousClose: data.pc,
        open: data.o,
        high: data.h,
        low: data.l,
        volume: data.v
      };
    } catch (error) {
      console.error(`Error fetching quote for ${symbol}:`, error);
      return null;
    }
  };

  const safeFormatNumber = (value: number | null, decimals: number = 2): string => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'N/A';
    }
    return value.toFixed(decimals);
  };

  const fetchUserWatchlist = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get user's saved watchlist from database
      const response = await fetch(`/api/watchlist?email=${encodeURIComponent(userData.email)}`);
      if (!response.ok) {
        throw new Error('Failed to fetch user watchlist');
      }
      
      const data = await response.json();
      const userSymbols = data.watchlist || [];
      
      // Only fetch quotes for symbols the user has explicitly added
      const validQuotes: WatchlistItem[] = [];
      for (const symbol of userSymbols) {
        try {
          const quote = await fetchQuote(symbol);
          if (quote) {
            validQuotes.push(quote);
          }
          // Add a small delay between requests to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Error fetching quote for ${symbol}:`, error);
          // Continue with other symbols even if one fails
        }
      }
      
      setWatchlist(validQuotes);
      
      if (userSymbols.length > 0 && validQuotes.length === 0) {
        setError('Failed to fetch any watchlist data. Please try refreshing.');
      } else if (validQuotes.length < userSymbols.length) {
        setError(`Successfully loaded ${validQuotes.length} of ${userSymbols.length} symbols. Some data may be temporarily unavailable.`);
      }
    } catch (error) {
      console.error('Error fetching watchlist data:', error);
      setError('Failed to load watchlist data');
    } finally {
      setLoading(false);
    }
  };

  const refreshWatchlist = async () => {
    // Clear any existing errors before refreshing
    setError(null);
    await fetchUserWatchlist();
  };

  const fetchCompanyDetails = async (symbol: string) => {
    try {
      setLoadingDetails(true);
      setError(null);
      
      // Fetch company news and profile in parallel
      const [newsResponse, profileResponse] = await Promise.all([
        fetch(`/api/finnhub/company-news?symbol=${symbol}`),
        fetch(`/api/finnhub/company-profile?symbol=${symbol}`)
      ]);
      
      if (newsResponse.ok) {
        const newsData = await newsResponse.json();
        setCompanyNews(newsData.news || []);
      }
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setCompanyProfile(profileData);
      }
      
      setSelectedSymbol(symbol);
    } catch (error) {
      console.error('Error fetching company details:', error);
      setError('Failed to load company details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeDetails = () => {
    setSelectedSymbol(null);
    setCompanyNews([]);
    setCompanyProfile(null);
  };

  useEffect(() => {
    // Load user's watchlist on component mount
    fetchUserWatchlist();
  }, [userData.email]);

  const addToWatchlist = async () => {
    if (newSymbol.trim()) {
      const symbol = newSymbol.toUpperCase().trim();
      
      // Check if symbol already exists
      if (watchlist.some(item => item.symbol === symbol)) {
        setError(`${symbol} is already in your watchlist`);
        return;
      }
      
      setAddingSymbol(true);
      setError(null);
      
      try {
        // First, validate the symbol by fetching a quote
        const validationQuote = await fetchQuote(symbol);
        
        if (!validationQuote || validationQuote.price <= 0) {
          setError(`${symbol} appears to be invalid or unavailable. Please check the symbol and try again.`);
          return;
        }
        
        // If validation passes, add to database
        const response = await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userData.email, symbol })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData.message || `Failed to add ${symbol} to watchlist`);
          return;
        }
        
        // Add to local state
        setWatchlist([...watchlist, validationQuote]);
        setNewSymbol('');
      } catch (error) {
        setError(`Failed to add ${symbol} to watchlist. Please check the symbol and try again.`);
      } finally {
        setAddingSymbol(false);
      }
    }
  };

  const removeFromWatchlist = async (symbol: string) => {
    try {
      // Remove from database
      const response = await fetch(`/api/watchlist?email=${encodeURIComponent(userData.email)}&symbol=${symbol}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        // Remove from local state
        const updatedWatchlist = watchlist.filter(item => item.symbol !== symbol);
        setWatchlist(updatedWatchlist);
        

      } else {
        setError('Failed to remove symbol from watchlist');
      }
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      setError('Failed to remove symbol from watchlist');
    }
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-lg shadow-lg ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Watchlist</h2>
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Add symbol (e.g., AAPL)"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addToWatchlist()}
            disabled={addingSymbol}
            className={`px-3 py-1 text-sm border rounded ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
            } ${addingSymbol ? 'opacity-50 cursor-not-allowed' : ''}`}
          />
          <button
            onClick={addToWatchlist}
            disabled={addingSymbol}
            className={`px-3 py-1 text-sm text-white rounded ${
              addingSymbol 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {addingSymbol ? 'Adding...' : 'Add'}
          </button>
          <button
            onClick={refreshWatchlist}
            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {watchlist.map((item) => (
          <div
            key={item.symbol}
            className={`flex items-center justify-between p-3 rounded-lg ${
              theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className="font-semibold">{item.symbol}</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                ${item.price < 0.000001 ? item.price.toFixed(8) :
                  item.price < 0.0001 ? item.price.toFixed(6) :
                  item.price < 0.01 ? item.price.toFixed(4) :
                  item.price.toFixed(2)}
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className={`text-sm font-medium ${
                item.change && item.change >= 0 ? 'text-green-600' : item.change && item.change < 0 ? 'text-red-600' : 'text-gray-500'
              }`}>
                {item.change !== null && item.changePercent !== null ? (
                  <>
                    {item.change >= 0 ? '+' : ''}{safeFormatNumber(item.change)} ({item.changePercent >= 0 ? '+' : ''}{safeFormatNumber(item.changePercent)}%)
                  </>
                ) : (
                  <span className="text-gray-500">Data unavailable</span>
                )}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => fetchCompanyDetails(item.symbol)}
                  className="text-blue-500 hover:text-blue-700 text-sm px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                >
                  Details
                </button>
                <button
                  onClick={() => removeFromWatchlist(item.symbol)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className={`mb-4 p-3 border rounded-lg ${
          error.includes('Rate limit') || error.includes('temporarily unavailable')
            ? 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700'
            : 'bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-700'
        }`}>
          <p className={`text-sm ${
            error.includes('Rate limit') || error.includes('temporarily unavailable')
              ? 'text-yellow-700 dark:text-yellow-300'
              : 'text-red-600 dark:text-red-400'
          }`}>
            {error}
            {error.includes('Rate limit') && (
              <span className="block mt-1 text-xs">
                This is normal - Finnhub has rate limits. Try refreshing in a moment.
              </span>
            )}
          </p>
        </div>
      )}

      {watchlist.length === 0 && !loading && (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">👀</div>
          <p className="text-gray-500 dark:text-gray-400">Your watchlist is empty</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Add symbols above to start tracking their performance
          </p>
        </div>
      )}

      {/* Company Details Modal */}
      {selectedSymbol && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-lg shadow-xl ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">
                  {companyProfile?.name || selectedSymbol} ({selectedSymbol})
                </h3>
                <button
                  onClick={closeDetails}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  ✕
                </button>
              </div>

              {loadingDetails ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Company Profile */}
                  {companyProfile && (
                    <div className={`p-4 rounded-lg ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <h4 className="font-semibold mb-3 text-blue-600 dark:text-blue-400">Company Profile</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Industry:</span>
                          <span className="ml-2">{companyProfile.finnhubIndustry}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Exchange:</span>
                          <span className="ml-2">{companyProfile.exchange}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Market Cap:</span>
                          <span className="ml-2">
                            ${(companyProfile.marketCapitalization / 1000000000).toFixed(2)}B
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">IPO Date:</span>
                          <span className="ml-2">{companyProfile.ipo}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Country:</span>
                          <span className="ml-2">{companyProfile.country}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 dark:text-gray-400">Currency:</span>
                          <span className="ml-2">{companyProfile.currency}</span>
                        </div>
                      </div>
                      {companyProfile.weburl && (
                        <div className="mt-3">
                          <a
                            href={companyProfile.weburl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                          >
                            Visit Company Website →
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Company News */}
                  <div>
                    <h4 className="font-semibold mb-3 text-blue-600 dark:text-blue-400">Latest News</h4>
                    {companyNews.length > 0 ? (
                      <div className="space-y-4">
                        {companyNews.slice(0, 5).map((news) => (
                          <div
                            key={news.id}
                            className={`p-4 rounded-lg border ${
                              theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-medium text-sm line-clamp-2">{news.headline}</h5>
                              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                                {new Date(news.datetime * 1000).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mb-2 line-clamp-3">
                              {news.summary}
                            </p>
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {news.source} • {news.category}
                              </span>
                              <a
                                href={news.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 dark:text-blue-400 hover:underline text-xs"
                              >
                                Read More →
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-sm">No recent news available</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
