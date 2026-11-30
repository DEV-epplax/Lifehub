import type { CountriesResponse, CountryDetail } from '../types/countries';
import type { CurrencyHistoryResponse, CurrencyRatesResponse } from '../types/currency';
import type {
  GrievanceConfigStatus,
  GrievanceSubmitPayload,
  GrievanceSubmitResult,
} from '../types/grievance';
import type { MovieDetail, MoviesResponse } from '../types/movies';

async function fetchJsonStrict<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    // Non-JSON response
  }
  if (!res.ok) {
    const msg =
      body && typeof body === 'object' && 'error' in body && typeof (body as { error: unknown }).error === 'string'
        ? (body as { error: string }).error
        : `Request failed (HTTP ${res.status})`;
    throw new Error(msg);
  }
  return body as T;
}

export const modulesApiService = {
  // ===== Currency =====
  getCurrencyRates(base: string = 'USD', signal?: AbortSignal): Promise<CurrencyRatesResponse> {
    return fetchJsonStrict<CurrencyRatesResponse>(
      `/api/currency/rates?base=${encodeURIComponent(base)}`,
      { signal }
    );
  },

  getCurrencyHistory(
    base: string,
    target: string,
    days: number = 14,
    signal?: AbortSignal
  ): Promise<CurrencyHistoryResponse> {
    return fetchJsonStrict<CurrencyHistoryResponse>(
      `/api/currency/history?base=${encodeURIComponent(base)}&target=${encodeURIComponent(
        target
      )}&days=${days}`,
      { signal }
    );
  },

  // ===== Explore Countries =====
  getCountries(signal?: AbortSignal): Promise<CountriesResponse> {
    return fetchJsonStrict<CountriesResponse>('/api/countries', { signal });
  },

  getCountryDetail(code: string, signal?: AbortSignal): Promise<CountryDetail> {
    return fetchJsonStrict<CountryDetail>(`/api/countries/${encodeURIComponent(code)}`, { signal });
  },

  // ===== Movies =====
  getMoviesCatalog(signal?: AbortSignal): Promise<MoviesResponse> {
    return fetchJsonStrict<MoviesResponse>('/api/movies', { signal });
  },

  getMovieDetail(id: string, signal?: AbortSignal): Promise<MovieDetail> {
    return fetchJsonStrict<MovieDetail>(`/api/movies/${encodeURIComponent(id)}`, { signal });
  },

  // ===== Grievance (Email-Only) =====
  getGrievanceStatus(signal?: AbortSignal): Promise<GrievanceConfigStatus> {
    return fetchJsonStrict<GrievanceConfigStatus>('/api/grievance/status', { signal });
  },

  submitGrievance(payload: GrievanceSubmitPayload): Promise<GrievanceSubmitResult> {
    return fetchJsonStrict<GrievanceSubmitResult>('/api/grievance/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
