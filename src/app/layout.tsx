import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import { DynamicContextProvider } from "@dynamic-labs/sdk-react-core";
import { BitcoinWalletConnectors } from "@dynamic-labs/bitcoin";
import { EthereumWalletConnectors } from "@dynamic-labs/ethereum";

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Signal Stack IQ',
  description: 'Advanced AI-powered trading platform with real-time market data',
  icons: {
    icon: '/lightning.svg',
    shortcut: '/lightning.svg',
    apple: '/lightning.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DynamicContextProvider
          settings={{
            // Find your environment id at https://app.dynamic.xyz/dashboard/developer
            environmentId: process.env.NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID || "REPLACE-WITH-YOUR-ENVIRONMENT-ID",
            walletConnectors: [BitcoinWalletConnectors, EthereumWalletConnectors],
          }}
        >
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </DynamicContextProvider>
      </body>
    </html>
  )
}
