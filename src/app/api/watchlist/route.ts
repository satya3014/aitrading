import { NextRequest, NextResponse } from 'next/server';
import { dynamoDBService } from '@/lib/dynamodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email parameter is required' }, { status: 400 });
    }

    const watchlist = await dynamoDBService.getUserWatchlist(email);
    const user = await dynamoDBService.getUser(email);
    const watchlistInitialized = user?.watchlistInitialized || false;
    
    return NextResponse.json({ watchlist, watchlistInitialized });
  } catch (error: any) {
    console.error('Error fetching watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to fetch watchlist' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email, symbol } = await request.json();

    if (!email || !symbol) {
      return NextResponse.json({ error: 'Email and symbol are required' }, { status: 400 });
    }

    // Validate the symbol by fetching a quote first
    const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
    if (!FINNHUB_API_KEY) {
      return NextResponse.json({ error: 'Finnhub API key not configured' }, { status: 500 });
    }

    try {
      const quoteResponse = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`);
      if (!quoteResponse.ok) {
        return NextResponse.json({ 
          error: `Failed to validate ${symbol.toUpperCase()}. Please check the symbol and try again.` 
        }, { status: 400 });
      }

      const quoteData = await quoteResponse.json();
      
      // Check if the symbol is valid (price should be greater than 0)
      if (!quoteData.c || quoteData.c <= 0) {
        return NextResponse.json({ 
          error: `${symbol.toUpperCase()} appears to be invalid or unavailable. Please check the symbol and try again.` 
        }, { status: 400 });
      }
    } catch (validationError) {
      return NextResponse.json({ 
        error: `Failed to validate ${symbol.toUpperCase()}. Please check the symbol and try again.` 
      }, { status: 400 });
    }

    const success = await dynamoDBService.addToWatchlist(email, symbol);
    
    if (success) {
      const updatedWatchlist = await dynamoDBService.getUserWatchlist(email);
      return NextResponse.json({ 
        success: true, 
        message: `${symbol.toUpperCase()} added to watchlist`,
        watchlist: updatedWatchlist 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: `${symbol.toUpperCase()} is already in your watchlist` 
      }, { status: 409 });
    }
  } catch (error: any) {
    console.error('Error adding to watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to add to watchlist' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const symbol = searchParams.get('symbol');

    if (!email || !symbol) {
      return NextResponse.json({ error: 'Email and symbol are required' }, { status: 400 });
    }

    const success = await dynamoDBService.removeFromWatchlist(email, symbol);
    
    if (success) {
      const updatedWatchlist = await dynamoDBService.getUserWatchlist(email);
      return NextResponse.json({ 
        success: true, 
        message: `${symbol.toUpperCase()} removed from watchlist`,
        watchlist: updatedWatchlist 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to remove from watchlist' 
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Error removing from watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to remove from watchlist' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { email, initialized } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email parameter is required' }, { status: 400 });
    }

    await dynamoDBService.updateUser(email, { watchlistInitialized: initialized });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Watchlist initialization status updated' 
    });
  } catch (error: any) {
    console.error('Error updating watchlist initialization status:', error);
    return NextResponse.json(
      { error: 'Failed to update watchlist initialization status' },
      { status: 500 }
    );
  }
}
