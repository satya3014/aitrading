'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '../ThemeProvider';
import { NewsItem, NewsResponse, NewsPagination } from '@/types';

interface GainersLosersItem {
  change: number;
  percent_change: number;
  price: number;
  symbol: string;
}

interface GainersLosersResponse {
  gainers: GainersLosersItem[];
  losers: GainersLosersItem[];
  last_updated: string;
  market_type: string;
}

interface GainersLosersItem {
  change: number;
  percent_change: number;
  price: number;
  symbol: string;
}

interface GainersLosersResponse {
  gainers: GainersLosersItem[];
  losers: GainersLosersItem[];
  last_updated: string;
  market_type: string;
}

export default function MarketNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [showGainersLosers, setShowGainersLosers] = useState(false);
  const [gainersLosersData, setGainersLosersData] = useState<GainersLosersItem[]>([]);
  const [gainersLosersLoading, setGainersLosersLoading] = useState(false);
  const [pagination, setPagination] = useState<NewsPagination>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPreviousPage: false
  });
  
  // Gainers/Losers form state
  const [gainersLosersForm, setGainersLosersForm] = useState({
    marketType: 'crypto',
    range: '10',
    type: 'gainer'
  });
  
  const { theme } = useTheme();

  const fetchNews = async (category: string = 'general', page: number = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/news?category=${category}&page=${page}&limit=5`);
      if (!response.ok) {
        throw new Error('Failed to fetch news');
      }
      
      const newsResponse: NewsResponse = await response.json();
      setNews(newsResponse.news);
      setPagination(newsResponse.pagination);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError('Failed to load news. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const fetchGainersLosers = async () => {
    try {
      setGainersLosersLoading(true);
      setError(null);
      
      const url = `/api/gainers-losers?marketType=${gainersLosersForm.marketType}&range=${gainersLosersForm.range}&type=${gainersLosersForm.type}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }
      
      const data: GainersLosersItem[] = await response.json();
      setGainersLosersData(data);
      
    } catch (err) {
      console.error('Error fetching gainers/losers:', err);
      setError('Failed to load gainers/losers data. Please try again later.');
      setGainersLosersData([]);
    } finally {
      setGainersLosersLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory === 'gainers-losers') {
      setShowGainersLosers(true);
    } else {
      setShowGainersLosers(false);
      fetchNews(selectedCategory, 1);
    }
  }, [selectedCategory]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const stripHtml = (html: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  };

  const handleGainersLosersSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchGainersLosers();
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    }).format(price);
  };

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className={`p-6 rounded-lg shadow-lg ${
        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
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
        <h2 className="text-xl font-semibold">Market News</h2>
        <div className="flex items-center space-x-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className={`px-3 py-1 text-sm border rounded ${
              theme === 'dark'
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-gray-50 border-gray-300 text-gray-900'
            }`}
          >
            <option value="general">General</option>
            <option value="forex">Forex</option>
            <option value="crypto">Crypto</option>
            <option value="merger">Mergers</option>
            <option value="gainers-losers">Gainers/Losers</option>
          </select>
          <button
            onClick={() => fetchNews(selectedCategory, 1)}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Refresh
          </button>
          <button
            onClick={() => window.open('https://finnhub.io/news', '_blank')}
            className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            View All
          </button>
        </div>
      </div>

      {showGainersLosers ? (
        // Gainers/Losers Form and Data
        <div className="space-y-6">
          <form onSubmit={handleGainersLosersSubmit} className={`p-4 rounded-lg border ${
            theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'
          }`}>
            <h3 className="text-lg font-semibold mb-4">Gainers/Losers Configuration</h3>
            <div className="flex flex-wrap gap-4 items-end">
              {/* Market Type */}
              <div className="flex-1 min-w-[150px]">
                <label className="block text-sm font-medium mb-2">Market Type</label>
                <select
                  value={gainersLosersForm.marketType}
                  onChange={(e) => setGainersLosersForm(prev => ({ ...prev, marketType: e.target.value }))}
                  className={`w-full px-3 py-2 text-sm border rounded ${
                    theme === 'dark'
                      ? 'bg-gray-600 border-gray-500 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="crypto">Crypto</option>
                  <option value="stocks">Stocks</option>
                </select>
              </div>
              
              {/* Range */}
              <div className="flex-1 min-w-[150px]">
                <label className="block text-sm font-medium mb-2">Range</label>
                <select
                  value={gainersLosersForm.range}
                  onChange={(e) => setGainersLosersForm(prev => ({ ...prev, range: e.target.value }))}
                  className={`w-full px-3 py-2 text-sm border rounded ${
                    theme === 'dark'
                      ? 'bg-gray-600 border-gray-500 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="10">10</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                  <option value="500">500</option>
                </select>
              </div>
              
              {/* Type */}
              <div className="flex-1 min-w-[150px]">
                <label className="block text-sm font-medium mb-2">Type</label>
                <select
                  value={gainersLosersForm.type}
                  onChange={(e) => setGainersLosersForm(prev => ({ ...prev, type: e.target.value }))}
                  className={`w-full px-3 py-2 text-sm border rounded ${
                    theme === 'dark'
                      ? 'bg-gray-600 border-gray-500 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                >
                  <option value="gainer">Gainer</option>
                  <option value="loser">Loser</option>
                </select>
              </div>
              
              {/* Submit Button */}
              <div className="flex-1 min-w-[150px]">
                <button
                  type="submit"
                  disabled={gainersLosersLoading}
                  className={`w-full px-4 py-2 text-sm font-medium rounded ${
                    gainersLosersLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                  } text-white`}
                >
                  {gainersLosersLoading ? 'Loading...' : 'Submit'}
                </button>
              </div>
            </div>
          </form>

          {/* Data Display */}
          {gainersLosersLoading ? (
            <div className="animate-pulse">
              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4 mb-4"></div>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
                ))}
              </div>
            </div>
          ) : gainersLosersData.length > 0 ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Top {gainersLosersForm.range} {gainersLosersForm.type === 'gainer' ? 'Gainers' : 'Losers'} ({gainersLosersForm.marketType.toUpperCase()})
              </h3>
              {gainersLosersData.map((item, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'
                  } hover:shadow-md transition-shadow`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg font-bold text-gray-500">#{index + 1}</span>
                      <div>
                        <h4 className="font-semibold">{item.symbol}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Change: {formatChange(item.change)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">${formatPrice(item.price)}</div>
                      <div className={`text-sm font-medium ${
                        gainersLosersForm.type === 'gainer' 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {formatChange(item.percent_change)}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📈</div>
              <p className="text-gray-500 dark:text-gray-400">Click Submit to load gainers/losers data</p>
            </div>
          )}

          {error && showGainersLosers && (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">⚠️</div>
              <p className="text-red-500 dark:text-red-400 mb-2">{error}</p>
              <button
                onClick={fetchGainersLosers}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      ) : (
        // Regular News Display
        <>
          <div className="space-y-4">
            {news.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-lg border ${
                  theme === 'dark' ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'
                } hover:shadow-md transition-shadow`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm leading-tight">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 transition-colors"
                      >
                        {item.title}
                      </a>
                    </h3>
                    {item.category && (
                      <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                        item.category === 'crypto' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                        item.category === 'forex' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        item.category === 'merger' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
                        'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      }`}>
                        {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                    {formatDate(item.publishedAt)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
                  {stripHtml(item.summary)}
                </p>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {item.source}
                  </span>
                  <button
                    onClick={() => window.open(item.url, '_blank')}
                    className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    Read More →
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
                onClick={() => fetchNews(selectedCategory, 1)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          )}

          {!error && news.length === 0 && !loading && (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📰</div>
              <p className="text-gray-500 dark:text-gray-400">No news available for this category</p>
            </div>
          )}

          {/* Pagination Controls */}
          {!error && news.length > 0 && (
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing {news.length} of {pagination.totalItems} articles
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => fetchNews(selectedCategory, pagination.currentPage - 1)}
                  disabled={!pagination.hasPreviousPage}
                  className={`px-3 py-1 text-sm rounded ${
                    pagination.hasPreviousPage
                      ? 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Previous
                </button>
                
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                
                <button
                  onClick={() => fetchNews(selectedCategory, pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                  className={`px-3 py-1 text-sm rounded ${
                    pagination.hasNextPage
                      ? 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
