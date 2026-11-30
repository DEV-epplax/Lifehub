import type { TranslationDictionary } from '../i18n/translations';
import type {
  AqiScale,
  ClockFormat,
  LanguageCode,
  RainfallUnit,
  TemperatureUnit,
  WindSpeedUnit,
} from '../types/app';
import type { CityLocation } from '../types/weather';

export function formatTemperatureValue(
  tempC: number | null,
  unit: TemperatureUnit
): number | null {
  if (tempC === null || !Number.isFinite(tempC)) return null;
  if (unit === 'fahrenheit') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatTemperature(
  tempC: number | null,
  unit: TemperatureUnit,
  unavailableLabel = '--'
): string {
  const val = formatTemperatureValue(tempC, unit);
  if (val === null) return unavailableLabel;
  return `${val}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}

export function formatTemperatureShort(
  tempC: number | null,
  unit: TemperatureUnit,
  unavailableLabel = '--'
): string {
  const val = formatTemperatureValue(tempC, unit);
  if (val === null) return unavailableLabel;
  return `${val}°`;
}

export function formatWindSpeed(
  speedKmh: number | null,
  unit: WindSpeedUnit,
  unavailableLabel = '--'
): string {
  if (speedKmh === null || !Number.isFinite(speedKmh)) return unavailableLabel;
  if (unit === 'ms') {
    return `${(speedKmh / 3.6).toFixed(1)} m/s`;
  }
  if (unit === 'mph') {
    return `${Math.round(speedKmh * 0.621371)} mph`;
  }
  return `${Math.round(speedKmh)} km/h`;
}

export function formatRainfall(
  mm: number | null,
  unit: RainfallUnit,
  unavailableLabel = '--'
): string {
  if (mm === null || !Number.isFinite(mm)) return unavailableLabel;
  if (unit === 'inch') {
    return `${(mm / 25.4).toFixed(2)} in`;
  }
  return `${mm < 10 && mm > 0 ? mm.toFixed(1) : Math.round(mm * 10) / 10} mm`;
}

export function formatCompassDirection(
  degrees: number | null,
  t: TranslationDictionary
): string {
  if (degrees === null || !Number.isFinite(degrees)) return '';
  const dirs = [
    t.compassN,
    t.compassNE,
    t.compassE,
    t.compassSE,
    t.compassS,
    t.compassSW,
    t.compassW,
    t.compassNW,
  ];
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return dirs[index];
}

/**
 * Formats a city-local ISO string like "2026-11-20T17:42" strictly in that city's
 * local wall-clock time without applying browser timezone shifts.
 */
export function formatLocalIsoClock(
  isoString: string | null,
  clockFormat: ClockFormat,
  language: LanguageCode,
  unavailableLabel = '--'
): string {
  if (!isoString || !isoString.includes('T')) return unavailableLabel;
  const timePart = isoString.split('T')[1];
  const [hourStr, minuteStr] = timePart.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return unavailableLabel;

  const paddedMin = String(minute).padStart(2, '0');
  if (clockFormat === '24h') {
    return `${String(hour).padStart(2, '0')}:${paddedMin}`;
  }

  const period =
    hour >= 12
      ? language === 'hi'
        ? 'अपराह्न'
        : 'PM'
      : language === 'hi'
        ? 'पूर्वाह्न'
        : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${paddedMin} ${period}`;
}

export function formatHourLabel(
  isoString: string,
  clockFormat: ClockFormat,
  language: LanguageCode
): string {
  if (!isoString || !isoString.includes('T')) return '--';
  const timePart = isoString.split('T')[1];
  const hour = Number(timePart.split(':')[0]);
  if (!Number.isFinite(hour)) return '--';

  if (clockFormat === '24h') {
    return `${String(hour).padStart(2, '0')}:00`;
  }
  const period = hour >= 12 ? (language === 'hi' ? 'PM' : 'PM') : language === 'hi' ? 'AM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${period}`;
}

export function formatCurrentCityDateTime(
  timezone: string,
  utcOffsetSeconds: number,
  clockFormat: ClockFormat,
  language: LanguageCode,
  nowMs = Date.now()
): string {
  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';
  const nowDate = new Date(nowMs);
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: timezone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: clockFormat === '12h',
    }).format(nowDate);
  } catch {
    // Fallback using utcOffsetSeconds
    const shifted = new Date(nowMs + utcOffsetSeconds * 1000);
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: clockFormat === '12h',
    }).format(shifted);
  }
}

export function formatUserLiveTime(
  clockFormat: ClockFormat,
  language: LanguageCode,
  nowMs = Date.now()
): string {
  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: clockFormat === '12h',
  }).format(new Date(nowMs));
}

export interface FullScreenClockParts {
  hms: string;
  ms: string;
  period: string;
  weekday: string;
  fullDate: string;
  timezoneDisplay: string;
  weekAndDayOfYear: string;
}

