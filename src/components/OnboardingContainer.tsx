'use client';

import React, { useState } from 'react';
import { useTheme } from './ThemeProvider';

interface UserData {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  ssn?: string;
  address?: string;
  employmentStatus?: string;
  annualIncome?: string;
  investmentExperience?: string;
  riskTolerance?: string;
  investmentGoals?: string[];
  onboardingCompleted?: boolean;
}

interface OnboardingContainerProps {
  onComplete: (user: UserData) => void;
  onBack: () => void;
}

export default function OnboardingContainer({ onComplete, onBack }: OnboardingContainerProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserData>>({});
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const updateFormData = (data: Partial<UserData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/onboarding/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const result = await response.json();
        onComplete(result.user);
      } else {
        const error = await response.json();
        alert(error.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Welcome to AI Trading</h2>
            <p className="text-center text-gray-600 dark:text-gray-400">
              Let&apos;s get you started with your account setup
            </p>
            
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email || ''}
                onChange={(e) => updateFormData({ email: e.target.value })}
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
              <input
                type="password"
                placeholder="Password"
                value={formData.password || ''}
                onChange={(e) => updateFormData({ password: e.target.value })}
                className={`w-full px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Personal Information</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="First Name"
                value={formData.firstName || ''}
                onChange={(e) => updateFormData({ firstName: e.target.value })}
                className={`px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
              <input
                type="text"
                placeholder="Last Name"
                value={formData.lastName || ''}
                onChange={(e) => updateFormData({ lastName: e.target.value })}
                className={`px-4 py-3 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
            
            <input
              type="tel"
              placeholder="Phone Number"
              value={formData.phoneNumber || ''}
              onChange={(e) => updateFormData({ phoneNumber: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Financial Information</h2>
            
            <select
              value={formData.employmentStatus || ''}
              onChange={(e) => updateFormData({ employmentStatus: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            >
              <option value="">Select Employment Status</option>
              <option value="employed">Employed</option>
              <option value="self-employed">Self-Employed</option>
              <option value="unemployed">Unemployed</option>
              <option value="retired">Retired</option>
              <option value="student">Student</option>
            </select>
            
            <select
              value={formData.annualIncome || ''}
              onChange={(e) => updateFormData({ annualIncome: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            >
              <option value="">Select Annual Income</option>
              <option value="0-25000">$0 - $25,000</option>
              <option value="25001-50000">$25,001 - $50,000</option>
              <option value="50001-75000">$50,001 - $75,000</option>
              <option value="75001-100000">$75,001 - $100,000</option>
              <option value="100001+">$100,001+</option>
            </select>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Investment Profile</h2>
            
            <select
              value={formData.investmentExperience || ''}
              onChange={(e) => updateFormData({ investmentExperience: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            >
              <option value="">Select Investment Experience</option>
              <option value="beginner">Beginner (0-2 years)</option>
              <option value="intermediate">Intermediate (2-5 years)</option>
              <option value="advanced">Advanced (5+ years)</option>
            </select>
            
            <select
              value={formData.riskTolerance || ''}
              onChange={(e) => updateFormData({ riskTolerance: e.target.value })}
              className={`w-full px-4 py-3 rounded-lg border ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300 text-gray-900'
              }`}
            >
              <option value="">Select Risk Tolerance</option>
              <option value="conservative">Conservative</option>
              <option value="moderate">Moderate</option>
              <option value="aggressive">Aggressive</option>
            </select>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Review & Complete</h2>
            
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span>Email:</span>
                <span>{formData.email}</span>
              </div>
              <div className="flex justify-between">
                <span>Name:</span>
                <span>{formData.firstName} {formData.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span>Phone:</span>
                <span>{formData.phoneNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Employment:</span>
                <span>{formData.employmentStatus}</span>
              </div>
              <div className="flex justify-between">
                <span>Income:</span>
                <span>{formData.annualIncome}</span>
              </div>
              <div className="flex justify-between">
                <span>Experience:</span>
                <span>{formData.investmentExperience}</span>
              </div>
              <div className="flex justify-between">
                <span>Risk Tolerance:</span>
                <span>{formData.riskTolerance}</span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
      <div className={`max-w-md w-full p-8 rounded-2xl shadow-lg ${
        theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
      }`}>
        {renderStep()}
        
        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            className={`px-6 py-2 rounded-lg border ${
              theme === 'dark'
                ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {currentStep === 1 ? 'Back to Login' : 'Back'}
          </button>
          
          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          )}
        </div>
        
        <div className="mt-6">
          <div className="flex justify-between items-center">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                  step <= currentStep
                    ? 'bg-blue-600 text-white'
                    : theme === 'dark'
                    ? 'bg-gray-700 text-gray-400'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {step}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
