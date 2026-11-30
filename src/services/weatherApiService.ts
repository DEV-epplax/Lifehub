import type { LanguageCode } from '../types/app';
import type {
  AirQualityData,
  CityLocation,
  DailyForecastPoint,
  HourlyForecastPoint,
  WeatherBundle,
  WeatherServiceError,
} from '../types/weather';

const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR_QUALITY_BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

const REQUEST_TIMEOUT_MS = 12000;

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  utc_offset_seconds?: number;
  timezone?: string;
  timezone_abbreviation?: string;
  current?: {
    time?: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    is_day?: number;
    precipitation?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    uv_index?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: (number | null)[];
    apparent_temperature?: (number | null)[];
    relative_humidity_2m?: (number | null)[];
    precipitation_probability?: (number | null)[];
    weather_code?: (number | null)[];
    wind_speed_10m?: (number | null)[];
    uv_index?: (number | null)[];
  };
  daily?: {
    time?: string[];
    weather_code?: (number | null)[];
    temperature_2m_max?: (number | null)[];
    temperature_2m_min?: (number | null)[];
    sunrise?: (string | null)[];
    sunset?: (string | null)[];
    uv_index_max?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
    precipitation_sum?: (number | null)[];
    wind_speed_10m_max?: (number | null)[];
  };
}

interface OpenMeteoAirQualityResponse {
  current?: {
    time?: string;
    us_aqi?: number | null;
    european_aqi?: number | null;
    pm2_5?: number | null;
    pm10?: number | null;
  };
}

export class WeatherApiException extends Error {
  public readonly serviceError: WeatherServiceError;

  constructor(serviceError: WeatherServiceError) {
    super(serviceError.kind);
    this.name = 'WeatherApiException';
    this.serviceError = serviceError;
  }
}

async function fetchJsonWithTimeout<T>(url: string, signal?: AbortSignal): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new WeatherApiException({ kind: 'offline' });
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort('timeout'), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timer);
      throw new DOMException('Aborted', 'AbortError');
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('Retry-After'));
      throw new WeatherApiException({
        kind: 'rate_limit',
        retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 30,
      });
    }

    if (response.status === 400) {
      throw new WeatherApiException({ kind: 'invalid_coords' });
    }

    if (!response.ok) {
      throw new WeatherApiException({ kind: 'network' });
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof WeatherApiException) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (signal?.aborted) {
        throw err;
      }
      throw new WeatherApiException({ kind: 'timeout' });
    }
    if (controller.signal.aborted && controller.signal.reason === 'timeout') {
      throw new WeatherApiException({ kind: 'timeout' });
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new WeatherApiException({ kind: 'offline' });
    }
    throw new WeatherApiException({ kind: 'network' });
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

