export type ThemeMode = 'dark' | 'light';
export type LanguageCode = 'en' | 'hi';

export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type WindSpeedUnit = 'kmh' | 'ms' | 'mph';
export type RainfallUnit = 'mm' | 'inch';
export type ClockFormat = '12h' | '24h';
export type AqiScale = 'us' | 'european';

export type ModuleId =
  | 'weather'
  | 'news'
  | 'currency'
  | 'countries'
  | 'movies'
  | 'settings';

export interface AppPreferences {
  theme: ThemeMode;
  language: LanguageCode;
  temperatureUnit: TemperatureUnit;
  windSpeedUnit: WindSpeedUnit;
  rainfallUnit: RainfallUnit;
  clockFormat: ClockFormat;
  aqiScale: AqiScale;
  autoUseCurrentLocation: boolean;
  sidebarCollapsed: boolean;
}

export interface ModuleDefinition {
  id: ModuleId;
  labelKey:
    | 'navWeather'
    | 'navNews'
    | 'navCurrency'
    | 'navCountries'
    | 'navMovies'
    | 'navSettings';
  shortLabelKey:
    | 'navWeatherShort'
    | 'navNewsShort'
    | 'navCurrencyShort'
    | 'navCountriesShort'
    | 'navMoviesShort'
    | 'navSettingsShort';
  iconName: 'CloudSun' | 'Newspaper' | 'Coins' | 'Globe' | 'Film' | 'Settings';
  enabled: boolean;
  phase: number;
  group: 'primary' | 'system';
}
