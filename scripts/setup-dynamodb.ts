import dotenv from 'dotenv';
import { dynamoDBService } from '../src/lib/dynamodb';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Debug: Check if environment variables are loaded
console.log('AWS_REGION:', process.env.AWS_REGION);
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? 'SET' : 'NOT SET');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? 'SET' : 'NOT SET');

async function setupDynamoDB() {
  try {
    console.log('Setting up DynamoDB table...');
    
    // Create table if it doesn't exist
    await dynamoDBService.createTableIfNotExists();
    
    console.log('DynamoDB setup completed successfully!');
    console.log('Table name:', process.env.DYNAMODB_TABLE_NAME || 'trading-app-users');
    
  } catch (error) {
    console.error('Error setting up DynamoDB:', error);
    process.exit(1);
  }
}

setupDynamoDB();
