import {
  ArrowDown,
  ArrowUp,
  Clock,
  CloudOff,
  FileText,
  MapPin,
  Maximize2,
  RefreshCw,
  Star,
  Thermometer,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { AppPreferences } from '../../../types/app';
import type { WeatherBundle } from '../../../types/weather';
import {
  formatCitySubtitle,
  formatCurrentCityDateTime,
  formatLastUpdatedTimestamp,
  formatRelativeTimeAgo,
  formatTemperature,
  formatTemperatureShort,
  formatUserLiveTime,
  getWmoLabel,
} from '../../../utils/formatters';
import { buildWeatherSummary } from '../../../utils/weatherSummary';
import { LiveClockModal } from '../../../components/common/LiveClockModal';
import { LiveWeatherBackdrop } from '../../../components/common/LiveWeatherBackdrop';
import { WeatherIcon } from '../../../components/common/WeatherIcon';

interface CurrentWeatherSectionProps {
  weather: WeatherBundle;
  preferences: AppPreferences;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  isCached: boolean;
  isStale: boolean;
  isOffline: boolean;
  t: TranslationDictionary;
}

export function CurrentWeatherSection({
  weather,
  preferences,
  isFavourite,
  onToggleFavourite,
  onRefresh,
  refreshing,
  isCached,
  isStale,
  isOffline,
  t,
}: CurrentWeatherSectionProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isClockModalOpen, setIsClockModalOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { location, current, daily, timezone, utcOffsetSeconds, fetchedAt } = weather;
  const subtitle = formatCitySubtitle(location);
  const localDateTime = formatCurrentCityDateTime(
    timezone,
    utcOffsetSeconds,
    preferences.clockFormat,
    preferences.language,
    nowMs
  );
  const userLiveTimeText = formatUserLiveTime(
    preferences.clockFormat,
    preferences.language,
    nowMs
  );
  const conditionText = getWmoLabel(current.weatherCode, t);
  const currentTemp = formatTemperature(
    current.temperatureC,
    preferences.temperatureUnit,
    t.unavailable
  );
  const feelsLikeTemp = formatTemperature(
    current.apparentTemperatureC,
    preferences.temperatureUnit,
    t.unavailable
  );
  const todayHigh = formatTemperatureShort(
    daily[0]?.temperatureMaxC ?? null,
    preferences.temperatureUnit,
    '--'
  );
  const todayLow = formatTemperatureShort(
    daily[0]?.temperatureMinC ?? null,
    preferences.temperatureUnit,
    '--'
  );
  const lastUpdatedText = formatLastUpdatedTimestamp(
    fetchedAt,
    preferences.clockFormat,
    preferences.language
  );
  const lastUpdatedAge = formatRelativeTimeAgo(fetchedAt, nowMs, preferences.language);
  const summaryText = buildWeatherSummary(weather, preferences, t);

  return (
    <section
      aria-labelledby="current-weather-heading"
      className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-7"
    >
      {/* Atmospheric Background Graphic + Live Animated Weather Scene */}
      <LiveWeatherBackdrop
        weatherCode={current.weatherCode}
        isDay={current.isDay}
        conditionLabel={conditionText}
      />

      {/* Top Status & Action Strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#ECCAD1]/80 dark:border-[#513666]/90">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
          <span className="font-semibold text-[#261633] dark:text-[#FDF2F4]">
            {t.currentWeatherTitle}
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setIsClockModalOpen(true)}
            aria-label={t.openFullScreenClock}
            title={t.openFullScreenClock}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAE3E3]/65 dark:bg-[#1D1226]/70 hover:border-[#E54F6D] border border-[#ECCAD1] dark:border-[#513666] tabular-nums font-medium text-[#261633] dark:text-[#FDF2F4] transition-colors cursor-pointer"
          >
            <Clock
              className="w-3.5 h-3.5 text-[#E54F6D] dark:text-[#74D3AE] shrink-0"
              aria-hidden="true"
            />
            <span>
              {t.liveTime}: {userLiveTimeText}
            </span>
            <Maximize2
              className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE] shrink-0"
              aria-hidden="true"
            />
          </button>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
            <span>
              {t.lastUpdated}: {lastUpdatedText}{' '}
              <span className="text-[#6A527A]/85 dark:text-[#D6BEDC]">({lastUpdatedAge})</span>
            </span>
          </span>

          {isOffline && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                <CloudOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.offlineCachedNotice}</span>
              </span>
            </>
          )}

          {!isOffline && isStale && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 dark:text-amber-300 font-medium">
                {t.staleDataNotice}
              </span>
            </>
          )}

          {!isOffline && !isStale && isCached && (
            <>
              <span aria-hidden="true">·</span>
              <span>{t.cachedDataNotice}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onToggleFavourite}
            aria-pressed={isFavourite}
            aria-label={isFavourite ? t.removeFromFavourites : t.addToFavourites}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border backdrop-blur-sm transition-colors cursor-pointer min-h-[36px] ${
              isFavourite
                ? 'bg-amber-500/20 border-amber-500/45 text-amber-800 dark:text-amber-200'
                : 'bg-white/80 dark:bg-[#1D1226]/75 border-[#ECCAD1] dark:border-[#5E4078] text-[#261633] dark:text-[#FDF2F4] hover:border-[#E54F6D]'
            }`}
          >
            <Star
              className={`w-4 h-4 ${isFavourite ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">
              {isFavourite ? t.savedCityBadge : t.saveCurrentCity}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onRefresh}
            disabled={refreshing}
            aria-label={t.refreshWeather}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/80 dark:bg-[#1D1226]/75 backdrop-blur-sm border border-[#ECCAD1] dark:border-[#5E4078] text-[#261633] dark:text-[#FDF2F4] hover:border-[#E54F6D] transition-colors cursor-pointer disabled:opacity-60 min-h-[36px]"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE] ${
                refreshing ? 'animate-spin' : ''
              }`}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">
              {refreshing ? t.refreshing : t.refreshWeather}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Hero Weather Content */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-4">
          <div>
            <h1
              id="current-weather-heading"
              className="text-2xl sm:text-3xl font-bold text-[#261633] dark:text-[#FDF2F4] flex items-center gap-2.5"
            >
              <MapPin
                className="w-6 h-6 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{location.name}</span>
            </h1>
            <p className="text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {subtitle && <span>{subtitle}</span>}
              {subtitle && <span aria-hidden="true">·</span>}
              <span className="tabular-nums">
                {t.localTime}: {localDateTime}
                {weather.timezoneAbbreviation ? ` (${weather.timezoneAbbreviation})` : ''}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <motion.span
              key={currentTemp}
              initial={{ opacity: 0.6, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="text-6xl sm:text-7xl font-bold tracking-tight text-[#261633] dark:text-[#FDF2F4] tabular-nums leading-none"
            >
              {currentTemp}
            </motion.span>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pb-1 text-sm text-[#6A527A] dark:text-[#D6BEDC]">
              <span className="inline-flex items-center gap-1.5">
                <Thermometer
                  className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {t.feelsLike}:{' '}
                  <strong className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                    {feelsLikeTemp}
                  </strong>
                </span>
              </span>

              <span className="inline-flex items-center gap-2.5 tabular-nums">
                <span className="inline-flex items-center gap-0.5">
                  <ArrowUp className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                  <span>{t.highLabel}:</span>
                  <strong className="font-semibold text-[#261633] dark:text-[#FDF2F4]">
                    {todayHigh}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <ArrowDown className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                  <span>{t.lowLabel}:</span>
                  <strong className="font-semibold text-[#261633] dark:text-[#FDF2F4]">
                    {todayLow}
                  </strong>
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Hero Condition Icon + Label + Attribution */}
        <div className="flex md:flex-col items-center md:items-end justify-between gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-[#ECCAD1]/80 dark:border-[#513666]">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <WeatherIcon
                code={current.weatherCode}
                isDay={current.isDay}
                className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 drop-shadow-md"
              />
            </motion.div>
            <div className="md:text-right">
              <p className="text-xl sm:text-2xl font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {conditionText}
              </p>
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-1 text-xs text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#724E91] dark:hover:text-[#74D3AE] transition-colors underline decoration-dotted underline-offset-2"
              >
                {t.attributionText}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Short Informational Weather Summary */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mt-6 pt-4 border-t border-[#ECCAD1]/80 dark:border-[#513666]/90 flex items-start gap-2.5"
      >
        <FileText
          className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
          aria-hidden="true"
        />
        <div className="text-xs sm:text-sm leading-relaxed text-[#261633] dark:text-[#FDF2F4]">
          <span className="font-semibold text-[#724E91] dark:text-[#74D3AE] mr-1.5">
            {t.weatherSummaryLabel}:
          </span>
          <span className="text-[#6A527A] dark:text-[#D6BEDC]">{summaryText}</span>
        </div>
      </motion.div>

      <LiveClockModal
        isOpen={isClockModalOpen}
        onClose={() => setIsClockModalOpen(false)}
        weather={weather}
        preferences={preferences}
        t={t}
      />
    </section>
  );
}
