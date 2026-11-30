import type { TranslationDictionary } from '../i18n/translations';
import type { AppPreferences } from '../types/app';
import type { WeatherBundle } from '../types/weather';
import {
  formatHourLabel,
  formatTemperature,
  formatWindSpeed,
  getAqiCategory,
  getUvCategory,
  getWmoLabel,
} from './formatters';

/**
 * Generates a concise, real-data-driven informational weather summary
 * in English or Hindi using the user's selected units.
 */
export function buildWeatherSummary(
  weather: WeatherBundle,
  preferences: AppPreferences,
  t: TranslationDictionary
): string {
  const { current, hourly, daily, airQuality } = weather;
  const lang = preferences.language;
  const condition = getWmoLabel(current.weatherCode, t);
  const today = daily[0];

  const high = formatTemperature(today?.temperatureMaxC ?? null, preferences.temperatureUnit, '');
  const low = formatTemperature(today?.temperatureMinC ?? null, preferences.temperatureUnit, '');

  // Find peak precipitation probability across next 24h
  let peakRainProb = 0;
  let peakRainTimeIso: string | null = null;
  for (const pt of hourly) {
    if (pt.precipitationProbability !== null && pt.precipitationProbability > peakRainProb) {
      peakRainProb = pt.precipitationProbability;
      peakRainTimeIso = pt.timeIso;
    }
  }
  const roundedRain = Math.round(peakRainProb);
  const peakRainClock = peakRainTimeIso
    ? formatHourLabel(peakRainTimeIso, preferences.clockFormat, lang)
    : null;

  const windText = formatWindSpeed(current.windSpeedKmh, preferences.windSpeedUnit, '');
  const uvVal = current.uvIndex;
  const uvCat = getUvCategory(uvVal, t).label;

  const aqiVal =
    airQuality === null
      ? null
      : preferences.aqiScale === 'european'
        ? airQuality.europeanAqi
        : airQuality.usAqi;
  const aqiCat = getAqiCategory(aqiVal, preferences.aqiScale, t).label;

  if (lang === 'hi') {
    const parts: string[] = [];

    if (high && low) {
      parts.push(`आज ${condition} रहेगा; तापमान ${low} से ${high} के बीच रहने का अनुमान है।`);
    } else {
      parts.push(`वर्तमान में ${condition} की स्थिति बनी हुई है।`);
    }

    if (roundedRain >= 50 && peakRainClock) {
      parts.push(`अगले 24 घंटों में लगभग ${peakRainClock} के आसपास बारिश की उच्च संभावना (${roundedRain}%) है।`);
    } else if (roundedRain >= 20 && peakRainClock) {
      parts.push(`${peakRainClock} के आसपास हल्की बारिश की संभावना (${roundedRain}%) बन सकती है।`);
    } else {
      parts.push(`अगले 24 घंटों में बारिश की संभावना कम (${roundedRain}%) है।`);
    }

    const extras: string[] = [];
    if (windText) {
      extras.push(`हवा ${windText}`);
    }
    if (uvVal !== null) {
      extras.push(`यूवी स्तर ${uvCat} (${uvVal.toFixed(1)})`);
    }
    if (aqiVal !== null) {
      extras.push(`वायु गुणवत्ता ${aqiCat}`);
    }
    if (extras.length > 0) {
      parts.push(`${extras.join(', ')} है।`);
    }

    return parts.join(' ');
  }

  // English summary
  const parts: string[] = [];

  if (high && low) {
    parts.push(`${condition} today with temperatures ranging from ${low} to ${high}.`);
  } else {
    parts.push(`Currently experiencing ${condition.toLowerCase()}.`);
  }

  if (roundedRain >= 50 && peakRainClock) {
    parts.push(`High chance of rain (${roundedRain}%) expected around ${peakRainClock}.`);
  } else if (roundedRain >= 20 && peakRainClock) {
    parts.push(`Possible showers (${roundedRain}% chance) around ${peakRainClock}.`);
  } else {
    parts.push(`Low rain probability (${roundedRain}%) over the next 24 hours.`);
  }

  const extras: string[] = [];
  if (windText) {
    extras.push(`winds at ${windText}`);
  }
  if (uvVal !== null) {
    extras.push(`${uvCat.toLowerCase()} UV (${uvVal.toFixed(1)})`);
  }
  if (aqiVal !== null) {
    extras.push(`${aqiCat.toLowerCase()} air quality`);
  }
  if (extras.length > 0) {
    parts.push(`Expect ${extras.join(', ')}.`);
  }

  return parts.join(' ');
}
