import type {
  CountriesResponse,
  CountryBorderLink,
  CountryCurrencyInfo,
  CountryDetail,
  CountryPopulationFreshness,
  CountrySummary,
} from '../src/types/countries.ts';
import {
  deriveSeasonsFromLatitude,
  getCuratedCountryEnrichment,
} from './countryEnrichment.ts';

interface RawApiCountry {
  name?: string;
  nativeName?: string;
  alpha2Code?: string;
  alpha3Code?: string;
  capital?: string;
  region?: string;
  subregion?: string;
  population?: number;
  area?: number;
  latlng?: number[];
  callingCodes?: string[];
  timezones?: string[];
  borders?: string[];
  topLevelDomain?: string[];
  demonym?: string;
  currencies?: Array<{ code?: string; name?: string; symbol?: string }>;
  languages?: Array<{ name?: string; nativeName?: string }>;
  flags?: { svg?: string; png?: string };
  flag?: string;
  maps?: { openStreetMaps?: string };
}

interface InternalCountriesStore {
  rawByAlpha3: Map<string, RawApiCountry>;
  summaries: CountrySummary[];
  continents: string[];
  fetchedAt: string;
  expiresAt: number;
}

const COUNTRIES_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const POPULATION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const WIKI_SUMMARY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const POPULAR_ALPHA2 = new Set([
  'IN',
  'US',
  'GB',
  'JP',
  'DE',
  'FR',
  'AU',
  'CA',
  'AE',
  'SG',
  'BR',
  'KR',
]);

let cachedStore: InternalCountriesStore | null = null;
const worldBankPopCache = new Map<
  string,
  { data: CountryPopulationFreshness | null; expiresAt: number }
>();
const wikiSummaryCache = new Map<string, { overview: string | null; expiresAt: number }>();

function toSummary(raw: RawApiCountry): CountrySummary | null {
  const alpha2Code = typeof raw.alpha2Code === 'string' ? raw.alpha2Code.toUpperCase() : '';
  const alpha3Code = typeof raw.alpha3Code === 'string' ? raw.alpha3Code.toUpperCase() : '';
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';

  if (!alpha2Code || !alpha3Code || !name) return null;

  const currencies: CountryCurrencyInfo[] = Array.isArray(raw.currencies)
    ? raw.currencies
        .filter((c) => c && (c.code || c.name))
        .map((c) => ({
          code: String(c.code || '').trim(),
          name: String(c.name || c.code || '').trim(),
          symbol: c.symbol ? String(c.symbol).trim() : undefined,
        }))
        .filter((c) => c.code.length > 0 || c.name.length > 0)
    : [];

  const languages = Array.isArray(raw.languages)
    ? raw.languages
        .map((l) => (typeof l?.name === 'string' ? l.name.trim() : ''))
        .filter(Boolean)
    : [];

  const callingCodes = Array.isArray(raw.callingCodes)
    ? raw.callingCodes.map((c) => `+${String(c).replace(/^\+/, '').trim()}`).filter((c) => c.length > 1)
    : [];

  const timezones = Array.isArray(raw.timezones)
    ? raw.timezones.map((tz) => String(tz).trim()).filter(Boolean)
    : [];

  return {
    alpha2Code,
    alpha3Code,
    name,
    nativeName: typeof raw.nativeName === 'string' ? raw.nativeName.trim() : undefined,
    capital: typeof raw.capital === 'string' && raw.capital.trim() ? raw.capital.trim() : undefined,
    region: typeof raw.region === 'string' && raw.region.trim() ? raw.region.trim() : 'Other',
    subregion:
      typeof raw.subregion === 'string' && raw.subregion.trim() ? raw.subregion.trim() : undefined,
    population:
      typeof raw.population === 'number' && Number.isFinite(raw.population)
        ? raw.population
        : undefined,
    area: typeof raw.area === 'number' && Number.isFinite(raw.area) ? raw.area : undefined,
    flagSvg: raw.flags?.svg || raw.flag,
    flagPng: raw.flags?.png || raw.flags?.svg || raw.flag,
    currencies,
    languages,
    callingCodes,
    timezones,
    popular: POPULAR_ALPHA2.has(alpha2Code),
  };
}

