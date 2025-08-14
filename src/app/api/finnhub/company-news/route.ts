import { NextRequest, NextResponse } from 'next/server';

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

async function makeFinnhubRequest(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`https://finnhub.io/api/v1${endpoint}`);
  url.searchParams.append('token', FINNHUB_API_KEY || '');
  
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
    const symbol = searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol parameter is required' }, { status: 400 });
    }

    if (!FINNHUB_API_KEY) {
      return NextResponse.json({ error: 'Finnhub API key not configured' }, { status: 500 });
    }

    // Get current date and date 30 days ago for news range
    const to = new Date().toISOString().split('T')[0];
    const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const news = await makeFinnhubRequest('/company-news', { 
      symbol,
      from,
      to
    });
    
    return NextResponse.json({ news });
  } catch (error: any) {
    console.error('Error fetching company news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch company news' },
      { status: 500 }
    );
  }
}
