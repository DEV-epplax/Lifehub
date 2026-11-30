import { CalendarDays, Droplets } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { AppPreferences } from '../../../types/app';
import type { DailyForecastPoint } from '../../../types/weather';
import {
  formatDailyDateLabel,
  formatTemperatureShort,
  formatTemperatureValue,
  getWmoLabel,
} from '../../../utils/formatters';
import { WeatherIcon } from '../../../components/common/WeatherIcon';

interface DailyForecastSectionProps {
  daily: DailyForecastPoint[];
  currentTempC: number | null;
  preferences: AppPreferences;
  t: TranslationDictionary;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function DailyForecastSection({
  daily,
  currentTempC,
  preferences,
  t,
}: DailyForecastSectionProps) {
  const [hoveredDay, setHoveredDay] = useState<number>(0);

  const validMins = daily
    .map((d) => d.temperatureMinC)
    .filter((v): v is number => v !== null);
  const validMaxs = daily
    .map((d) => d.temperatureMaxC)
    .filter((v): v is number => v !== null);

  const weekMin = validMins.length > 0 ? Math.min(...validMins) : 0;
  const weekMax = validMaxs.length > 0 ? Math.max(...validMaxs) : 40;
  const span = Math.max(1, weekMax - weekMin);

  // Dual High/Low Trend Graph coordinates
  const svgW = 760;
  const svgH = 128;
  const padL = 34;
  const padR = 24;
  const padT = 22;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const displayMins = daily.map(
    (d) => formatTemperatureValue(d.temperatureMinC, preferences.temperatureUnit) ?? 0
  );
  const displayMaxs = daily.map(
    (d) => formatTemperatureValue(d.temperatureMaxC, preferences.temperatureUnit) ?? 20
  );
  const graphMin = displayMins.length > 0 ? Math.min(...displayMins) : 0;
  const graphMax = displayMaxs.length > 0 ? Math.max(...displayMaxs) : 30;
  const graphSpan = Math.max(1, graphMax - graphMin);

  const highPoints = daily.map((_, i) => {
    const x = daily.length > 1 ? padL + (i / (daily.length - 1)) * plotW : padL + plotW / 2;
    const y = padT + plotH - ((displayMaxs[i] - graphMin) / graphSpan) * plotH;
    return { x, y };
  });

  const lowPoints = daily.map((_, i) => {
    const x = daily.length > 1 ? padL + (i / (daily.length - 1)) * plotW : padL + plotW / 2;
    const y = padT + plotH - ((displayMins[i] - graphMin) / graphSpan) * plotH;
    return { x, y };
  });

  const highPath = buildSmoothPath(highPoints);
  const lowPath = buildSmoothPath(lowPoints);
  const bandPath =
    highPoints.length > 1
      ? `${highPath} L ${lowPoints[lowPoints.length - 1].x} ${lowPoints[lowPoints.length - 1].y} ${[
          ...lowPoints,
        ]
          .reverse()
          .slice(1)
          .map((p) => `L ${p.x} ${p.y}`)
          .join(' ')} Z`
      : '';

  return (
    <section
      aria-labelledby="seven-day-heading"
      className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CalendarDays
            className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]"
            aria-hidden="true"
          />
          <h2
            id="seven-day-heading"
            className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4]"
          >
            {t.sevenDayForecastTitle}
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" aria-hidden="true" />
            <span>{t.highLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E54F6D]" aria-hidden="true" />
            <span>{t.lowLabel}</span>
          </span>
        </div>
      </div>

