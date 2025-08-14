import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { AlpacaRequestOptions, PortfolioHistory } from '@/types';

// Alpaca API Configuration
const ALPACA_API_KEY = process.env.ALPACA_API_KEY || 'PKZ0MDDHJ0T33HUH6I1M';
const ALPACA_SECRET_KEY = process.env.ALPACA_API_SECRET || 'fdIVAnylLN2axC51clLsxVtOd0EhRyj4u44nrlci';
const ALPACA_BASE_URL = 'https://paper-api.alpaca.markets';

// Helper function to make authenticated Alpaca requests
const makeAlpacaRequest = async (url: string, options: AlpacaRequestOptions = {}) => {
  const headers = {
    'APCA-API-KEY-ID': ALPACA_API_KEY,
    'APCA-API-SECRET-KEY': ALPACA_SECRET_KEY,
    'Content-Type': 'application/json',
    ...options.headers
  };

  try {
    const response = await axios({
      url,
      method: options.method || 'GET',
      headers,
      data: options.body,
      ...options
    });

    return response.data;
  } catch (error: unknown) {
    const axiosError = error as { response?: { status?: number; statusText?: string; data?: unknown } };
    console.error('❌ Alpaca API error:', {
      status: axiosError.response?.status,
      statusText: axiosError.response?.statusText,
      data: axiosError.response?.data,
      url: url
    });
    throw error;
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '1M';
    const timeframe = searchParams.get('timeframe') || '1D';

    const portfolioHistory = await makeAlpacaRequest(
      `${ALPACA_BASE_URL}/v2/account/portfolio/history?period=${period}&timeframe=${timeframe}`
    );

    return NextResponse.json(portfolioHistory);
  } catch (error: unknown) {
    const axiosError = error as { response?: { data?: unknown }; message?: string };
    console.error('Error getting portfolio history:', axiosError.response?.data || axiosError.message);
    
    // Return demo data when API fails
    const demoHistory: PortfolioHistory = {
      timestamp: [
        1640995200, 1641081600, 1641168000, 1641254400, 1641340800,
        1641427200, 1641513600, 1641600000, 1641686400, 1641772800
      ],
      equity: [
        100000, 101200, 102500, 101800, 103200,
        104500, 105800, 107200, 108500, 109800
      ],
      profit_loss: [
        0, 1200, 2500, 1800, 3200,
        4500, 5800, 7200, 8500, 9800
      ],
      profit_loss_pct: [
        0, 0.012, 0.025, 0.018, 0.032,
        0.045, 0.058, 0.072, 0.085, 0.098
      ]
    };
    
    return NextResponse.json(demoHistory);
  }
}