export function getFullScreenClockParts(
  clockFormat: ClockFormat,
  language: LanguageCode,
  nowMs: number,
  targetTimezone?: string
): FullScreenClockParts {
  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';
  const dateObj = new Date(nowMs);
  const resolvedTz =
    targetTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  let hms = '';
  let period = '';
  try {
    const parts = new Intl.DateTimeFormat(locale, {
      timeZone: resolvedTz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: clockFormat === '12h',
    }).formatToParts(dateObj);

    const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '00';
    const minPart = parts.find((p) => p.type === 'minute')?.value ?? '00';
    const secPart = parts.find((p) => p.type === 'second')?.value ?? '00';
    period = parts.find((p) => p.type === 'dayPeriod')?.value ?? '';
    hms = `${hourPart}:${minPart}:${secPart}`;
  } catch {
    const h = String(dateObj.getHours()).padStart(2, '0');
    const m = String(dateObj.getMinutes()).padStart(2, '0');
    const s = String(dateObj.getSeconds()).padStart(2, '0');
    hms = `${h}:${m}:${s}`;
  }

  const ms = String(dateObj.getMilliseconds()).padStart(3, '0');

  let weekday = '';
  let fullDate = '';
  let tzOffsetText = '';
  let yearNum = dateObj.getFullYear();
  let monthNum = dateObj.getMonth() + 1;
  let dayNum = dateObj.getDate();

  try {
    weekday = new Intl.DateTimeFormat(locale, {
      timeZone: resolvedTz,
      weekday: 'long',
    }).format(dateObj);

    fullDate = new Intl.DateTimeFormat(locale, {
      timeZone: resolvedTz,
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dateObj);

    const tzParts = new Intl.DateTimeFormat('en-US', {
      timeZone: resolvedTz,
      timeZoneName: 'shortOffset',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(dateObj);
    tzOffsetText = tzParts.find((p) => p.type === 'timeZoneName')?.value ?? '';
    yearNum = Number(tzParts.find((p) => p.type === 'year')?.value ?? yearNum);
    monthNum = Number(tzParts.find((p) => p.type === 'month')?.value ?? monthNum);
    dayNum = Number(tzParts.find((p) => p.type === 'day')?.value ?? dayNum);
  } catch {
    weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(dateObj);
    fullDate = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dateObj);
  }

  // Compute day-of-year and ISO week in target timezone's calendar date
  const utcDate = new Date(Date.UTC(yearNum, monthNum - 1, dayNum));
  const startOfYear = new Date(Date.UTC(yearNum, 0, 1));
  const dayOfYear = Math.floor((utcDate.getTime() - startOfYear.getTime()) / 86400000) + 1;
  const isoWeek = Math.ceil((dayOfYear + ((startOfYear.getUTCDay() + 6) % 7)) / 7);

  const weekAndDayOfYear =
    language === 'hi'
      ? `सप्ताह ${isoWeek} · दिन ${dayOfYear}`
      : `Week ${isoWeek} · Day ${dayOfYear}`;

  const timezoneDisplay = tzOffsetText ? `${resolvedTz} (${tzOffsetText})` : resolvedTz;

  return {
    hms,
    ms,
    period,
    weekday,
    fullDate,
    timezoneDisplay,
    weekAndDayOfYear,
  };
}

export function formatDailyDateLabel(
  dateIso: string,
  index: number,
  t: TranslationDictionary,
  language: LanguageCode
): { primary: string; secondary: string } {
  const [y, m, d] = dateIso.split('-').map(Number);
  if (!y || !m || !d) return { primary: dateIso, secondary: '' };

  // Construct UTC date at noon to prevent any timezone boundary drift
  const utcDate = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';

  const secondary = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  }).format(utcDate);

  if (index === 0) return { primary: t.todayLabel, secondary };
  if (index === 1) return { primary: t.tomorrowLabel, secondary };

  const primary = new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'short',
  }).format(utcDate);

  return { primary, secondary };
}

export function formatDaylightDuration(
  sunriseIso: string | null,
  sunsetIso: string | null,
  language: LanguageCode,
  unavailableLabel = '--'
): string {
  if (!sunriseIso || !sunsetIso) return unavailableLabel;
  const parseMinutes = (iso: string): number | null => {
    const part = iso.split('T')[1];
    if (!part) return null;
    const [h, m] = part.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  };
  const start = parseMinutes(sunriseIso);
  const end = parseMinutes(sunsetIso);
  if (start === null || end === null || end < start) return unavailableLabel;
  const diff = end - start;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return language === 'hi' ? `${hours} घं ${mins} मि` : `${hours}h ${mins}m`;
}

export function formatLastUpdatedTimestamp(
  epochMs: number,
  clockFormat: ClockFormat,
  language: LanguageCode
): string {
  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: clockFormat === '12h',
  }).format(new Date(epochMs));
}

