import { useCallback, useEffect, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { type GeolocationPermissionState, locationService } from '../../services/locationService';
import { storageService } from '../../services/storageService';
import { WeatherApiException, weatherApiService } from '../../services/weatherApiService';
import type { LanguageCode } from '../../types/app';
import type {
  CityLocation,
  WeatherAlertState,
  WeatherBundle,
  WeatherServiceError,
} from '../../types/weather';

/**
 * PRD v2.1 Section 2: Default Indian metro fallback city for first-time visitors
 * when browser geolocation is unavailable/denied and no saved city exists.
 */
export const DEFAULT_FALLBACK_CITY: CityLocation = {
  id: 'om-1261481',
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  countryCode: 'IN',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
  source: 'search',
};

interface UseWeatherOptions {
  autoUseCurrentLocation: boolean;
  language: LanguageCode;
  t: TranslationDictionary;
}

export function useWeather({ autoUseCurrentLocation, language, t }: UseWeatherOptions) {
  const [selectedCity, setSelectedCity] = useState<CityLocation | null>(() =>
    storageService.getLastSelectedCity()
  );
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(false);
  const [isCached, setIsCached] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );
  const [error, setError] = useState<WeatherServiceError | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [isDefaultFallbackActive, setIsDefaultFallbackActive] = useState<boolean>(false);
  const [permissionState, setPermissionState] = useState<GeolocationPermissionState>('prompt');
  const [alertState] = useState<WeatherAlertState>({ status: 'integration_pending' });

  const abortRef = useRef<AbortController | null>(null);
  const initializedRef = useRef(false);

  const loadWeatherForCity = useCallback(
    async (
      city: CityLocation,
      options?: { forceRefresh?: boolean; isFallbackDefault?: boolean }
    ) => {
      const forceRefresh = options?.forceRefresh ?? false;
      const isFallbackDefault = options?.isFallbackDefault ?? false;

      setSelectedCity(city);
      setIsDefaultFallbackActive(isFallbackDefault);
      if (!isFallbackDefault) {
        storageService.saveLastSelectedCity(city);
      }
      setError(null);

      const cached = storageService.getCachedWeather(city.latitude, city.longitude);
      const fresh = cached ? storageService.isCacheFresh(cached) : false;

      if (cached) {
        setWeather(cached);
        setIsCached(true);
        setIsStale(!fresh);
      } else {
        setWeather(null);
        setIsCached(false);
        setIsStale(false);
      }

      // Serve valid coordinate-keyed cache immediately without redundant network calls
      if (cached && fresh && !forceRefresh) {
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setIsOffline(true);
        setLoading(false);
        setRefreshing(false);
        if (!cached) {
          setError({ kind: 'offline' });
        }
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (cached) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const freshBundle = await weatherApiService.fetchWeatherBundle(city, controller.signal);
        if (controller.signal.aborted) return;

        storageService.saveCachedWeather(freshBundle);
        setWeather(freshBundle);
        setIsCached(false);
        setIsStale(false);
        setIsOffline(false);
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const serviceErr: WeatherServiceError =
          err instanceof WeatherApiException ? err.serviceError : { kind: 'network' };

        if (serviceErr.kind === 'offline') {
          setIsOffline(true);
        }
        setError(serviceErr);
        if (cached) {
          setIsStale(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  const detectCurrentLocation = useCallback(
    async (options?: { silentFallback?: boolean }) => {
      const silentFallback = options?.silentFallback ?? false;
      setLocating(true);
      if (!silentFallback) {
        setLocationNotice(null);
      }

      const outcome = await locationService.getCurrentLocation(language);
      const updatedPerm = await locationService.getPermissionState();
      setPermissionState(updatedPerm);
      setLocating(false);

      if (outcome.ok) {
        setLocationNotice(null);
        await loadWeatherForCity(outcome.location, { forceRefresh: true });
        return true;
      }

      if (!silentFallback) {
        if (outcome.reason === 'denied') {
          setLocationNotice(t.locationDeniedNotice);
        } else if (outcome.reason === 'unsupported') {
          setLocationNotice(t.locationUnsupportedNotice);
        } else {
          setLocationNotice(t.locationUnavailableNotice);
        }
      }
      return false;
    },
    [
      language,
      loadWeatherForCity,
      t.locationDeniedNotice,
      t.locationUnavailableNotice,
      t.locationUnsupportedNotice,
    ]
  );

  // PRD v2.1 Section 2 Startup Location & Fallback Sequence:
  // 1. Attempt Current Location if granted or promptable on first visit
  // 2. Load Last Selected City if available
  // 3. Default Fallback City (New Delhi) + subtle location prompt
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const runStartup = async () => {
      const perm = await locationService.getPermissionState();
      setPermissionState(perm);
      const lastCity = storageService.getLastSelectedCity();

      if (autoUseCurrentLocation && perm === 'granted') {
        const ok = await detectCurrentLocation({ silentFallback: true });
        if (ok) return;
      }

      if (lastCity) {
        await loadWeatherForCity(lastCity);
        return;
      }

      if (
        autoUseCurrentLocation &&
        perm === 'prompt' &&
        !storageService.hasPromptedLocationOnStartup()
      ) {
        storageService.markLocationPromptedOnStartup();
        const ok = await detectCurrentLocation({ silentFallback: true });
        if (ok) return;
      }

      // Step 3: Neither geolocation nor a saved city exists — load New Delhi automatically
      await loadWeatherForCity(DEFAULT_FALLBACK_CITY, { isFallbackDefault: true });
    };

    void runStartup();

    return () => {
      abortRef.current?.abort();
    };
  }, [autoUseCurrentLocation, detectCurrentLocation, loadWeatherForCity]);

  // Network online / offline tracking
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      if (selectedCity) {
        const cached = storageService.getCachedWeather(
          selectedCity.latitude,
          selectedCity.longitude
        );
        if (!cached || !storageService.isCacheFresh(cached)) {
          void loadWeatherForCity(selectedCity, {
            forceRefresh: true,
            isFallbackDefault: isDefaultFallbackActive,
          });
        }
      }
    };
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isDefaultFallbackActive, loadWeatherForCity, selectedCity]);

  // Refresh stale cache (> 30 min) only when tab becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (!selectedCity || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        return;
      }
      const cached = storageService.getCachedWeather(selectedCity.latitude, selectedCity.longitude);
      if (!cached || !storageService.isCacheFresh(cached)) {
        void loadWeatherForCity(selectedCity, {
          forceRefresh: true,
          isFallbackDefault: isDefaultFallbackActive,
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isDefaultFallbackActive, loadWeatherForCity, selectedCity]);

  const refreshWeather = useCallback(() => {
    if (!selectedCity) return;
    void loadWeatherForCity(selectedCity, {
      forceRefresh: true,
      isFallbackDefault: isDefaultFallbackActive,
    });
  }, [isDefaultFallbackActive, loadWeatherForCity, selectedCity]);

  const clearCachedState = useCallback(() => {
    storageService.clearWeatherCache();
    setIsCached(false);
    setIsStale(false);
  }, []);

  return {
    selectedCity,
    weather,
    loading,
    refreshing,
    locating,
    isCached,
    isStale,
    isOffline,
    error,
    locationNotice,
    isDefaultFallbackActive,
    permissionState,
    alertState,
    loadWeatherForCity,
    detectCurrentLocation,
    refreshWeather,
    clearCachedState,
    dismissLocationNotice: () => setLocationNotice(null),
    dismissDefaultFallbackNotice: () => setIsDefaultFallbackActive(false),
  };
}
