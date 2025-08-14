// API Response Types
export interface AlpacaAccount {
  id: string;
  account_number: string;
  status: string;
  currency: string;
  buying_power: string;
  cash: string;
  portfolio_value: string;
  equity: string;
  long_market_value: string;
  short_market_value: string;
}

export interface AlpacaPosition {
  asset_id: string;
  symbol: string;
  exchange: string;
  asset_class: string;
  avg_entry_price: string;
  qty: string;
  side: string;
  market_value: string;
  cost_basis: string;
  unrealized_pl: string;
  unrealized_plpc: string;
  unrealized_intraday_pl: string;
  unrealized_intraday_plpc: string;
  current_price: string;
  lastday_price: string;
  change_today: string;
}

export interface AlpacaQuote {
  symbol: string;
  ask: number;
  ask_exchange: string;
  ask_size: number;
  bid: number;
  bid_exchange: string;
  bid_size: number;
  last: number;
  last_exchange: string;
  last_size: number;
  timestamp: string;
}

export interface PortfolioHistory {
  timestamp: number[];
  equity: number[];
  profit_loss: number[];
  profit_loss_pct: number[];
}

// User Types
export interface UserData {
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
  createdAt?: string;
  updatedAt?: string;
}

// Dashboard Types
export interface WatchlistItem {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url: string;
  image?: string | null;
  category?: string;
}

export interface NewsPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface NewsResponse {
  news: NewsItem[];
  pagination: NewsPagination;
}

export interface TradingSignal {
  id: string;
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  price: number;
  targetPrice: number;
  reasoning: string;
  timestamp: string;
}

// API Request Options
export interface AlpacaRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

// Error Types
export interface ApiError {
  message: string;
  status?: number;
  details?: unknown;
}