export function formatRelativeTimeAgo(
  epochMs: number,
  nowMs: number,
  language: LanguageCode
): string {
  const diffSec = Math.max(0, Math.floor((nowMs - epochMs) / 1000));
  if (diffSec < 10) {
    return language === 'hi' ? 'अभी' : 'Just now';
  }
  if (diffSec < 60) {
    return language === 'hi' ? `${diffSec} सेकंड पहले` : `${diffSec}s ago`;
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return language === 'hi' ? `${diffMin} मिनट पहले` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  return language === 'hi' ? `${diffHr} घंटे पहले` : `${diffHr}h ago`;
}

export function formatCitySubtitle(city: CityLocation): string {
  const parts: string[] = [];
  if (city.admin1 && city.admin1.toLowerCase() !== city.name.toLowerCase()) {
    parts.push(city.admin1);
  }
  if (city.country) {
    parts.push(city.country);
  }
  return parts.join(', ');
}

export function getWmoLabel(code: number | null, t: TranslationDictionary): string {
  if (code === null) return t.wmoUnknown;
  const map: Record<number, keyof TranslationDictionary> = {
    0: 'wmo0',
    1: 'wmo1',
    2: 'wmo2',
    3: 'wmo3',
    45: 'wmo45',
    48: 'wmo48',
    51: 'wmo51',
    53: 'wmo53',
    55: 'wmo55',
    56: 'wmo56',
    57: 'wmo57',
    61: 'wmo61',
    63: 'wmo63',
    65: 'wmo65',
    66: 'wmo66',
    67: 'wmo67',
    71: 'wmo71',
    73: 'wmo73',
    75: 'wmo75',
    77: 'wmo77',
    80: 'wmo80',
    81: 'wmo81',
    82: 'wmo82',
    85: 'wmo85',
    86: 'wmo86',
    95: 'wmo95',
    96: 'wmo96',
    99: 'wmo99',
  };
  const key = map[code];
  return key ? t[key] : t.wmoUnknown;
}

export function getUvCategory(
  uv: number | null,
  t: TranslationDictionary
): { label: string; toneClass: string } {
  if (uv === null) {
    return {
      label: t.unavailable,
      toneClass: 'text-[#6A527A] dark:text-[#D6BEDC]',
    };
  }
  if (uv < 3) {
    return { label: t.uvLow, toneClass: 'text-emerald-600 dark:text-emerald-400' };
  }
  if (uv < 6) {
    return { label: t.uvModerate, toneClass: 'text-amber-600 dark:text-amber-400' };
  }
  if (uv < 8) {
    return { label: t.uvHigh, toneClass: 'text-orange-600 dark:text-orange-400' };
  }
  if (uv < 11) {
    return { label: t.uvVeryHigh, toneClass: 'text-rose-600 dark:text-rose-400' };
  }
  return { label: t.uvExtreme, toneClass: 'text-purple-600 dark:text-purple-400' };
}

export function getAqiCategory(
  value: number | null,
  scale: AqiScale,
  t: TranslationDictionary
): { label: string; toneClass: string; barColor: string } {
  if (value === null) {
    return {
      label: t.unavailable,
      toneClass: 'text-[#6A527A] dark:text-[#D6BEDC]',
      barColor: 'bg-slate-400',
    };
  }

  if (scale === 'european') {
    // European AQI bands: 0-20 Good, 20-40 Fair, 40-60 Moderate, 60-80 Poor, 80-100 Very Poor, >100 Extremely Poor
    if (value <= 20) {
      return { label: t.aqiGood, toneClass: 'text-emerald-600 dark:text-emerald-400', barColor: 'bg-emerald-500' };
    }
    if (value <= 40) {
      return { label: t.aqiFair, toneClass: 'text-teal-600 dark:text-teal-400', barColor: 'bg-teal-500' };
    }
    if (value <= 60) {
      return { label: t.aqiModerate, toneClass: 'text-amber-600 dark:text-amber-400', barColor: 'bg-amber-500' };
    }
    if (value <= 80) {
      return { label: t.aqiPoor, toneClass: 'text-orange-600 dark:text-orange-400', barColor: 'bg-orange-500' };
    }
    if (value <= 100) {
      return { label: t.aqiVeryPoor, toneClass: 'text-rose-600 dark:text-rose-400', barColor: 'bg-rose-500' };
    }
    return { label: t.aqiHazardous, toneClass: 'text-purple-600 dark:text-purple-400', barColor: 'bg-purple-500' };
  }

  // US AQI bands: 0-50 Good, 51-100 Moderate, 101-150 Poor, 151-200 Very Poor, >200 Hazardous
  if (value <= 50) {
    return { label: t.aqiGood, toneClass: 'text-emerald-600 dark:text-emerald-400', barColor: 'bg-emerald-500' };
  }
  if (value <= 100) {
    return { label: t.aqiModerate, toneClass: 'text-amber-600 dark:text-amber-400', barColor: 'bg-amber-500' };
  }
  if (value <= 150) {
    return { label: t.aqiPoor, toneClass: 'text-orange-600 dark:text-orange-400', barColor: 'bg-orange-500' };
  }
  if (value <= 200) {
    return { label: t.aqiVeryPoor, toneClass: 'text-rose-600 dark:text-rose-400', barColor: 'bg-rose-500' };
  }
  return { label: t.aqiHazardous, toneClass: 'text-purple-600 dark:text-purple-400', barColor: 'bg-purple-500' };
}
