export interface CityLocation {
  id: string;
  name: string;
  admin1?: string; // Region / State
  country?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  source?: 'search' | 'geolocation' | 'favourite';
}

export interface CurrentWeatherData {
  temperatureC: number | null;
  apparentTemperatureC: number | null;
  relativeHumidity: number | null;
  isDay: boolean;
  precipitationMm: number | null;
  weatherCode: number | null;
  windSpeedKmh: number | null;
  windDirectionDeg: number | null;
  uvIndex: number | null;
  observationTimeIso: string | null;
}

export interface HourlyForecastPoint {
  timeIso: string; // Local city ISO timestamp e.g. 2026-11-20T09:00
  temperatureC: number | null;
  apparentTemperatureC: number | null;
  relativeHumidity: number | null;
  precipitationProbability: number | null;
  weatherCode: number | null;
  windSpeedKmh: number | null;
  uvIndex: number | null;
}

export interface DailyForecastPoint {
  dateIso: string; // YYYY-MM-DD in city timezone
  weatherCode: number | null;
  temperatureMaxC: number | null;
  temperatureMinC: number | null;
  sunriseIso: string | null;
  sunsetIso: string | null;
  uvIndexMax: number | null;
  precipitationProbabilityMax: number | null;
  precipitationSumMm: number | null;
  windSpeedMaxKmh: number | null;
}

export interface AirQualityData {
  usAqi: number | null;
  europeanAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  timeIso: string | null;
}

export interface WeatherBundle {
  location: CityLocation;
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  current: CurrentWeatherData;
  hourly: HourlyForecastPoint[]; // Next 24 hours from current city hour
  daily: DailyForecastPoint[]; // 7 days
  airQuality: AirQualityData | null;
  fetchedAt: number; // Epoch ms
}

export type AlertSeverity = 'yellow' | 'orange' | 'red';

export interface WeatherAlertState {
  status: 'integration_pending' | 'loading' | 'empty' | 'error';
  message?: string;
}

export type WeatherErrorKind =
  | 'offline'
  | 'network'
  | 'rate_limit'
  | 'invalid_coords'
  | 'timeout'
  | 'unknown';

export interface WeatherServiceError {
  kind: WeatherErrorKind;
  retryAfterSeconds?: number;
}