async function ensureCountriesLoaded(): Promise<InternalCountriesStore> {
  const now = Date.now();
  if (cachedStore && cachedStore.expiresAt > now) {
    return cachedStore;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const response = await fetch('https://www.apicountries.com/countries', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Countries provider returned HTTP ${response.status}`);
    }

    const rawList = (await response.json()) as RawApiCountry[];
    if (!Array.isArray(rawList) || rawList.length === 0) {
      throw new Error('Countries provider returned an empty directory.');
    }

    const rawByAlpha3 = new Map<string, RawApiCountry>();
    const summaries: CountrySummary[] = [];
    const continentSet = new Set<string>();

    for (const raw of rawList) {
      const summary = toSummary(raw);
      if (!summary) continue;
      rawByAlpha3.set(summary.alpha3Code, raw);
      summaries.push(summary);
      if (summary.region) {
        continentSet.add(summary.region);
      }
    }

    summaries.sort((a, b) => a.name.localeCompare(b.name));

    cachedStore = {
      rawByAlpha3,
      summaries,
      continents: Array.from(continentSet).sort((a, b) => a.localeCompare(b)),
      fetchedAt: new Date().toISOString(),
      expiresAt: now + COUNTRIES_TTL_MS,
    };

    return cachedStore;
  } catch (err) {
    if (cachedStore) {
      return cachedStore;
    }
    throw err;
  }
}

async function fetchWorldBankPopulation(alpha3Code: string): Promise<CountryPopulationFreshness | null> {
  const now = Date.now();
  const cached = worldBankPopCache.get(alpha3Code);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://api.worldbank.org/v2/country/${encodeURIComponent(
      alpha3Code
    )}/indicator/SP.POP.TOTL?format=json&mrv=1`;
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (!response.ok) {
      worldBankPopCache.set(alpha3Code, { data: null, expiresAt: now + POPULATION_TTL_MS });
      return null;
    }

    const payload = (await response.json()) as [
      { lastupdated?: string }?,
      Array<{ value?: number | null; date?: string }>?,
    ];

    const meta = Array.isArray(payload) ? payload[0] : undefined;
    const rows = Array.isArray(payload) ? payload[1] : undefined;
    const first = Array.isArray(rows) ? rows[0] : undefined;

    if (first && typeof first.value === 'number' && Number.isFinite(first.value) && first.date) {
      const result: CountryPopulationFreshness = {
        value: first.value,
        year: String(first.date),
        source: 'World Bank Open Data (SP.POP.TOTL)',
        lastUpdated: meta?.lastupdated ? String(meta.lastupdated) : undefined,
      };
      worldBankPopCache.set(alpha3Code, { data: result, expiresAt: now + POPULATION_TTL_MS });
      return result;
    }

    worldBankPopCache.set(alpha3Code, { data: null, expiresAt: now + POPULATION_TTL_MS });
    return null;
  } catch {
    return null;
  }
}

async function fetchWikipediaSummary(countryName: string): Promise<string | null> {
  const key = countryName.toLowerCase();
  const now = Date.now();
  const cached = wikiSummaryCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.overview;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const titleSlug = encodeURIComponent(countryName.replace(/\s+/g, '_'));
    const response = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${titleSlug}`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'LifeHubDashboard/1.1 (country-summary)',
        },
      }
    );
    clearTimeout(timer);

    if (!response.ok) {
      wikiSummaryCache.set(key, { overview: null, expiresAt: now + WIKI_SUMMARY_TTL_MS });
      return null;
    }

    const data = (await response.json()) as { extract?: string; type?: string };
    const extract =
      data.type !== 'disambiguation' && typeof data.extract === 'string' && data.extract.trim().length > 20
        ? data.extract.trim()
        : null;

    wikiSummaryCache.set(key, { overview: extract, expiresAt: now + WIKI_SUMMARY_TTL_MS });
    return extract;
  } catch {
    return null;
  }
}

export async function getAllCountries(): Promise<CountriesResponse> {
  const store = await ensureCountriesLoaded();
  return {
    countries: store.summaries,
    continents: store.continents,
    providerName: 'API Countries + World Bank Open Data',
    fetchedAt: store.fetchedAt,
    total: store.summaries.length,
  };
}

export async function getCountryDetail(codeRaw: string): Promise<CountryDetail | null> {
  const code = codeRaw.trim().toUpperCase();
  if (!/^[A-Z]{2,3}$/.test(code)) {
    return null;
  }

  const store = await ensureCountriesLoaded();
  const matchedSummary =
    store.summaries.find((c) => c.alpha3Code === code || c.alpha2Code === code) ?? null;

  if (!matchedSummary) return null;

  const raw = store.rawByAlpha3.get(matchedSummary.alpha3Code);
  if (!raw) return null;

  const latlng =
    Array.isArray(raw.latlng) &&
    raw.latlng.length >= 2 &&
    typeof raw.latlng[0] === 'number' &&
    typeof raw.latlng[1] === 'number'
      ? ([raw.latlng[0], raw.latlng[1]] as [number, number])
      : undefined;

  const osmUrl =
    raw.maps?.openStreetMaps ||
    (latlng
      ? `https://www.openstreetmap.org/?mlat=${latlng[0]}&mlon=${latlng[1]}#map=5/${latlng[0]}/${latlng[1]}`
      : undefined);

  const borders: CountryBorderLink[] = Array.isArray(raw.borders)
    ? raw.borders
        .map((borderCode): CountryBorderLink | null => {
          const clean = String(borderCode).toUpperCase().trim();
          const neighbour = store.summaries.find((c) => c.alpha3Code === clean);
          if (!neighbour) return null;
          return {
            alpha3Code: neighbour.alpha3Code,
            name: neighbour.name,
            flagPng: neighbour.flagPng,
          };
        })
        .filter((item): item is CountryBorderLink => item !== null)
    : [];

  const [wbPop, wikiOverview] = await Promise.all([
    fetchWorldBankPopulation(matchedSummary.alpha3Code),
    fetchWikipediaSummary(matchedSummary.name),
  ]);

  const curated = getCuratedCountryEnrichment(matchedSummary.alpha3Code);
  const seasons = curated?.seasons ?? deriveSeasonsFromLatitude(latlng?.[0], matchedSummary.region);

  const tld = Array.isArray(raw.topLevelDomain)
    ? raw.topLevelDomain.map((item) => String(item).trim()).filter(Boolean)
    : undefined;

  return {
    ...matchedSummary,
    continent: matchedSummary.region,
    overview: wikiOverview ?? undefined,
    population: wbPop?.value ?? matchedSummary.population,
    latlng,
    osmUrl,
    borders,
    tld: tld && tld.length > 0 ? tld : undefined,
    demonym: typeof raw.demonym === 'string' && raw.demonym.trim() ? raw.demonym.trim() : undefined,
    governmentType: curated?.governmentType,
    drivingSide: curated?.drivingSide,
    totalStatesCount: curated?.totalStatesCount,
    divisionLabel: curated?.divisionLabel,
    states: curated?.states,
    monuments: curated?.monuments,
    popularPlaces: curated?.popularPlaces,
    military: curated?.military,
    seasons,
    nationalSymbols: curated?.nationalSymbols,
    populationFreshness:
      wbPop ??
      (typeof matchedSummary.population === 'number'
        ? {
            value: matchedSummary.population,
            year: 'Reference dataset',
            source: 'API Countries',
          }
        : undefined),
    providerName: wikiOverview
      ? 'API Countries · World Bank Open Data · Wikipedia Summary'
      : 'API Countries + World Bank Open Data',
    fetchedAt: new Date().toISOString(),
  };
}