      {daily.length === 0 ? (
        <p className="text-sm text-[#6A527A] dark:text-[#D6BEDC] py-4">{t.unavailable}</p>
      ) : (
        <>
          {/* 7-Day High / Low Thermal Trend Graph */}
          {daily.length > 1 && (
            <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226]/65 border border-[#ECCAD1] dark:border-[#513666] px-3 pt-3 pb-2">
              <p className="text-[11px] font-medium text-[#6A527A] dark:text-[#D6BEDC] mb-1 px-1">
                {t.trendGraphTitle}
              </p>
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-28 sm:h-32 select-none"
                role="img"
                aria-label={t.trendGraphTitle}
              >
                <defs>
                  <linearGradient id="lh-7day-band" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F8C630" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#E54F6D" stopOpacity="0.16" />
                  </linearGradient>
                </defs>

                {/* Subtle gridlines */}
                {[0, 0.5, 1].map((frac) => {
                  const y = padT + plotH - frac * plotH;
                  return (
                    <line
                      key={frac}
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                      className="text-[#ECCAD1] dark:text-[#513666]"
                    />
                  );
                })}

                <path d={bandPath} fill="url(#lh-7day-band)" />

                <motion.path
                  d={highPath}
                  fill="none"
                  stroke="#F8C630"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />

                <motion.path
                  d={lowPath}
                  fill="none"
                  stroke="#E54F6D"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                />

                {daily.map((day, idx) => {
                  const { primary } = formatDailyDateLabel(
                    day.dateIso,
                    idx,
                    t,
                    preferences.language
                  );
                  const hp = highPoints[idx];
                  const lp = lowPoints[idx];
                  const isActive = idx === hoveredDay;

                  return (
                    <g
                      key={day.dateIso}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredDay(idx)}
                      onClick={() => setHoveredDay(idx)}
                    >
                      <rect
                        x={hp.x - plotW / (daily.length * 2)}
                        y={padT - 10}
                        width={plotW / daily.length}
                        height={plotH + 34}
                        fill="transparent"
                      />
                      <text
                        x={hp.x}
                        y={hp.y - 8}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isActive ? '700' : '600'}
                        fill="currentColor"
                        className="text-[#261633] dark:text-[#FDF2F4] tabular-nums"
                      >
                        {displayMaxs[idx]}°
                      </text>
                      <text
                        x={lp.x}
                        y={lp.y + 15}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight={isActive ? '700' : '500'}
                        fill="currentColor"
                        className="text-[#6A527A] dark:text-[#D6BEDC] tabular-nums"
                      >
                        {displayMins[idx]}°
                      </text>
                      <circle
                        cx={hp.x}
                        cy={hp.y}
                        r={isActive ? 5 : 3.5}
                        fill="#F8C630"
                        stroke="#1D1226"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={lp.x}
                        cy={lp.y}
                        r={isActive ? 5 : 3.5}
                        fill="#E54F6D"
                        stroke="#1D1226"
                        strokeWidth="1.5"
                      />
                      <text
                        x={hp.x}
                        y={svgH - 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isActive ? '700' : '500'}
                        fill="currentColor"
                        className={
                          isActive
                            ? 'text-[#724E91] dark:text-[#74D3AE]'
                            : 'text-[#6A527A] dark:text-[#D6BEDC]'
                        }
                      >
                        {primary}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* 7-Day Detailed Rows */}
          <div className="divide-y divide-[#ECCAD1] dark:divide-[#513666]">
            {daily.map((day, idx) => {
              const { primary, secondary } = formatDailyDateLabel(
                day.dateIso,
                idx,
                t,
                preferences.language
              );
              const conditionLabel = getWmoLabel(day.weatherCode, t);
              const minText = formatTemperatureShort(
                day.temperatureMinC,
                preferences.temperatureUnit,
                '--'
              );
              const maxText = formatTemperatureShort(
                day.temperatureMaxC,
                preferences.temperatureUnit,
                '--'
              );

              const leftPct =
                day.temperatureMinC !== null
                  ? ((day.temperatureMinC - weekMin) / span) * 100
                  : 0;
              const widthPct =
                day.temperatureMinC !== null && day.temperatureMaxC !== null
                  ? Math.max(8, ((day.temperatureMaxC - day.temperatureMinC) / span) * 100)
                  : 20;

              const currentDotPct =
                idx === 0 && currentTempC !== null
                  ? Math.min(98, Math.max(2, ((currentTempC - weekMin) / span) * 100))
                  : null;

              const isHighlighted = idx === hoveredDay;

              return (
                <div
                  key={day.dateIso}
                  onMouseEnter={() => setHoveredDay(idx)}
                  className={`py-3 first:pt-2 last:pb-1 px-2.5 -mx-2.5 rounded-xl transition-colors grid grid-cols-[minmax(88px,1.1fr)_auto_minmax(56px,0.7fr)_minmax(110px,1.6fr)] sm:grid-cols-[140px_1.3fr_80px_1.6fr] items-center gap-3 ${
                    isHighlighted ? 'bg-[#FDF5F6] dark:bg-[#1D1226]/55' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate">
                      {primary}
                    </p>
                    <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                      {secondary}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 min-w-0">
                    <WeatherIcon code={day.weatherCode} isDay className="w-8 h-8 shrink-0" />
                    <span className="hidden sm:inline text-sm text-[#261633] dark:text-[#FDF2F4] truncate">
                      {conditionLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-medium text-[#724E91] dark:text-[#74D3AE] tabular-nums justify-end sm:justify-start">
                    <Droplets className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {day.precipitationProbabilityMax !== null
                        ? `${Math.round(day.precipitationProbabilityMax)}%`
                        : '--'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 justify-end">
                    <span className="text-sm text-[#6A527A] dark:text-[#D6BEDC] tabular-nums w-9 text-right">
                      {minText}
                    </span>
                    <div className="hidden sm:block flex-1 max-w-[150px] h-2 rounded-full bg-[#FAE3E3] dark:bg-[#1D1226] relative">
                      <div
                        className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#E54F6D] to-amber-400"
                        style={{
                          left: `${Math.min(92, Math.max(0, leftPct))}%`,
                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                        }}
                      />
                      {currentDotPct !== null && (
                        <span
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white border border-[#1D1226] shadow"
                          style={{ left: `${currentDotPct}%` }}
                        />
                      )}
                    </div>
                    <span className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums w-9 text-right">
                      {maxText}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
