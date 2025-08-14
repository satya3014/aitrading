import dotenv from 'dotenv';
import { postgresService } from '../src/lib/postgres';

// Load environment variables
dotenv.config({ path: '.env.local' });

async function testPostgreSQL() {
  try {
    console.log('Testing PostgreSQL connection...');
    
    // Test connection
    const isConnected = await postgresService.testConnection();
    if (!isConnected) {
      console.error('❌ Failed to connect to PostgreSQL');
      return;
    }
    
    console.log('✅ PostgreSQL connection successful!');
    
    // Get table information
    console.log('\n📋 Database Schema:');
    const tableInfo = await postgresService.getTableInfo();
    console.table(tableInfo);
    
    // Get sample signals
    console.log('\n📊 Sample AI Signals:');
    const signals = await postgresService.getAISignals(5);
    console.log(`Found ${signals.length} signals:`);
    signals.forEach((signal, index) => {
      console.log(`${index + 1}. ${signal.symbol} - ${signal.signal} (${signal.confidence}%)`);
    });
    
    // Test different filters
    console.log('\n🔍 Testing Filters:');
    
    const buySignals = await postgresService.getSignalsByType('BUY', 3);
    console.log(`Buy signals: ${buySignals.length}`);
    
    const highConfidence = await postgresService.getSignalsByConfidence(80, 3);
    console.log(`High confidence signals (80%+): ${highConfidence.length}`);
    
  } catch (error) {
    console.error('❌ Error testing PostgreSQL:', error);
  } finally {
    await postgresService.closePool();
  }
}

testPostgreSQL();
