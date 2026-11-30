import { Calendar, Clock, Globe, MapPin, Pause, Play, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TranslationDictionary } from '../../i18n/translations';
import type { AppPreferences } from '../../types/app';
import type { WeatherBundle } from '../../types/weather';
import {
  formatLastUpdatedTimestamp,
  formatTemperature,
  getFullScreenClockParts,
  getWmoLabel,
} from '../../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface LiveClockModalProps {
  isOpen: boolean;
  onClose: () => void;
  weather: WeatherBundle;
  preferences: AppPreferences;
  t: TranslationDictionary;
}

export function LiveClockModal({
  isOpen,
  onClose,
  weather,
  preferences,
  t,
}: LiveClockModalProps) {
  const [clockTarget, setClockTarget] = useState<'local' | 'city'>('local');
  const [isPaused, setIsPaused] = useState(false);
  const [displayNowMs, setDisplayNowMs] = useState<number>(() => Date.now());

  // Reset to live running state each time modal opens
  useEffect(() => {
    if (isOpen) {
      setIsPaused(false);
      setDisplayNowMs(Date.now());
    }
  }, [isOpen]);

  // 60fps requestAnimationFrame ticker for smooth milliseconds when not paused
  useEffect(() => {
    if (!isOpen || isPaused) return;
    let frameId = 0;

    const tick = () => {
      setDisplayNowMs(Date.now());
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isOpen, isPaused]);

  // Escape to close & lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleTogglePause = () => {
    setIsPaused((prev) => {
      if (prev) {
        setDisplayNowMs(Date.now());
      }
      return !prev;
    });
  };

  if (typeof document === 'undefined') return null;

  const activeTimezone = clockTarget === 'city' ? weather.timezone : undefined;
  const parts = getFullScreenClockParts(
    preferences.clockFormat,
    preferences.language,
    displayNowMs,
    activeTimezone
  );
  const currentTemp = formatTemperature(
    weather.current.temperatureC,
    preferences.temperatureUnit,
    t.unavailable
  );
  const conditionText = getWmoLabel(weather.current.weatherCode, t);
  const lastUpdatedText = formatLastUpdatedTimestamp(
    weather.fetchedAt,
    preferences.clockFormat,
    preferences.language
  );

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.fullScreenClockTitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#FDF5F6]/95 dark:bg-[#140B1C]/95 backdrop-blur-xl text-[#261633] dark:text-[#FDF2F4] p-4 sm:p-8 overflow-y-auto"
        >
          {/* Top Bar: Status, Clock Target Switcher, Pause & Cut (Close) */}
          <div className="relative z-10 max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-xs font-semibold">
                <Clock
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isPaused ? 'text-[#F8C630]' : 'text-[#74D3AE]'
                  }`}
                  aria-hidden="true"
                />
                <span>{isPaused ? t.pausedStatus : t.liveStatus}</span>
              </span>

              {/* Switch between User Live Time and Selected City Time */}
              <div
                role="group"
                aria-label={t.fullScreenClockTitle}
                className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666]"
              >
                <button
                  type="button"
                  onClick={() => setClockTarget('local')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    clockTarget === 'local'
                      ? 'bg-[#E54F6D] text-white'
                      : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
                  }`}
                >
                  {t.yourTimeLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setClockTarget('city')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    clockTarget === 'city'
                      ? 'bg-[#E54F6D] text-white'
                      : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="max-w-[140px] truncate">{weather.location.name}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                aria-label={isPaused ? t.resumeClock : t.pauseClock}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer min-h-[40px] ${
                  isPaused
                    ? 'bg-[#E54F6D] border-[#E54F6D] text-white hover:bg-[#D63B5B]'
                    : 'bg-white dark:bg-[#2B1B38] border-[#ECCAD1] dark:border-[#513666] text-[#261633] dark:text-[#FDF2F4] hover:border-[#E54F6D]'
                }`}
              >
                {isPaused ? (
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isPaused ? t.resumeClock : t.pauseClock}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeModal}
                title={t.closeModal}
                className="w-10 h-10 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-rose-500/60 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center Giant Live Clock with Small Milliseconds + Date & Day */}
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-5xl w-full mx-auto my-auto py-8 flex flex-col items-center text-center"
          >
            {/* Weekday Badge */}
            <p className="text-lg sm:text-2xl font-semibold text-[#724E91] dark:text-[#74D3AE] tracking-wide mb-2 sm:mb-4">
              {parts.weekday}
            </p>

            {/* Giant HH:MM:SS + Small .mmm Milliseconds + AM/PM */}
            <div className="flex flex-wrap items-baseline justify-center gap-x-2 sm:gap-x-3 tabular-nums select-none">
              <span className="text-5xl sm:text-8xl md:text-[7.5rem] font-bold tracking-tight leading-none text-[#261633] dark:text-[#FDF2F4]">
                {parts.hms}
              </span>
              <span className="inline-flex flex-col items-start justify-end leading-none">
                {parts.period && (
                  <span className="text-sm sm:text-xl font-bold uppercase tracking-wider text-[#6A527A] dark:text-[#D6BEDC] mb-1">
                    {parts.period}
                  </span>
                )}
                <span className="text-2xl sm:text-4xl md:text-5xl font-bold text-[#724E91] dark:text-[#74D3AE] tabular-nums">
                  .{parts.ms}
                </span>
              </span>
            </div>

            {/* Full Date */}
            <p className="mt-4 sm:mt-6 text-xl sm:text-3xl font-semibold text-[#261633] dark:text-[#FDF2F4]">
              {parts.fullDate}
            </p>

            {/* Primary Pause / Resume & Close Action Row */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  isPaused
                    ? 'bg-[#E54F6D] border-[#E54F6D] text-white hover:bg-[#D63B5B]'
                    : 'bg-white dark:bg-[#2B1B38] border-[#ECCAD1] dark:border-[#513666] text-[#261633] dark:text-[#FDF2F4] hover:border-[#E54F6D]'
                }`}
              >
                {isPaused ? (
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isPaused ? t.resumeClock : t.pauseClock}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4] hover:border-[#E54F6D] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>{t.closeModal}</span>
              </button>
            </div>
          </motion.div>

          {/* Bottom Extra Details Grid: Timezone, Calendar Week/Day, Weather & Last Updated */}
          <div className="relative z-10 max-w-5xl w-full mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-3 flex items-center gap-3">
              <Globe
                className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.timezoneLabel}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate tabular-nums">
                  {parts.timezoneDisplay}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-3 flex items-center gap-3">
              <Calendar
                className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.weekDayStatsLabel}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate tabular-nums">
                  {parts.weekAndDayOfYear}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <WeatherIcon
                  code={weather.current.weatherCode}
                  isDay={weather.current.isDay}
                  className="w-8 h-8 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate">
                    {weather.location.name} · {currentTemp}
                  </p>
                  <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>
                      {conditionText} · {lastUpdatedText}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
