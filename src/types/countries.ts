export interface CountryCurrencyInfo {
  code: string;
  name: string;
  symbol?: string;
}

export interface CountrySummary {
  alpha2Code: string;
  alpha3Code: string;
  name: string;
  nativeName?: string;
  capital?: string;
  region: string;
  subregion?: string;
  population?: number;
  area?: number;
  flagSvg?: string;
  flagPng?: string;
  currencies: CountryCurrencyInfo[];
  languages: string[];
  callingCodes: string[];
  timezones: string[];
  popular?: boolean;
}

export interface CountryBorderLink {
  alpha3Code: string;
  name: string;
  flagPng?: string;
}

export interface CountryPopulationFreshness {
  value: number;
  year: string;
  source: string;
  lastUpdated?: string;
}

export interface CountryMonument {
  name: string;
  location?: string;
  note: string;
}

export interface CountryPopularPlace {
  name: string;
  type?: string;
  note: string;
}

export interface CountryStateDivision {
  name: string;
  capital: string;
  kind?: string;
}

export interface CountryMilitaryInfo {
  branchSummary: string;
  branches: string[];
  serviceType?: string;
  defenseNote: string;
}

export interface CountrySeasonItem {
  name: string;
  months: string;
  summary: string;
}

export interface CountrySeasonsInfo {
  climateZone: string;
  hemisphere: string;
  overview: string;
  seasons: CountrySeasonItem[];
}

export interface CountryNationalSymbols {
  anthem?: string;
  animal?: string;
  bird?: string;
  flower?: string;
  emblem?: string;
}

export interface CountryDetail extends CountrySummary {
  continent: string;
  overview?: string;
  latlng?: [number, number];
  osmUrl?: string;
  borders: CountryBorderLink[];
  populationFreshness?: CountryPopulationFreshness;
  tld?: string[];
  demonym?: string;
  governmentType?: string;
  drivingSide?: string;
  totalStatesCount?: number;
  divisionLabel?: string;
  states?: CountryStateDivision[];
  monuments?: CountryMonument[];
  popularPlaces?: CountryPopularPlace[];
  military?: CountryMilitaryInfo;
  seasons?: CountrySeasonsInfo;
  nationalSymbols?: CountryNationalSymbols;
  providerName: string;
  fetchedAt: string;
}

export interface CountriesResponse {
  countries: CountrySummary[];
  continents: string[];
  providerName: string;
  fetchedAt: string;
  total: number;
}
