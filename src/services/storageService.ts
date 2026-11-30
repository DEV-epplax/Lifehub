import type { AppPreferences } from '../types/app';
import type { RecentConversion } from '../types/currency';
import type { MovieSummary } from '../types/movies';
import type { NewsArticle, NewsCategoryId, UserPlaylist } from '../types/news';
import type { CityLocation, WeatherBundle } from '../types/weather';

export const CACHE_LIFETIME_MS = 30 * 60 * 1000; // 30 minutes per PRD v2.0 & v2.1
const WEATHER_CACHE_PREFIX = 'lifehub_weather_cache_';
const MAX_CACHED_CITIES = 12;

const STORAGE_KEYS = {
  PREFERENCES: 'lifehub:v1:preferences',
  FAVOURITES: 'lifehub:v1:favourites',
  RECENT_SEARCHES: 'lifehub:v1:recent_searches',
  LAST_CITY: 'lifehub:v1:last_city',
  LOCATION_PROMPTED: 'lifehub:v1:location_prompted',
  NEWS_RECENT_SEARCHES: 'lifehub:v1:news_recent_searches',
  NEWS_FAV_CHANNELS: 'lifehub:v1:news_fav_channels',
  NEWS_WATCHED_CHANNELS: 'lifehub:v1:news_watched_channels',
  NEWS_PLAYLISTS: 'lifehub:v1:news_playlists',
  NEWS_FAV_CATEGORIES: 'lifehub:v1:news_fav_categories',
  NEWS_RECENT_ARTICLES: 'lifehub:v1:news_recent_articles',
  CURRENCY_RECENT_CONVERSIONS: 'lifehub:v1:currency_recent_conversions',
  COUNTRIES_FAVOURITES: 'lifehub:v1:countries_favourites',
  COUNTRIES_RECENT_SEARCHES: 'lifehub:v1:countries_recent_searches',
  MOVIES_FAVOURITES: 'lifehub:v1:movies_favourites',
  MOVIES_RECENT_VIEWED: 'lifehub:v1:movies_recent_viewed',
  MOVIES_RECENT_SEARCHES: 'lifehub:v1:movies_recent_searches',
} as const;

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'dark',
  language: 'en',
  temperatureUnit: 'celsius',
  windSpeedUnit: 'kmh',
  rainfallUnit: 'mm',
  clockFormat: '12h',
  aqiScale: 'us',
  autoUseCurrentLocation: true,
  sidebarCollapsed: false,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

/**
 * PRD v2.1 Section 4: Coordinate-specific cache key format
 * lifehub_weather_cache_<lat>_<lon>
 */
export function makeWeatherCacheKey(latitude: number, longitude: number): string {
  return `${WEATHER_CACHE_PREFIX}${latitude.toFixed(3)}_${longitude.toFixed(3)}`;
}

function getAllWeatherCacheKeys(): string[] {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(WEATHER_CACHE_PREFIX)) {
        keys.push(k);
      }
    }
    return keys;
  } catch {
    return [];
  }
}

