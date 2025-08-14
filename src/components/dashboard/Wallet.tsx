'use client';

import React from 'react';
import { DynamicWidget } from "@dynamic-labs/sdk-react-core";
import { useTheme } from '../ThemeProvider';

export default function Wallet() {
  const { theme } = useTheme();

  return (
    <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
      <div className="flex justify-center">
        <DynamicWidget />
      </div>
    </div>
  );
}
