import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Finnhub API Configuration
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const FINNHUB_BASE_URL = 'https://finnhub.io/api/v1';

// Helper function to make Finnhub API requests
const makeFinnhubRequest = async (endpoint: string, params: Record<string, string> = {}) => {
  const url = `${FINNHUB_BASE_URL}${endpoint}`;
  
  try {
    const response = await axios.get(url, {
      params: {
        token: FINNHUB_API_KEY,
        ...params
      }
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ Finnhub API error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: url
    });
    throw error;
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'general';
    const minId = searchParams.get('minId') || '0';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    console.log('Fetching market news from Finnhub API...');
    
    // Fetch news from Finnhub API
    const newsData = await makeFinnhubRequest('/news', {
      category: category,
      minId: minId
    });

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedNews = newsData.slice(startIndex, endIndex);
    const totalPages = Math.ceil(newsData.length / limit);

    // Transform Finnhub data to our format
    const transformedNews = paginatedNews.map((item: any, index: number) => ({
      id: item.id?.toString() || `news-${index}`,
      title: item.headline || 'No title available',
      summary: item.summary || 'No summary available',
      source: item.source || 'Unknown Source',
      publishedAt: new Date(item.datetime * 1000).toISOString(), // Convert Unix timestamp
      url: item.url || '#',
      image: item.image || null,
      category: item.category || 'general'
    }));

    console.log(`Successfully fetched ${transformedNews.length} news articles (page ${page} of ${totalPages})`);
    
    return NextResponse.json({
      news: transformedNews,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalItems: newsData.length,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    });

  } catch (error: any) {
    console.error('Error fetching news:', error.response?.data || error.message);
    
    // Return demo data when API fails
    const demoNews = [
      {
        id: '1',
        title: 'Federal Reserve Signals Potential Rate Cuts in 2024',
        summary: 'The Federal Reserve indicated today that it may consider interest rate cuts in the coming year as inflation continues to moderate.',
        source: 'Financial Times',
        publishedAt: new Date().toISOString(),
        url: '#',
        image: null,
        category: 'general'
      },
      {
        id: '2',
        title: 'Tech Stocks Rally on Strong Earnings Reports',
        summary: 'Major technology companies reported better-than-expected earnings, driving a broad market rally in the tech sector.',
        source: 'Wall Street Journal',
        publishedAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        url: '#',
        image: null,
        category: 'technology'
      },
      {
        id: '3',
        title: 'Oil Prices Stabilize After Recent Volatility',
        summary: 'Crude oil prices have stabilized following recent geopolitical tensions and supply concerns in the Middle East.',
        source: 'Reuters',
        publishedAt: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
        url: '#',
        image: null,
        category: 'energy'
      },
      {
        id: '4',
        title: 'Cryptocurrency Market Shows Signs of Recovery',
        summary: 'Bitcoin and other major cryptocurrencies have shown signs of recovery after recent market corrections.',
        source: 'CoinDesk',
        publishedAt: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
        url: '#',
        image: null,
        category: 'crypto'
      },
      {
        id: '5',
        title: 'European Markets Open Higher on Positive Economic Data',
        summary: 'European stock markets opened higher today following positive economic indicators from major economies.',
        source: 'Bloomberg',
        publishedAt: new Date(Date.now() - 14400000).toISOString(), // 4 hours ago
        url: '#',
        image: null,
        category: 'general'
      }
    ];
    
    return NextResponse.json({
      news: demoNews,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: demoNews.length,
        itemsPerPage: demoNews.length,
        hasNextPage: false,
        hasPreviousPage: false
      }
    });
  }
}
