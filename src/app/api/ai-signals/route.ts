import { NextRequest, NextResponse } from 'next/server';
import { postgresService } from '@/lib/postgres';

// Finnhub API configuration
const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

// Helper function to make Finnhub API requests
async function makeFinnhubRequest(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`https://finnhub.io/api/v1${endpoint}`);
  url.searchParams.append('token', FINNHUB_API_KEY || '');
  
  // Add additional parameters
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString());
  
  if (!response.ok) {
    throw new Error(`Finnhub API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const symbol = searchParams.get('symbol');
    const signalType = searchParams.get('signal');
    const minConfidence = searchParams.get('minConfidence');

    console.log('Fetching AI trading signals from PostgreSQL...');

    let signals;

    if (symbol) {
      // Get signals for specific symbol
      signals = await postgresService.getAISignalsBySymbol(symbol, limit);
    } else if (signalType) {
      // Get signals by type (BUY/SELL/HOLD)
      signals = await postgresService.getSignalsByType(signalType, limit);
    } else if (minConfidence) {
      // Get signals by minimum confidence
      signals = await postgresService.getSignalsByConfidence(parseInt(minConfidence), limit);
    } else {
      // Get all signals
      signals = await postgresService.getAISignals(limit);
    }

    // Get current prices for all symbols using Finnhub API
    const symbols = signals.map(signal => signal.symbol);
    
    // Demo prices for stocks that might not be available on Finnhub
    const demoPrices: Record<string, number> = {
      'BLSH': 0.85,
      'BFCH': 0.12,
      'AIRE': 0.34,
      'ARCC': 22.53,
      'BMO': 112.85
    };
    
    const pricePromises = symbols.map(async (symbol) => {
      try {
        const quote = await makeFinnhubRequest('/quote', { symbol });
        const price = quote.c || 0;
        console.log(`✅ Got real price for ${symbol}: $${price}`);
        return { symbol, price };
      } catch (error) {
        console.error(`Error fetching price for ${symbol}:`, error);
        // Use demo price as fallback if available
        const demoPrice = demoPrices[symbol] || 0;
        if (demoPrice > 0) {
          console.log(`📊 Using demo price for ${symbol}: $${demoPrice}`);
        }
        return { symbol, price: demoPrice };
      }
    });

    const priceResults = await Promise.all(pricePromises);
    const priceMap = new Map(priceResults.map(result => [result.symbol, result.price]));

    // Transform the data to match the frontend interface
    const transformedSignals = signals.map(signal => ({
      id: signal.id,
      symbol: signal.symbol,
      signal: signal.signal,
      confidence: Math.round((signal.confidence || 0) * 100), // Convert decimal to percentage
      price: priceMap.get(signal.symbol) || 0,
      reasoning: signal.reasoning || signal.key_insights || 'AI analysis completed',
      timestamp: signal.timestamp || signal.created_at
    }));

    console.log(`Successfully fetched ${transformedSignals.length} AI signals`);
    
    return NextResponse.json({
      signals: transformedSignals,
      total: transformedSignals.length
    });

  } catch (error: any) {
    console.error('Error fetching AI signals:', error);
    
    // Return demo data as fallback
    const demoSignals = [
      {
        id: '1',
        symbol: 'AAPL',
        signal: 'BUY',
        confidence: 85,
        price: 155.47,
        reasoning: 'Strong technical indicators showing bullish momentum with support at $150',
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        symbol: 'TSLA',
        signal: 'SELL',
        confidence: 72,
        price: 220.50,
        reasoning: 'Bearish pattern detected with resistance at $225 and declining volume',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: '3',
        symbol: 'GOOGL',
        signal: 'HOLD',
        confidence: 68,
        price: 142.80,
        reasoning: 'Neutral position recommended due to mixed technical and fundamental signals',
        timestamp: new Date(Date.now() - 7200000).toISOString()
      }
    ];

    return NextResponse.json({
      signals: demoSignals,
      total: demoSignals.length,
      error: 'Using demo data due to database connection issue'
    });
  }
}
