import {
  AlertTriangle,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import type { TranslationDictionary } from '../../../i18n/translations';
import { storageService } from '../../../services/storageService';
import type { AppPreferences } from '../../../types/app';
import type { CityLocation, WeatherAlertState } from '../../../types/weather';
import {
  formatCitySubtitle,
  formatTemperatureShort,
} from '../../../utils/formatters';
import { WeatherIcon } from '../../../components/common/WeatherIcon';

interface AlertsAndFavouritesSectionProps {
  alertState: WeatherAlertState;
  favourites: CityLocation[];
  currentCity: CityLocation;
  preferences: AppPreferences;
  isCurrentFavourite: boolean;
  onSaveCurrentCity: () => void;
  onSelectCity: (city: CityLocation) => void;
  onRemoveFavourite: (cityId: string) => void;
  t: TranslationDictionary;
}

export function AlertsAndFavouritesSection({
  alertState,
  favourites,
  currentCity,
  preferences,
  isCurrentFavourite,
  onSaveCurrentCity,
  onSelectCity,
  onRemoveFavourite,
  t,
}: AlertsAndFavouritesSectionProps) {
  return (
    <section
      aria-labelledby="alerts-favourites-heading"
      className="grid grid-cols-1 lg:grid-cols-2 gap-4"
    >
      <h2 id="alerts-favourites-heading" className="sr-only">
        {t.weatherAlertsTitle} &amp; {t.favouriteCitiesTitle}
      </h2>

      {/* Weather Alerts (IMD Integration Pending / Coming Soon — never fabricate alerts) */}
      <article className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle
                className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {t.imdAlertsTitle}
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#724E91] dark:text-[#74D3AE]">
              {t.imdPendingBadge}
            </span>
          </div>

          {alertState.status === 'loading' ? (
            <div className="h-20 rounded-xl bg-[#FAE3E3] dark:bg-[#1D1226] animate-pulse" />
          ) : (
            <p className="text-sm text-[#6A527A] dark:text-[#D6BEDC] leading-relaxed">
              {t.imdPendingBody}
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-[#ECCAD1] dark:border-[#513666] space-y-2.5">
          <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC]">
            {t.imdSeverityLevelsLabel}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-medium">
            <div className="rounded-xl px-3 py-2 bg-amber-400/12 border border-amber-400/35 text-amber-800 dark:text-amber-200 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.severityYellow}</span>
            </div>
            <div className="rounded-xl px-3 py-2 bg-orange-500/12 border border-orange-500/35 text-orange-800 dark:text-orange-200 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.severityOrange}</span>
            </div>
            <div className="rounded-xl px-3 py-2 bg-rose-500/12 border border-rose-500/35 text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.severityRed}</span>
            </div>
          </div>
          <div className="pt-1">
            <a
              href="https://api.imd.gov.in/public/api_reference.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#724E91] dark:text-[#74D3AE] hover:underline"
            >
              <span>{t.imdReferenceLabel}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>

      {/* Favourite Cities with Cached Weather Previews */}
      <article className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" aria-hidden="true" />
              <h3 className="text-base sm:text-lg font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {t.favouriteCitiesTitle}
              </h3>
            </div>

            {!isCurrentFavourite && (
              <button
                type="button"
                onClick={onSaveCurrentCity}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE] border border-[#E54F6D]/35 hover:bg-[#E54F6D]/25 transition-colors cursor-pointer min-h-[34px]"
              >
                <Star className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.saveCurrentCity}</span>
              </button>
            )}
          </div>

          {favourites.length === 0 ? (
            <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226]/65 border border-[#ECCAD1] dark:border-[#513666] p-5 text-center">
              <p className="text-sm font-medium text-[#261633] dark:text-[#FDF2F4]">
                {t.noFavouritesTitle}
              </p>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-1">
                {t.noFavouritesHint}
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5 max-h-[260px] overflow-y-auto pr-0.5">
              {favourites.map((city) => {
                const subtitle = formatCitySubtitle(city);
                const isSelected =
                  city.id === currentCity.id ||
                  (Math.abs(city.latitude - currentCity.latitude) < 0.02 &&
                    Math.abs(city.longitude - currentCity.longitude) < 0.02);
                const cached = storageService.getCachedWeather(city.latitude, city.longitude);
                const cachedTemp = cached
                  ? formatTemperatureShort(
                      cached.current.temperatureC,
                      preferences.temperatureUnit,
                      '--'
                    )
                  : null;

                return (
                  <li
                    key={city.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      isSelected
                        ? 'bg-[#E54F6D]/12 border-[#E54F6D]/50'
                        : 'bg-[#FDF5F6] dark:bg-[#1D1226]/65 border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]/45'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCity(city)}
                      aria-label={`${t.switchToCity} ${city.name}`}
                      className="flex-1 min-w-0 flex items-center justify-between gap-3 text-left cursor-pointer py-0.5"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <MapPin
                          className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] truncate">
                            {city.name}
                          </span>
                          {subtitle && (
                            <span className="block text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate">
                              {subtitle}
                            </span>
                          )}
                        </span>
                      </span>

                      {cached && cachedTemp && (
                        <span className="flex items-center gap-1.5 shrink-0">
                          <WeatherIcon
                            code={cached.current.weatherCode}
                            isDay={cached.current.isDay}
                            className="w-6 h-6"
                          />
                          <span className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                            {cachedTemp}
                          </span>
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFavourite(city.id)}
                      aria-label={`${t.removeCity} ${city.name}`}
                      title={t.removeCity}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6A527A] dark:text-[#D6BEDC] hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </article>
    </section>
  );
}
