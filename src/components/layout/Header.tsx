import {
  CloudSun,
  Clock,
  LocateFixed,
  MapPin,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { type KeyboardEvent, type RefObject, useEffect, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { weatherApiService } from '../../services/weatherApiService';
import type { LanguageCode, ModuleId, ThemeMode } from '../../types/app';
import type { CityLocation } from '../../types/weather';
import { formatCitySubtitle } from '../../utils/formatters';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenSettings: () => void;
  activeModule: ModuleId;
  onSelectCity: (city: CityLocation) => void;
  onUseCurrentLocation: () => void;
  locating: boolean;
  recentSearches: CityLocation[];
  favourites: CityLocation[];
  searchInputRef: RefObject<HTMLInputElement | null>;
  t: TranslationDictionary;
}

export function Header({
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  onOpenSettings,
  activeModule,
  onSelectCity,
  onUseCurrentLocation,
  locating,
  recentSearches,
  favourites,
  searchInputRef,
  t,
}: HeaderProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Debounced Open-Meteo Geocoding search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(false);
      setHighlightedIndex(-1);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError(false);

    const timer = window.setTimeout(async () => {
      try {
        const cities = await weatherApiService.searchCities(trimmed, language, controller.signal);
        if (!controller.signal.aborted) {
          setResults(cities);
          setHighlightedIndex(cities.length > 0 ? 0 : -1);
          setSearching(false);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setResults([]);
          setSearchError(true);
          setSearching(false);
        }
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, language]);

  const trimmedQuery = query.trim();
  const showingSuggestions = trimmedQuery.length >= 2;

  const selectableList: CityLocation[] = showingSuggestions
    ? results
    : [...favourites, ...recentSearches.filter((r) => !favourites.some((f) => f.id === r.id))];

  const handleChooseCity = (city: CityLocation) => {
    onSelectCity(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
    }

    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (selectableList.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % selectableList.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? selectableList.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && highlightedIndex < selectableList.length) {
      e.preventDefault();
      handleChooseCity(selectableList[highlightedIndex]);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FDF5F6]/95 dark:bg-[#1D1226]/95 backdrop-blur-md border-b border-[#ECCAD1] dark:border-[#513666]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Mobile Brand Mark (Desktop shows brand in Sidebar) */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <CloudSun className="w-5 h-5 text-[#E54F6D]" aria-hidden="true" />
          <span className="hidden sm:inline text-base font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4] whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        {/* Prominent City Search + Current Location */}
        <div ref={containerRef} className="relative flex-1 max-w-xl min-w-0">
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                role="combobox"
                aria-expanded={isOpen}
                aria-autocomplete="list"
                aria-label={t.searchLabel}
                value={query}
                onFocus={() => setIsOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsOpen(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder={t.searchPlaceholder}
                className="w-full h-10 pl-10 pr-9 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] placeholder:text-[#6A527A]/75 dark:placeholder:text-[#D6BEDC]/70 focus:outline-none focus:border-[#E54F6D] transition-colors"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t.clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onUseCurrentLocation();
              }}
              disabled={locating}
              aria-label={t.useCurrentLocation}
              title={t.useCurrentLocation}
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-[#724E91] dark:text-[#74D3AE] flex items-center justify-center gap-1.5 text-xs font-medium shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
            >
              <LocateFixed
                className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden lg:inline whitespace-nowrap">
                {locating ? t.detectingLocation : t.useCurrentLocation}
              </span>
            </button>
          </div>

          {/* Search Suggestions / Recent / Favourites Dropdown */}
          {isOpen && (
            <div
              role="listbox"
              aria-label={t.searchLabel}
              className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] shadow-xl overflow-hidden z-50 max-h-[70vh] overflow-y-auto"
            >
              {showingSuggestions ? (
                <>
                  {searching && (
                    <div className="px-4 py-3 text-sm text-[#6A527A] dark:text-[#D6BEDC]">
                      {t.searchingCities}
                    </div>
                  )}

                  {!searching && searchError && (
                    <div className="px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                      {t.searchError}
                    </div>
                  )}

                  {!searching && !searchError && results.length === 0 && (
                    <div className="px-4 py-4">
                      <p className="text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
                        {t.noSearchResults}
                      </p>
                      <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                        {t.noSearchResultsHint}
                      </p>
                    </div>
                  )}

                  {!searching &&
                    results.map((city, idx) => {
                      const subtitle = formatCitySubtitle(city);
                      const highlighted = idx === highlightedIndex;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          role="option"
                          aria-selected={highlighted}
                          onClick={() => handleChooseCity(city)}
                          className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer border-b last:border-b-0 border-[#ECCAD1]/60 dark:border-[#513666]/60 ${
                            highlighted
                              ? 'bg-[#E54F6D]/15'
                              : 'hover:bg-[#FAE3E3] dark:hover:bg-[#39244A]'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <MapPin
                              className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium text-[#261633] dark:text-[#FDF2F4] truncate">
                                {city.name}
                              </span>
                              {subtitle && (
                                <span className="block text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate">
                                  {subtitle}
                                </span>
                              )}
                            </span>
                          </span>
                          {city.countryCode && (
                            <span className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] shrink-0 tabular-nums">
                              {city.countryCode}
                            </span>
                          )}
                        </button>
                      );
                    })}
                </>
              ) : (
                <div className="divide-y divide-[#ECCAD1]/70 dark:divide-[#513666]/70">
                  {favourites.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-4 py-1.5 text-xs font-semibold text-[#6A527A] dark:text-[#D6BEDC]">
                        {t.favouritesQuickPick}
                      </div>
                      {favourites.map((city) => {
                        const subtitle = formatCitySubtitle(city);
                        return (
                          <button
                            key={`fav-${city.id}`}
                            type="button"
                            onClick={() => handleChooseCity(city)}
                            className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] transition-colors cursor-pointer"
                          >
                            <Star
                              className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium text-[#261633] dark:text-[#FDF2F4] truncate">
                                {city.name}
                              </span>
                              {subtitle && (
                                <span className="block text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate">
                                  {subtitle}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {recentSearches.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-4 py-1.5 text-xs font-semibold text-[#6A527A] dark:text-[#D6BEDC]">
                        {t.recentSearches}
                      </div>
                      {recentSearches.map((city) => {
                        const subtitle = formatCitySubtitle(city);
                        return (
                          <button
                            key={`rec-${city.id}`}
                            type="button"
                            onClick={() => handleChooseCity(city)}
                            className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] transition-colors cursor-pointer"
                          >
                            <Clock
                              className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium text-[#261633] dark:text-[#FDF2F4] truncate">
                                {city.name}
                              </span>
                              {subtitle && (
                                <span className="block text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate">
                                  {subtitle}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {favourites.length === 0 && recentSearches.length === 0 && (
                    <div className="px-4 py-3 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                      {t.searchPlaceholder}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Header Controls: EN/HI Switcher, Dark/Light Toggle, Settings Shortcut */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Switcher: EN / HI */}
          <div
            role="group"
            aria-label={t.languageLabel}
            className="flex items-center p-0.5 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666]"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                language === 'en'
                  ? 'bg-[#E54F6D] text-white'
                  : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hi')}
              aria-pressed={language === 'hi'}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                language === 'hi'
                  ? 'bg-[#E54F6D] text-white'
                  : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              HI
            </button>
          </div>

          {/* Dark / Light Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.switchToLight : t.switchToDark}
            title={theme === 'dark' ? t.switchToLight : t.switchToDark}
            className="w-10 h-10 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-[#261633] dark:text-[#FDF2F4] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px] text-[#724E91]" aria-hidden="true" />
            )}
          </button>

          {/* Settings Shortcut */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.openSettings}
            title={t.openSettings}
            aria-current={activeModule === 'settings' ? 'page' : undefined}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              activeModule === 'settings'
                ? 'bg-[#E54F6D]/15 border-[#E54F6D]/50 text-[#724E91] dark:text-[#74D3AE]'
                : 'bg-white dark:bg-[#2B1B38] border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-[#261633] dark:text-[#FDF2F4]'
            }`}
          >
            <Settings className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
