/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { translations } from './i18n/translations';
import { CountriesView } from './modules/countries/CountriesView';
import { CurrencyView } from './modules/currency/CurrencyView';
import { MoviesView } from './modules/movies/MoviesView';
import { NewsView } from './modules/news/NewsView';
import { SettingsView } from './modules/settings/SettingsView';
import { WeatherDashboard } from './modules/weather/WeatherDashboard';
import { useWeather } from './modules/weather/useWeather';
import { storageService } from './services/storageService';
import type { AppPreferences, AqiScale, LanguageCode, ModuleId } from './types/app';
import type { CityLocation } from './types/weather';

export default function App() {
  const [preferences, setPreferences] = useState<AppPreferences>(() =>
    storageService.getPreferences()
  );
  const [activeModule, setActiveModule] = useState<ModuleId>('weather');
  const [favourites, setFavourites] = useState<CityLocation[]>(() =>
    storageService.getFavourites()
  );
  const [recentSearches, setRecentSearches] = useState<CityLocation[]>(() =>
    storageService.getRecentSearches()
  );

  const searchInputRef = useRef<HTMLInputElement>(null);
  const t = translations[preferences.language];

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [preferences.theme]);

  // Sync HTML lang attribute for typography & screen readers
  useEffect(() => {
    document.documentElement.lang = preferences.language;
  }, [preferences.language]);

  // Keep preferences, favourites, and recent searches synced with localStorage across tabs
  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (!event.key || !event.key.startsWith('lifehub:v1:')) return;
      setPreferences(storageService.getPreferences());
      setFavourites(storageService.getFavourites());
      setRecentSearches(storageService.getRecentSearches());
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const updatePreferences = useCallback((patch: Partial<AppPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      storageService.savePreferences(next);
      return next;
    });
  }, []);

  const weatherState = useWeather({
    autoUseCurrentLocation: preferences.autoUseCurrentLocation,
    language: preferences.language,
    t,
  });

  const handleSelectCity = useCallback(
    (city: CityLocation) => {
      const updatedRecent = storageService.addRecentSearch(city);
      setRecentSearches(updatedRecent);
      setActiveModule('weather');
      void weatherState.loadWeatherForCity(city);
    },
    [weatherState]
  );

  const handleUseCurrentLocation = useCallback(async () => {
    setActiveModule('weather');
    await weatherState.detectCurrentLocation({ silentFallback: false });
  }, [weatherState]);

  const handleToggleFavourite = useCallback(
    (city: CityLocation) => {
      const existing = favourites.find(
        (fav) =>
          fav.id === city.id ||
          (Math.abs(fav.latitude - city.latitude) < 0.02 &&
            Math.abs(fav.longitude - city.longitude) < 0.02)
      );
      if (existing) {
        setFavourites(storageService.removeFavourite(existing.id));
      } else {
        setFavourites(storageService.addFavourite(city));
      }
    },
    [favourites]
  );

  const handleRemoveFavourite = useCallback((cityId: string) => {
    setFavourites(storageService.removeFavourite(cityId));
  }, []);

  const handleFocusSearch = useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  const handleChangeLanguage = useCallback(
    (language: LanguageCode) => {
      updatePreferences({ language });
    },
    [updatePreferences]
  );

  const handleToggleTheme = useCallback(() => {
    updatePreferences({ theme: preferences.theme === 'dark' ? 'light' : 'dark' });
  }, [preferences.theme, updatePreferences]);

  const handleChangeAqiScale = useCallback(
    (aqiScale: AqiScale) => {
      updatePreferences({ aqiScale });
    },
    [updatePreferences]
  );

  const handleClearRecentSearches = useCallback(() => {
    storageService.clearRecentSearches();
    setRecentSearches([]);
  }, []);

  const handleClearWeatherCache = useCallback(() => {
    weatherState.clearCachedState();
  }, [weatherState]);

  const handleResetPreferences = useCallback(() => {
    const defaults = storageService.resetPreferences();
    setPreferences(defaults);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        sidebarCollapsed={preferences.sidebarCollapsed}
        onToggleSidebar={() =>
          updatePreferences({ sidebarCollapsed: !preferences.sidebarCollapsed })
        }
        theme={preferences.theme}
        onToggleTheme={handleToggleTheme}
        language={preferences.language}
        onChangeLanguage={handleChangeLanguage}
        onSelectCity={handleSelectCity}
        onUseCurrentLocation={handleUseCurrentLocation}
        locating={weatherState.locating}
        recentSearches={recentSearches}
        favourites={favourites}
        searchInputRef={searchInputRef}
        t={t}
      >
        <AnimatePresence mode="wait">
          {activeModule === 'settings' ? (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <SettingsView
                preferences={preferences}
                onUpdatePreferences={updatePreferences}
                favourites={favourites}
                onSelectFavouriteCity={handleSelectCity}
                onRemoveFavourite={handleRemoveFavourite}
                permissionState={weatherState.permissionState}
                locating={weatherState.locating}
                onDetectLocation={handleUseCurrentLocation}
                onClearRecentSearches={handleClearRecentSearches}
                onClearWeatherCache={handleClearWeatherCache}
                onResetPreferences={handleResetPreferences}
                t={t}
              />
            </motion.div>
          ) : activeModule === 'news' ? (
            <motion.div
              key="news"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <NewsView
                weatherCity={weatherState.selectedCity}
                preferences={preferences}
                t={t}
              />
            </motion.div>
          ) : activeModule === 'currency' ? (
            <motion.div
              key="currency"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <CurrencyView language={preferences.language} t={t} />
            </motion.div>
          ) : activeModule === 'countries' ? (
            <motion.div
              key="countries"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <CountriesView language={preferences.language} t={t} />
            </motion.div>
          ) : activeModule === 'movies' ? (
            <motion.div
              key="movies"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <MoviesView language={preferences.language} t={t} />
            </motion.div>
          ) : (
            <motion.div
              key="weather"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <WeatherDashboard
                selectedCity={weatherState.selectedCity}
                weather={weatherState.weather}
                loading={weatherState.loading}
                refreshing={weatherState.refreshing}
                locating={weatherState.locating}
                isCached={weatherState.isCached}
                isStale={weatherState.isStale}
                isOffline={weatherState.isOffline}
                error={weatherState.error}
                locationNotice={weatherState.locationNotice}
                onDismissLocationNotice={weatherState.dismissLocationNotice}
                isDefaultFallbackActive={weatherState.isDefaultFallbackActive}
                onDismissDefaultFallbackNotice={weatherState.dismissDefaultFallbackNotice}
                alertState={weatherState.alertState}
                preferences={preferences}
                favourites={favourites}
                onSelectCity={handleSelectCity}
                onUseCurrentLocation={handleUseCurrentLocation}
                onFocusSearch={handleFocusSearch}
                onRefresh={weatherState.refreshWeather}
                onToggleFavourite={handleToggleFavourite}
                onRemoveFavourite={handleRemoveFavourite}
                onChangeAqiScale={handleChangeAqiScale}
                t={t}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </AppShell>
    </MotionConfig>
  );
}
