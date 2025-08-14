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

async function checkTables() {
  try {
    console.log('🔍 Checking existing tables in PostgreSQL database...');
    
    // Get all tables in the database
    const tablesQuery = `
      SELECT 
        table_name,
        table_type
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `;
    
    const tablesResult = await pool.query(tablesQuery);
    console.log('\n📋 Existing Tables:');
    console.table(tablesResult.rows);
    
    // Check if ai_trading_signals table exists
    const aiSignalsExists = tablesResult.rows.some(row => row.table_name === 'ai_trading_signals');
    
    if (aiSignalsExists) {
      console.log('\n✅ ai_trading_signals table exists!');
      
      // Get table structure
      const structureQuery = `
        SELECT 
          column_name,
          data_type,
          is_nullable,
          column_default
        FROM information_schema.columns 
        WHERE table_name = 'ai_trading_signals'
        ORDER BY ordinal_position;
      `;
      
      const structureResult = await pool.query(structureQuery);
      console.log('\n🏗️ ai_trading_signals table structure:');
      console.table(structureResult.rows);
      
      // Get sample data
      const sampleQuery = 'SELECT * FROM ai_trading_signals LIMIT 5;';
      const sampleResult = await pool.query(sampleQuery);
      console.log('\n📊 Sample data from ai_trading_signals:');
      console.table(sampleResult.rows);
      
      // Get total count
      const countQuery = 'SELECT COUNT(*) as total FROM ai_trading_signals;';
      const countResult = await pool.query(countQuery);
      console.log(`\n📈 Total records: ${countResult.rows[0].total}`);
      
    } else {
      console.log('\n❌ ai_trading_signals table does not exist');
      console.log('Available tables:');
      tablesResult.rows.forEach(row => {
        console.log(`  - ${row.table_name} (${row.table_type})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error checking tables:', error);
  } finally {
    await pool.end();
  }
}

checkTables();
