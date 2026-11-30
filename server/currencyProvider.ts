import type {
  CurrencyHistoryPoint,
  CurrencyHistoryResponse,
  CurrencyInfo,
  CurrencyRatesResponse,
} from '../src/types/currency.ts';

interface CachedRatesEntry {
  data: CurrencyRatesResponse;
  expiresAt: number;
}

const RATES_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const HISTORY_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const ratesCache = new Map<string, CachedRatesEntry>();
const historyCache = new Map<string, { data: CurrencyHistoryResponse; expiresAt: number }>();

const CURRENCY_META: Record<string, { symbol: string; country: string }> = {
  USD: { symbol: '$', country: 'United States' },
  INR: { symbol: '₹', country: 'India' },
  EUR: { symbol: '€', country: 'Eurozone' },
  GBP: { symbol: '£', country: 'United Kingdom' },
  JPY: { symbol: '¥', country: 'Japan' },
  AUD: { symbol: 'A$', country: 'Australia' },
  CAD: { symbol: 'C$', country: 'Canada' },
  CHF: { symbol: 'CHF', country: 'Switzerland' },
  CNY: { symbol: '¥', country: 'China' },
  AED: { symbol: 'د.إ', country: 'United Arab Emirates' },
  SAR: { symbol: '﷼', country: 'Saudi Arabia' },
  SGD: { symbol: 'S$', country: 'Singapore' },
  NZD: { symbol: 'NZ$', country: 'New Zealand' },
  HKD: { symbol: 'HK$', country: 'Hong Kong' },
  KRW: { symbol: '₩', country: 'South Korea' },
  BRL: { symbol: 'R$', country: 'Brazil' },
  ZAR: { symbol: 'R', country: 'South Africa' },
  RUB: { symbol: '₽', country: 'Russia' },
  MXN: { symbol: 'MX$', country: 'Mexico' },
  IDR: { symbol: 'Rp', country: 'Indonesia' },
  MYR: { symbol: 'RM', country: 'Malaysia' },
  THB: { symbol: '฿', country: 'Thailand' },
  PKR: { symbol: '₨', country: 'Pakistan' },
  BDT: { symbol: '৳', country: 'Bangladesh' },
  LKR: { symbol: 'Rs', country: 'Sri Lanka' },
  NPR: { symbol: 'रू', country: 'Nepal' },
  TRY: { symbol: '₺', country: 'Turkey' },
  SEK: { symbol: 'kr', country: 'Sweden' },
  NOK: { symbol: 'kr', country: 'Norway' },
  DKK: { symbol: 'kr', country: 'Denmark' },
  PLN: { symbol: 'zł', country: 'Poland' },
  QAR: { symbol: 'ر.ق', country: 'Qatar' },
  KWD: { symbol: 'د.ك', country: 'Kuwait' },
  OMR: { symbol: 'ر.ع.', country: 'Oman' },
  BHD: { symbol: '.د.ب', country: 'Bahrain' },
  EGP: { symbol: 'E£', country: 'Egypt' },
  NGN: { symbol: '₦', country: 'Nigeria' },
  KES: { symbol: 'KSh', country: 'Kenya' },
  PHP: { symbol: '₱', country: 'Philippines' },
  VND: { symbol: '₫', country: 'Vietnam' },
  ILS: { symbol: '₪', country: 'Israel' },
  CZK: { symbol: 'Kč', country: 'Czechia' },
  HUF: { symbol: 'Ft', country: 'Hungary' },
  CLP: { symbol: 'CLP$', country: 'Chile' },
  COP: { symbol: 'COL$', country: 'Colombia' },
  ARS: { symbol: 'AR$', country: 'Argentina' },
  TWD: { symbol: 'NT$', country: 'Taiwan' },
};

const displayNames =
  typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'currency' })
    : null;

function getCurrencySymbol(code: string): string {
  if (CURRENCY_META[code]?.symbol) {
    return CURRENCY_META[code].symbol;
  }
  try {
    const parts = new Intl.NumberFormat('en', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const sym = parts.find((p) => p.type === 'currency')?.value;
    if (sym) return sym;
  } catch {
    // Fallback to code
  }
  return code;
}

function getCurrencyName(code: string): string {
  try {
    const resolved = displayNames?.of(code);
    if (resolved && resolved !== code) return resolved;
  } catch {
    // Ignore invalid currency code formatting
  }
  return code;
}

function buildCurrencyList(codes: string[]): CurrencyInfo[] {
  const priorityOrder = ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'AED', 'AUD', 'CAD', 'SGD', 'CHF', 'CNY'];
  const priorityMap = new Map(priorityOrder.map((c, idx) => [c, idx]));

  return codes
    .map((code) => ({
      code,
      name: getCurrencyName(code),
      symbol: getCurrencySymbol(code),
      country: CURRENCY_META[code]?.country || 'International / Multi-region',
    }))
    .sort((a, b) => {
      const pa = priorityMap.get(a.code) ?? 999;
      const pb = priorityMap.get(b.code) ?? 999;
      if (pa !== pb) return pa - pb;
      return a.code.localeCompare(b.code);
    });
}

