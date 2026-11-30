import { CloudRain, Sunrise, Sunset } from 'lucide-react';
import { motion } from 'motion/react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { AppPreferences } from '../../../types/app';
import type {
  CurrentWeatherData,
  DailyForecastPoint,
  HourlyForecastPoint,
} from '../../../types/weather';
import {
  formatDaylightDuration,
  formatHourLabel,
  formatLocalIsoClock,
  formatRainfall,
} from '../../../utils/formatters';

interface RainAndSunSectionProps {
  current: CurrentWeatherData;
  todayDaily: DailyForecastPoint | undefined;
  hourly: HourlyForecastPoint[];
  timezone: string;
  preferences: AppPreferences;
  t: TranslationDictionary;
}

function parseMinutesFromIso(iso: string | null | undefined): number | null {
  if (!iso || !iso.includes('T')) return null;
  const timePart = iso.split('T')[1];
  const [h, m] = timePart.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

export function RainAndSunSection({
  current,
  todayDaily,
  hourly,
  timezone,
  preferences,
  t,
}: RainAndSunSectionProps) {
  const next12 = hourly.slice(0, 12);
  const nextHourRainProb = hourly[0]?.precipitationProbability ?? null;
  const dailyRainProb = todayDaily?.precipitationProbabilityMax ?? nextHourRainProb;
  const dailyRainSum = todayDaily?.precipitationSumMm ?? null;

  const sunriseTime = formatLocalIsoClock(
    todayDaily?.sunriseIso ?? null,
    preferences.clockFormat,
    preferences.language,
    t.unavailable
  );
  const sunsetTime = formatLocalIsoClock(
    todayDaily?.sunsetIso ?? null,
    preferences.clockFormat,
    preferences.language,
    t.unavailable
  );
  const daylight = formatDaylightDuration(
    todayDaily?.sunriseIso ?? null,
    todayDaily?.sunsetIso ?? null,
    preferences.language,
    t.unavailable
  );

  // Compute solar progress along the semi-circular day arc using selected city's local time
  const sunriseMins = parseMinutesFromIso(todayDaily?.sunriseIso);
  const sunsetMins = parseMinutesFromIso(todayDaily?.sunsetIso);
  const obsMins = parseMinutesFromIso(current.observationTimeIso);

  let sunProgress: number | null = null;
  let isSunAboveHorizon = false;
  if (sunriseMins !== null && sunsetMins !== null && obsMins !== null && sunsetMins > sunriseMins) {
    if (obsMins >= sunriseMins && obsMins <= sunsetMins) {
      sunProgress = (obsMins - sunriseMins) / (sunsetMins - sunriseMins);
      isSunAboveHorizon = true;
    } else if (obsMins < sunriseMins) {
      sunProgress = 0;
    } else {
      sunProgress = 1;
    }
  }

  // Semi-circle arc geometry: center (110, 74), radius 78, from (32, 74) to (188, 74)
  const arcCx = 110;
  const arcCy = 74;
  const arcR = 76;
  const theta = sunProgress !== null ? Math.PI * (1 - sunProgress) : Math.PI * 0.5;
  const sunX = arcCx + arcR * Math.cos(theta);
  const sunY = arcCy - arcR * Math.sin(theta);

  return (
    <section aria-labelledby="rain-sun-heading" className="space-y-3">
      <h2 id="rain-sun-heading" className="sr-only">
        {t.rainAndSunTitle}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Rain Probability with 12-Hour Precipitation Bar Chart */}
        <article className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CloudRain
                className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-base font-semibold text-[#261633] dark:text-[#FDF2F4]">
                  {t.rainProbability}
                </h3>
                <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.rainProbabilitySubtitle}
                </p>
              </div>
            </div>

            <span className="text-3xl font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
              {dailyRainProb !== null ? `${Math.round(dailyRainProb)}%` : t.unavailable}
            </span>
          </div>

          {/* 12-Hour Mini Bar Chart */}
          {next12.length > 0 && (
            <div className="pt-1">
              <div className="grid grid-cols-12 items-end gap-1.5 h-16">
                {next12.map((pt, i) => {
                  const pct = Math.min(100, Math.max(0, pt.precipitationProbability ?? 0));
                  const barHeight = Math.max(8, pct);
                  const hourLbl = formatHourLabel(
                    pt.timeIso,
                    preferences.clockFormat,
                    preferences.language
                  );
                  return (
                    <div
                      key={pt.timeIso}
                      title={`${hourLbl}: ${Math.round(pct)}%`}
                      className="h-full flex flex-col justify-end items-center gap-1"
                    >
                      <div className="w-full h-12 rounded-md bg-[#FAE3E3] dark:bg-[#1D1226] flex items-end overflow-hidden">
                        <motion.div
                          initial={{ height: '0%' }}
                          animate={{ height: `${barHeight}%` }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.03,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`w-full rounded-md ${
                            pct >= 40 ? 'bg-[#E54F6D]' : 'bg-[#E54F6D]/55'
                          }`}
                        />
                      </div>
                      <span className="text-[10px] text-[#6A527A] dark:text-[#D6BEDC] tabular-nums leading-none">
                        {i % 3 === 0 ? hourLbl.replace(' ', '') : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums pt-2 border-t border-[#ECCAD1] dark:border-[#513666]">
            <span>
              {t.currentPrecipitation}:{' '}
              <strong className="font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {formatRainfall(current.precipitationMm, preferences.rainfallUnit, t.unavailable)}
              </strong>
            </span>
            <span>
              {t.precipitationToday}:{' '}
              <strong className="font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {formatRainfall(dailyRainSum, preferences.rainfallUnit, t.unavailable)}
              </strong>
            </span>
          </div>
        </article>

        {/* Sunrise & Sunset with Live Solar Arc */}
        <article className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sunrise className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold text-[#261633] dark:text-[#FDF2F4]">
                  {t.sunriseSunset}
                </h3>
                <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                  {t.cityTimezoneLabel}: {timezone}
                </p>
              </div>
            </div>

            <span className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
              {t.daylightDuration}:{' '}
              <strong className="text-[#261633] dark:text-[#FDF2F4]">{daylight}</strong>
            </span>
          </div>

          {/* SVG Solar Path Arc */}
          <div className="flex justify-center py-1">
            <svg viewBox="0 0 220 88" className="w-full max-w-[260px] h-20 overflow-visible" aria-hidden="true">
              {/* Horizon line */}
              <line
                x1="14"
                y1={arcCy}
                x2="206"
                y2={arcCy}
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[#ECCAD1] dark:text-[#5E4078]"
              />
              {/* Full dashed solar track */}
              <path
                d={`M ${arcCx - arcR} ${arcCy} A ${arcR} ${arcR} 0 0 1 ${arcCx + arcR} ${arcCy}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="4 4"
                className="text-[#ECCAD1] dark:text-[#5E4078]"
              />
              {/* Lit daylight progress arc */}
              {sunProgress !== null && sunProgress > 0 && (
                <motion.path
                  d={`M ${arcCx - arcR} ${arcCy} A ${arcR} ${arcR} 0 0 1 ${sunX} ${sunY}`}
                  fill="none"
                  stroke="#F8C630"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              {/* Sun orb */}
              {sunProgress !== null && (
                <g>
                  {isSunAboveHorizon && (
                    <circle cx={sunX} cy={sunY} r="10" fill="#F8C630" opacity="0.22" />
                  )}
                  <circle
                    cx={sunX}
                    cy={sunY}
                    r="5.5"
                    fill={isSunAboveHorizon ? '#F8C630' : '#E54F6D'}
                    stroke="#1D1226"
                    strokeWidth="1.5"
                  />
                </g>
              )}
              <circle cx={arcCx - arcR} cy={arcCy} r="3" fill="#F59E0B" />
              <circle cx={arcCx + arcR} cy={arcCy} r="3" fill="#FB923C" />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#ECCAD1] dark:border-[#513666]">
            <div className="flex items-center gap-3">
              <Sunrise className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.sunrise}</p>
                <p className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                  {sunriseTime}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 text-right">
              <div>
                <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.sunset}</p>
                <p className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                  {sunsetTime}
                </p>
              </div>
              <Sunset className="w-5 h-5 text-orange-400 shrink-0" aria-hidden="true" />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
