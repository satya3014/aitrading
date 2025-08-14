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

async function checkTradingAnalysis() {
  try {
    console.log('🔍 Checking trading_analysis table...');
    
    // Get table structure
    const structureQuery = `
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'trading_analysis'
      ORDER BY ordinal_position;
    `;
    
    const structureResult = await pool.query(structureQuery);
    console.log('\n🏗️ trading_analysis table structure:');
    console.table(structureResult.rows);
    
    // Get sample data
    const sampleQuery = 'SELECT * FROM trading_analysis LIMIT 5;';
    const sampleResult = await pool.query(sampleQuery);
    console.log('\n📊 Sample data from trading_analysis:');
    console.table(sampleResult.rows);
    
    // Get total count
    const countQuery = 'SELECT COUNT(*) as total FROM trading_analysis;';
    const countResult = await pool.query(countQuery);
    console.log(`\n📈 Total records: ${countResult.rows[0].total}`);
    
    // Check for unique symbols
    const symbolsQuery = 'SELECT DISTINCT symbol FROM trading_analysis WHERE symbol IS NOT NULL LIMIT 10;';
    const symbolsResult = await pool.query(symbolsQuery);
    console.log('\n📈 Unique symbols found:');
    console.table(symbolsResult.rows);
    
    // Check for signal types
    const signalsQuery = 'SELECT DISTINCT signal FROM trading_analysis WHERE signal IS NOT NULL;';
    const signalsResult = await pool.query(signalsQuery);
    console.log('\n📊 Signal types found:');
    console.table(signalsResult.rows);
    
  } catch (error) {
    console.error('❌ Error checking trading_analysis:', error);
  } finally {
    await pool.end();
  }
}

checkTradingAnalysis();
