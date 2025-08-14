import AWS from 'aws-sdk';

let dynamodb: AWS.DynamoDB.DocumentClient;
let dynamodbService: AWS.DynamoDB;
let TABLE_NAME: string;

// Initialize AWS configuration
function initializeAWS() {
  if (!dynamodb) {
    AWS.config.update({
      region: process.env.AWS_REGION,
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    });

    dynamodb = new AWS.DynamoDB.DocumentClient();
    dynamodbService = new AWS.DynamoDB();
    TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'trading-app-users';
  }
}

export interface User {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  ssn?: string;
  address?: string;
  employmentStatus?: string;
  annualIncome?: string;
  investmentExperience?: string;
  riskTolerance?: string;
  investmentGoals?: string;
  watchlist?: string[];
  watchlistInitialized?: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export const dynamoDBService = {
  // Create a new user
  async createUser(user: User): Promise<User> {
    initializeAWS();
    const params = {
      TableName: TABLE_NAME,
      Item: user,
      ConditionExpression: 'attribute_not_exists(email)', // Prevent overwriting existing user
    };

    try {
      await dynamodb.put(params).promise();
      return user;
    } catch (error: any) {
      if (error.code === 'ConditionalCheckFailedException') {
        throw new Error('User already exists');
      }
      throw error;
    }
  },

  // Get user by email
  async getUser(email: string): Promise<User | null> {
    initializeAWS();
    const params = {
      TableName: TABLE_NAME,
      Key: { email },
    };

    try {
      const result = await dynamodb.get(params).promise();
      return result.Item as User || null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  },

  // Update user data
  async updateUser(email: string, updates: Partial<User>): Promise<User | null> {
    initializeAWS();
    const updateExpression: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    // Build update expression dynamically
    Object.keys(updates).forEach((key) => {
      if (key !== 'email') { // Don't allow email updates
        updateExpression.push(`#${key} = :${key}`);
        expressionAttributeNames[`#${key}`] = key;
        expressionAttributeValues[`:${key}`] = updates[key as keyof User];
      }
    });

    // Always update the updatedAt timestamp
    updateExpression.push('#updatedAt = :updatedAt');
    expressionAttributeNames['#updatedAt'] = 'updatedAt';
    expressionAttributeValues[':updatedAt'] = new Date().toISOString();

    const params = {
      TableName: TABLE_NAME,
      Key: { email },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    };

    try {
      const result = await dynamodb.update(params).promise();
      return result.Attributes as User;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },

  // Delete user
  async deleteUser(email: string): Promise<boolean> {
    initializeAWS();
    const params = {
      TableName: TABLE_NAME,
      Key: { email },
    };

    try {
      await dynamodb.delete(params).promise();
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  },

  // List all users (for debugging)
  async listUsers(): Promise<User[]> {
    initializeAWS();
    const params = {
      TableName: TABLE_NAME,
    };

    try {
      const result = await dynamodb.scan(params).promise();
      return result.Items as User[] || [];
    } catch (error) {
      console.error('Error listing users:', error);
      throw error;
    }
  },

  // Check if table exists
  async tableExists(): Promise<boolean> {
    initializeAWS();
    try {
      await dynamodbService.describeTable({ TableName: TABLE_NAME }).promise();
      return true;
    } catch (error: any) {
      if (error.code === 'ResourceNotFoundException') {
        return false;
      }
      throw error;
    }
  },

  // Create table if it doesn't exist
  async createTableIfNotExists(): Promise<void> {
    initializeAWS();
    if (await this.tableExists()) {
      console.log('Table already exists');
      return;
    }

    const params = {
      TableName: TABLE_NAME,
      KeySchema: [
        { AttributeName: 'email', KeyType: 'HASH' }, // Partition key
      ],
      AttributeDefinitions: [
        { AttributeName: 'email', AttributeType: 'S' },
      ],
      ProvisionedThroughput: {
        ReadCapacityUnits: 5,
        WriteCapacityUnits: 5,
      },
    };

    try {
      await dynamodbService.createTable(params).promise();
      console.log('Table created successfully');
      
      // Wait for table to be active
      await dynamodbService.waitFor('tableExists', { TableName: TABLE_NAME }).promise();
      console.log('Table is now active');
    } catch (error) {
      console.error('Error creating table:', error);
      throw error;
    }
  },

  // Watchlist management methods
  async getUserWatchlist(email: string): Promise<string[]> {
    initializeAWS();
    try {
      const user = await this.getUser(email);
      return user?.watchlist || [];
    } catch (error) {
      console.error('Error getting user watchlist:', error);
      return [];
    }
  },

  async addToWatchlist(email: string, symbol: string): Promise<boolean> {
    initializeAWS();
    try {
      const currentWatchlist = await this.getUserWatchlist(email);
      if (currentWatchlist.includes(symbol.toUpperCase())) {
        return false; // Already exists
      }

      const updatedWatchlist = [...currentWatchlist, symbol.toUpperCase()];
      await this.updateUser(email, { watchlist: updatedWatchlist });
      return true;
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      return false;
    }
  },

  async removeFromWatchlist(email: string, symbol: string): Promise<boolean> {
    initializeAWS();
    try {
      const currentWatchlist = await this.getUserWatchlist(email);
      const updatedWatchlist = currentWatchlist.filter(s => s !== symbol.toUpperCase());
      await this.updateUser(email, { watchlist: updatedWatchlist });
      return true;
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      return false;
    }
  },

  async updateWatchlist(email: string, watchlist: string[]): Promise<boolean> {
    initializeAWS();
    try {
      await this.updateUser(email, { watchlist });
      return true;
    } catch (error) {
      console.error('Error updating watchlist:', error);
      return false;
    }
  }
};