export async function getCurrencyRates(baseRaw: string): Promise<CurrencyRatesResponse> {
  const base = /^[A-Z]{3}$/.test(baseRaw.trim().toUpperCase())
    ? baseRaw.trim().toUpperCase()
    : 'USD';

  const now = Date.now();
  const cached = ratesCache.get(base);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const response = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Exchange rate provider returned HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      result?: string;
      base_code?: string;
      time_last_update_utc?: string;
      time_next_update_utc?: string;
      rates?: Record<string, number>;
    };

    if (payload.result !== 'success' || !payload.rates || typeof payload.rates !== 'object') {
      throw new Error('Exchange rate provider returned an invalid payload.');
    }

    const cleanRates: Record<string, number> = {};
    for (const [code, val] of Object.entries(payload.rates)) {
      if (/^[A-Z]{3}$/.test(code) && typeof val === 'number' && Number.isFinite(val) && val > 0) {
        cleanRates[code] = val;
      }
    }

    const bundle: CurrencyRatesResponse = {
      base: payload.base_code || base,
      rates: cleanRates,
      currencies: buildCurrencyList(Object.keys(cleanRates)),
      providerName: 'ExchangeRate-API (Open Access)',
      providerUrl: 'https://www.exchangerate-api.com',
      rateNature: 'daily_reference',
      lastUpdatedUtc: payload.time_last_update_utc || new Date().toUTCString(),
      nextUpdateUtc: payload.time_next_update_utc,
      fetchedAt: new Date().toISOString(),
      isStaleFallback: false,
    };

    ratesCache.set(base, {
      data: bundle,
      expiresAt: now + RATES_CACHE_TTL_MS,
    });

    return bundle;
  } catch (err) {
    if (cached) {
      return {
        ...cached.data,
        isStaleFallback: true,
      };
    }
    throw err;
  }
}

export async function getCurrencyHistory(
  baseRaw: string,
  targetRaw: string,
  days: number = 14
): Promise<CurrencyHistoryResponse> {
  const base = /^[A-Z]{3}$/.test(baseRaw.trim().toUpperCase())
    ? baseRaw.trim().toUpperCase()
    : 'USD';
  const target = /^[A-Z]{3}$/.test(targetRaw.trim().toUpperCase())
    ? targetRaw.trim().toUpperCase()
    : 'INR';

  if (base === target) {
    return {
      base,
      target,
      points: [],
      providerName: 'Frankfurter (European Central Bank)',
      supported: false,
      note: 'Select two different currencies to compare reference trend.',
    };
  }

  const safeDays = Math.min(Math.max(days, 7), 30);
  const cacheKey = `${base}:${target}:${safeDays}`;
  const now = Date.now();
  const cached = historyCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - safeDays * 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const url = `https://api.frankfurter.dev/v1/${fmt(startDate)}..${fmt(endDate)}?base=${encodeURIComponent(
      base
    )}&symbols=${encodeURIComponent(target)}`;

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (!response.ok) {
      const result: CurrencyHistoryResponse = {
        base,
        target,
        points: [],
        providerName: 'Frankfurter (European Central Bank)',
        supported: false,
        note: 'Historical ECB series unavailable for this pair.',
      };
      return result;
    }

    const payload = (await response.json()) as {
      rates?: Record<string, Record<string, number>>;
    };

    const points: CurrencyHistoryPoint[] = Object.entries(payload.rates ?? {})
      .map(([date, map]) => ({
        date,
        rate: typeof map?.[target] === 'number' ? map[target] : NaN,
      }))
      .filter((p) => Number.isFinite(p.rate))
      .sort((a, b) => a.date.localeCompare(b.date));

    const result: CurrencyHistoryResponse = {
      base,
      target,
      points,
      providerName: 'Frankfurter (European Central Bank)',
      supported: points.length > 0,
    };

    historyCache.set(cacheKey, {
      data: result,
      expiresAt: now + HISTORY_CACHE_TTL_MS,
    });
    return result;
  } catch {
    return {
      base,
      target,
      points: [],
      providerName: 'Frankfurter (European Central Bank)',
      supported: false,
      note: 'Historical reference trend temporarily unavailable.',
    };
  }
}
