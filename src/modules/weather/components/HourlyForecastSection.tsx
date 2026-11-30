import { Clock, Droplets } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { AppPreferences } from '../../../types/app';
import type { HourlyForecastPoint } from '../../../types/weather';
import {
  formatHourLabel,
  formatTemperature,
  formatTemperatureShort,
  formatTemperatureValue,
  formatWindSpeed,
  getWmoLabel,
} from '../../../utils/formatters';
import { WeatherIcon } from '../../../components/common/WeatherIcon';

type HourlyMetric = 'temp' | 'rain' | 'wind' | 'uv';

interface HourlyForecastSectionProps {
  hourly: HourlyForecastPoint[];
  preferences: AppPreferences;
  t: TranslationDictionary;
}

function buildSmoothSvgPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
}

export function HourlyForecastSection({
  hourly,
  preferences,
  t,
}: HourlyForecastSectionProps) {
  const [metric, setMetric] = useState<HourlyMetric>('temp');
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const safeIndex = activeIndex >= 0 && activeIndex < hourly.length ? activeIndex : 0;
  const activePoint = hourly[safeIndex];

  const getMetricNumeric = (pt: HourlyForecastPoint): number => {
    if (metric === 'temp') {
      return formatTemperatureValue(pt.temperatureC, preferences.temperatureUnit) ?? 0;
    }
    if (metric === 'rain') {
      return pt.precipitationProbability ?? 0;
    }
    if (metric === 'wind') {
      const kmh = pt.windSpeedKmh ?? 0;
      if (preferences.windSpeedUnit === 'ms') return Number((kmh / 3.6).toFixed(1));
      if (preferences.windSpeedUnit === 'mph') return Math.round(kmh * 0.621371);
      return Math.round(kmh);
    }
    return pt.uvIndex ?? 0;
  };

  const formatMetricValue = (pt: HourlyForecastPoint): string => {
    if (metric === 'temp') {
      return formatTemperature(pt.temperatureC, preferences.temperatureUnit, '--');
    }
    if (metric === 'rain') {
      return pt.precipitationProbability !== null
        ? `${Math.round(pt.precipitationProbability)}%`
        : '--';
    }
    if (metric === 'wind') {
      return formatWindSpeed(pt.windSpeedKmh, preferences.windSpeedUnit, '--');
    }
    return pt.uvIndex !== null ? pt.uvIndex.toFixed(1) : '--';
  };

  const values = hourly.map(getMetricNumeric);
  const rawMin = values.length > 0 ? Math.min(...values) : 0;
  const rawMax = values.length > 0 ? Math.max(...values) : 10;
  const minVal = metric === 'rain' || metric === 'uv' ? 0 : rawMin;
  const maxVal =
    metric === 'rain' ? Math.max(100, rawMax) : Math.max(minVal + 1, rawMax);
  const range = Math.max(1, maxVal - minVal);

  const svgWidth = 840;
  const svgHeight = 148;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 26;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const chartPoints = hourly.map((pt, i) => {
    const v = getMetricNumeric(pt);
    const ratio = (v - minVal) / range;
    const x =
      hourly.length > 1
        ? padLeft + (i / (hourly.length - 1)) * plotWidth
        : padLeft + plotWidth / 2;
    const y = padTop + plotHeight - ratio * plotHeight;
    return { x, y, val: v };
  });

  const linePath = buildSmoothSvgPath(chartPoints);
  const areaPath =
    chartPoints.length > 1
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${padTop + plotHeight} L ${chartPoints[0].x} ${padTop + plotHeight} Z`
      : '';

  const strokeColor =
    metric === 'rain'
      ? '#74D3AE'
      : metric === 'wind'
        ? '#34D399'
        : metric === 'uv'
          ? '#F8C630'
          : '#E54F6D';

  const unitSuffix =
    metric === 'temp'
      ? preferences.temperatureUnit === 'fahrenheit'
        ? '°F'
        : '°C'
      : metric === 'rain'
        ? '%'
        : '';

  return (
    <section
      aria-labelledby="hourly-forecast-heading"
      className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-5"
    >
      {/* Header + Interactive Graph Metric Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
          <div>
            <h2
              id="hourly-forecast-heading"
              className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4]"
            >
              {t.hourlyForecastTitle}
            </h2>
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.next24Hours}</p>
          </div>
        </div>

        <div
          role="group"
          aria-label={t.hourlyForecastTitle}
          className="inline-flex p-1 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] gap-1"
        >
          {(
            [
              { id: 'temp', label: t.chartTemperature },
              { id: 'rain', label: t.chartRain },
              { id: 'wind', label: t.chartWind },
              { id: 'uv', label: t.chartUv },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMetric(tab.id)}
              aria-pressed={metric === tab.id}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                metric === tab.id
                  ? 'bg-[#E54F6D] text-white'
                  : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {hourly.length === 0 ? (
        <p className="text-sm text-[#6A527A] dark:text-[#D6BEDC] py-4">{t.unavailable}</p>
      ) : (
        <>
          {/* Interactive Selected Hour Inspect Bar */}
          {activePoint && (
            <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226]/65 border border-[#ECCAD1] dark:border-[#513666] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <WeatherIcon
                  code={activePoint.weatherCode}
                  isDay={
                    Number(activePoint.timeIso.split('T')[1]?.split(':')[0] ?? 12) >= 6 &&
                    Number(activePoint.timeIso.split('T')[1]?.split(':')[0] ?? 12) < 19
                  }
                  className="w-6 h-6"
                  animated={false}
                />
                <span className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                  {safeIndex === 0
                    ? t.nowLabel
                    : formatHourLabel(
                        activePoint.timeIso,
                        preferences.clockFormat,
                        preferences.language
                      )}
                </span>
                <span className="text-[#6A527A] dark:text-[#D6BEDC]">
                  {getWmoLabel(activePoint.weatherCode, t)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                <span className="font-semibold text-[#724E91] dark:text-[#74D3AE]">
                  {formatMetricValue(activePoint)}
                </span>
                <span>
                  {t.humidity}:{' '}
                  <strong className="text-[#261633] dark:text-[#FDF2F4]">
                    {activePoint.relativeHumidity !== null
                      ? `${Math.round(activePoint.relativeHumidity)}%`
                      : '--'}
                  </strong>
                </span>
                <span>
                  {t.wind}:{' '}
                  <strong className="text-[#261633] dark:text-[#FDF2F4]">
                    {formatWindSpeed(activePoint.windSpeedKmh, preferences.windSpeedUnit, '--')}
                  </strong>
                </span>
              </div>
            </div>
          )}

          {/* Full Interactive SVG Area & Spline Graph */}
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-36 sm:h-40 select-none"
              role="img"
              aria-label={`${t.hourlyForecastTitle} graph`}
            >
              <defs>
                <linearGradient id={`lh-graph-fill-${metric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y-Axis Reference Labels */}
              {[0, 0.5, 1].map((frac) => {
                const y = padTop + plotHeight - frac * plotHeight;
                const val = Math.round(minVal + frac * range);
                return (
                  <g key={frac}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                      className="text-[#ECCAD1] dark:text-[#513666]"
                    />
                    <text
                      x={padLeft - 6}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="currentColor"
                      className="text-[#6A527A] dark:text-[#D6BEDC] tabular-nums"
                    >
                      {val}
                      {unitSuffix}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Time Labels every 4 hours */}
              {chartPoints.map((pt, i) => {
                if (i % 4 !== 0 && i !== chartPoints.length - 1) return null;
                const label =
                  i === 0
                    ? t.nowLabel
                    : formatHourLabel(
                        hourly[i].timeIso,
                        preferences.clockFormat,
                        preferences.language
                      );
                return (
                  <text
                    key={`xlabel-${i}`}
                    x={pt.x}
                    y={svgHeight - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill="currentColor"
                    className="text-[#6A527A] dark:text-[#D6BEDC] tabular-nums"
                  >
                    {label}
                  </text>
                );
              })}

              {/* Shaded Area & Animated Line */}
              {chartPoints.length > 1 && (
                <>
                  <path d={areaPath} fill={`url(#lh-graph-fill-${metric})`} />
                  <motion.path
                    key={metric}
                    d={linePath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2.75"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  />
                </>
              )}

              {/* Active Crosshair Line */}
              {chartPoints[safeIndex] && (
                <line
                  x1={chartPoints[safeIndex].x}
                  y1={padTop}
                  x2={chartPoints[safeIndex].x}
                  y2={padTop + plotHeight}
                  stroke={strokeColor}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.7"
                />
              )}

              {/* Interactive Hit Targets & Nodes */}
              {chartPoints.map((pt, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <g
                    key={`node-${idx}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <rect
                      x={pt.x - plotWidth / (Math.max(1, hourly.length) * 2)}
                      y={padTop}
                      width={plotWidth / Math.max(1, hourly.length)}
                      height={plotHeight}
                      fill="transparent"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : 3}
                      fill={isActive ? strokeColor : '#FFFFFF'}
                      stroke={strokeColor}
                      strokeWidth={isActive ? 2.5 : 1.8}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Synchronized Hourly Timeline Cards */}
          <div className="lh-scroll-x flex gap-2.5 overflow-x-auto pb-2">
            {hourly.map((point, index) => {
              const hourLabel =
                index === 0
                  ? t.nowLabel
                  : formatHourLabel(
                      point.timeIso,
                      preferences.clockFormat,
                      preferences.language
                    );
              const tempText = formatTemperatureShort(
                point.temperatureC,
                preferences.temperatureUnit,
                '--'
              );
              const conditionTitle = getWmoLabel(point.weatherCode, t);
              const hourNum = Number(point.timeIso.split('T')[1]?.split(':')[0] ?? 12);
              const isDayHour = hourNum >= 6 && hourNum < 19;
              const isSelected = index === safeIndex;

              return (
                <motion.button
                  key={point.timeIso}
                  type="button"
                  title={conditionTitle}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.16 }}
                  className={`shrink-0 w-[86px] rounded-xl px-2.5 py-3 flex flex-col items-center justify-between gap-2 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E54F6D]/16 border-[#E54F6D]/65'
                      : 'bg-[#FDF5F6] dark:bg-[#1D1226]/65 border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]/45'
                  }`}
                >
                  <span
                    className={`text-xs font-medium tabular-nums whitespace-nowrap ${
                      isSelected
                        ? 'text-[#724E91] dark:text-[#74D3AE] font-semibold'
                        : 'text-[#6A527A] dark:text-[#D6BEDC]'
                    }`}
                  >
                    {hourLabel}
                  </span>

                  <WeatherIcon
                    code={point.weatherCode}
                    isDay={isDayHour}
                    className="w-8 h-8"
                    animated={isSelected}
                  />

                  <span className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                    {tempText}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#724E91] dark:text-[#74D3AE] tabular-nums">
                    <Droplets className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>
                      {point.precipitationProbability !== null
                        ? `${Math.round(point.precipitationProbability)}%`
                        : '--'}
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
