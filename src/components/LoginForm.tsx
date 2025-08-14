'use client';

import React, { useState } from 'react';
import { useTheme } from './ThemeProvider';

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  onboardingCompleted?: boolean;
}

interface LoginFormProps {
  onLogin: (user: UserData) => Promise<void>;
  onShowOnboarding: () => void;
}

export default function LoginForm({ onLogin, onShowOnboarding }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    try {
      const res = await fetch('/api/onboarding/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        cache: 'no-cache'
      });
      
      if (!res.ok) {
        setError('Invalid email or password.');
        setLoading(false);
        return;
      }
      
      let data;
      try {
        data = await res.json();
      } catch (jsonError) {
        console.error('Error parsing login response:', jsonError);
        setError('Invalid response from server.');
        setLoading(false);
        return;
      }
      
      // Fetch latest user data
      const userRes = await fetch(`/api/onboarding/${encodeURIComponent(email)}`);
      let userData;
      if (userRes.ok) {
        try {
          userData = await userRes.json();
        } catch (jsonError) {
          console.error('Error parsing user data response:', jsonError);
          userData = { email };
        }
      } else {
        userData = { email };
      }
      await onLogin(userData);
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`max-w-sm mx-auto p-8 rounded-2xl shadow-lg ${
      theme === 'dark' 
        ? 'bg-gray-800 text-white border border-gray-700' 
        : 'bg-white text-gray-900 border border-gray-200'
    }`}>
      <h2 className="text-2xl font-bold text-center mb-6">Login</h2>
      
      <div className="mb-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          className={`w-full px-4 py-3 rounded-lg border text-base ${
            theme === 'dark'
              ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
          } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
        />
      </div>
      
      <div className="mb-6">
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          className={`w-full px-4 py-3 rounded-lg border text-base ${
            theme === 'dark'
              ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500'
              : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
          } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
        />
      </div>
      
      {error && (
        <div className="text-red-500 mb-4 text-center text-sm">{error}</div>
      )}
      
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>
      
      <div className="text-center mt-4">
        <span className="text-sm">New user? </span>
        <button
          type="button"
          onClick={onShowOnboarding}
          className="text-blue-500 hover:text-blue-400 underline font-medium text-sm"
        >
          Sign up
        </button>
      </div>
    </form>
  );
}
