# AI Trading Platform - Next.js

A modern, full-stack trading platform built with Next.js, featuring real-time market data, AI-powered trading signals, and a comprehensive dashboard.

## Features

- **Modern UI/UX**: Built with Next.js 14, TypeScript, and Tailwind CSS
- **Real-time Trading**: Integration with Alpaca Markets API
- **AI Trading Signals**: AI-powered trading recommendations
- **Portfolio Management**: Track positions, performance, and holdings
- **Market News**: Real-time financial news and updates
- **Watchlist**: Custom watchlist with real-time price updates
- **User Authentication**: Secure user registration and login
- **Dark/Light Theme**: Toggle between themes
- **Responsive Design**: Works on desktop, tablet, and mobile

## Tech Stack

- **Frontend**: Next.js 14, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: AWS DynamoDB
- **Trading API**: Alpaca Markets
- **Authentication**: Custom implementation with bcrypt
- **State Management**: React Hooks and Context

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- AWS Account (for DynamoDB)
- Alpaca Markets Account (for trading API)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextjs-trading-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # Alpaca API Configuration
   ALPACA_API_KEY=your_alpaca_api_key
   ALPACA_API_SECRET=your_alpaca_secret_key

   # AWS Configuration
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_aws_access_key_id
   AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key

   # Next.js Configuration
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   ```

4. **Set up AWS DynamoDB**
   Create a DynamoDB table named `Users` with the following structure:
   - Partition Key: `email` (String)
   - Sort Key: None

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
nextjs-trading-app/
├── src/
│   ├── app/
│   │   ├── api/                    # API routes
│   │   │   ├── alpaca/            # Alpaca trading API
│   │   │   └── onboarding/        # User authentication
│   │   ├── globals.css            # Global styles
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Main page
│   ├── components/
│   │   ├── dashboard/             # Dashboard components
│   │   │   ├── AITradingSignals.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── HoldingsTable.tsx
│   │   │   ├── MarketNews.tsx
│   │   │   ├── PortfolioChart.tsx
│   │   │   ├── PortfolioSummary.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Watchlist.tsx
│   │   ├── DashboardContainer.tsx
│   │   ├── LoginForm.tsx
│   │   ├── OnboardingContainer.tsx
│   │   └── ThemeProvider.tsx
│   └── types/                     # TypeScript type definitions
├── public/                        # Static assets
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## API Routes

### Alpaca Trading API
- `GET /api/alpaca/account` - Get account information
- `GET /api/alpaca/portfolio/history` - Get portfolio history
- `GET /api/alpaca/positions` - Get current positions
- `GET /api/alpaca/quote/[symbol]` - Get stock quote

### User Authentication
- `POST /api/onboarding/register` - Register new user
- `POST /api/onboarding/login` - User login
- `GET /api/onboarding/[email]` - Get user profile
- `PUT /api/onboarding/[email]` - Update user profile

## Key Features Explained

### 1. Real-time Trading Integration
The platform integrates with Alpaca Markets API to provide:
- Real-time stock quotes
- Portfolio tracking
- Position management
- Account information

### 2. AI Trading Signals
AI-powered trading recommendations based on:
- Technical analysis
- Market sentiment
- Historical patterns
- Risk assessment

### 3. Portfolio Management
Comprehensive portfolio tracking including:
- Total portfolio value
- Individual position tracking
- Unrealized P&L
- Performance charts

### 4. User Authentication
Secure user management with:
- Email/password registration
- Secure login
- Profile management
- Session persistence

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms
The app can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ALPACA_API_KEY` | Alpaca Markets API key | Yes |
| `ALPACA_API_SECRET` | Alpaca Markets secret key | Yes |
| `AWS_REGION` | AWS region for DynamoDB | Yes |
| `AWS_ACCESS_KEY_ID` | AWS access key ID | Yes |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key | Yes |
| `NEXTAUTH_SECRET` | NextAuth.js secret | Yes |
| `NEXTAUTH_URL` | NextAuth.js URL | Yes |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue in the GitHub repository or contact the development team.

## Security

- All API keys are stored securely in environment variables
- Passwords are hashed using bcrypt
- HTTPS is enforced in production
- Input validation is implemented throughout the application

## Performance

- Server-side rendering for better SEO
- Optimized images and assets
- Efficient API calls with caching
- Responsive design for all devices
