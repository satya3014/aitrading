import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { dynamoDBService } from '@/lib/dynamodb';

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, phoneNumber, dateOfBirth, ssn, address, employmentStatus, annualIncome, investmentExperience, riskTolerance, investmentGoals } = await request.json();

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if user already exists in DynamoDB
    const existingUser = await dynamoDBService.getUser(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user object
    const user = {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phoneNumber,
      dateOfBirth,
      ssn,
      address,
      employmentStatus,
      annualIncome,
      investmentExperience,
      riskTolerance,
      investmentGoals,
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save to DynamoDB
    await dynamoDBService.createUser(user);

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;
    
    return NextResponse.json({
      message: 'User registered successfully',
      user: userWithoutPassword
    });

  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
