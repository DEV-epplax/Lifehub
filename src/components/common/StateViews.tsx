import { AlertTriangle, CloudOff, MapPin, RefreshCw, Search } from 'lucide-react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { CityLocation, WeatherServiceError } from '../../types/weather';

export function WeatherDashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading weather data">
      {/* Current Weather Skeleton */}
      <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-3">
            <div className="h-6 w-48 rounded bg-[#FAE3E3] dark:bg-[#39244A]" />
            <div className="h-4 w-36 rounded bg-[#FAE3E3] dark:bg-[#39244A]" />
            <div className="h-14 w-36 rounded bg-[#FAE3E3] dark:bg-[#39244A]" />
          </div>
          <div className="flex flex-col sm:items-end gap-3">
            <div className="h-14 w-14 rounded-xl bg-[#FAE3E3] dark:bg-[#39244A]" />
            <div className="h-4 w-28 rounded bg-[#FAE3E3] dark:bg-[#39244A]" />
          </div>
        </div>
      </div>

      {/* Hourly Forecast Skeleton */}
      <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-6">
        <div className="h-5 w-40 rounded bg-[#FAE3E3] dark:bg-[#39244A] mb-4" />
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 rounded-xl bg-[#FAE3E3] dark:bg-[#39244A]"
            />
          ))}
        </div>
      </div>

      {/* Weather Details Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5"
          >
            <div className="h-4 w-24 rounded bg-[#FAE3E3] dark:bg-[#39244A] mb-4" />
            <div className="h-8 w-20 rounded bg-[#FAE3E3] dark:bg-[#39244A] mb-2" />
            <div className="h-3 w-32 rounded bg-[#FAE3E3] dark:bg-[#39244A]" />
          </div>
        ))}
      </div>

      {/* Rain & Sun Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-40 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666]" />
        <div className="h-40 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666]" />
      </div>
    </div>
  );
}

interface EmptyCityStateProps {
  t: TranslationDictionary;
  onFocusSearch: () => void;
  onUseCurrentLocation: () => void;
  onSelectCity: (city: CityLocation) => void;
  locating: boolean;
  locationNotice: string | null;
}

const QUICK_START_CITIES: CityLocation[] = [
  {
    id: 'om-1261481',
    name: 'New Delhi',
    admin1: 'Delhi',
    country: 'India',
    countryCode: 'IN',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    source: 'search',
  },
  {
    id: 'om-1275339',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    countryCode: 'IN',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    source: 'search',
  },
  {
    id: 'om-1277333',
    name: 'Bengaluru',
    admin1: 'Karnataka',
    country: 'India',
    countryCode: 'IN',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
    source: 'search',
  },
  {
    id: 'om-2643743',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    countryCode: 'GB',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    source: 'search',
  },
];

export function EmptyCityState({
  t,
  onFocusSearch,
  onUseCurrentLocation,
  onSelectCity,
  locating,
  locationNotice,
}: EmptyCityStateProps) {
  return (
    <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-6 sm:p-10 text-center max-w-2xl mx-auto mt-4">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-[#E54F6D]/15 flex items-center justify-center mb-5">
        <MapPin className="w-7 h-7 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
      </div>
      <h2 className="text-xl sm:text-2xl font-semibold text-[#261633] dark:text-[#FDF2F4] mb-2">
        {t.welcomeEmptyTitle}
      </h2>
      <p className="text-sm sm:text-base text-[#6A527A] dark:text-[#D6BEDC] max-w-lg mx-auto mb-6">
        {t.welcomeEmptyBody}
      </p>

      {locationNotice && (
        <div
          role="status"
          className="mb-6 rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
        >
          {locationNotice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
        <button
          type="button"
          onClick={onFocusSearch}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E54F6D] text-white font-semibold text-sm hover:bg-[#D63B5B] transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>{t.focusSearchButton}</span>
        </button>

        <button
          type="button"
          onClick={onUseCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FAE3E3] dark:bg-[#39244A] text-[#261633] dark:text-[#FDF2F4] border border-[#ECCAD1] dark:border-[#5E4078] font-medium text-sm hover:border-[#E54F6D] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap min-h-[44px]"
        >
          <MapPin className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
          <span>{locating ? t.detectingLocation : t.useCurrentLocation}</span>
        </button>
      </div>

      <div className="border-t border-[#ECCAD1] dark:border-[#513666] pt-6">
        <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] mb-3">
          {t.popularCitiesLabel}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_START_CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city)}
              className="px-3.5 py-2 rounded-xl text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] text-[#261633] dark:text-[#FDF2F4] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors cursor-pointer min-h-[40px]"
            >
              {city.name}, {city.country}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ErrorStateCardProps {
  error: WeatherServiceError;
  t: TranslationDictionary;
  onRetry: () => void;
  retrying?: boolean;
}

export function ErrorStateCard({ error, t, onRetry, retrying = false }: ErrorStateCardProps) {
  let title = t.errorGenericTitle;
  let body = t.errorGenericBody;
  const isOffline = error.kind === 'offline';

  if (error.kind === 'offline') {
    title = t.errorOfflineTitle;
    body = t.errorOfflineBody;
  } else if (error.kind === 'network') {
    title = t.errorNetworkTitle;
    body = t.errorNetworkBody;
  } else if (error.kind === 'rate_limit') {
    title = t.errorRateLimitTitle;
    body = t.errorRateLimitBody;
  } else if (error.kind === 'timeout') {
    title = t.errorTimeoutTitle;
    body = t.errorTimeoutBody;
  }

  return (
    <section
      role="alert"
      className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-rose-500/35 p-6 sm:p-8 text-center max-w-xl mx-auto mt-4"
    >
      <div className="mx-auto w-12 h-12 rounded-xl bg-rose-500/15 flex items-center justify-center mb-4">
        {isOffline ? (
          <CloudOff className="w-6 h-6 text-rose-500 dark:text-rose-400" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-6 h-6 text-rose-500 dark:text-rose-400" aria-hidden="true" />
        )}
      </div>
      <h2 className="text-lg font-semibold text-[#261633] dark:text-[#FDF2F4] mb-1.5">{title}</h2>
      <p className="text-sm text-[#6A527A] dark:text-[#D6BEDC] mb-5">{body}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E54F6D] text-white font-semibold text-sm hover:bg-[#D63B5B] transition-colors cursor-pointer disabled:opacity-60 min-h-[44px]"
      >
        <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span>{t.retryButton}</span>
      </button>
    </section>
  );
}
