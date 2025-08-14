import { NextRequest, NextResponse } from 'next/server';
import { dynamoDBService } from '@/lib/dynamodb';

export async function GET() {
  try {
    const users = await dynamoDBService.listUsers();
    
    // Return user data without passwords for security
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    return NextResponse.json({
      totalUsers: usersWithoutPasswords.length,
      users: usersWithoutPasswords
    });
  } catch (error: any) {
    console.error('Debug users error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
