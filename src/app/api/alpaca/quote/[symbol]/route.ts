import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

// Alpaca API Configuration
const ALPACA_API_KEY = process.env.ALPACA_API_KEY || 'PKZ0MDDHJ0T33HUH6I1M';
const ALPACA_SECRET_KEY = process.env.ALPACA_API_SECRET || 'fdIVAnylLN2axC51clLsxVtOd0EhRyj4u44nrlci';
const ALPACA_DATA_URL = 'https://data.alpaca.markets';

// Helper function to make authenticated Alpaca requests
const makeAlpacaRequest = async (url: string, options: any = {}) => {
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
  } catch (error: any) {
    console.error('❌ Alpaca API error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: url
    });
    throw error;
  }
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;
  try {
    const quote = await makeAlpacaRequest(`${ALPACA_DATA_URL}/v2/stocks/${symbol}/quote`);
    return NextResponse.json(quote);
  } catch (error: any) {
    console.error('Error getting quote:', error.response?.data || error.message);
    
    // Return demo data when API fails
    const demoQuote = {
      symbol: symbol,
      ask: 155.50,
      ask_exchange: "NASDAQ",
      ask_size: 100,
      bid: 155.45,
      bid_exchange: "NASDAQ",
      bid_size: 150,
      last: 155.47,
      last_exchange: "NASDAQ",
      last_size: 200,
      timestamp: new Date().toISOString()
    };
    
    return NextResponse.json(demoQuote);
  }
}