function getNum(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function mapHourlyNext24(
  hourly: OpenMeteoForecastResponse['hourly'],
  currentIsoTime?: string
): HourlyForecastPoint[] {
  const times = hourly?.time ?? [];
  if (times.length === 0) return [];

  // PRD v2.1 Section 4: Slice strictly starting from the selected city's current local hour
  // (e.g. currentIsoTime "2026-11-21T14:15" -> "2026-11-21T14:00") so elapsed hours are omitted.
  let startIndex = 0;
  if (currentIsoTime && currentIsoTime.length >= 13) {
    const currentHourPrefix = currentIsoTime.slice(0, 13);
    const currentHourFloor = `${currentHourPrefix}:00`;
    const exactIndex = times.findIndex((t) => t.startsWith(currentHourPrefix));
    if (exactIndex >= 0) {
      startIndex = exactIndex;
    } else {
      const nextIndex = times.findIndex((t) => t >= currentHourFloor);
      startIndex = nextIndex >= 0 ? nextIndex : 0;
    }
  }

  const endIndex = Math.min(startIndex + 24, times.length);
  const points: HourlyForecastPoint[] = [];

  for (let i = startIndex; i < endIndex; i++) {
    points.push({
      timeIso: times[i],
      temperatureC: getNum(hourly?.temperature_2m?.[i]),
      apparentTemperatureC: getNum(hourly?.apparent_temperature?.[i]),
      relativeHumidity: getNum(hourly?.relative_humidity_2m?.[i]),
      precipitationProbability: getNum(hourly?.precipitation_probability?.[i]),
      weatherCode: getNum(hourly?.weather_code?.[i]),
      windSpeedKmh: getNum(hourly?.wind_speed_10m?.[i]),
      uvIndex: getNum(hourly?.uv_index?.[i]),
    });
  }

  return points;
}

function mapDaily7Days(daily: OpenMeteoForecastResponse['daily']): DailyForecastPoint[] {
  const dates = daily?.time ?? [];
  return dates.slice(0, 7).map((dateIso, i) => ({
    dateIso,
    weatherCode: getNum(daily?.weather_code?.[i]),
    temperatureMaxC: getNum(daily?.temperature_2m_max?.[i]),
    temperatureMinC: getNum(daily?.temperature_2m_min?.[i]),
    sunriseIso: daily?.sunrise?.[i] ?? null,
    sunsetIso: daily?.sunset?.[i] ?? null,
    uvIndexMax: getNum(daily?.uv_index_max?.[i]),
    precipitationProbabilityMax: getNum(daily?.precipitation_probability_max?.[i]),
    precipitationSumMm: getNum(daily?.precipitation_sum?.[i]),
    windSpeedMaxKmh: getNum(daily?.wind_speed_10m_max?.[i]),
  }));
}

export const weatherApiService = {
  async searchCities(
    query: string,
    language: LanguageCode = 'en',
    signal?: AbortSignal
  ): Promise<CityLocation[]> {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];

    const params = new URLSearchParams({
      name: trimmed,
      count: '8',
      language: language === 'hi' ? 'hi' : 'en',
      format: 'json',
    });

    const data = await fetchJsonWithTimeout<{ results?: OpenMeteoGeocodingResult[] }>(
      `${GEOCODING_BASE_URL}?${params.toString()}`,
      signal
    );

    if (!Array.isArray(data.results)) return [];

    return data.results.map((item) => ({
      id: `om-${item.id}`,
      name: item.name,
      admin1: item.admin1,
      country: item.country,
      countryCode: item.country_code,
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone,
      source: 'search' as const,
    }));
  },

  async fetchWeatherBundle(
    location: CityLocation,
    signal?: AbortSignal
  ): Promise<WeatherBundle> {
    if (
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude) ||
      location.latitude < -90 ||
      location.latitude > 90 ||
      location.longitude < -180 ||
      location.longitude > 180
    ) {
      throw new WeatherApiException({ kind: 'invalid_coords' });
    }

    const forecastParams = new URLSearchParams({
      latitude: location.latitude.toFixed(4),
      longitude: location.longitude.toFixed(4),
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'is_day',
        'precipitation',
        'weather_code',
        'wind_speed_10m',
        'wind_direction_10m',
        'uv_index',
      ].join(','),
      hourly: [
        'temperature_2m',
        'apparent_temperature',
        'relative_humidity_2m',
        'precipitation_probability',
        'weather_code',
        'wind_speed_10m',
        'uv_index',
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'sunrise',
        'sunset',
        'uv_index_max',
        'precipitation_probability_max',
        'precipitation_sum',
        'wind_speed_10m_max',
      ].join(','),
      timezone: 'auto',
      forecast_days: '7',
    });

    const airQualityParams = new URLSearchParams({
      latitude: location.latitude.toFixed(4),
      longitude: location.longitude.toFixed(4),
      current: ['us_aqi', 'european_aqi', 'pm2_5', 'pm10'].join(','),
      timezone: 'auto',
    });

    const forecastPromise = fetchJsonWithTimeout<OpenMeteoForecastResponse>(
      `${FORECAST_BASE_URL}?${forecastParams.toString()}`,
      signal
    );

    // Air quality should never break the whole weather view if AQ endpoint has a transient miss
    const airQualityPromise = fetchJsonWithTimeout<OpenMeteoAirQualityResponse>(
      `${AIR_QUALITY_BASE_URL}?${airQualityParams.toString()}`,
      signal
    ).catch((err) => {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      return null;
    });

    const [forecast, aq] = await Promise.all([forecastPromise, airQualityPromise]);

    const current = forecast.current ?? {};
    const hourly = mapHourlyNext24(forecast.hourly, current.time);
    const daily = mapDaily7Days(forecast.daily);

    const airQuality: AirQualityData | null = aq?.current
      ? {
          usAqi: getNum(aq.current.us_aqi),
          europeanAqi: getNum(aq.current.european_aqi),
          pm25: getNum(aq.current.pm2_5),
          pm10: getNum(aq.current.pm10),
          timeIso: aq.current.time ?? null,
        }
      : null;

    return {
      location: {
        ...location,
        timezone: forecast.timezone ?? location.timezone,
      },
      timezone: forecast.timezone ?? location.timezone ?? 'UTC',
      timezoneAbbreviation: forecast.timezone_abbreviation ?? '',
      utcOffsetSeconds: forecast.utc_offset_seconds ?? 0,
      current: {
        temperatureC: getNum(current.temperature_2m),
        apparentTemperatureC: getNum(current.apparent_temperature),
        relativeHumidity: getNum(current.relative_humidity_2m),
        isDay: current.is_day === 1,
        precipitationMm: getNum(current.precipitation),
        weatherCode: getNum(current.weather_code),
        windSpeedKmh: getNum(current.wind_speed_10m),
        windDirectionDeg: getNum(current.wind_direction_10m),
        uvIndex: getNum(current.uv_index),
        observationTimeIso: current.time ?? null,
      },
      hourly,
      daily,
      airQuality,
      fetchedAt: Date.now(),
    };
  },
};
