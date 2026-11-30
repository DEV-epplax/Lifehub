import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudRain,
  Database,
  ExternalLink,
  Globe,
  Info,
  LocateFixed,
  Mail,
  MapPin,
  Moon,
  ShieldAlert,
  Sliders,
  Star,
  Sun,
  Thermometer,
  Trash2,
  Wind,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { GeolocationPermissionState } from '../../services/locationService';
import { storageService } from '../../services/storageService';
import type {
  AppPreferences,
  AqiScale,
  ClockFormat,
  LanguageCode,
  RainfallUnit,
  TemperatureUnit,
  WindSpeedUnit,
} from '../../types/app';
import type { CityLocation } from '../../types/weather';
import {
  formatCitySubtitle,
  formatLocalIsoClock,
  formatRainfall,
  formatTemperature,
  formatTemperatureShort,
  formatWindSpeed,
} from '../../utils/formatters';
import { WeatherIcon } from '../../components/common/WeatherIcon';
import { GrievanceModal } from '../grievance/GrievanceModal';

interface SettingsViewProps {
  preferences: AppPreferences;
  onUpdatePreferences: (patch: Partial<AppPreferences>) => void;
  favourites: CityLocation[];
  onSelectFavouriteCity: (city: CityLocation) => void;
  onRemoveFavourite: (cityId: string) => void;
  permissionState: GeolocationPermissionState;
  locating: boolean;
  onDetectLocation: () => void;
  onClearRecentSearches: () => void;
  onClearWeatherCache: () => void;
  onResetPreferences: () => void;
  t: TranslationDictionary;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      delay: index * 0.045,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  }),
};

