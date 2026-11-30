import {
  ArrowLeft,
  Award,
  Building2,
  Clock,
  CloudSun,
  Coins,
  Compass,
  ExternalLink,
  Globe,
  Landmark,
  Languages,
  MapPin,
  Phone,
  Search,
  Shield,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { modulesApiService } from '../../services/modulesApiService';
import { storageService } from '../../services/storageService';
import type { LanguageCode } from '../../types/app';
import type { CountriesResponse, CountryDetail, CountrySummary } from '../../types/countries';

interface CountriesViewProps {
  language: LanguageCode;
  t: TranslationDictionary;
}

export function CountriesView({ language, t }: CountriesViewProps) {
  const [directory, setDirectory] = useState<CountriesResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState<string>('');
  const [selectedContinent, setSelectedContinent] = useState<string>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<CountryDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [stateQuery, setStateQuery] = useState<string>('');
  const [favCodes, setFavCodes] = useState<string[]>(() =>
    storageService.getFavouriteCountryCodes()
  );

  const loadDirectory = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await modulesApiService.getCountries(signal);
      if (!signal?.aborted) {
        setDirectory(res);
        setLoading(false);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!signal?.aborted) {
        setError(err instanceof Error ? err.message : 'Unable to load countries directory.');
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadDirectory(controller.signal);
    return () => controller.abort();
  }, [loadDirectory]);

  const openCountryDetail = useCallback(async (code: string) => {
    setDetailLoading(true);
    setDetailError(null);
    setStateQuery('');
    try {
      const detail = await modulesApiService.getCountryDetail(code);
      setSelectedCountry(detail);
      setDetailLoading(false);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Unable to load country details.');
      setDetailLoading(false);
    }
  }, []);

  const handleToggleFav = (alpha3Code: string) => {
    setFavCodes(storageService.toggleFavouriteCountryCode(alpha3Code));
  };

  const filteredCountries = useMemo(() => {
    const list = directory?.countries ?? [];
    const q = query.trim().toLowerCase();

    return list.filter((c) => {
      if (selectedContinent !== 'ALL' && c.region !== selectedContinent) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.nativeName?.toLowerCase().includes(q) ?? false) ||
        (c.capital?.toLowerCase().includes(q) ?? false) ||
        c.region.toLowerCase().includes(q) ||
        (c.subregion?.toLowerCase().includes(q) ?? false) ||
        c.alpha2Code.toLowerCase() === q ||
        c.alpha3Code.toLowerCase() === q ||
        c.currencies.some(
          (cur) => cur.code.toLowerCase().includes(q) || cur.name.toLowerCase().includes(q)
        ) ||
        c.languages.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [directory, query, selectedContinent]);

  const popularCountries = useMemo(
    () => (directory?.countries ?? []).filter((c) => c.popular),
    [directory]
  );

  const savedCountries = useMemo(() => {
    const set = new Set(favCodes);
    return (directory?.countries ?? []).filter((c) => set.has(c.alpha3Code));
  }, [directory, favCodes]);

  const filteredStates = useMemo(() => {
    const list = selectedCountry?.states ?? [];
    const q = stateQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.capital.toLowerCase().includes(q) ||
        (s.kind?.toLowerCase().includes(q) ?? false)
    );
  }, [selectedCountry, stateQuery]);

  const formatNumber = (num?: number) => {
    if (typeof num !== 'number' || !Number.isFinite(num)) return t.unavailable;
    return new Intl.NumberFormat(language === 'hi' ? 'en-IN' : 'en-US').format(num);
  };

  const isSafeExternalMap = (url?: string) => {
    if (!url) return false;
    try {
      const u = new URL(url);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  };

  if (selectedCountry || detailLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedCountry(null);
              setDetailError(null);
              setStateQuery('');
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.countriesBackToList}</span>
          </button>
        </div>

        {detailLoading && (
          <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-8 text-center text-sm text-[#6A527A] dark:text-[#D6BEDC]">
            Loading country profile...
          </div>
        )}

        {detailError && !detailLoading && (
          <div className="rounded-2xl bg-rose-500/10 border border-rose-500/35 p-5 text-sm text-rose-700 dark:text-rose-300">
            {detailError}
          </div>
        )}

        {selectedCountry && !detailLoading && (
          <div className="space-y-6">
            {/* Editorial Country Hero Directly on Canvas */}
            <header className="pb-5 border-b border-[#ECCAD1] dark:border-[#513666] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-start gap-4">
                {selectedCountry.flagPng && (
                  <img
                    src={selectedCountry.flagPng}
                    alt={`${selectedCountry.name} flag`}
                    className="w-20 h-14 object-cover rounded-lg border border-[#ECCAD1] dark:border-[#513666] shrink-0"
                  />
                )}
                <div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4]">
                    {selectedCountry.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1">
                    {selectedCountry.nativeName ? `${selectedCountry.nativeName} · ` : ''}
                    {selectedCountry.continent || selectedCountry.region}
                    {selectedCountry.subregion ? ` · ${selectedCountry.subregion}` : ''}
                    {' · '}
                    <span className="font-mono text-xs">
                      {selectedCountry.alpha2Code}/{selectedCountry.alpha3Code}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleFav(selectedCountry.alpha3Code)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      favCodes.includes(selectedCountry.alpha3Code)
                        ? 'text-[#F8C630] fill-[#F8C630]'
                        : 'text-[#6A527A] dark:text-[#D6BEDC]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {favCodes.includes(selectedCountry.alpha3Code)
                      ? t.savedCityBadge
                      : t.addToFavourites}
                  </span>
                </button>

                {isSafeExternalMap(selectedCountry.osmUrl) && (
                  <a
                    href={selectedCountry.osmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E54F6D] text-white text-xs font-semibold hover:bg-[#D63B5B] transition-colors"
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    <span>{t.countriesOpenMapLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </header>

            {/* Hairline 4-Column Key Metric Strip */}
            <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECCAD1] dark:divide-[#513666]">
              <div className="p-4 sm:p-5 space-y-1">
                <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                  <span>{t.countriesCapitalLabel}</span>
                </p>
                <p className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {selectedCountry.capital || t.unavailable}
                </p>
              </div>

              <div className="p-4 sm:p-5 space-y-1">
                <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                  <span>{t.countriesContinentLabel}</span>
                </p>
                <p className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {selectedCountry.continent || selectedCountry.region}
                </p>
                {selectedCountry.subregion && (
                  <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                    {selectedCountry.subregion}
                  </p>
                )}
              </div>

              <div className="p-4 sm:p-5 space-y-1">
                <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                  <span>{t.countriesStatesCountLabel}</span>
                </p>
                <p className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                  {selectedCountry.totalStatesCount ?? t.unavailable}
                </p>
                {selectedCountry.divisionLabel && (
                  <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                    {selectedCountry.divisionLabel}
                  </p>
                )}
              </div>

              <div className="p-4 sm:p-5 space-y-1">
                <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                  <span>{t.countriesPopulationLabel}</span>
                </p>
                <p className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] tabular-nums">
                  {formatNumber(selectedCountry.populationFreshness?.value ?? selectedCountry.population)}
                </p>
                {selectedCountry.populationFreshness && (
                  <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                    {selectedCountry.populationFreshness.source} · {selectedCountry.populationFreshness.year}
                  </p>
                )}
              </div>
            </section>

            {/* Editorial Overview + Detailed Metadata Table */}
            <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-5 space-y-2.5">
                <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.countriesOverviewTitle}
                </h2>
                <p className="text-sm leading-relaxed text-[#261633]/90 dark:text-[#D6BEDC]">
                  {selectedCountry.overview ||
                    `${selectedCountry.name} is located in ${selectedCountry.subregion || selectedCountry.region}.`}
                </p>
                {selectedCountry.nationalSymbols && (
                  <div className="pt-3 border-t border-[#ECCAD1] dark:border-[#513666] space-y-1">
                    <p className="text-xs font-semibold text-[#724E91] dark:text-[#74D3AE] inline-flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.countriesSymbolsLabel}</span>
                    </p>
                    <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] leading-relaxed">
                      {[
                        selectedCountry.nationalSymbols.anthem
                          ? `Anthem: ${selectedCountry.nationalSymbols.anthem}`
                          : null,
                        selectedCountry.nationalSymbols.animal
                          ? `Animal: ${selectedCountry.nationalSymbols.animal}`
                          : null,
                        selectedCountry.nationalSymbols.bird
                          ? `Bird: ${selectedCountry.nationalSymbols.bird}`
                          : null,
                        selectedCountry.nationalSymbols.flower
                          ? `Flower: ${selectedCountry.nationalSymbols.flower}`
                          : null,
                        selectedCountry.nationalSymbols.emblem
                          ? `Emblem: ${selectedCountry.nationalSymbols.emblem}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              <dl className="lg:col-span-7 divide-y divide-[#ECCAD1]/80 dark:divide-[#513666]/80 text-xs sm:text-sm">
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] shrink-0">
                    {t.countriesAreaLabel}
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums text-right">
                    {typeof selectedCountry.area === 'number'
                      ? `${formatNumber(selectedCountry.area)} km²`
                      : t.unavailable}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5 shrink-0">
                    <Coins className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                    <span>{t.countriesCurrencyLabel}</span>
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] text-right">
                    {selectedCountry.currencies.length > 0
                      ? selectedCountry.currencies
                          .map((c) => `${c.name} (${c.code}${c.symbol ? ` · ${c.symbol}` : ''})`)
                          .join(', ')
                      : t.unavailable}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5 shrink-0">
                    <Languages className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                    <span>{t.countriesLanguageLabel}</span>
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] text-right">
                    {selectedCountry.languages.length > 0
                      ? selectedCountry.languages.join(', ')
                      : t.unavailable}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5 shrink-0">
                    <Phone className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                    <span>{t.countriesCallingCodeLabel}</span>
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums text-right">
                    {selectedCountry.callingCodes.length > 0
                      ? selectedCountry.callingCodes.join(', ')
                      : t.unavailable}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] shrink-0">
                    {t.countriesGovernmentLabel}
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] text-right">
                    {selectedCountry.governmentType || t.unavailable}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] shrink-0">
                    {t.countriesDrivingSideLabel} · {t.countriesTldLabel}
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums text-right">
                    {selectedCountry.drivingSide || t.unavailable}
                    {selectedCountry.tld && selectedCountry.tld.length > 0
                      ? ` · ${selectedCountry.tld.join(', ')}`
                      : ''}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] shrink-0">
                    {t.countriesDemonymLabel}
                  </dt>
                  <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] text-right">
                    {selectedCountry.demonym || t.unavailable}
                  </dd>
                </div>

                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1.5 shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                    <span>{t.countriesTimezoneLabel}</span>
                  </dt>
                  <dd className="font-medium text-[#261633] dark:text-[#FDF2F4] tabular-nums text-right">
                    {selectedCountry.timezones.length > 0
                      ? selectedCountry.timezones.join(' · ')
                      : t.unavailable}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Seasons & Climate + Military & Defense (Zero nested cards) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {selectedCountry.seasons && (
                <section
                  className={`${
                    selectedCountry.military ? 'lg:col-span-7' : 'lg:col-span-12'
                  } rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
                        <CloudSun className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                        <span>{t.countriesSeasonsTitle}</span>
                      </h2>
                      <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                        {selectedCountry.seasons.climateZone} · {selectedCountry.seasons.hemisphere}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#261633]/90 dark:text-[#D6BEDC] leading-relaxed">
                    {selectedCountry.seasons.overview}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#ECCAD1] dark:border-[#513666] divide-y sm:divide-y-0 divide-[#ECCAD1] dark:divide-[#513666]">
                    {selectedCountry.seasons.seasons.map((season, idx) => (
                      <div
                        key={season.name}
                        className={`py-3.5 sm:px-3.5 space-y-1 ${
                          idx >= 2 ? 'sm:border-t border-[#ECCAD1] dark:border-[#513666]' : ''
                        } ${idx % 2 === 1 ? 'sm:border-l border-[#ECCAD1] dark:border-[#513666]' : 'sm:pl-0'}`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-bold text-[#261633] dark:text-[#FDF2F4]">
                            {season.name}
                          </span>
                          <span className="text-[11px] font-medium text-[#724E91] dark:text-[#74D3AE] tabular-nums">
                            {season.months}
                          </span>
                        </div>
                        <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] leading-relaxed">
                          {season.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {selectedCountry.military && (
                <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                      <span>{t.countriesMilitaryTitle}</span>
                    </h2>
                    <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5">
                      {selectedCountry.military.branchSummary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ECCAD1] dark:border-[#513666] space-y-2">
                    <p className="text-xs font-semibold text-[#261633] dark:text-[#FDF2F4]">
                      Service Branches
                    </p>
                    <ul className="space-y-1 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                      {selectedCountry.military.branches.map((branch) => (
                        <li key={branch} className="flex items-baseline gap-2">
                          <span aria-hidden="true" className="text-[#E54F6D]">·</span>
                          <span>{branch}</span>
                        </li>
                      ))}
                    </ul>
                    {selectedCountry.military.serviceType && (
                      <p className="text-[11px] font-medium text-[#724E91] dark:text-[#74D3AE] pt-1">
                        {selectedCountry.military.serviceType}
                      </p>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#261633]/90 dark:text-[#D6BEDC] leading-relaxed pt-3 border-t border-[#ECCAD1] dark:border-[#513666]">
                    {selectedCountry.military.defenseNote}
                  </p>
                </section>
              )}
            </div>

            {/* Famous Monuments & Popular Places as Editorial Hairline Lists */}
            {(selectedCountry.monuments?.length || selectedCountry.popularPlaces?.length) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {selectedCountry.monuments && selectedCountry.monuments.length > 0 && (
                  <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-3">
                    <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                      <span>{t.countriesMonumentsTitle}</span>
                    </h2>

                    <ul className="divide-y divide-[#ECCAD1]/80 dark:divide-[#513666]/80">
                      {selectedCountry.monuments.map((m) => (
                        <li key={m.name} className="py-3 first:pt-1 last:pb-0 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4]">
                              {m.name}
                            </h3>
                            {m.location && (
                              <span className="text-[11px] font-medium text-[#724E91] dark:text-[#74D3AE] shrink-0">
                                {m.location}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] leading-relaxed">
                            {m.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {selectedCountry.popularPlaces && selectedCountry.popularPlaces.length > 0 && (
                  <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-3">
                    <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                      <span>{t.countriesPopularPlacesTitle}</span>
                    </h2>

                    <ul className="divide-y divide-[#ECCAD1]/80 dark:divide-[#513666]/80">
                      {selectedCountry.popularPlaces.map((p) => (
                        <li key={p.name} className="py-3 first:pt-1 last:pb-0 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4]">
                              {p.name}
                            </h3>
                            {p.type && (
                              <span className="text-[11px] font-medium text-[#6A527A] dark:text-[#D6BEDC] shrink-0">
                                {p.type}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] leading-relaxed">
                            {p.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* States / Administrative Divisions & Capitals Directory (Clean Scannable Table) */}
            {selectedCountry.states && selectedCountry.states.length > 0 && (
              <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                      <span>{t.countriesStatesDirectoryTitle}</span>
                    </h2>
                    {selectedCountry.divisionLabel && (
                      <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-0.5 tabular-nums">
                        {selectedCountry.divisionLabel} · Showing {filteredStates.length} of{' '}
                        {selectedCountry.states.length} listed
                      </p>
                    )}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search
                      className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={stateQuery}
                      onChange={(e) => setStateQuery(e.target.value)}
                      placeholder={t.countriesStatesSearchPlaceholder}
                      className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-xs text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
                    />
                    {stateQuery && (
                      <button
                        type="button"
                        onClick={() => setStateQuery('')}
                        aria-label={t.clearSearch}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto border border-[#ECCAD1] dark:border-[#513666] rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-[#FAE3E3] dark:bg-[#39244A] text-[#261633] dark:text-[#FDF2F4] text-xs font-semibold">
                      <tr>
                        <th className="py-2.5 px-4 border-b border-[#ECCAD1] dark:border-[#513666]">
                          Division / State
                        </th>
                        <th className="py-2.5 px-4 border-b border-[#ECCAD1] dark:border-[#513666]">
                          {t.countriesCapitalLabel}
                        </th>
                        <th className="py-2.5 px-4 border-b border-[#ECCAD1] dark:border-[#513666] text-right">
                          Type
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECCAD1]/75 dark:divide-[#513666]/75">
                      {filteredStates.map((st) => (
                        <tr
                          key={`${st.name}-${st.capital}`}
                          className="hover:bg-[#FDF5F6] dark:hover:bg-[#1D1226]/55 transition-colors"
                        >
                          <td className="py-2.5 px-4 font-semibold text-[#261633] dark:text-[#FDF2F4]">
                            {st.name}
                          </td>
                          <td className="py-2.5 px-4 text-[#6A527A] dark:text-[#D6BEDC]">
                            {st.capital}
                          </td>
                          <td className="py-2.5 px-4 text-right text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                            {st.kind || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Neighbouring Countries & Attribution */}
            <footer className="pt-2 space-y-3 border-t border-[#ECCAD1] dark:border-[#513666]">
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
                  {t.countriesBordersLabel}
                </h2>
                {selectedCountry.borders.length === 0 ? (
                  <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                    Island or territory with no land border records.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedCountry.borders.map((b) => (
                      <button
                        key={b.alpha3Code}
                        type="button"
                        onClick={() => void openCountryDetail(b.alpha3Code)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
                      >
                        {b.flagPng && (
                          <img
                            src={b.flagPng}
                            alt=""
                            className="w-4 h-3 object-cover rounded-sm"
                          />
                        )}
                        <span>{b.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                {selectedCountry.providerName}
              </p>
            </footer>
          </div>
        )}
      </div>
    );
  }

  const renderCountryCard = (c: CountrySummary) => {
    const isFav = favCodes.includes(c.alpha3Code);
    return (
      <div
        key={c.alpha3Code}
        className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D]/80 p-4 flex flex-col justify-between gap-3 transition-colors"
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => void openCountryDetail(c.alpha3Code)}
            className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
          >
            {c.flagPng ? (
              <img
                src={c.flagPng}
                alt={`${c.name} flag`}
                loading="lazy"
                className="w-11 h-7 object-cover rounded border border-[#ECCAD1] dark:border-[#513666] shrink-0 mt-0.5"
              />
            ) : (
              <span className="w-11 h-7 rounded bg-[#FDF5F6] dark:bg-[#1D1226] shrink-0" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4] truncate">
                {c.name}
              </h3>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] truncate mt-0.5">
                {c.capital || t.unavailable} · {c.region}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleToggleFav(c.alpha3Code)}
            aria-label={`${isFav ? t.removeFromFavourites : t.addToFavourites}: ${c.name}`}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] cursor-pointer shrink-0"
          >
            <Star
              className={`w-4 h-4 ${
                isFav ? 'text-[#F8C630] fill-[#F8C630]' : 'text-[#6A527A] dark:text-[#D6BEDC]'
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void openCountryDetail(c.alpha3Code)}
          className="text-left text-[11px] text-[#6A527A] dark:text-[#D6BEDC] tabular-nums pt-2 border-t border-[#ECCAD1]/70 dark:border-[#513666]/70 flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="truncate">
            {c.currencies[0]
              ? `${c.currencies[0].code} (${c.currencies[0].symbol || c.currencies[0].name})`
              : c.alpha3Code}
          </span>
          <span className="shrink-0 font-medium text-[#261633] dark:text-[#FDF2F4]">
            {typeof c.population === 'number' ? formatNumber(c.population) : c.alpha2Code}
          </span>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Editorial Directory Header Directly on Canvas */}
      <header className="space-y-4 border-b border-[#ECCAD1] dark:border-[#513666] pb-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4]">
              {t.countriesTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1">
              {t.countriesSubtitle}
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onBlur={() => {
                if (query.trim().length >= 2) {
                  storageService.addCountryRecentSearch(query.trim());
                }
              }}
              placeholder={t.countriesSearchPlaceholder}
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Clean Underline Continent Navigation Strip */}
        <nav aria-label="Filter by continent" className="flex items-center gap-5 overflow-x-auto -mb-4 pb-0">
          <button
            type="button"
            onClick={() => setSelectedContinent('ALL')}
            className={`pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              selectedContinent === 'ALL'
                ? 'border-[#E54F6D] text-[#261633] dark:text-[#FDF2F4]'
                : 'border-transparent text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
            }`}
          >
            {t.countriesContinentAll}
          </button>
          {(directory?.continents ?? []).map((cont) => (
            <button
              key={cont}
              type="button"
              onClick={() => setSelectedContinent(cont)}
              className={`pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                selectedContinent === cont
                  ? 'border-[#E54F6D] text-[#261633] dark:text-[#FDF2F4]'
                  : 'border-transparent text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              {cont}
            </button>
          ))}
        </nav>
      </header>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 p-4 flex items-center justify-between gap-3 text-sm text-rose-700 dark:text-rose-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadDirectory()}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 font-semibold text-xs cursor-pointer"
          >
            {t.retryButton}
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          {savedCountries.length > 0 && !query && selectedContinent === 'ALL' && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.countriesFavouritesTitle} ({savedCountries.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {savedCountries.map(renderCountryCard)}
              </div>
            </section>
          )}

          {!query && selectedContinent === 'ALL' && popularCountries.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.countriesPopularTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {popularCountries.map(renderCountryCard)}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#261633] dark:text-[#FDF2F4]">
                {t.countriesAllTitle} ({filteredCountries.length})
              </h2>
              {directory && (
                <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                  {directory.providerName}
                </span>
              )}
            </div>

            {filteredCountries.length === 0 ? (
              <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-6 text-center text-sm text-[#6A527A] dark:text-[#D6BEDC]">
                {t.countriesNoResults}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {filteredCountries.map(renderCountryCard)}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
