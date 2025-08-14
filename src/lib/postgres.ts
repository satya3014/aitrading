import { Pool } from 'pg';

// PostgreSQL connection configuration
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  database: process.env.POSTGRES_DB || 'tradingagents',
  user: process.env.POSTGRES_USER || 'trading_user',
  password: process.env.POSTGRES_PASSWORD || 'trading_password_2024',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
});

export interface AITradingSignal {
  id: string;
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  timestamp: string;
  created_at: string;
  updated_at: string;
  reasoning: string;
  key_insights?: string;
  recommendations?: string;
}

export const postgresService = {
  // Test database connection
  async testConnection(): Promise<boolean> {
    try {
      const client = await pool.connect();
      const result = await client.query('SELECT NOW()');
      client.release();
      console.log('PostgreSQL connection successful:', result.rows[0]);
      return true;
    } catch (error) {
      console.error('PostgreSQL connection failed:', error);
      return false;
    }
  },

  // Get all AI trading signals (latest per symbol)
  async getAISignals(limit: number = 10): Promise<AITradingSignal[]> {
    try {
      const query = `
        SELECT DISTINCT ON (company_ticker)
          id,
          company_ticker as symbol,
          trade_decision as signal,
          decision_confidence as confidence,
          analysis_date as timestamp,
          created_at,
          updated_at,
          analysis_summary as reasoning,
          key_insights,
          recommendations
        FROM trading_analysis 
        WHERE trade_decision IS NOT NULL
        ORDER BY company_ticker, created_at DESC 
        LIMIT $1
      `;
      
      const result = await pool.query(query, [limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching AI signals:', error);
      throw error;
    }
  },

  // Get AI signals by symbol
  async getAISignalsBySymbol(symbol: string, limit: number = 5): Promise<AITradingSignal[]> {
    try {
      const query = `
        SELECT 
          id,
          company_ticker as symbol,
          trade_decision as signal,
          decision_confidence as confidence,
          analysis_date as timestamp,
          created_at,
          updated_at,
          analysis_summary as reasoning,
          key_insights,
          recommendations
        FROM trading_analysis 
        WHERE company_ticker = $1 AND trade_decision IS NOT NULL
        ORDER BY created_at DESC 
        LIMIT $2
      `;
      
      const result = await pool.query(query, [symbol.toUpperCase(), limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching AI signals by symbol:', error);
      throw error;
    }
  },

  // Get latest AI signal for a symbol
  async getLatestSignal(symbol: string): Promise<AITradingSignal | null> {
    try {
      const query = `
        SELECT 
          id,
          company_ticker as symbol,
          trade_decision as signal,
          decision_confidence as confidence,
          analysis_date as timestamp,
          created_at,
          updated_at,
          analysis_summary as reasoning,
          key_insights,
          recommendations
        FROM trading_analysis 
        WHERE company_ticker = $1 AND trade_decision IS NOT NULL
        ORDER BY created_at DESC 
        LIMIT 1
      `;
      
      const result = await pool.query(query, [symbol.toUpperCase()]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching latest signal:', error);
      throw error;
    }
  },

  // Get signals by confidence level
  async getSignalsByConfidence(minConfidence: number, limit: number = 10): Promise<AITradingSignal[]> {
    try {
      const query = `
        SELECT 
          id,
          company_ticker as symbol,
          trade_decision as signal,
          decision_confidence as confidence,
          analysis_date as timestamp,
          created_at,
          updated_at,
          analysis_summary as reasoning,
          key_insights,
          recommendations
        FROM trading_analysis 
        WHERE decision_confidence >= $1 AND trade_decision IS NOT NULL
        ORDER BY decision_confidence DESC, created_at DESC 
        LIMIT $2
      `;
      
      const result = await pool.query(query, [minConfidence, limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching signals by confidence:', error);
      throw error;
    }
  },

  // Get signals by signal type (BUY/SELL/HOLD)
  async getSignalsByType(signalType: string, limit: number = 10): Promise<AITradingSignal[]> {
    try {
      const query = `
        SELECT 
          id,
          company_ticker as symbol,
          trade_decision as signal,
          decision_confidence as confidence,
          analysis_date as timestamp,
          created_at,
          updated_at,
          analysis_summary as reasoning,
          key_insights,
          recommendations
        FROM trading_analysis 
        WHERE trade_decision = $1
        ORDER BY created_at DESC 
        LIMIT $2
      `;
      
      const result = await pool.query(query, [signalType.toUpperCase(), limit]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching signals by type:', error);
      throw error;
    }
  },

  // Get database schema information
  async getTableInfo(): Promise<any> {
    try {
      const query = `
        SELECT 
          table_name,
          column_name,
          data_type,
          is_nullable
        FROM information_schema.columns 
        WHERE table_name = 'trading_analysis'
        ORDER BY ordinal_position
      `;
      
      const result = await pool.query(query);
      return result.rows;
    } catch (error) {
      console.error('Error fetching table info:', error);
      throw error;
    }
  },

  // Close the connection pool
  async closePool(): Promise<void> {
    await pool.end();
  }
};
