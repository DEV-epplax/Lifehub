import { Droplets, ShieldAlert, SunMedium, Wind } from 'lucide-react';
import { motion } from 'motion/react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { AppPreferences, AqiScale } from '../../../types/app';
import type { AirQualityData, CurrentWeatherData } from '../../../types/weather';
import {
  formatCompassDirection,
  formatWindSpeed,
  getAqiCategory,
  getUvCategory,
} from '../../../utils/formatters';

interface WeatherDetailsSectionProps {
  current: CurrentWeatherData;
  uvIndexMaxToday: number | null;
  airQuality: AirQualityData | null;
  preferences: AppPreferences;
  onChangeAqiScale: (scale: AqiScale) => void;
  t: TranslationDictionary;
}

export function WeatherDetailsSection({
  current,
  uvIndexMaxToday,
  airQuality,
  preferences,
  onChangeAqiScale,
  t,
}: WeatherDetailsSectionProps) {
  const uvCategory = getUvCategory(current.uvIndex, t);
  const compass = formatCompassDirection(current.windDirectionDeg, t);
  const windDeg = current.windDirectionDeg ?? 0;

  const humidityPct = Math.min(100, Math.max(0, current.relativeHumidity ?? 0));
  const ringRadius = 23;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - humidityPct / 100);

  const uvPct =
    current.uvIndex !== null ? Math.min(100, Math.max(0, (current.uvIndex / 11) * 100)) : 0;

  const selectedScale = preferences.aqiScale;
  const activeAqiValue =
    airQuality === null
      ? null
      : selectedScale === 'european'
        ? airQuality.europeanAqi
        : airQuality.usAqi;
  const aqiCategory = getAqiCategory(activeAqiValue, selectedScale, t);
  const aqiMax = selectedScale === 'european' ? 120 : 300;
  const aqiPct =
    activeAqiValue !== null ? Math.min(100, Math.max(0, (activeAqiValue / aqiMax) * 100)) : 0;

  return (
    <section aria-labelledby="weather-details-heading" className="space-y-3">
      <h2
        id="weather-details-heading"
        className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4]"
      >
        {t.weatherDetailsTitle}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Humidity with Animated SVG Radial Ring */}
        <motion.article
          whileHover={{ y: -2 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#6A527A] dark:text-[#D6BEDC]">
            <Droplets className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
            <span>{t.humidity}</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-3xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                {current.relativeHumidity !== null
                  ? `${Math.round(current.relativeHumidity)}%`
                  : t.unavailable}
              </p>
              <p className="mt-1 text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                {current.relativeHumidity === null
                  ? t.unavailable
                  : humidityPct > 70
                    ? t.humidityHigh
                    : humidityPct < 30
                      ? t.humidityDry
                      : t.humidityComfortable}
              </p>
            </div>

            <svg viewBox="0 0 60 60" className="w-16 h-16 shrink-0" aria-hidden="true">
              <circle
                cx="30"
                cy="30"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                className="text-[#FAE3E3] dark:text-[#1D1226]"
              />
              <motion.circle
                cx="30"
                cy="30"
                r={ringRadius}
                fill="none"
                stroke="#E54F6D"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={{ strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringDashOffset }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                transform="rotate(-90 30 30)"
              />
            </svg>
          </div>
        </motion.article>

        {/* Wind with Animated SVG Compass Dial */}
        <motion.article
          whileHover={{ y: -2 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#6A527A] dark:text-[#D6BEDC]">
            <Wind className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
            <span>{t.wind}</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-3xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                {formatWindSpeed(current.windSpeedKmh, preferences.windSpeedUnit, t.unavailable)}
              </p>
              <p className="mt-1 text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                {compass ? `${compass} · ${Math.round(windDeg)}°` : t.unavailable}
              </p>
            </div>

            <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                className="text-[#ECCAD1] dark:text-[#5E4078]"
              />
              <text
                x="32"
                y="13"
                textAnchor="middle"
                fontSize="8"
                fontWeight="700"
                fill="currentColor"
                className="text-[#6A527A] dark:text-[#D6BEDC]"
              >
                {t.compassN}
              </text>
              <text
                x="53"
                y="35"
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill="currentColor"
                className="text-[#6A527A] dark:text-[#D6BEDC]"
              >
                {t.compassE}
              </text>
              <text
                x="32"
                y="56"
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill="currentColor"
                className="text-[#6A527A] dark:text-[#D6BEDC]"
              >
                {t.compassS}
              </text>
              <text
                x="11"
                y="35"
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill="currentColor"
                className="text-[#6A527A] dark:text-[#D6BEDC]"
              >
                {t.compassW}
              </text>
              <motion.g
                initial={{ rotate: 0 }}
                animate={{ rotate: windDeg }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                style={{ originX: '32px', originY: '32px' }}
              >
                <line x1="32" y1="42" x2="32" y2="21" stroke="#E54F6D" strokeWidth="2.5" strokeLinecap="round" />
                <polygon points="32,16 27.5,24 36.5,24" fill="#E54F6D" />
              </motion.g>
            </svg>
          </div>
        </motion.article>

        {/* UV Index with Animated Spectrum Marker */}
        <motion.article
          whileHover={{ y: -2 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#6A527A] dark:text-[#D6BEDC]">
            <SunMedium className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <span>{t.uvIndex}</span>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline gap-2.5">
              <p className="text-3xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                {current.uvIndex !== null ? current.uvIndex.toFixed(1) : t.unavailable}
              </p>
              <span className={`text-sm font-semibold ${uvCategory.toneClass}`}>
                {uvCategory.label}
              </span>
            </div>

            <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 via-orange-500 to-purple-500">
              {current.uvIndex !== null && (
                <motion.span
                  initial={{ left: '0%' }}
                  animate={{ left: `${uvPct}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#1D1226] shadow"
                />
              )}
            </div>

            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
              {t.uvMaxToday}:{' '}
              <span className="font-medium text-[#261633] dark:text-[#FDF2F4]">
                {uvIndexMaxToday !== null ? uvIndexMaxToday.toFixed(1) : t.unavailable}
              </span>
            </p>
          </div>
        </motion.article>

        {/* Air Quality with Animated Spectrum Marker */}
        <motion.article
          whileHover={{ y: -2 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-[#6A527A] dark:text-[#D6BEDC]">
              <ShieldAlert
                className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                aria-hidden="true"
              />
              <span>{t.airQuality}</span>
            </div>

            <div
              role="group"
              aria-label={t.unitAqiScale}
              className="flex items-center p-0.5 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666]"
            >
              <button
                type="button"
                onClick={() => onChangeAqiScale('us')}
                aria-pressed={selectedScale === 'us'}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                  selectedScale === 'us'
                    ? 'bg-[#E54F6D] text-white'
                    : 'text-[#6A527A] dark:text-[#D6BEDC]'
                }`}
              >
                US
              </button>
              <button
                type="button"
                onClick={() => onChangeAqiScale('european')}
                aria-pressed={selectedScale === 'european'}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                  selectedScale === 'european'
                    ? 'bg-[#E54F6D] text-white'
                    : 'text-[#6A527A] dark:text-[#D6BEDC]'
                }`}
              >
                EU
              </button>
            </div>
          </div>

          {airQuality ? (
            <div className="space-y-2.5">
              <div className="flex items-baseline gap-2.5">
                <p className="text-3xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                  {activeAqiValue !== null ? Math.round(activeAqiValue) : '--'}
                </p>
                <span className={`text-sm font-semibold ${aqiCategory.toneClass}`}>
                  {aqiCategory.label}
                </span>
              </div>

              <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 via-orange-500 to-rose-600">
                {activeAqiValue !== null && (
                  <motion.span
                    initial={{ left: '0%' }}
                    animate={{ left: `${aqiPct}%` }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#1D1226] shadow"
                  />
                )}
              </div>

              <p className="text-[11px] font-medium text-[#6A527A] dark:text-[#D6BEDC]">
                {selectedScale === 'european' ? t.europeanAqiLabel : t.usAqiLabel}
              </p>

              <div className="flex items-center gap-4 text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                <span>
                  {t.pm25Label}:{' '}
                  <strong className="text-[#261633] dark:text-[#FDF2F4] font-semibold">
                    {airQuality.pm25 !== null ? `${airQuality.pm25.toFixed(1)} µg/m³` : '--'}
                  </strong>
                </span>
                <span>
                  {t.pm10Label}:{' '}
                  <strong className="text-[#261633] dark:text-[#FDF2F4] font-semibold">
                    {airQuality.pm10 !== null ? `${airQuality.pm10.toFixed(1)} µg/m³` : '--'}
                  </strong>
                </span>
              </div>

              <p className="text-[11px] leading-snug text-[#6A527A]/90 dark:text-[#D6BEDC]/85 pt-1.5 border-t border-[#ECCAD1] dark:border-[#513666]">
                {t.aqiModelNote}
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#6A527A] dark:text-[#D6BEDC]">{t.aqiUnavailable}</p>
          )}
        </motion.article>
      </div>
    </section>
  );
}
