import { AlertTriangle, MapPin, RefreshCw, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { AppPreferences, AqiScale } from '../../types/app';
import type {
  CityLocation,
  WeatherAlertState,
  WeatherBundle,
  WeatherServiceError,
} from '../../types/weather';
import {
  EmptyCityState,
  ErrorStateCard,
  WeatherDashboardSkeleton,
} from '../../components/common/StateViews';
import { AlertsAndFavouritesSection } from './components/AlertsAndFavouritesSection';
import { CurrentWeatherSection } from './components/CurrentWeatherSection';
import { DailyForecastSection } from './components/DailyForecastSection';
import { HourlyForecastSection } from './components/HourlyForecastSection';
import { RainAndSunSection } from './components/RainAndSunSection';
import { WeatherDetailsSection } from './components/WeatherDetailsSection';

interface WeatherDashboardProps {
  selectedCity: CityLocation | null;
  weather: WeatherBundle | null;
  loading: boolean;
  refreshing: boolean;
  locating: boolean;
  isCached: boolean;
  isStale: boolean;
  isOffline: boolean;
  error: WeatherServiceError | null;
  locationNotice: string | null;
  onDismissLocationNotice: () => void;
  isDefaultFallbackActive: boolean;
  onDismissDefaultFallbackNotice: () => void;
  alertState: WeatherAlertState;
  preferences: AppPreferences;
  favourites: CityLocation[];
  onSelectCity: (city: CityLocation) => void;
  onUseCurrentLocation: () => void;
  onFocusSearch: () => void;
  onRefresh: () => void;
  onToggleFavourite: (city: CityLocation) => void;
  onRemoveFavourite: (cityId: string) => void;
  onChangeAqiScale: (scale: AqiScale) => void;
  t: TranslationDictionary;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      delay: index * 0.05,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

export function WeatherDashboard({
  selectedCity,
  weather,
  loading,
  refreshing,
  locating,
  isCached,
  isStale,
  isOffline,
  error,
  locationNotice,
  onDismissLocationNotice,
  isDefaultFallbackActive,
  onDismissDefaultFallbackNotice,
  alertState,
  preferences,
  favourites,
  onSelectCity,
  onUseCurrentLocation,
  onFocusSearch,
  onRefresh,
  onToggleFavourite,
  onRemoveFavourite,
  onChangeAqiScale,
  t,
}: WeatherDashboardProps) {
  if (!selectedCity && !loading && !weather) {
    return (
      <EmptyCityState
        t={t}
        onFocusSearch={onFocusSearch}
        onUseCurrentLocation={onUseCurrentLocation}
        onSelectCity={onSelectCity}
        locating={locating}
        locationNotice={locationNotice}
      />
    );
  }

  if (loading && !weather) {
    return <WeatherDashboardSkeleton />;
  }

  if (error && !weather) {
    return (
      <ErrorStateCard
        error={error}
        t={t}
        onRetry={onRefresh}
        retrying={refreshing || loading}
      />
    );
  }

  if (!weather) {
    return <WeatherDashboardSkeleton />;
  }

  const isCurrentFavourite = favourites.some(
    (fav) =>
      fav.id === weather.location.id ||
      (Math.abs(fav.latitude - weather.location.latitude) < 0.02 &&
        Math.abs(fav.longitude - weather.location.longitude) < 0.02)
  );

  const errorBannerText = error
    ? error.kind === 'rate_limit'
      ? t.errorRateLimitBody
      : error.kind === 'timeout'
        ? t.errorTimeoutBody
        : error.kind === 'offline'
          ? t.errorOfflineBody
          : t.errorNetworkBody
    : null;

  return (
    <div key={weather.location.id} className="space-y-5 sm:space-y-6">
      {/* PRD v2.1 Section 2: Subtle inline prompt when showing default fallback city */}
      {isDefaultFallbackActive && !locationNotice && (
        <div
          role="status"
          className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC]"
        >
          <span className="inline-flex items-center gap-2">
            <MapPin
              className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0"
              aria-hidden="true"
            />
            <span>{t.defaultCityNotice}</span>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onFocusSearch}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE] hover:bg-[#E54F6D]/25 font-semibold text-xs transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.defaultCitySearchCta}</span>
            </button>
            <button
              type="button"
              onClick={onDismissDefaultFallbackNotice}
              aria-label="Dismiss"
              className="p-1 rounded-lg hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {locationNotice && (
        <div
          role="status"
          className="rounded-xl bg-amber-500/10 border border-amber-500/35 px-4 py-3 flex items-center justify-between gap-3 text-sm text-amber-800 dark:text-amber-200"
        >
          <span>{locationNotice}</span>
          <button
            type="button"
            onClick={onDismissLocationNotice}
            aria-label="Dismiss"
            className="p-1 rounded-lg hover:bg-amber-500/20 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {errorBannerText && !isOffline && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-800 dark:text-rose-200"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorBannerText}</span>
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-medium text-xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t.retryButton}</span>
          </button>
        </div>
      )}

      {/* Order 2: Current Weather */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible" custom={0}>
        <CurrentWeatherSection
          weather={weather}
          preferences={preferences}
          isFavourite={isCurrentFavourite}
          onToggleFavourite={() => onToggleFavourite(weather.location)}
          onRefresh={onRefresh}
          refreshing={refreshing}
          isCached={isCached}
          isStale={isStale}
          isOffline={isOffline}
          t={t}
        />
      </motion.div>

      {/* Order 3: Hourly Forecast */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible" custom={1}>
        <HourlyForecastSection
          hourly={weather.hourly}
          preferences={preferences}
          t={t}
        />
      </motion.div>

      {/* Order 4: Weather Details */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible" custom={2}>
        <WeatherDetailsSection
          current={weather.current}
          uvIndexMaxToday={weather.daily[0]?.uvIndexMax ?? null}
          airQuality={weather.airQuality}
          preferences={preferences}
          onChangeAqiScale={onChangeAqiScale}
          t={t}
        />
      </motion.div>

      {/* Order 5: Rain Probability & Sunrise/Sunset */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible" custom={3}>
        <RainAndSunSection
          current={weather.current}
          todayDaily={weather.daily[0]}
          hourly={weather.hourly}
          timezone={weather.timezone}
          preferences={preferences}
          t={t}
        />
      </motion.div>

      {/* Order 6: 7-Day Forecast */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible" custom={4}>
        <DailyForecastSection
          daily={weather.daily}
          currentTempC={weather.current.temperatureC}
          preferences={preferences}
          t={t}
        />
      </motion.div>

      {/* Order 7: Weather Alerts & Favourite Cities */}
      <motion.div variants={sectionVariants} initial="hidden" animate="visible" custom={5}>
        <AlertsAndFavouritesSection
          alertState={alertState}
          favourites={favourites}
          currentCity={weather.location}
          preferences={preferences}
          isCurrentFavourite={isCurrentFavourite}
          onSaveCurrentCity={() => onToggleFavourite(weather.location)}
          onSelectCity={onSelectCity}
          onRemoveFavourite={onRemoveFavourite}
          t={t}
        />
      </motion.div>
    </div>
  );
}
