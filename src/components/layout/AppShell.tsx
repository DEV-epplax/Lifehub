import type { ReactNode, RefObject } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import type { LanguageCode, ModuleId, ThemeMode } from '../../types/app';
import type { CityLocation } from '../../types/weather';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSelectCity: (city: CityLocation) => void;
  onUseCurrentLocation: () => void;
  locating: boolean;
  recentSearches: CityLocation[];
  favourites: CityLocation[];
  searchInputRef: RefObject<HTMLInputElement | null>;
  t: TranslationDictionary;
  children: ReactNode;
}

export function AppShell({
  activeModule,
  onSelectModule,
  sidebarCollapsed,
  onToggleSidebar,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  onSelectCity,
  onUseCurrentLocation,
  locating,
  recentSearches,
  favourites,
  searchInputRef,
  t,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen flex bg-[#FDF5F6] dark:bg-[#1D1226] text-[#261633] dark:text-[#FDF2F4]">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={onSelectModule}
        collapsed={sidebarCollapsed}
        onToggleCollapse={onToggleSidebar}
        t={t}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          theme={theme}
          onToggleTheme={onToggleTheme}
          language={language}
          onChangeLanguage={onChangeLanguage}
          onOpenSettings={() => onSelectModule('settings')}
          activeModule={activeModule}
          onSelectCity={onSelectCity}
          onUseCurrentLocation={onUseCurrentLocation}
          locating={locating}
          recentSearches={recentSearches}
          favourites={favourites}
          searchInputRef={searchInputRef}
          t={t}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
          {children}
        </main>
      </div>

      <MobileNav
        activeModule={activeModule}
        onSelectModule={onSelectModule}
        t={t}
      />
    </div>
  );
}
