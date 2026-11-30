export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  country: string;
}

export interface CurrencyRatesResponse {
  base: string;
  rates: Record<string, number>;
  currencies: CurrencyInfo[];
  providerName: string;
  providerUrl: string;
  rateNature: 'daily_reference';
  lastUpdatedUtc: string;
  nextUpdateUtc?: string;
  fetchedAt: string;
  isStaleFallback?: boolean;
}

export interface CurrencyHistoryPoint {
  date: string;
  rate: number;
}

export interface CurrencyHistoryResponse {
  base: string;
  target: string;
  points: CurrencyHistoryPoint[];
  providerName: string;
  supported: boolean;
  note?: string;
}

export interface RecentConversion {
  id: string;
  amount: number;
  from: string;
  to: string;
  rate: number;
  result: number;
  timestamp: string;
}