export function SettingsView({
  preferences,
  onUpdatePreferences,
  favourites,
  onSelectFavouriteCity,
  onRemoveFavourite,
  permissionState,
  locating,
  onDetectLocation,
  onClearRecentSearches,
  onClearWeatherCache,
  onResetPreferences,
  t,
}: SettingsViewProps) {
  const [recentCleared, setRecentCleared] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);
  const [prefsReset, setPrefsReset] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [grievanceOpen, setGrievanceOpen] = useState(false);
  const [statsVersion, setStatsVersion] = useState(0);
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const triggerSaveFeedback = () => {
    setJustSaved(true);
    if (savedTimerRef.current) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setJustSaved(false);
    }, 2200);
  };

  const handlePrefChange = (patch: Partial<AppPreferences>) => {
    onUpdatePreferences(patch);
    triggerSaveFeedback();
  };

  const permLabel =
    permissionState === 'granted'
      ? t.permGranted
      : permissionState === 'denied'
        ? t.permDenied
        : permissionState === 'prompt'
          ? t.permPrompt
          : t.permUnknown;

  const storageStats = storageService.getStorageStats();
  void statsVersion;

  const liveUnitPreview = [
    formatTemperature(26, preferences.temperatureUnit),
    formatWindSpeed(14, preferences.windSpeedUnit),
    formatRainfall(4.5, preferences.rainfallUnit),
    formatLocalIsoClock('2026-11-20T18:30', preferences.clockFormat, preferences.language),
    preferences.aqiScale === 'european' ? 'EU AQI' : 'US AQI',
  ].join(' · ');

  const segBtn = (active: boolean) =>
    `px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer min-h-[36px] whitespace-nowrap ${
      active
        ? 'bg-[#E54F6D] text-white font-semibold'
        : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
    }`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Clean Editorial Header Directly on Canvas */}
      <motion.header
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={0}
        className="border-b border-[#ECCAD1] dark:border-[#513666] pb-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4]">
              {t.settingsTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1">
              {t.settingsSubtitle}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {justSaved ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, scale: 0.94, y: 2 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.18 }}
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-[#74D3AE] shrink-0"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.settingsJustSaved}</span>
              </motion.div>
            ) : (
              <motion.div
                key="autosave"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#724E91] dark:text-[#74D3AE] shrink-0"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.settingsAutoSaved}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
          <span className="font-semibold text-[#724E91] dark:text-[#74D3AE] mr-2">
            {t.settingsLivePreview}:
          </span>
          <span className="font-medium text-[#261633] dark:text-[#FDF2F4]">{liveUnitPreview}</span>
        </p>
      </motion.header>

      {/* Appearance & Language Visual Cards */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={1}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5"
      >
        {/* Visual Theme Preview Cards */}
        <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            {preferences.theme === 'dark' ? (
              <Moon className="w-5 h-5 text-[#E54F6D] mt-0.5 shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="w-5 h-5 text-[#F8C630] mt-0.5 shrink-0" aria-hidden="true" />
            )}
            <div>
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.settingsAppearanceTitle}
              </h2>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                {t.settingsAppearanceDesc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Dark Theme Card */}
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handlePrefChange({ theme: 'dark' })}
              aria-pressed={preferences.theme === 'dark'}
              className={`rounded-xl p-3.5 text-left border transition-all cursor-pointer space-y-2.5 ${
                preferences.theme === 'dark'
                  ? 'border-[#E54F6D] bg-[#FAE3E3]/60 dark:bg-[#39244A]'
                  : 'border-[#ECCAD1] dark:border-[#513666] bg-[#FDF5F6] dark:bg-[#1D1226]/65 hover:border-[#E54F6D]/50'
              }`}
            >
              <div className="rounded-lg bg-[#1D1226] border border-[#513666] p-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="h-1.5 w-8 rounded-full bg-[#FDF2F4]/80" />
                  <span className="h-2 w-2 rounded-full bg-[#E54F6D]" />
                </div>
                <div className="rounded bg-[#2B1B38] p-1.5 space-y-1">
                  <span className="block h-1.5 w-10 rounded-full bg-[#E54F6D]/85" />
                  <span className="block h-1 w-14 rounded-full bg-[#D6BEDC]/50" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-1">
                <span className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
                  {t.themeDark}
                </span>
                {preferences.theme === 'dark' && (
                  <CheckCircle2 className="w-4 h-4 text-[#E54F6D] shrink-0" aria-hidden="true" />
                )}
              </div>
              <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] leading-snug">
                {t.themeDarkDesc}
              </p>
            </motion.button>

            {/* Light Theme Card */}
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handlePrefChange({ theme: 'light' })}
              aria-pressed={preferences.theme === 'light'}
              className={`rounded-xl p-3.5 text-left border transition-all cursor-pointer space-y-2.5 ${
                preferences.theme === 'light'
                  ? 'border-[#E54F6D] bg-[#FAE3E3]/75 dark:bg-[#39244A]'
                  : 'border-[#ECCAD1] dark:border-[#513666] bg-[#FDF5F6] dark:bg-[#1D1226]/65 hover:border-[#E54F6D]/50'
              }`}
            >
              <div className="rounded-lg bg-[#FDF5F6] border border-[#ECCAD1] p-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="h-1.5 w-8 rounded-full bg-[#261633]/80" />
                  <span className="h-2 w-2 rounded-full bg-[#E54F6D]" />
                </div>
                <div className="rounded bg-white border border-[#ECCAD1] p-1.5 space-y-1">
                  <span className="block h-1.5 w-10 rounded-full bg-[#724E91]/85" />
                  <span className="block h-1 w-14 rounded-full bg-[#74D3AE]/75" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-1">
                <span className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
                  {t.themeLight}
                </span>
                {preferences.theme === 'light' && (
                  <CheckCircle2
                    className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] leading-snug">
                {t.themeLightDesc}
              </p>
            </motion.button>
          </div>
        </section>

        {/* Language Selector Cards */}
        <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="flex items-start gap-2.5">
            <Globe
              className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.settingsLanguageTitle}
              </h2>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                {t.settingsLanguageDesc}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                {
                  code: 'en' as LanguageCode,
                  title: t.langEnglish,
                  sample: 'Weather · Clear sky · Feels like 26°',
                },
                {
                  code: 'hi' as LanguageCode,
                  title: t.langHindi,
                  sample: 'मौसम · साफ़ आसमान · महसूस 26°',
                },
              ] as const
            ).map((langOption) => {
              const active = preferences.language === langOption.code;
              return (
                <motion.button
                  key={langOption.code}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePrefChange({ language: langOption.code })}
                  aria-pressed={active}
                  className={`rounded-xl p-4 text-left border transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'border-[#E54F6D] bg-[#FAE3E3]/70 dark:bg-[#39244A]'
                      : 'border-[#ECCAD1] dark:border-[#513666] bg-[#FDF5F6] dark:bg-[#1D1226]/65 hover:border-[#E54F6D]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wide text-[#724E91] dark:text-[#74D3AE]">
                      {langOption.code.toUpperCase()}
                    </span>
                    {active && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
                    {langOption.title}
                  </p>
                  <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                    {langOption.sample}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </section>
      </motion.div>

      {/* Weather Units & Regional Preferences (Clean Hairline Grouped List) */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={2}
        className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-start gap-2.5 pb-2 border-b border-[#ECCAD1] dark:border-[#513666]">
          <Sliders
            className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
              {t.settingsWeatherPrefsTitle}
            </h2>
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
              {t.settingsWeatherPrefsDesc}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#ECCAD1]/80 dark:divide-[#513666]/80">
          {/* Temperature */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
              <Thermometer
                className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]"
                aria-hidden="true"
              />
              <span>{t.unitTemperature}</span>
            </span>
            <div className="inline-flex p-1 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] gap-1">
              {(['celsius', 'fahrenheit'] as TemperatureUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handlePrefChange({ temperatureUnit: u })}
                  aria-pressed={preferences.temperatureUnit === u}
                  className={segBtn(preferences.temperatureUnit === u)}
                >
                  {u === 'celsius' ? '°C' : '°F'}
                </button>
              ))}
            </div>
          </div>

          {/* Wind Speed */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
              <Wind className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
              <span>{t.unitWindSpeed}</span>
            </span>
            <div className="inline-flex p-1 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] gap-1">
              {(['kmh', 'ms', 'mph'] as WindSpeedUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handlePrefChange({ windSpeedUnit: u })}
                  aria-pressed={preferences.windSpeedUnit === u}
                  className={segBtn(preferences.windSpeedUnit === u)}
                >
                  {u === 'kmh' ? 'km/h' : u === 'ms' ? 'm/s' : 'mph'}
                </button>
              ))}
            </div>
          </div>

          {/* Rainfall */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
              <CloudRain
                className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]"
                aria-hidden="true"
              />
              <span>{t.unitRainfall}</span>
            </span>
            <div className="inline-flex p-1 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] gap-1">
              {(['mm', 'inch'] as RainfallUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handlePrefChange({ rainfallUnit: u })}
                  aria-pressed={preferences.rainfallUnit === u}
                  className={segBtn(preferences.rainfallUnit === u)}
                >
                  {u === 'mm' ? 'mm' : 'inch'}
                </button>
              ))}
            </div>
          </div>

          {/* Clock Format */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
              <Clock className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
              <span>{t.unitClock}</span>
            </span>
            <div className="inline-flex p-1 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] gap-1">
              {(['12h', '24h'] as ClockFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => handlePrefChange({ clockFormat: fmt })}
                  aria-pressed={preferences.clockFormat === fmt}
                  className={segBtn(preferences.clockFormat === fmt)}
                >
                  {fmt === '12h' ? t.unitClock12 : t.unitClock24}
                </button>
              ))}
            </div>
          </div>

          {/* AQI Scale */}
          <div className="pt-3 pb-1 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
              <ShieldAlert
                className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]"
                aria-hidden="true"
              />
              <span>{t.unitAqiScale}</span>
            </span>
            <div className="inline-flex p-1 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] gap-1">
              {(['us', 'european'] as AqiScale[]).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => handlePrefChange({ aqiScale: scale })}
                  aria-pressed={preferences.aqiScale === scale}
                  className={segBtn(preferences.aqiScale === scale)}
                >
                  {scale === 'us' ? 'US AQI' : 'European AQI'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Location & Favourite Cities Side-by-Side */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={3}
        className="grid grid-cols-1 lg:grid-cols-2 gap-5"
      >
        {/* Location Preferences */}
        <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start gap-2.5">
              <LocateFixed
                className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.settingsLocationTitle}
                </h2>
                <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                  {t.settingsLocationDesc}
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#ECCAD1]/80 dark:divide-[#513666]/80 border-t border-[#ECCAD1] dark:border-[#513666]">
              <div className="py-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.locationPermissionStatus}
                </span>
                <span
                  className={`font-semibold ${
                    permissionState === 'granted'
                      ? 'text-emerald-600 dark:text-[#74D3AE]'
                      : permissionState === 'denied'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-[#261633] dark:text-[#FDF2F4]'
                  }`}
                >
                  {permLabel}
                </span>
              </div>

              <div className="pt-3 flex items-start justify-between gap-4">
                <div>
                  <span className="block text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
                    {t.autoLocationOnStartup}
                  </span>
                  <span className="block text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5 leading-relaxed">
                    {t.autoLocationOnStartupDesc}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.autoUseCurrentLocation}
                  aria-label={t.autoLocationOnStartup}
                  onClick={() =>
                    handlePrefChange({
                      autoUseCurrentLocation: !preferences.autoUseCurrentLocation,
                    })
                  }
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer p-0.5 ${
                    preferences.autoUseCurrentLocation
                      ? 'bg-[#E54F6D] border-[#E54F6D]'
                      : 'bg-[#ECCAD1] dark:bg-[#1D1226] border-[#ECCAD1] dark:border-[#5E4078]'
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow ${
                      preferences.autoUseCurrentLocation ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onDetectLocation}
              disabled={locating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E54F6D] text-white font-semibold text-sm hover:bg-[#D63B5B] transition-colors cursor-pointer disabled:opacity-60 min-h-[42px]"
            >
              <LocateFixed
                className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{locating ? t.detectingLocation : t.detectLocationNow}</span>
            </motion.button>
          </div>
        </section>

        {/* Favourite Cities Management (Clean Hairline List) */}
        <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <Star
              className="w-5 h-5 text-[#F8C630] fill-[#F8C630] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.settingsFavouritesTitle}
              </h2>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                {t.settingsFavouritesDesc}
              </p>
            </div>
          </div>

          {favourites.length === 0 ? (
            <div className="pt-4 border-t border-[#ECCAD1] dark:border-[#513666] text-center py-6">
              <p className="text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
                {t.noFavouritesTitle}
              </p>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-1">
                {t.noFavouritesHint}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#ECCAD1]/80 dark:divide-[#513666]/80 border-t border-[#ECCAD1] dark:border-[#513666] max-h-[250px] overflow-y-auto pr-0.5">
              <AnimatePresence initial={false}>
                {favourites.map((city) => {
                  const subtitle = formatCitySubtitle(city);
                  const cached = storageService.getCachedWeather(city.latitude, city.longitude);
                  const cachedTemp = cached
                    ? formatTemperatureShort(
                        cached.current.temperatureC,
                        preferences.temperatureUnit,
                        '--'
                      )
                    : null;

                  return (
                    <motion.li
                      key={city.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.18 }}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectFavouriteCity(city)}
                        className="flex-1 min-w-0 flex items-center justify-between gap-3 text-left cursor-pointer hover:text-[#E54F6D] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <MapPin
                            className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate">
                              {city.name}
                            </span>
                            {subtitle && (
                              <span className="block text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate">
                                {subtitle}
                              </span>
                            )}
                          </span>
                        </span>

                        {cached && cachedTemp && (
                          <span className="flex items-center gap-1.5 shrink-0">
                            <WeatherIcon
                              code={cached.current.weatherCode}
                              isDay={cached.current.isDay}
                              className="w-6 h-6"
                              animated={false}
                            />
                            <span className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                              {cachedTemp}
                            </span>
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onRemoveFavourite(city.id);
                          triggerSaveFeedback();
                          setStatsVersion((v) => v + 1);
                        }}
                        aria-label={`${t.removeCity} ${city.name}`}
                        title={t.removeCity}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6A527A] dark:text-[#D6BEDC] hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </motion.div>

      {/* Local Storage & Privacy Controls */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={4}
        className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start gap-2.5">
          <Database
            className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
              {t.settingsDataPrivacyTitle}
            </h2>
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
              {t.settingsDataPrivacyDesc}
            </p>
          </div>
        </div>

        {/* Hairline Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-[#ECCAD1] dark:border-[#513666] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#ECCAD1] dark:divide-[#513666]">
          <div className="p-3.5">
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.storageFavouritesCount}</p>
            <p className="text-xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-1">
              {storageStats.favourites}
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.storageRecentCount}</p>
            <p className="text-xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-1">
              {storageStats.recentSearches}
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.storageCacheCount}</p>
            <p className="text-xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-1">
              {storageStats.cachedLocations}
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.storageConversionsCount}</p>
            <p className="text-xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-1">
              {storageStats.recentConversions}
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
              {t.storageSavedCountriesCount}
            </p>
            <p className="text-xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-1">
              {storageStats.savedCountries}
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.storageSavedMoviesCount}</p>
            <p className="text-xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-1">
              {storageStats.savedMovies}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onClearRecentSearches();
              setRecentCleared(true);
              setStatsVersion((v) => v + 1);
              triggerSaveFeedback();
              window.setTimeout(() => setRecentCleared(false), 2000);
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors cursor-pointer min-h-[38px]"
          >
            {recentCleared
              ? `${t.clearRecentSearches} (${t.clearedConfirmation})`
              : t.clearRecentSearches}
          </button>

          <button
            type="button"
            onClick={() => {
              onClearWeatherCache();
              setCacheCleared(true);
              setStatsVersion((v) => v + 1);
              triggerSaveFeedback();
              window.setTimeout(() => setCacheCleared(false), 2000);
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors cursor-pointer min-h-[38px]"
          >
            {cacheCleared
              ? `${t.clearWeatherCache} (${t.clearedConfirmation})`
              : t.clearWeatherCache}
          </button>

          <button
            type="button"
            onClick={() => {
              storageService.clearRecentConversions();
              setStatsVersion((v) => v + 1);
              triggerSaveFeedback();
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors cursor-pointer min-h-[38px]"
          >
            {t.clearConversionsData}
          </button>

          <button
            type="button"
            onClick={() => {
              storageService.clearCountriesLocalData();
              setStatsVersion((v) => v + 1);
              triggerSaveFeedback();
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors cursor-pointer min-h-[38px]"
          >
            {t.clearCountriesData}
          </button>

          <button
            type="button"
            onClick={() => {
              storageService.clearMoviesLocalData();
              setStatsVersion((v) => v + 1);
              triggerSaveFeedback();
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors cursor-pointer min-h-[38px]"
          >
            {t.clearMoviesData}
          </button>

          <button
            type="button"
            onClick={() => {
              onResetPreferences();
              setPrefsReset(true);
              triggerSaveFeedback();
              window.setTimeout(() => setPrefsReset(false), 2000);
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-rose-500/60 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer min-h-[38px]"
          >
            {prefsReset
              ? `${t.resetAllPreferences} (${t.clearedConfirmation})`
              : t.resetAllPreferences}
          </button>
        </div>
      </motion.section>

      {/* Grievance & Complaint Clickable Card (Opens Popup Modal) */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={5}
      >
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setGrievanceOpen(true)}
          className="w-full text-left rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] p-5 sm:p-6 transition-colors cursor-pointer group flex items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <Mail
              className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.settingsGrievanceTitle}
              </h2>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                {t.settingsGrievanceDesc}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E54F6D] text-white text-xs font-semibold group-hover:bg-[#D63B5B] transition-colors shrink-0">
            <span className="hidden sm:inline">{t.settingsOpenGrievanceBtn}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </motion.button>
      </motion.section>

      {/* About LifeHub */}
      <motion.section
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        custom={6}
        className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-2.5">
          <Info
            className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
              {t.settingsAboutTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1">
              {t.aboutDescription}
            </p>
          </div>
        </div>

        <dl className="divide-y divide-[#ECCAD1] dark:divide-[#513666] text-xs sm:text-sm pt-1">
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#6A527A] dark:text-[#D6BEDC]">{t.aboutVersionLabel}</dt>
            <dd className="font-medium text-[#261633] dark:text-[#FDF2F4]">
              {t.aboutVersionValue}
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#6A527A] dark:text-[#D6BEDC]">{t.aboutProviderLabel}</dt>
            <dd className="font-medium text-[#261633] dark:text-[#FDF2F4] sm:text-right">
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#724E91] dark:hover:text-[#74D3AE] hover:underline"
              >
                <span>{t.aboutProviderValue}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#6A527A] dark:text-[#D6BEDC]">{t.aboutAqiNoteLabel}</dt>
            <dd className="font-medium text-[#261633] dark:text-[#FDF2F4] sm:text-right">
              {t.aboutAqiNoteValue}
            </dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
            <dt className="text-[#6A527A] dark:text-[#D6BEDC]">{t.aboutAlertsNoteLabel}</dt>
            <dd className="font-medium text-[#261633] dark:text-[#FDF2F4] sm:text-right">
              {t.aboutAlertsNoteValue}
            </dd>
          </div>
        </dl>
      </motion.section>

      <GrievanceModal
        isOpen={grievanceOpen}
        onClose={() => setGrievanceOpen(false)}
        language={preferences.language}
        t={t}
        defaultCategory="bug_performance"
      />
    </div>
  );
}
