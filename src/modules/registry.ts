import type { ModuleDefinition } from '../types/app';

/**
 * Central modular registry for LifeHub.
 * Future modules (News, Currency, Explore Countries, Movies) are already
 * registered with their phase metadata and can be activated independently
 * without rebuilding the application shell or navigation.
 */
export const MODULE_REGISTRY: readonly ModuleDefinition[] = [
  {
    id: 'weather',
    labelKey: 'navWeather',
    shortLabelKey: 'navWeatherShort',
    iconName: 'CloudSun',
    enabled: true,
    phase: 1,
    group: 'primary',
  },
  {
    id: 'news',
    labelKey: 'navNews',
    shortLabelKey: 'navNewsShort',
    iconName: 'Newspaper',
    enabled: true,
    phase: 2,
    group: 'primary',
  },
  {
    id: 'currency',
    labelKey: 'navCurrency',
    shortLabelKey: 'navCurrencyShort',
    iconName: 'Coins',
    enabled: true,
    phase: 4,
    group: 'primary',
  },
  {
    id: 'countries',
    labelKey: 'navCountries',
    shortLabelKey: 'navCountriesShort',
    iconName: 'Globe',
    enabled: true,
    phase: 5,
    group: 'primary',
  },
  {
    id: 'movies',
    labelKey: 'navMovies',
    shortLabelKey: 'navMoviesShort',
    iconName: 'Film',
    enabled: true,
    phase: 6,
    group: 'primary',
  },
  {
    id: 'settings',
    labelKey: 'navSettings',
    shortLabelKey: 'navSettingsShort',
    iconName: 'Settings',
    enabled: true,
    phase: 1,
    group: 'system',
  },
];
