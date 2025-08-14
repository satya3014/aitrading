import dotenv from 'dotenv';
import { Pool } from 'pg';

// Load environment variables
dotenv.config({ path: '.env.local' });

// PostgreSQL connection configuration
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DB || 'tradingagents',
  user: process.env.POSTGRES_USER || 'trading_user',
  password: process.env.POSTGRES_PASSWORD || 'trading_password_2024',
});

async function setupPostgreSQL() {
  try {
    console.log('Setting up PostgreSQL table for AI trading signals...');
    
    // Create the ai_trading_signals table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS ai_trading_signals (
        id SERIAL PRIMARY KEY,
        symbol VARCHAR(10) NOT NULL,
        signal VARCHAR(10) NOT NULL CHECK (signal IN ('BUY', 'SELL', 'HOLD')),
        confidence INTEGER NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
        price DECIMAL(10,2) NOT NULL,
        target_price DECIMAL(10,2) NOT NULL,
        reasoning TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    
    await pool.query(createTableQuery);
    console.log('✅ Table ai_trading_signals created successfully!');
    
    // Create indexes for better performance
    const createIndexesQuery = `
      CREATE INDEX IF NOT EXISTS idx_ai_signals_symbol ON ai_trading_signals(symbol);
      CREATE INDEX IF NOT EXISTS idx_ai_signals_signal ON ai_trading_signals(signal);
      CREATE INDEX IF NOT EXISTS idx_ai_signals_confidence ON ai_trading_signals(confidence);
      CREATE INDEX IF NOT EXISTS idx_ai_signals_created_at ON ai_trading_signals(created_at DESC);
    `;
    
    await pool.query(createIndexesQuery);
    console.log('✅ Indexes created successfully!');
    
    // Insert some sample data
    const insertSampleDataQuery = `
      INSERT INTO ai_trading_signals (symbol, signal, confidence, price, target_price, reasoning) VALUES
      ('AAPL', 'BUY', 85, 155.47, 165.00, 'Strong technical indicators showing bullish momentum with support at $150'),
      ('TSLA', 'SELL', 72, 220.50, 200.00, 'Bearish pattern detected with resistance at $225 and declining volume'),
      ('GOOGL', 'HOLD', 68, 142.80, 145.00, 'Neutral position recommended due to mixed technical and fundamental signals'),
      ('MSFT', 'BUY', 91, 378.90, 395.00, 'Exceptional AI integration performance and strong earnings outlook'),
      ('NVDA', 'BUY', 88, 485.20, 520.00, 'AI chip demand continues to surge with strong market positioning'),
      ('AMZN', 'HOLD', 65, 145.30, 148.00, 'Mixed signals with e-commerce growth but cloud margins under pressure'),
      ('META', 'SELL', 75, 310.45, 285.00, 'Privacy concerns and regulatory headwinds affecting ad revenue'),
      ('NFLX', 'BUY', 82, 485.60, 510.00, 'Strong content pipeline and international growth driving subscriber gains')
      ON CONFLICT DO NOTHING;
    `;
    
    await pool.query(insertSampleDataQuery);
    console.log('✅ Sample data inserted successfully!');
    
    // Verify the setup
    const countQuery = 'SELECT COUNT(*) as total FROM ai_trading_signals;';
    const result = await pool.query(countQuery);
    console.log(`📊 Total signals in database: ${result.rows[0].total}`);
    
    console.log('\n🎉 PostgreSQL setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error setting up PostgreSQL:', error);
  } finally {
    await pool.end();
  }
}

setupPostgreSQL();