export const storageService = {
  getPreferences(): AppPreferences {
    const stored = safeReadJson<Partial<AppPreferences>>(STORAGE_KEYS.PREFERENCES, {});
    return { ...DEFAULT_PREFERENCES, ...stored };
  },

  savePreferences(prefs: AppPreferences): void {
    safeWriteJson(STORAGE_KEYS.PREFERENCES, prefs);
  },

  resetPreferences(): AppPreferences {
    safeWriteJson(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
    return DEFAULT_PREFERENCES;
  },

  getFavourites(): CityLocation[] {
    const list = safeReadJson<CityLocation[]>(STORAGE_KEYS.FAVOURITES, []);
    return Array.isArray(list) ? list : [];
  },

  saveFavourites(cities: CityLocation[]): void {
    safeWriteJson(STORAGE_KEYS.FAVOURITES, cities);
  },

  addFavourite(city: CityLocation): CityLocation[] {
    const existing = this.getFavourites();
    const filtered = existing.filter(
      (item) =>
        item.id !== city.id &&
        !(
          Math.abs(item.latitude - city.latitude) < 0.02 &&
          Math.abs(item.longitude - city.longitude) < 0.02
        )
    );
    const updated = [{ ...city, source: 'favourite' as const }, ...filtered].slice(0, 12);
    this.saveFavourites(updated);
    return updated;
  },

  removeFavourite(cityId: string): CityLocation[] {
    const updated = this.getFavourites().filter((c) => c.id !== cityId);
    this.saveFavourites(updated);
    return updated;
  },

  getRecentSearches(): CityLocation[] {
    const list = safeReadJson<CityLocation[]>(STORAGE_KEYS.RECENT_SEARCHES, []);
    return Array.isArray(list) ? list : [];
  },

  addRecentSearch(city: CityLocation): CityLocation[] {
    const existing = this.getRecentSearches();
    const filtered = existing.filter(
      (item) =>
        item.id !== city.id &&
        !(
          Math.abs(item.latitude - city.latitude) < 0.02 &&
          Math.abs(item.longitude - city.longitude) < 0.02
        )
    );
    const updated = [city, ...filtered].slice(0, 6);
    safeWriteJson(STORAGE_KEYS.RECENT_SEARCHES, updated);
    return updated;
  },

  clearRecentSearches(): void {
    safeRemove(STORAGE_KEYS.RECENT_SEARCHES);
  },

  getLastSelectedCity(): CityLocation | null {
    return safeReadJson<CityLocation | null>(STORAGE_KEYS.LAST_CITY, null);
  },

  saveLastSelectedCity(city: CityLocation): void {
    safeWriteJson(STORAGE_KEYS.LAST_CITY, city);
  },

  hasPromptedLocationOnStartup(): boolean {
    return safeReadJson<boolean>(STORAGE_KEYS.LOCATION_PROMPTED, false);
  },

  markLocationPromptedOnStartup(): void {
    safeWriteJson(STORAGE_KEYS.LOCATION_PROMPTED, true);
  },

  getCachedWeather(latitude: number, longitude: number): WeatherBundle | null {
    const key = makeWeatherCacheKey(latitude, longitude);
    return safeReadJson<WeatherBundle | null>(key, null);
  },

  isCacheFresh(bundle: WeatherBundle, nowMs: number = Date.now()): boolean {
    return nowMs - bundle.fetchedAt < CACHE_LIFETIME_MS;
  },

  saveCachedWeather(bundle: WeatherBundle): void {
    const key = makeWeatherCacheKey(bundle.location.latitude, bundle.location.longitude);
    safeWriteJson(key, bundle);

    // Keep coordinate-keyed cache bounded to MAX_CACHED_CITIES
    const allKeys = getAllWeatherCacheKeys();
    if (allKeys.length > MAX_CACHED_CITIES) {
      const entries = allKeys
        .map((k) => ({
          key: k,
          fetchedAt: safeReadJson<WeatherBundle | null>(k, null)?.fetchedAt ?? 0,
        }))
        .sort((a, b) => b.fetchedAt - a.fetchedAt);

      for (const stale of entries.slice(MAX_CACHED_CITIES)) {
        safeRemove(stale.key);
      }
    }
  },

  clearWeatherCache(): void {
    for (const key of getAllWeatherCacheKeys()) {
      safeRemove(key);
    }
  },

  getStorageStats(): {
    favourites: number;
    recentSearches: number;
    cachedLocations: number;
    savedCountries: number;
    savedMovies: number;
    recentConversions: number;
  } {
    return {
      favourites: this.getFavourites().length,
      recentSearches: this.getRecentSearches().length,
      cachedLocations: getAllWeatherCacheKeys().length,
      savedCountries: this.getFavouriteCountryCodes().length,
      savedMovies: this.getFavouriteMovies().length,
      recentConversions: this.getRecentConversions().length,
    };
  },

  // ===== News Module Local Persistence =====
  getNewsRecentSearches(): string[] {
    const list = safeReadJson<string[]>(STORAGE_KEYS.NEWS_RECENT_SEARCHES, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  addNewsRecentSearch(term: string): string[] {
    const clean = term.trim();
    if (!clean) return this.getNewsRecentSearches();
    const existing = this.getNewsRecentSearches().filter(
      (item) => item.toLowerCase() !== clean.toLowerCase()
    );
    const updated = [clean, ...existing].slice(0, 8);
    safeWriteJson(STORAGE_KEYS.NEWS_RECENT_SEARCHES, updated);
    return updated;
  },

  clearNewsRecentSearches(): void {
    safeRemove(STORAGE_KEYS.NEWS_RECENT_SEARCHES);
  },

  getFavouriteChannelIds(): string[] {
    const list = safeReadJson<string[]>(STORAGE_KEYS.NEWS_FAV_CHANNELS, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  toggleFavouriteChannelId(channelId: string): string[] {
    const existing = this.getFavouriteChannelIds();
    const exists = existing.includes(channelId);
    const updated = exists
      ? existing.filter((id) => id !== channelId)
      : [channelId, ...existing].slice(0, 30);
    safeWriteJson(STORAGE_KEYS.NEWS_FAV_CHANNELS, updated);
    return updated;
  },

  getWatchedChannelIds(): string[] {
    const list = safeReadJson<string[]>(STORAGE_KEYS.NEWS_WATCHED_CHANNELS, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  recordWatchedChannelId(channelId: string): string[] {
    const existing = this.getWatchedChannelIds().filter((id) => id !== channelId);
    const updated = [channelId, ...existing].slice(0, 15);
    safeWriteJson(STORAGE_KEYS.NEWS_WATCHED_CHANNELS, updated);
    return updated;
  },

  clearWatchedChannels(): void {
    safeRemove(STORAGE_KEYS.NEWS_WATCHED_CHANNELS);
  },

  getUserPlaylists(): UserPlaylist[] {
    const list = safeReadJson<UserPlaylist[]>(STORAGE_KEYS.NEWS_PLAYLISTS, []);
    return Array.isArray(list) ? list : [];
  },

  saveUserPlaylists(playlists: UserPlaylist[]): void {
    safeWriteJson(STORAGE_KEYS.NEWS_PLAYLISTS, playlists);
  },

  getFavouriteCategoryIds(): NewsCategoryId[] {
    const list = safeReadJson<NewsCategoryId[]>(STORAGE_KEYS.NEWS_FAV_CATEGORIES, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  toggleFavouriteCategoryId(categoryId: NewsCategoryId): NewsCategoryId[] {
    const existing = this.getFavouriteCategoryIds();
    const exists = existing.includes(categoryId);
    const updated = exists
      ? existing.filter((id) => id !== categoryId)
      : [categoryId, ...existing].slice(0, 18);
    safeWriteJson(STORAGE_KEYS.NEWS_FAV_CATEGORIES, updated);
    return updated;
  },

  getRecentOpenedArticles(): NewsArticle[] {
    const list = safeReadJson<NewsArticle[]>(STORAGE_KEYS.NEWS_RECENT_ARTICLES, []);
    return Array.isArray(list) ? list : [];
  },

  recordOpenedArticle(article: NewsArticle): NewsArticle[] {
    const existing = this.getRecentOpenedArticles().filter((a) => a.id !== article.id);
    const updated = [article, ...existing].slice(0, 12);
    safeWriteJson(STORAGE_KEYS.NEWS_RECENT_ARTICLES, updated);
    return updated;
  },

  // ===== Currency Module Local Persistence =====
  getRecentConversions(): RecentConversion[] {
    const list = safeReadJson<RecentConversion[]>(STORAGE_KEYS.CURRENCY_RECENT_CONVERSIONS, []);
    return Array.isArray(list) ? list : [];
  },

  addRecentConversion(item: RecentConversion): RecentConversion[] {
    const existing = this.getRecentConversions().filter(
      (c) => !(c.from === item.from && c.to === item.to && c.amount === item.amount)
    );
    const updated = [item, ...existing].slice(0, 10);
    safeWriteJson(STORAGE_KEYS.CURRENCY_RECENT_CONVERSIONS, updated);
    return updated;
  },

  clearRecentConversions(): void {
    safeRemove(STORAGE_KEYS.CURRENCY_RECENT_CONVERSIONS);
  },

  // ===== Explore Countries Module Local Persistence =====
  getFavouriteCountryCodes(): string[] {
    const list = safeReadJson<string[]>(STORAGE_KEYS.COUNTRIES_FAVOURITES, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  toggleFavouriteCountryCode(alpha3Code: string): string[] {
    const existing = this.getFavouriteCountryCodes();
    const updated = existing.includes(alpha3Code)
      ? existing.filter((c) => c !== alpha3Code)
      : [alpha3Code, ...existing].slice(0, 24);
    safeWriteJson(STORAGE_KEYS.COUNTRIES_FAVOURITES, updated);
    return updated;
  },

  getCountryRecentSearches(): string[] {
    const list = safeReadJson<string[]>(STORAGE_KEYS.COUNTRIES_RECENT_SEARCHES, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  addCountryRecentSearch(term: string): string[] {
    const clean = term.trim();
    if (!clean) return this.getCountryRecentSearches();
    const existing = this.getCountryRecentSearches().filter(
      (s) => s.toLowerCase() !== clean.toLowerCase()
    );
    const updated = [clean, ...existing].slice(0, 8);
    safeWriteJson(STORAGE_KEYS.COUNTRIES_RECENT_SEARCHES, updated);
    return updated;
  },

  clearCountriesLocalData(): void {
    safeRemove(STORAGE_KEYS.COUNTRIES_FAVOURITES);
    safeRemove(STORAGE_KEYS.COUNTRIES_RECENT_SEARCHES);
  },

  // ===== Movies Module Local Persistence =====
  getFavouriteMovies(): MovieSummary[] {
    const list = safeReadJson<MovieSummary[]>(STORAGE_KEYS.MOVIES_FAVOURITES, []);
    return Array.isArray(list) ? list : [];
  },

  toggleFavouriteMovie(movie: MovieSummary): MovieSummary[] {
    const existing = this.getFavouriteMovies();
    const exists = existing.some((m) => m.id === movie.id);
    const updated = exists
      ? existing.filter((m) => m.id !== movie.id)
      : [movie, ...existing].slice(0, 30);
    safeWriteJson(STORAGE_KEYS.MOVIES_FAVOURITES, updated);
    return updated;
  },

  getRecentViewedMovies(): MovieSummary[] {
    const list = safeReadJson<MovieSummary[]>(STORAGE_KEYS.MOVIES_RECENT_VIEWED, []);
    return Array.isArray(list) ? list : [];
  },

  recordViewedMovie(movie: MovieSummary): MovieSummary[] {
    const existing = this.getRecentViewedMovies().filter((m) => m.id !== movie.id);
    const updated = [movie, ...existing].slice(0, 12);
    safeWriteJson(STORAGE_KEYS.MOVIES_RECENT_VIEWED, updated);
    return updated;
  },

  getMovieRecentSearches(): string[] {
    const list = safeReadJson<string[]>(STORAGE_KEYS.MOVIES_RECENT_SEARCHES, []);
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [];
  },

  addMovieRecentSearch(term: string): string[] {
    const clean = term.trim();
    if (!clean) return this.getMovieRecentSearches();
    const existing = this.getMovieRecentSearches().filter(
      (s) => s.toLowerCase() !== clean.toLowerCase()
    );
    const updated = [clean, ...existing].slice(0, 8);
    safeWriteJson(STORAGE_KEYS.MOVIES_RECENT_SEARCHES, updated);
    return updated;
  },

  clearMoviesLocalData(): void {
    safeRemove(STORAGE_KEYS.MOVIES_FAVOURITES);
    safeRemove(STORAGE_KEYS.MOVIES_RECENT_VIEWED);
    safeRemove(STORAGE_KEYS.MOVIES_RECENT_SEARCHES);
  },
};
