import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const marketType = searchParams.get('marketType') || 'stocks';
    const range = searchParams.get('range') || '10';
    const type = searchParams.get('type') || 'gainer';

    // Validate parameters
    if (!['stocks', 'crypto'].includes(marketType)) {
      return NextResponse.json({ error: 'Invalid market type' }, { status: 400 });
    }

    if (!['10', '50', '100', '500'].includes(range)) {
      return NextResponse.json({ error: 'Invalid range' }, { status: 400 });
    }

    if (!['gainer', 'loser'].includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    // Get API keys from environment
    const apiKey = process.env.ALPACA_API_KEY;
    const apiSecret = process.env.ALPACA_API_SECRET;

    if (!apiKey || !apiSecret) {
      return NextResponse.json({ error: 'API keys not configured' }, { status: 500 });
    }

    // Make request to Alpaca API
    const url = `https://data.alpaca.markets/v1beta1/screener/${marketType}/movers?top=${range}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'APCA-API-KEY-ID': apiKey,
        'APCA-API-SECRET-KEY': apiSecret,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Alpaca API request failed: ${response.status}`);
    }

    const data = await response.json();

    // Extract gainers or losers based on type parameter
    const result = type === 'gainer' ? data.gainers : data.losers;

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error fetching gainers/losers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch gainers/losers data' },
      { status: 500 }
    );
  }
}
