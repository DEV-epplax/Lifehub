import type { LanguageCode } from '../types/app';

export interface TranslationDictionary {
  appName: string;
  comingSoon: string;
  integrationPending: string;
  // Navigation
  navWeather: string;
  navNews: string;
  navCurrency: string;
  navCountries: string;
  navMovies: string;
  navSettings: string;
  navWeatherShort: string;
  navNewsShort: string;
  navCurrencyShort: string;
  navCountriesShort: string;
  navMoviesShort: string;
  navSettingsShort: string;
  collapseSidebar: string;
  expandSidebar: string;
  // Header & Search
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  useCurrentLocation: string;
  detectingLocation: string;
  recentSearches: string;
  favouritesQuickPick: string;
  noSearchResults: string;
  noSearchResultsHint: string;
  searchError: string;
  searchingCities: string;
  switchToLight: string;
  switchToDark: string;
  openSettings: string;
  languageLabel: string;
  // Current Weather
  currentWeatherTitle: string;
  weatherSummaryLabel: string;
  feelsLike: string;
  localTime: string;
  liveTime: string;
  openFullScreenClock: string;
  fullScreenClockTitle: string;
  pauseClock: string;
  resumeClock: string;
  pausedStatus: string;
  liveStatus: string;
  closeModal: string;
  yourTimeLabel: string;
  cityTimeLabel: string;
  timezoneLabel: string;
  weekDayStatsLabel: string;
  refreshWeather: string;
  refreshing: string;
  lastUpdated: string;
  cachedDataNotice: string;
  staleDataNotice: string;
  offlineCachedNotice: string;
  addToFavourites: string;
  removeFromFavourites: string;
  attributionText: string;
  unavailable: string;
  // Hourly Forecast
  hourlyForecastTitle: string;
  next24Hours: string;
  nowLabel: string;
  chartTemperature: string;
  chartRain: string;
  chartWind: string;
  chartUv: string;
  trendGraphTitle: string;
  // Weather Details
  weatherDetailsTitle: string;
  humidity: string;
  humidityComfortable: string;
  humidityDry: string;
  humidityHigh: string;
  wind: string;
  uvIndex: string;
  uvMaxToday: string;
  airQuality: string;
  usAqiLabel: string;
  europeanAqiLabel: string;
  aqiModelNote: string;
  pm25Label: string;
  pm10Label: string;
  aqiUnavailable: string;
  // UV Categories
  uvLow: string;
  uvModerate: string;
  uvHigh: string;
  uvVeryHigh: string;
  uvExtreme: string;
  // AQI Categories
  aqiGood: string;
  aqiFair: string;
  aqiModerate: string;
  aqiPoor: string;
  aqiVeryPoor: string;
  aqiHazardous: string;
  // Rain & Sun
  rainAndSunTitle: string;
  rainProbability: string;
  rainProbabilitySubtitle: string;
  precipitationToday: string;
  currentPrecipitation: string;
  sunriseSunset: string;
  sunrise: string;
  sunset: string;
  daylightDuration: string;
  cityTimezoneLabel: string;
  // 7-Day Forecast
  sevenDayForecastTitle: string;
  todayLabel: string;
  tomorrowLabel: string;
  lowLabel: string;
  highLabel: string;
  // Weather Alerts & Favourites
  weatherAlertsTitle: string;
  imdAlertsTitle: string;
  imdPendingBadge: string;
  imdPendingBody: string;
  imdSeverityLevelsLabel: string;
  severityYellow: string;
  severityOrange: string;
  severityRed: string;
  imdReferenceLabel: string;
  favouriteCitiesTitle: string;
  saveCurrentCity: string;
  savedCityBadge: string;
  noFavouritesTitle: string;
  noFavouritesHint: string;
  removeCity: string;
  switchToCity: string;
  // Empty & Error states
  welcomeEmptyTitle: string;
  welcomeEmptyBody: string;
  popularCitiesLabel: string;
  focusSearchButton: string;
  retryButton: string;
  errorOfflineTitle: string;
  errorOfflineBody: string;
  errorNetworkTitle: string;
  errorNetworkBody: string;
  errorRateLimitTitle: string;
  errorRateLimitBody: string;
  errorTimeoutTitle: string;
  errorTimeoutBody: string;
  errorGenericTitle: string;
  errorGenericBody: string;
  locationDeniedNotice: string;
  locationUnavailableNotice: string;
  locationUnsupportedNotice: string;
  defaultCityNotice: string;
  defaultCitySearchCta: string;
  // Settings
  settingsTitle: string;
  settingsSubtitle: string;
  settingsAutoSaved: string;
  settingsJustSaved: string;
  settingsLivePreview: string;
  settingsAppearanceTitle: string;
  settingsAppearanceDesc: string;
  themeDark: string;
  themeDarkDesc: string;
  themeLight: string;
  themeLightDesc: string;
  settingsLanguageTitle: string;
  settingsLanguageDesc: string;
  langEnglish: string;
  langHindi: string;
  settingsWeatherPrefsTitle: string;
  settingsWeatherPrefsDesc: string;
  unitTemperature: string;
  unitWindSpeed: string;
  unitRainfall: string;
  unitClock: string;
  unitClock12: string;
  unitClock24: string;
  unitAqiScale: string;
  settingsLocationTitle: string;
  settingsLocationDesc: string;
  locationPermissionStatus: string;
  permGranted: string;
  permDenied: string;
  permPrompt: string;
  permUnknown: string;
  autoLocationOnStartup: string;
  autoLocationOnStartupDesc: string;
  detectLocationNow: string;
  settingsFavouritesTitle: string;
  settingsFavouritesDesc: string;
  settingsDataPrivacyTitle: string;
  settingsDataPrivacyDesc: string;
  storageFavouritesCount: string;
  storageRecentCount: string;
  storageCacheCount: string;
  clearRecentSearches: string;
  clearWeatherCache: string;
  resetAllPreferences: string;
  clearedConfirmation: string;
  settingsAboutTitle: string;
  aboutDescription: string;
  aboutVersionLabel: string;
  aboutVersionValue: string;
  aboutProviderLabel: string;
  aboutProviderValue: string;
  aboutAqiNoteLabel: string;
  aboutAqiNoteValue: string;
  aboutAlertsNoteLabel: string;
  aboutAlertsNoteValue: string;
  // Wind compass
  compassN: string;
  compassNE: string;
  compassE: string;
  compassSE: string;
  compassS: string;
  compassSW: string;
  compassW: string;
  compassNW: string;
  // WMO Weather Conditions
  wmo0: string;
  wmo1: string;
  wmo2: string;
  wmo3: string;
  wmo45: string;
  wmo48: string;
  wmo51: string;
  wmo53: string;
  wmo55: string;
  wmo56: string;
  wmo57: string;
  wmo61: string;
  wmo63: string;
  wmo65: string;
  wmo66: string;
  wmo67: string;
  wmo71: string;
  wmo73: string;
  wmo75: string;
  wmo77: string;
  wmo80: string;
  wmo81: string;
  wmo82: string;
  wmo85: string;
  wmo86: string;
  wmo95: string;
  wmo96: string;
  wmo99: string;
  wmoUnknown: string;
  // News & Live TV Module
  newsSearchPlaceholder: string;
  newsSearchButton: string;
  newsRecentSearches: string;
  newsClearHistory: string;
  newsCatLocal: string;
  newsCatLiveTv: string;
  newsCatBreaking: string;
  newsCatState: string;
  newsCatCountry: string;
  newsCatInternational: string;
  newsCatPolitics: string;
  newsCatSports: string;
  newsCatTrending: string;
  newsCatMore: string;
  newsCatBusiness: string;
  newsCatTechnology: string;
  newsCatScience: string;
  newsCatHealth: string;
  newsCatEntertainment: string;
  newsCatEducation: string;
  newsCatWeather: string;
  newsCatEnvironment: string;
  newsLocalTitle: string;
  newsBreakingTitle: string;
  newsTopHeadlinesTitle: string;
  newsTrendingTitle: string;
  newsLatestTitle: string;
  newsLiveNewsSectionTitle: string;
  newsExploreAllLiveChannels: string;
  newsLoadMore: string;
  newsLoadingMore: string;
  newsEndOfFeed: string;
  newsRetryPage: string;
  newsPullToRefresh: string;
  newsWatchOnYouTube: string;
  newsSummaryBadge: string;
  newsFullContentBadge: string;
  newsFavCategories: string;
  newsSyncedWithWeather: string;
  newsNoResultsTitle: string;
  newsNoResultsBody: string;
  newsBackToHome: string;
  newsBackToFeed: string;
  newsCategoryBrowserTitle: string;
  newsCategoryBrowserSubtitle: string;
  newsCategorySearchPlaceholder: string;
  newsFutureCategoriesNote: string;
  newsReadAtPublisher: string;
  newsRelatedStories: string;
  newsPublishedLabel: string;
  newsSourceLabel: string;
  newsMissingBodyNotice: string;
  newsLiveTvTitle: string;
  newsLiveTvSubtitle: string;
  newsChannelsTab: string;
  newsPlaylistsTab: string;
  newsWatchedTab: string;
  newsChannelSearchPlaceholder: string;
  newsClearFilters: string;
  newsFilterAll: string;
  newsFilterIndia: string;
  newsFilterNational: string;
  newsFilterRegional: string;
  newsFilterState: string;
  newsFilterInternational: string;
  newsFilterLiveNow: string;
  newsFilterPublic: string;
  newsFilterPrivate: string;
  newsVerifyStatus: string;
  newsVerifyingStatus: string;
  newsLastCheckedLabel: string;
  newsPlayChannel: string;
  newsOpenOfficialSite: string;
  newsRightsPendingNotice: string;
  newsEmbedDisabledNotice: string;
  newsPlaylistImportTitle: string;
  newsPlaylistImportDesc: string;
  newsPlaylistNamePlaceholder: string;
  newsPlaylistUrlPlaceholder: string;
  newsPlaylistUploadBtn: string;
  newsPlaylistImportUrlBtn: string;
  newsPlaylistAuthConfirm: string;
  newsPlaylistSearchPlaceholder: string;
  newsPlaylistEmptyTitle: string;
  newsPlaylistEmptyBody: string;
  liveTvComplaintBtn: string;
  // Currency Module
  currencyTitle: string;
  currencySubtitle: string;
  currencyAmountLabel: string;
  currencyFromLabel: string;
  currencyToLabel: string;
  currencySwapBtn: string;
  currencyClearBtn: string;
  currencySaveConversionBtn: string;
  currencySearchPlaceholder: string;
  currencyPopularPairsTitle: string;
  currencyDirectoryTitle: string;
  currencyRecentTitle: string;
  currencyClearRecent: string;
  currencyReferenceRateNote: string;
  currencyTrendTitle: string;
  currencyProviderAttr: string;
  currencyStaleNotice: string;
  currencyQuickAmountsLabel: string;
  currencyPopularCurrenciesLabel: string;
  currencySelectCurrencyTitle: string;
  currencyTargetAmountLabel: string;
  currencyMultiCompareTitle: string;
  // Explore Countries Module
  countriesTitle: string;
  countriesSubtitle: string;
  countriesSearchPlaceholder: string;
  countriesPopularTitle: string;
  countriesFavouritesTitle: string;
  countriesAllTitle: string;
  countriesContinentAll: string;
  countriesCapitalLabel: string;
  countriesContinentLabel: string;
  countriesStatesCountLabel: string;
  countriesStatesDirectoryTitle: string;
  countriesStatesSearchPlaceholder: string;
  countriesMonumentsTitle: string;
  countriesPopularPlacesTitle: string;
  countriesMilitaryTitle: string;
  countriesSeasonsTitle: string;
  countriesOverviewTitle: string;
  countriesGovernmentLabel: string;
  countriesDrivingSideLabel: string;
  countriesTldLabel: string;
  countriesDemonymLabel: string;
  countriesSymbolsLabel: string;
  countriesPopulationLabel: string;
  countriesAreaLabel: string;
  countriesCurrencyLabel: string;
  countriesLanguageLabel: string;
  countriesCallingCodeLabel: string;
  countriesTimezoneLabel: string;
  countriesBordersLabel: string;
  countriesOpenMapLabel: string;
  countriesBackToList: string;
  countriesNoResults: string;
  // Movies Module
  moviesTitle: string;
  moviesSubtitle: string;
  moviesSearchPlaceholder: string;
  moviesTabFeatured: string;
  moviesTabTrending: string;
  moviesTabPopular: string;
  moviesTabTopRated: string;
  moviesTabFavourites: string;
  moviesSortRank: string;
  moviesSortYear: string;
  moviesSortTitle: string;
  moviesLanguageFilterLabel: string;
  moviesLanguageLabel: string;
  moviesDubbedLabel: string;
  moviesDubbedNote: string;
  moviesWhereToWatchTitle: string;
  moviesWhereToWatchNote: string;
  moviesWatchTrailer: string;
  moviesCloseTrailer: string;
  moviesOfficialLink: string;
  moviesRuntimeLabel: string;
  moviesDirectorLabel: string;
  moviesCountryLabel: string;
  moviesAdvisoryLabel: string;
  moviesReleaseLabel: string;
  moviesRecentlyViewed: string;
  moviesNoResults: string;
  moviesDiscoveryNote: string;
  // Grievance Module (Email-Only)
  grievanceTitle: string;
  grievanceSubtitle: string;
  grievancePrivacyBadge: string;
  grievanceFullNameLabel: string;
  grievanceFullNamePlaceholder: string;
  grievanceEmailLabel: string;
  grievanceEmailPlaceholder: string;
  grievanceCategoryLabel: string;
  grievanceSubjectLabel: string;
  grievanceSubjectPlaceholder: string;
  grievanceDetailsLabel: string;
  grievanceDetailsPlaceholder: string;
  grievanceSubmitBtn: string;
  grievanceSubmittingBtn: string;
  grievanceSuccessTitle: string;
  grievancePartialTitle: string;
  grievanceReferenceLabel: string;
  grievanceYourEmailLabel: string;
  grievanceConfirmationStatusLabel: string;
  grievanceDeliveredLabel: string;
  grievancePendingLabel: string;
  grievanceNewBtn: string;
  grievanceClearFormBtn: string;
  // Additional Settings v1.1 labels
  storageSavedCountriesCount: string;
  storageSavedMoviesCount: string;
  storageConversionsCount: string;
  clearCountriesData: string;
  clearMoviesData: string;
  clearConversionsData: string;
  settingsGrievanceTitle: string;
  settingsGrievanceDesc: string;
  settingsOpenGrievanceBtn: string;
}

export const translations: Record<LanguageCode, TranslationDictionary> = {
  en: {
    appName: 'LifeHub',
    comingSoon: 'Coming Soon',
    integrationPending: 'Integration Pending',
    navWeather: 'Weather',
    navNews: 'News',
    navCurrency: 'Currency',
    navCountries: 'Explore Countries',
    navMovies: 'Movies',
    navSettings: 'Settings',
    navWeatherShort: 'Weather',
    navNewsShort: 'News',
    navCurrencyShort: 'Currency',
    navCountriesShort: 'Countries',
    navMoviesShort: 'Movies',
    navSettingsShort: 'Settings',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    searchPlaceholder: 'Search city (e.g. New Delhi, Mumbai, London)...',
    searchLabel: 'Search city',
    clearSearch: 'Clear search',
    useCurrentLocation: 'Use current location',
    detectingLocation: 'Locating...',
    recentSearches: 'Recent Searches',
    favouritesQuickPick: 'Saved Favourites',
    noSearchResults: 'No matching cities found',
    noSearchResultsHint: 'Try another spelling or include the country name.',
    searchError: 'Could not search cities right now. Please try again.',
    searchingCities: 'Searching cities...',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
    openSettings: 'Open settings',
    languageLabel: 'Language',
    currentWeatherTitle: 'Current Weather',
    weatherSummaryLabel: 'Weather Summary',
    feelsLike: 'Feels like',
    localTime: 'Local time',
    liveTime: 'Current live time',
    openFullScreenClock: 'Open full-screen live clock',
    fullScreenClockTitle: 'Live Clock',
    pauseClock: 'Pause',
    resumeClock: 'Resume',
    pausedStatus: 'Paused',
    liveStatus: 'Live',
    closeModal: 'Close',
    yourTimeLabel: 'Your Time',
    cityTimeLabel: 'City Time',
    timezoneLabel: 'Timezone',
    weekDayStatsLabel: 'Calendar',
    refreshWeather: 'Refresh',
    refreshing: 'Refreshing...',
    lastUpdated: 'Last updated',
    cachedDataNotice: 'Showing cached data',
    staleDataNotice: 'Cached data may be outdated',
    offlineCachedNotice: 'Offline mode — showing last saved weather',
    addToFavourites: 'Save to favourites',
    removeFromFavourites: 'Remove from favourites',
    attributionText: 'Weather data by Open-Meteo',
    unavailable: 'Unavailable',
    hourlyForecastTitle: 'Hourly Forecast',
    next24Hours: 'Next 24 hours',
    nowLabel: 'Now',
    chartTemperature: 'Temp',
    chartRain: 'Rain %',
    chartWind: 'Wind',
    chartUv: 'UV',
    trendGraphTitle: '7-Day Temperature Trend',
    weatherDetailsTitle: 'Weather Details',
    humidity: 'Humidity',
    humidityComfortable: 'Comfortable',
    humidityDry: 'Dry air',
    humidityHigh: 'High moisture',
    wind: 'Wind',
    uvIndex: 'UV Index',
    uvMaxToday: 'Daily max',
    airQuality: 'Air Quality',
    usAqiLabel: 'US AQI (Model-based)',
    europeanAqiLabel: 'European AQI (Model-based)',
    aqiModelNote:
      'Open-Meteo AQI is model-based and not a direct reading from an official CPCB monitoring station.',
    pm25Label: 'PM2.5',
    pm10Label: 'PM10',
    aqiUnavailable: 'Air quality data unavailable',
    uvLow: 'Low',
    uvModerate: 'Moderate',
    uvHigh: 'High',
    uvVeryHigh: 'Very High',
    uvExtreme: 'Extreme',
    aqiGood: 'Good',
    aqiFair: 'Fair',
    aqiModerate: 'Moderate',
    aqiPoor: 'Poor',
    aqiVeryPoor: 'Very Poor',
    aqiHazardous: 'Hazardous',
    rainAndSunTitle: 'Rain Probability & Sunrise / Sunset',
    rainProbability: 'Rain Probability',
    rainProbabilitySubtitle: 'Chance of precipitation',
    precipitationToday: 'Today total',
    currentPrecipitation: 'Current',
    sunriseSunset: 'Sunrise & Sunset',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    daylightDuration: 'Daylight',
    cityTimezoneLabel: 'City timezone',
    sevenDayForecastTitle: '7-Day Forecast',
    todayLabel: 'Today',
    tomorrowLabel: 'Tomorrow',
    lowLabel: 'Low',
    highLabel: 'High',
    weatherAlertsTitle: 'Weather Alerts',
    imdAlertsTitle: 'IMD Weather Alerts',
    imdPendingBadge: 'Integration Pending · Coming Soon',
    imdPendingBody:
      'Official India Meteorological Department (IMD) district weather warnings will appear here once API access and authentication are verified. No alerts are simulated or fabricated in Phase 1.',
    imdSeverityLevelsLabel: 'Supported severity levels (Phase 2)',
    severityYellow: 'Yellow · Be Aware',
    severityOrange: 'Orange · Be Prepared',
    severityRed: 'Red · Take Action',
    imdReferenceLabel: 'Reference: api.imd.gov.in',
    favouriteCitiesTitle: 'Favourite Cities',
    saveCurrentCity: 'Save current city',
    savedCityBadge: 'Saved',
    noFavouritesTitle: 'No favourite cities saved yet',
    noFavouritesHint: 'Star any city from Current Weather to switch locations quickly.',
    removeCity: 'Remove',
    switchToCity: 'Switch to',
    welcomeEmptyTitle: 'Select a city to view live weather',
    welcomeEmptyBody:
      'Search for any city above or use your browser location to load forecasts, air quality, and daylight times.',
    popularCitiesLabel: 'Quick start cities',
    focusSearchButton: 'Search a city',
    retryButton: 'Retry',
    errorOfflineTitle: 'You appear to be offline',
    errorOfflineBody: 'Check your internet connection and retry.',
    errorNetworkTitle: 'Weather service temporarily unavailable',
    errorNetworkBody: 'Unable to reach Open-Meteo right now. Please try again in a moment.',
    errorRateLimitTitle: 'Too many requests',
    errorRateLimitBody: 'Open-Meteo rate limit reached. Please wait a few seconds before retrying.',
    errorTimeoutTitle: 'Request timed out',
    errorTimeoutBody: 'The weather service took too long to respond. Please retry.',
    errorGenericTitle: 'Could not load weather data',
    errorGenericBody: 'Something went wrong while retrieving forecast data.',
    locationDeniedNotice:
      'Location permission was denied. Search and select a city manually or enable permission in your browser.',
    locationUnavailableNotice:
      'Current location is unavailable right now. Please search and select a city.',
    locationUnsupportedNotice:
      'Browser geolocation is not supported here. Please search for a city manually.',
    defaultCityNotice:
      'Showing weather for New Delhi. Search above to switch to and save your own city.',
    defaultCitySearchCta: 'Search your city',
    settingsTitle: 'Settings',
    settingsSubtitle: 'Manage theme, language, units, saved module data, and grievance support.',
    settingsAutoSaved: 'Changes save automatically to local storage',
    settingsJustSaved: 'Saved to local storage',
    settingsLivePreview: 'Live unit preview',
    settingsAppearanceTitle: 'Appearance',
    settingsAppearanceDesc: 'Choose between Dark Navy and crisp Light theme.',
    themeDark: 'Royal Plum Night',
    themeDarkDesc: 'Deep plum #1D1226 with Coral #E54F6D, Mint #74D3AE & Gold #F8C630 accents',
    themeLight: 'Blush Rose Light',
    themeLightDesc: 'Soft blush #FAE3E3 surfaces with Royal Plum #724E91 & Coral #E54F6D accents',
    settingsLanguageTitle: 'Language',
    settingsLanguageDesc: 'Switch all dashboard labels and weather conditions.',
    langEnglish: 'English',
    langHindi: 'हिन्दी (Hindi)',
    settingsWeatherPrefsTitle: 'Weather Preferences',
    settingsWeatherPrefsDesc: 'Customize temperature, wind speed, rainfall, clock, and AQI scale.',
    unitTemperature: 'Temperature',
    unitWindSpeed: 'Wind speed',
    unitRainfall: 'Rainfall',
    unitClock: 'Clock format',
    unitClock12: '12-hour (AM/PM)',
    unitClock24: '24-hour',
    unitAqiScale: 'Air quality scale',
    settingsLocationTitle: 'Location',
    settingsLocationDesc: 'Control browser geolocation access for automatic city detection.',
    locationPermissionStatus: 'Permission status',
    permGranted: 'Allowed',
    permDenied: 'Denied',
    permPrompt: 'Ask when needed',
    permUnknown: 'Not checked',
    autoLocationOnStartup: 'Use current location on startup when permitted',
    autoLocationOnStartupDesc:
      'Only checks automatically if location permission is already granted; never prompts repeatedly.',
    detectLocationNow: 'Detect current location',
    settingsFavouritesTitle: 'Favourite Cities',
    settingsFavouritesDesc: 'Switch to or remove your saved cities.',
    settingsDataPrivacyTitle: 'Local Storage & Privacy',
    settingsDataPrivacyDesc:
      'Preferences, favourites, and recent lookups stay locally in your browser. Grievance complaints are email-only and never saved in any database or local storage.',
    storageFavouritesCount: 'Saved cities',
    storageRecentCount: 'Recent weather searches',
    storageCacheCount: 'Cached forecasts',
    clearRecentSearches: 'Clear recent weather',
    clearWeatherCache: 'Clear weather cache',
    resetAllPreferences: 'Reset preferences to defaults',
    clearedConfirmation: 'Done',
    settingsAboutTitle: 'About LifeHub',
    aboutDescription:
      'LifeHub is a modular personal dashboard uniting Weather, News & Live TV, Currency, Explore Countries, Movies discovery, and email-only Grievance support.',
    aboutVersionLabel: 'Release',
    aboutVersionValue: 'LifeHub PRD v1.1',
    aboutProviderLabel: 'Core Data Providers',
    aboutProviderValue: 'Open-Meteo · Public RSS Feeds · ExchangeRate-API · Frankfurter (ECB) · API Countries · World Bank · Apple iTunes Catalog',
    aboutAqiNoteLabel: 'AQI Disclaimer',
    aboutAqiNoteValue: 'Open-Meteo AQI is model-based, not an official CPCB station reading.',
    aboutAlertsNoteLabel: 'Weather Alerts Status',
    aboutAlertsNoteValue: 'IMD Alerts UI is prepared for official district warning integration.',
    compassN: 'N',
    compassNE: 'NE',
    compassE: 'E',
    compassSE: 'SE',
    compassS: 'S',
    compassSW: 'SW',
    compassW: 'W',
    compassNW: 'NW',
    wmo0: 'Clear sky',
    wmo1: 'Mainly clear',
    wmo2: 'Partly cloudy',
    wmo3: 'Overcast',
    wmo45: 'Fog',
    wmo48: 'Depositing rime fog',
    wmo51: 'Light drizzle',
    wmo53: 'Moderate drizzle',
    wmo55: 'Dense drizzle',
    wmo56: 'Light freezing drizzle',
    wmo57: 'Dense freezing drizzle',
    wmo61: 'Slight rain',
    wmo63: 'Moderate rain',
    wmo65: 'Heavy rain',
    wmo66: 'Light freezing rain',
    wmo67: 'Heavy freezing rain',
    wmo71: 'Slight snowfall',
    wmo73: 'Moderate snowfall',
    wmo75: 'Heavy snowfall',
    wmo77: 'Snow grains',
    wmo80: 'Slight rain showers',
    wmo81: 'Moderate rain showers',
    wmo82: 'Violent rain showers',
    wmo85: 'Slight snow showers',
    wmo86: 'Heavy snow showers',
    wmo95: 'Thunderstorm',
    wmo96: 'Thunderstorm with slight hail',
    wmo99: 'Thunderstorm with heavy hail',
    wmoUnknown: 'Weather unavailable',
    newsSearchPlaceholder: 'Search topics, headlines, places or publishers...',
    newsSearchButton: 'Search',
    newsRecentSearches: 'Recent Searches',
    newsClearHistory: 'Clear history',
    newsCatLocal: 'Local',
    newsCatLiveTv: 'Live TV',
    newsCatBreaking: 'Breaking News',
    newsCatState: 'State',
    newsCatCountry: 'Country',
    newsCatInternational: 'International',
    newsCatPolitics: 'Politics',
    newsCatSports: 'Sports',
    newsCatTrending: 'Trending',
    newsCatMore: 'More',
    newsCatBusiness: 'Business',
    newsCatTechnology: 'Technology',
    newsCatScience: 'Science',
    newsCatHealth: 'Health',
    newsCatEntertainment: 'Entertainment',
    newsCatEducation: 'Education',
    newsCatWeather: 'Weather News',
    newsCatEnvironment: 'Environment',
    newsLocalTitle: 'Local News',
    newsBreakingTitle: 'Breaking News',
    newsTopHeadlinesTitle: 'Top Headlines',
    newsTrendingTitle: 'Trending News',
    newsLatestTitle: 'Latest News',
    newsLiveNewsSectionTitle: 'Live News TV',
    newsExploreAllLiveChannels: 'Open All Live TV Channels',
    newsLoadMore: 'Load more stories',
    newsLoadingMore: 'Loading more stories...',
    newsEndOfFeed: 'You have reached the end of available stories for this feed.',
    newsRetryPage: 'Failed to load next batch. Retry',
    newsPullToRefresh: 'Pull down to refresh feed',
    newsWatchOnYouTube: 'Watch on YouTube',
    newsSummaryBadge: 'Summary Only',
    newsFullContentBadge: 'Full Content Supplied',
    newsFavCategories: 'Favourite Categories',
    newsSyncedWithWeather: 'Synced with Weather city',
    newsNoResultsTitle: 'No matching news stories found',
    newsNoResultsBody: 'Try another search term, switch category, or retry loading the feed.',
    newsBackToHome: 'Back to News Home',
    newsBackToFeed: 'Back to Feed',
    newsCategoryBrowserTitle: 'Browse News Categories',
    newsCategoryBrowserSubtitle: 'Search all active and expandable news topics across LifeHub.',
    newsCategorySearchPlaceholder: 'Search categories (e.g. Politics, Business, Tech)...',
    newsFutureCategoriesNote: 'Modular category registry supports additional beats cleanly.',
    newsReadAtPublisher: 'Read Full Article at Publisher',
    newsRelatedStories: 'Related Stories',
    newsPublishedLabel: 'Published',
    newsSourceLabel: 'Publisher',
    newsMissingBodyNotice: 'Only the provider-supplied summary is available here. Open the original publisher link for full coverage.',
    newsLiveTvTitle: 'Live News & Global Channels',
    newsLiveTvSubtitle: 'Official public-service & broadcaster channels across India and all 6 continents, plus authorized M3U/M3U8 playlists.',
    newsChannelsTab: 'Global Channels',
    newsPlaylistsTab: 'My M3U Playlists',
    newsWatchedTab: 'Recently Watched',
    newsChannelSearchPlaceholder: 'Search channel, broadcaster, country, state or language...',
    newsClearFilters: 'Clear filters',
    newsFilterAll: 'All',
    newsFilterIndia: 'India',
    newsFilterNational: 'National',
    newsFilterRegional: 'Regional',
    newsFilterState: 'State',
    newsFilterInternational: 'International',
    newsFilterLiveNow: 'Live Now (Verified)',
    newsFilterPublic: 'Public Broadcaster',
    newsFilterPrivate: 'Private Broadcaster',
    newsVerifyStatus: 'Verify Live',
    newsVerifyingStatus: 'Checking...',
    newsLastCheckedLabel: 'Last checked',
    newsPlayChannel: 'Watch Stream',
    newsOpenOfficialSite: 'Official Channel Page',
    newsRightsPendingNotice: 'Inline playback is disabled while stream rights or embed permission remain pending verification.',
    newsEmbedDisabledNotice: 'Embedding is restricted or unavailable for this stream. Visit the official broadcaster link where permitted.',
    newsPlaylistImportTitle: 'Import Authorized M3U / M3U8 Playlist',
    newsPlaylistImportDesc: 'Upload an .m3u/.m3u8 file or import from an HTTPS URL. Playlists stay local in your browser and are never redistributed.',
    newsPlaylistNamePlaceholder: 'Playlist name (optional)',
    newsPlaylistUrlPlaceholder: 'https://example.com/authorized-playlist.m3u8',
    newsPlaylistUploadBtn: 'Upload .M3U / .M3U8',
    newsPlaylistImportUrlBtn: 'Import URL',
    newsPlaylistAuthConfirm: 'I confirm I am authorized to access and play this playlist.',
    newsPlaylistSearchPlaceholder: 'Search streams or groups in this playlist...',
    newsPlaylistEmptyTitle: 'No playlists imported yet',
    newsPlaylistEmptyBody: 'Add your own authorized M3U/M3U8 file or URL above to browse groups and play compatible HLS streams.',
    liveTvComplaintBtn: 'Complaint / Grievance',
    // Currency Module
    currencyTitle: 'Currency Converter',
    currencySubtitle: 'Convert global currencies using daily reference exchange rates with searchable currency discovery.',
    currencyAmountLabel: 'Amount',
    currencyFromLabel: 'From',
    currencyToLabel: 'To',
    currencySwapBtn: 'Swap currencies',
    currencyClearBtn: 'Clear',
    currencySaveConversionBtn: 'Save conversion',
    currencySearchPlaceholder: 'Search currency code, name, or country (e.g. INR, Euro, Japan)...',
    currencyPopularPairsTitle: 'Popular Conversion Pairs',
    currencyDirectoryTitle: 'World Currencies Directory',
    currencyRecentTitle: 'Recent Conversions',
    currencyClearRecent: 'Clear history',
    currencyReferenceRateNote: 'Daily reference rates — intended for informational comparison, not real-time FX trading.',
    currencyTrendTitle: '14-Day ECB Reference Trend',
    currencyProviderAttr: 'Provider',
    currencyStaleNotice: 'Showing last cached reference rates due to temporary upstream delay.',
    currencyQuickAmountsLabel: 'Quick amounts',
    currencyPopularCurrenciesLabel: 'Popular currencies',
    currencySelectCurrencyTitle: 'Choose Currency',
    currencyTargetAmountLabel: 'Converted amount (editable)',
    currencyMultiCompareTitle: 'Instant Multi-Currency Comparison',
    // Explore Countries Module
    countriesTitle: 'Explore Countries',
    countriesSubtitle: 'Browse nations by continent, capital, monuments, popular places, states & capitals, military, seasons, and map location.',
    countriesSearchPlaceholder: 'Search by country, capital, region, currency, language, or ISO code...',
    countriesPopularTitle: 'Popular Countries',
    countriesFavouritesTitle: 'Saved Countries',
    countriesAllTitle: 'All Countries',
    countriesContinentAll: 'All Continents',
    countriesCapitalLabel: 'Capital',
    countriesContinentLabel: 'Continent & Subregion',
    countriesStatesCountLabel: 'States / Divisions',
    countriesStatesDirectoryTitle: 'States / Administrative Divisions & Capitals',
    countriesStatesSearchPlaceholder: 'Filter state, province, or capital...',
    countriesMonumentsTitle: 'Famous Monuments & Landmarks',
    countriesPopularPlacesTitle: 'Popular Places to Visit',
    countriesMilitaryTitle: 'Military & Defense Overview',
    countriesSeasonsTitle: 'Seasons & Climate',
    countriesOverviewTitle: 'Country Overview',
    countriesGovernmentLabel: 'Government',
    countriesDrivingSideLabel: 'Driving Side',
    countriesTldLabel: 'Internet Domain (TLD)',
    countriesDemonymLabel: 'Demonym',
    countriesSymbolsLabel: 'National Symbols',
    countriesPopulationLabel: 'Population',
    countriesAreaLabel: 'Area',
    countriesCurrencyLabel: 'Currencies',
    countriesLanguageLabel: 'Languages',
    countriesCallingCodeLabel: 'Calling Code',
    countriesTimezoneLabel: 'Timezones',
    countriesBordersLabel: 'Neighbouring Countries',
    countriesOpenMapLabel: 'View on OpenStreetMap',
    countriesBackToList: 'Back to all countries',
    countriesNoResults: 'No matching countries found for your search or continent filter.',
    // Movies Module
    moviesTitle: 'Movies Discovery',
    moviesSubtitle: 'Explore global films by language, genre, release date, preview trailers, and where to watch.',
    moviesSearchPlaceholder: 'Search movie title, director, language, or genre...',
    moviesTabFeatured: 'Featured',
    moviesTabTrending: 'Trending',
    moviesTabPopular: 'Popular',
    moviesTabTopRated: 'Top Rated',
    moviesTabFavourites: 'Saved',
    moviesSortRank: 'Featured Order',
    moviesSortYear: 'Newest Release',
    moviesSortTitle: 'Title (A–Z)',
    moviesLanguageFilterLabel: 'Language',
    moviesLanguageLabel: 'Original Language',
    moviesDubbedLabel: 'Dubbed & Localized Editions',
    moviesDubbedNote: 'Verified across regional storefront releases & audio editions.',
    moviesWhereToWatchTitle: 'Where to Watch',
    moviesWhereToWatchNote: 'Official Apple TV listing & OTT availability search links.',
    moviesWatchTrailer: 'Play Preview Trailer',
    moviesCloseTrailer: 'Close Trailer',
    moviesOfficialLink: 'Official Listing',
    moviesRuntimeLabel: 'Runtime',
    moviesDirectorLabel: 'Director / Studio',
    moviesCountryLabel: 'Country',
    moviesAdvisoryLabel: 'Rating',
    moviesReleaseLabel: 'Release Date',
    moviesRecentlyViewed: 'Recently Viewed',
    moviesNoResults: 'No matching movies found for the selected language, collection, or genre.',
    moviesDiscoveryNote: 'Discovery, release dates & legal preview trailers. Full movie downloads or unauthorized streams are not hosted.',
    // Grievance Module (Email-Only)
    grievanceTitle: 'Grievance & Complaint',
    grievanceSubtitle: 'Submit your complaint or feedback directly. A confirmation will be sent to your email.',
    grievancePrivacyBadge: 'No Browser Storage · Direct Support',
    grievanceFullNameLabel: 'Full name',
    grievanceFullNamePlaceholder: 'Enter your full name',
    grievanceEmailLabel: 'Your email address (mandatory for confirmation)',
    grievanceEmailPlaceholder: 'you@example.com',
    grievanceCategoryLabel: 'Complaint category',
    grievanceSubjectLabel: 'Subject',
    grievanceSubjectPlaceholder: 'Brief one-line summary of your concern',
    grievanceDetailsLabel: 'Complaint details',
    grievanceDetailsPlaceholder: 'Describe the issue, affected module, or suggestion clearly (minimum 15 characters)...',
    grievanceSubmitBtn: 'Send Complaint',
    grievanceSubmittingBtn: 'Sending confirmation...',
    grievanceSuccessTitle: 'Complaint submitted successfully',
    grievancePartialTitle: 'Partial email delivery',
    grievanceReferenceLabel: 'Reference ID',
    grievanceYourEmailLabel: 'Confirmation Email',
    grievanceConfirmationStatusLabel: 'Confirmation Status',
    grievanceDeliveredLabel: 'Sent',
    grievancePendingLabel: 'Pending',
    grievanceNewBtn: 'Submit another complaint',
    grievanceClearFormBtn: 'Clear form',
    // Additional Settings v1.1 labels
    storageSavedCountriesCount: 'Saved countries',
    storageSavedMoviesCount: 'Saved movies',
    storageConversionsCount: 'Saved conversions',
    clearCountriesData: 'Clear saved countries',
    clearMoviesData: 'Clear movies history',
    clearConversionsData: 'Clear conversions',
    settingsGrievanceTitle: 'Grievance & Complaint',
    settingsGrievanceDesc: 'Report an issue or send feedback directly via email. Click to open the complaint form.',
    settingsOpenGrievanceBtn: 'File Complaint',
  },
  hi: {
    appName: 'LifeHub',
    comingSoon: 'जल्द आ रहा है',
    integrationPending: 'एकीकरण लंबित',
    navWeather: 'मौसम',
    navNews: 'समाचार',
    navCurrency: 'मुद्रा',
    navCountries: 'देश जानें',
    navMovies: 'फ़िल्में',
    navSettings: 'सेटिंग्स',
    navWeatherShort: 'मौसम',
    navNewsShort: 'समाचार',
    navCurrencyShort: 'मुद्रा',
    navCountriesShort: 'देश',
    navMoviesShort: 'फ़िल्में',
    navSettingsShort: 'सेटिंग्स',
    collapseSidebar: 'साइडबार छोटा करें',
    expandSidebar: 'साइडबार बड़ा करें',
    searchPlaceholder: 'शहर खोजें (जैसे नई दिल्ली, मुंबई, लंदन)...',
    searchLabel: 'शहर खोजें',
    clearSearch: 'खोज साफ़ करें',
    useCurrentLocation: 'वर्तमान स्थान उपयोग करें',
    detectingLocation: 'स्थान खोज रहे हैं...',
    recentSearches: 'हाल की खोजें',
    favouritesQuickPick: 'पसंदीदा शहर',
    noSearchResults: 'कोई मिलता-जुलता शहर नहीं मिला',
    noSearchResultsHint: 'दूसरी वर्तनी आज़माएँ या देश का नाम जोड़ें।',
    searchError: 'अभी शहर खोजे नहीं जा सके। कृपया पुनः प्रयास करें।',
    searchingCities: 'शहर खोजे जा रहे हैं...',
    switchToLight: 'लाइट थीम पर जाएँ',
    switchToDark: 'डार्क थीम पर जाएँ',
    openSettings: 'सेटिंग्स खोलें',
    languageLabel: 'भाषा',
    currentWeatherTitle: 'वर्तमान मौसम',
    weatherSummaryLabel: 'मौसम सारांश',
    feelsLike: 'महसूस होने वाला तापमान',
    localTime: 'स्थानीय समय',
    liveTime: 'वर्तमान लाइव समय',
    openFullScreenClock: 'फ़ुल-स्क्रीन लाइव घड़ी खोलें',
    fullScreenClockTitle: 'लाइव घड़ी',
    pauseClock: 'रोकें',
    resumeClock: 'जारी रखें',
    pausedStatus: 'रुका हुआ',
    liveStatus: 'लाइव',
    closeModal: 'बंद करें',
    yourTimeLabel: 'आपका समय',
    cityTimeLabel: 'शहर का समय',
    timezoneLabel: 'समय क्षेत्र',
    weekDayStatsLabel: 'कैलेंडर',
    refreshWeather: 'रीफ़्रेश',
    refreshing: 'अपडेट हो रहा है...',
    lastUpdated: 'अंतिम अपडेट',
    cachedDataNotice: 'कैश किया गया डेटा दिखाया जा रहा है',
    staleDataNotice: 'कैश डेटा पुराना हो सकता है',
    offlineCachedNotice: 'ऑफ़लाइन मोड — अंतिम सहेजा गया मौसम दिखाया जा रहा है',
    addToFavourites: 'पसंदीदा में सहेजें',
    removeFromFavourites: 'पसंदीदा से हटाएँ',
    attributionText: 'मौसम डेटा: Open-Meteo',
    unavailable: 'उपलब्ध नहीं',
    hourlyForecastTitle: 'प्रति घंटा पूर्वानुमान',
    next24Hours: 'अगले 24 घंटे',
    nowLabel: 'अभी',
    chartTemperature: 'तापमान',
    chartRain: 'बारिश %',
    chartWind: 'हवा की गति',
    chartUv: 'यूवी',
    trendGraphTitle: '7-दिन तापमान ग्राफ़',
    weatherDetailsTitle: 'मौसम विवरण',
    humidity: 'नमी',
    humidityComfortable: 'आरामदायक',
    humidityDry: 'शुष्क हवा',
    humidityHigh: 'अधिक नमी',
    wind: 'हवा की गति',
    uvIndex: 'यूवी इंडेक्स',
    uvMaxToday: 'आज अधिकतम',
    airQuality: 'वायु गुणवत्ता',
    usAqiLabel: 'US AQI (मॉडल-आधारित)',
    europeanAqiLabel: 'European AQI (मॉडल-आधारित)',
    aqiModelNote:
      'Open-Meteo AQI मॉडल-आधारित है, यह किसी आधिकारिक CPCB स्टेशन का प्रत्यक्ष माप नहीं है।',
    pm25Label: 'PM2.5',
    pm10Label: 'PM10',
    aqiUnavailable: 'वायु गुणवत्ता डेटा उपलब्ध नहीं',
    uvLow: 'कम',
    uvModerate: 'मध्यम',
    uvHigh: 'उच्च',
    uvVeryHigh: 'अत्यधिक उच्च',
    uvExtreme: 'चरम',
    aqiGood: 'अच्छा',
    aqiFair: 'संतोषजनक',
    aqiModerate: 'मध्यम',
    aqiPoor: 'ख़राब',
    aqiVeryPoor: 'बहुत ख़राब',
    aqiHazardous: 'ख़तरनाक',
    rainAndSunTitle: 'बारिश की संभावना और सूर्योदय / सूर्यास्त',
    rainProbability: 'बारिश की संभावना',
    rainProbabilitySubtitle: 'वर्षा की संभावना',
    precipitationToday: 'आज कुल',
    currentPrecipitation: 'वर्तमान',
    sunriseSunset: 'सूर्योदय और सूर्यास्त',
    sunrise: 'सूर्योदय',
    sunset: 'सूर्यास्त',
    daylightDuration: 'दिन की अवधि',
    cityTimezoneLabel: 'शहर का समय क्षेत्र',
    sevenDayForecastTitle: '7-दिन का पूर्वानुमान',
    todayLabel: 'आज',
    tomorrowLabel: 'कल',
    lowLabel: 'न्यूनतम',
    highLabel: 'अधिकतम',
    weatherAlertsTitle: 'मौसम अलर्ट',
    imdAlertsTitle: 'IMD मौसम चेतावनी',
    imdPendingBadge: 'एकीकरण लंबित · जल्द आ रहा है',
    imdPendingBody:
      'आधिकारिक भारत मौसम विज्ञान विभाग (IMD) API एक्सेस और प्रमाणीकरण सत्यापित होने के बाद ज़िला-स्तरीय चेतावनियाँ यहाँ दिखाई देंगी। फ़ेज़ 1 में कोई नकली अलर्ट नहीं दिखाया जाता।',
    imdSeverityLevelsLabel: 'समर्थित गंभीरता स्तर (फ़ेज़ 2)',
    severityYellow: 'पीला · सतर्क रहें',
    severityOrange: 'नारंगी · तैयार रहें',
    severityRed: 'लाल · कार्रवाई करें',
    imdReferenceLabel: 'संदर्भ: api.imd.gov.in',
    favouriteCitiesTitle: 'पसंदीदा शहर',
    saveCurrentCity: 'वर्तमान शहर सहेजें',
    savedCityBadge: 'सहेजा गया',
    noFavouritesTitle: 'अभी कोई पसंदीदा शहर सहेजा नहीं गया',
    noFavouritesHint: 'तेज़ी से शहर बदलने के लिए वर्तमान मौसम में किसी शहर को स्टार करें।',
    removeCity: 'हटाएँ',
    switchToCity: 'बदलें:',
    welcomeEmptyTitle: 'लाइव मौसम देखने के लिए शहर चुनें',
    welcomeEmptyBody:
      'पूर्वानुमान, वायु गुणवत्ता और सूर्योदय-सूर्यास्त देखने के लिए ऊपर शहर खोजें या अपना वर्तमान स्थान चुनें।',
    popularCitiesLabel: 'प्रमुख शहर',
    focusSearchButton: 'शहर खोजें',
    retryButton: 'पुनः प्रयास करें',
    errorOfflineTitle: 'आप ऑफ़लाइन प्रतीत होते हैं',
    errorOfflineBody: 'कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।',
    errorNetworkTitle: 'मौसम सेवा अस्थायी रूप से अनुपलब्ध है',
    errorNetworkBody: 'अभी Open-Meteo से संपर्क नहीं हो पा रहा है। कृपया कुछ देर बाद प्रयास करें।',
    errorRateLimitTitle: 'अधिक अनुरोध सीमा',
    errorRateLimitBody: 'Open-Meteo अनुरोध सीमा पूरी हो गई है। कृपया कुछ सेकंड प्रतीक्षा करें।',
    errorTimeoutTitle: 'अनुरोध का समय समाप्त',
    errorTimeoutBody: 'मौसम सेवा से उत्तर मिलने में अधिक समय लगा। कृपया पुनः प्रयास करें।',
    errorGenericTitle: 'मौसम डेटा लोड नहीं हो सका',
    errorGenericBody: 'पूर्वानुमान डेटा प्राप्त करते समय कोई त्रुटि हुई।',
    locationDeniedNotice:
      'स्थान अनुमति अस्वीकृत है। कृपया शहर मैन्युअल रूप से खोजें या ब्राउज़र सेटिंग्स में अनुमति दें।',
    locationUnavailableNotice: 'वर्तमान स्थान अभी उपलब्ध नहीं है। कृपया शहर खोजें और चुनें।',
    locationUnsupportedNotice: 'यहाँ ब्राउज़र लोकेशन समर्थित नहीं है। कृपया शहर खोजें।',
    defaultCityNotice:
      'नई दिल्ली का मौसम दिखाया जा रहा है। अपना शहर चुनने और सहेजने के लिए ऊपर खोजें।',
    defaultCitySearchCta: 'अपना शहर खोजें',
    settingsTitle: 'सेटिंग्स',
    settingsSubtitle: 'थीम, भाषा, इकाइयाँ, सहेजा गया डेटा और शिकायत सहायता प्रबंधित करें।',
    settingsAutoSaved: 'बदलाव स्थानीय स्टोरेज में अपने-आप सहेजे जाते हैं',
    settingsJustSaved: 'स्थानीय स्टोरेज में सहेजा गया',
    settingsLivePreview: 'लाइव इकाई पूर्वावलोकन',
    settingsAppearanceTitle: 'रूप और थीम',
    settingsAppearanceDesc: 'रॉयल प्लम (डार्क) और ब्लश रोज़ (लाइट) थीम के बीच चुनें।',
    themeDark: 'रॉयल प्लम नाइट',
    themeDarkDesc: 'गहरा प्लम #1D1226, कोरल #E54F6D, मिंट #74D3AE और गोल्ड #F8C630 के साथ',
    themeLight: 'ब्लश रोज़ लाइट',
    themeLightDesc: 'सॉफ़्ट ब्लश #FAE3E3 सतह, रॉयल प्लम #724E91 और कोरल #E54F6D के साथ',
    settingsLanguageTitle: 'भाषा',
    settingsLanguageDesc: 'सभी डैशबोर्ड लेबल और मौसम स्थितियाँ बदलें।',
    langEnglish: 'English',
    langHindi: 'हिन्दी (Hindi)',
    settingsWeatherPrefsTitle: 'मौसम प्राथमिकताएँ',
    settingsWeatherPrefsDesc: 'तापमान, हवा की गति, वर्षा, घड़ी और AQI स्केल चुनें।',
    unitTemperature: 'तापमान',
    unitWindSpeed: 'हवा की गति',
    unitRainfall: 'वर्षा',
    unitClock: 'घड़ी प्रारूप',
    unitClock12: '12-घंटे (AM/PM)',
    unitClock24: '24-घंटे',
    unitAqiScale: 'वायु गुणवत्ता स्केल',
    settingsLocationTitle: 'स्थान',
    settingsLocationDesc: 'स्वचालित शहर पहचान के लिए ब्राउज़र लोकेशन अनुमति नियंत्रित करें।',
    locationPermissionStatus: 'अनुमति स्थिति',
    permGranted: 'अनुमत',
    permDenied: 'अस्वीकृत',
    permPrompt: 'आवश्यकता पर पूछें',
    permUnknown: 'जांचा नहीं गया',
    autoLocationOnStartup: 'अनुमति होने पर शुरुआत में वर्तमान स्थान उपयोग करें',
    autoLocationOnStartupDesc:
      'अनुमति पहले से मिली होने पर ही स्वतः जांचता है; बार-बार अनुमति नहीं माँगता।',
    detectLocationNow: 'अभी वर्तमान स्थान खोजें',
    settingsFavouritesTitle: 'पसंदीदा शहर',
    settingsFavouritesDesc: 'सहेजे गए शहरों को बदलें या हटाएँ।',
    settingsDataPrivacyTitle: 'स्थानीय संग्रहण और गोपनीयता',
    settingsDataPrivacyDesc:
      'प्राथमिकताएँ, पसंदीदा और हाल की खोजें आपके ब्राउज़र में रहती हैं। शिकायतें केवल ईमेल के ज़रिए भेजी जाती हैं और किसी डेटाबेस या स्थानीय स्टोरेज में सहेजी नहीं जातीं।',
    storageFavouritesCount: 'सहेजे गए शहर',
    storageRecentCount: 'हाल की मौसम खोजें',
    storageCacheCount: 'कैश पूर्वानुमान',
    clearRecentSearches: 'मौसम इतिहास साफ़ करें',
    clearWeatherCache: 'मौसम कैश साफ़ करें',
    resetAllPreferences: 'प्राथमिकताएँ रीसेट करें',
    clearedConfirmation: 'पूर्ण',
    settingsAboutTitle: 'LifeHub के बारे में',
    aboutDescription:
      'LifeHub एक मॉड्यूलर व्यक्तिगत डैशबोर्ड है जिसमें मौसम, समाचार व लाइव टीवी, मुद्रा, देश जानकारी, फ़िल्में और ईमेल-आधारित शिकायत सहायता शामिल है।',
    aboutVersionLabel: 'संस्करण',
    aboutVersionValue: 'LifeHub PRD v1.1',
    aboutProviderLabel: 'प्रमुख डेटा स्रोत',
    aboutProviderValue: 'Open-Meteo · Public RSS · ExchangeRate-API · Frankfurter (ECB) · API Countries · World Bank · Apple iTunes Catalog',
    aboutAqiNoteLabel: 'AQI अस्वीकरण',
    aboutAqiNoteValue: 'Open-Meteo AQI मॉडल-आधारित है, आधिकारिक CPCB स्टेशन रीडिंग नहीं।',
    aboutAlertsNoteLabel: 'मौसम अलर्ट स्थिति',
    aboutAlertsNoteValue: 'IMD अलर्ट UI आधिकारिक ज़िला चेतावनी एकीकरण के लिए तैयार है।',
    compassN: 'उ',
    compassNE: 'उ-पू',
    compassE: 'पू',
    compassSE: 'द-पू',
    compassS: 'द',
    compassSW: 'द-प',
    compassW: 'प',
    compassNW: 'उ-प',
    wmo0: 'साफ़ आसमान',
    wmo1: 'मुख्यतः साफ़',
    wmo2: 'आंशिक रूप से बादल',
    wmo3: 'घने बादल',
    wmo45: 'कोहरा',
    wmo48: 'जमाव वाला कोहरा',
    wmo51: 'हल्की बूंदाबांदी',
    wmo53: 'मध्यम बूंदाबांदी',
    wmo55: 'घनी बूंदाबांदी',
    wmo56: 'हल्की जमा देने वाली बूंदाबांदी',
    wmo57: 'घनी जमा देने वाली बूंदाबांदी',
    wmo61: 'हल्की बारिश',
    wmo63: 'मध्यम बारिश',
    wmo65: 'तेज़ बारिश',
    wmo66: 'हल्की बर्फीली बारिश',
    wmo67: 'तेज़ बर्फीली बारिश',
    wmo71: 'हल्की बर्फ़बारी',
    wmo73: 'मध्यम बर्फ़बारी',
    wmo75: 'भारी बर्फ़बारी',
    wmo77: 'बर्फ़ के कण',
    wmo80: 'हल्की बौछारें',
    wmo81: 'मध्यम बौछारें',
    wmo82: 'तेज़ बौछारें',
    wmo85: 'हल्की हिम बौछारें',
    wmo86: 'तेज़ हिम बौछारें',
    wmo95: 'गरज के साथ तूफ़ान',
    wmo96: 'हल्के ओलों के साथ तूफ़ान',
    wmo99: 'भारी ओलों के साथ तूफ़ान',
    wmoUnknown: 'मौसम जानकारी उपलब्ध नहीं',
    newsSearchPlaceholder: 'विषय, सुर्ख़ियाँ, शहर या प्रकाशक खोजें...',
    newsSearchButton: 'खोजें',
    newsRecentSearches: 'हाल की खोजें',
    newsClearHistory: 'इतिहास साफ़ करें',
    newsCatLocal: 'स्थानीय',
    newsCatLiveTv: 'लाइव टीवी',
    newsCatBreaking: 'ब्रेकिंग न्यूज़',
    newsCatState: 'राज्य',
    newsCatCountry: 'देश',
    newsCatInternational: 'अंतर्राष्ट्रीय',
    newsCatPolitics: 'राजनीति',
    newsCatSports: 'खेल',
    newsCatTrending: 'ट्रेंडिंग',
    newsCatMore: 'और देखें',
    newsCatBusiness: 'व्यापार',
    newsCatTechnology: 'टेक्नोलॉजी',
    newsCatScience: 'विज्ञान',
    newsCatHealth: 'स्वास्थ्य',
    newsCatEntertainment: 'मनोरंजन',
    newsCatEducation: 'शिक्षा',
    newsCatWeather: 'मौसम समाचार',
    newsCatEnvironment: 'पर्यावरण',
    newsLocalTitle: 'स्थानीय समाचार',
    newsBreakingTitle: 'ब्रेकिंग न्यूज़',
    newsTopHeadlinesTitle: 'प्रमुख सुर्ख़ियाँ',
    newsTrendingTitle: 'ट्रेंडिंग समाचार',
    newsLatestTitle: 'ताज़ा ख़बरें',
    newsLiveNewsSectionTitle: 'लाइव न्यूज़ टीवी',
    newsExploreAllLiveChannels: 'सभी लाइव टीवी चैनल देखें',
    newsLoadMore: 'और समाचार लोड करें',
    newsLoadingMore: 'और समाचार लोड हो रहे हैं...',
    newsEndOfFeed: 'इस फ़ीड में उपलब्ध सभी समाचार समाप्त हो गए हैं।',
    newsRetryPage: 'अगला बैच लोड नहीं हो सका। पुनः प्रयास करें',
    newsPullToRefresh: 'फ़ीड ताज़ा करने के लिए नीचे खींचें',
    newsWatchOnYouTube: 'YouTube पर देखें',
    newsSummaryBadge: 'केवल सारांश',
    newsFullContentBadge: 'पूर्ण लेख उपलब्ध',
    newsFavCategories: 'पसंदीदा श्रेणियाँ',
    newsSyncedWithWeather: 'मौसम शहर से जुड़ा हुआ',
    newsNoResultsTitle: 'कोई संबंधित समाचार नहीं मिला',
    newsNoResultsBody: 'कृपया दूसरा शब्द खोजें, श्रेणी बदलें या पुनः प्रयास करें।',
    newsBackToHome: 'समाचार होम पर लौटें',
    newsBackToFeed: 'फ़ीड पर लौटें',
    newsCategoryBrowserTitle: 'समाचार श्रेणियाँ ब्राउज़ करें',
    newsCategoryBrowserSubtitle: 'LifeHub की सभी सक्रिय और आगामी समाचार श्रेणियाँ खोजें।',
    newsCategorySearchPlaceholder: 'श्रेणी खोजें (जैसे राजनीति, व्यापार, विज्ञान)...',
    newsFutureCategoriesNote: 'मॉड्यूलर श्रेणी संरचना भविष्य के विषयों के लिए तैयार है।',
    newsReadAtPublisher: 'मूल प्रकाशक पर पूरा लेख पढ़ें',
    newsRelatedStories: 'संबंधित समाचार',
    newsPublishedLabel: 'प्रकाशित',
    newsSourceLabel: 'प्रकाशक',
    newsMissingBodyNotice: 'फ़ीड से केवल सारांश उपलब्ध है। पूरा लेख पढ़ने के लिए मूल प्रकाशक लिंक खोलें।',
    newsLiveTvTitle: 'लाइव न्यूज़ और वैश्विक चैनल',
    newsLiveTvSubtitle: 'भारत और सभी 6 महाद्वीपों के आधिकारिक प्रसारक, साथ ही अधिकृत M3U/M3U8 प्लेलिस्ट।',
    newsChannelsTab: 'वैश्विक चैनल',
    newsPlaylistsTab: 'मेरी M3U प्लेलिस्ट',
    newsWatchedTab: 'हाल ही में देखे गए',
    newsChannelSearchPlaceholder: 'चैनल, प्रसारक, देश, राज्य या भाषा खोजें...',
    newsClearFilters: 'फ़िल्टर साफ़ करें',
    newsFilterAll: 'सभी',
    newsFilterIndia: 'भारत',
    newsFilterNational: 'राष्ट्रीय',
    newsFilterRegional: 'क्षेत्रीय',
    newsFilterState: 'राज्य',
    newsFilterInternational: 'अंतर्राष्ट्रीय',
    newsFilterLiveNow: 'लाइव अभी (सत्यापित)',
    newsFilterPublic: 'सार्वजनिक प्रसारक',
    newsFilterPrivate: 'निजी प्रसारक',
    newsVerifyStatus: 'लाइव जांचें',
    newsVerifyingStatus: 'जांच हो रही है...',
    newsLastCheckedLabel: 'अंतिम जांच',
    newsPlayChannel: 'लाइव देखें',
    newsOpenOfficialSite: 'आधिकारिक चैनल पृष्ठ',
    newsRightsPendingNotice: 'प्रसारण अधिकार या एम्बेड अनुमति की पुष्टि लंबित होने के कारण इनलाइन प्लेबैक बंद है।',
    newsEmbedDisabledNotice: 'इस स्ट्रीम के लिए एम्बेडिंग प्रतिबंधित या अनुपलब्ध है। कृपया आधिकारिक लिंक खोलें।',
    newsPlaylistImportTitle: 'अधिकृत M3U / M3U8 प्लेलिस्ट आयात करें',
    newsPlaylistImportDesc: '.m3u/.m3u8 फ़ाइल अपलोड करें या HTTPS URL जोड़ें। प्लेलिस्ट केवल आपके ब्राउज़र में सहेजी जाती हैं।',
    newsPlaylistNamePlaceholder: 'प्लेलिस्ट नाम (वैकल्पिक)',
    newsPlaylistUrlPlaceholder: 'https://example.com/authorized-playlist.m3u8',
    newsPlaylistUploadBtn: '.M3U / .M3U8 अपलोड करें',
    newsPlaylistImportUrlBtn: 'URL आयात करें',
    newsPlaylistAuthConfirm: 'मैं पुष्टि करता/करती हूँ कि मुझे इस प्लेलिस्ट को चलाने की अनुमति प्राप्त है।',
    newsPlaylistSearchPlaceholder: 'इस प्लेलिस्ट में चैनल या ग्रुप खोजें...',
    newsPlaylistEmptyTitle: 'अभी कोई प्लेलिस्ट आयात नहीं की गई',
    newsPlaylistEmptyBody: 'सुसंगत HLS स्ट्रीम चलाने के लिए ऊपर अपनी अधिकृत M3U/M3U8 फ़ाइल या URL जोड़ें।',
    liveTvComplaintBtn: 'शिकायत दर्ज करें',
    // Currency Module
    currencyTitle: 'मुद्रा परिवर्तक',
    currencySubtitle: 'दैनिक संदर्भ विनिमय दरों के साथ विश्व मुद्राओं को बदलें और खोजें।',
    currencyAmountLabel: 'राशि',
    currencyFromLabel: 'से',
    currencyToLabel: 'में',
    currencySwapBtn: 'मुद्राएँ बदलें',
    currencyClearBtn: 'साफ़ करें',
    currencySaveConversionBtn: 'रूपांतरण सहेजें',
    currencySearchPlaceholder: 'मुद्रा कोड, नाम या देश खोजें (जैसे INR, Euro, Japan)...',
    currencyPopularPairsTitle: 'लोकप्रिय मुद्रा जोड़ियाँ',
    currencyDirectoryTitle: 'विश्व मुद्रा निर्देशिका',
    currencyRecentTitle: 'हाल के रूपांतरण',
    currencyClearRecent: 'इतिहास साफ़ करें',
    currencyReferenceRateNote: 'दैनिक संदर्भ दरें — सूचनात्मक तुलना के लिए, रियल-टाइम फ़ॉरेक्स ट्रेडिंग के लिए नहीं।',
    currencyTrendTitle: '14-दिन ECB संदर्भ ग्राफ़',
    currencyProviderAttr: 'स्रोत',
    currencyStaleNotice: 'अस्थायी सर्वर देरी के कारण पिछली कैश की गई संदर्भ दरें दिखाई जा रही हैं।',
    currencyQuickAmountsLabel: 'त्वरित राशि',
    currencyPopularCurrenciesLabel: 'लोकप्रिय मुद्राएँ',
    currencySelectCurrencyTitle: 'मुद्रा चुनें',
    currencyTargetAmountLabel: 'परिवर्तित राशि (बदलकर भी गणना करें)',
    currencyMultiCompareTitle: 'त्वरित बहु-मुद्रा तुलना',
    // Explore Countries Module
    countriesTitle: 'देश जानें',
    countriesSubtitle: 'महाद्वीप, राजधानी, प्रसिद्ध स्मारक, पर्यटन स्थल, राज्य व राजधानियाँ, सेना, मौसम और मानचित्र के साथ देश देखें।',
    countriesSearchPlaceholder: 'देश, राजधानी, महाद्वीप, मुद्रा, भाषा या ISO कोड से खोजें...',
    countriesPopularTitle: 'प्रमुख देश',
    countriesFavouritesTitle: 'सहेजे गए देश',
    countriesAllTitle: 'सभी देश',
    countriesContinentAll: 'सभी महाद्वीप',
    countriesCapitalLabel: 'राजधानी',
    countriesContinentLabel: 'महाद्वीप और उपक्षेत्र',
    countriesStatesCountLabel: 'कुल राज्य / प्रभाग',
    countriesStatesDirectoryTitle: 'राज्य / प्रशासनिक प्रभाग और उनकी राजधानियाँ',
    countriesStatesSearchPlaceholder: 'राज्य, केंद्र शासित प्रदेश या राजधानी खोजें...',
    countriesMonumentsTitle: 'प्रसिद्ध स्मारक और धरोहर',
    countriesPopularPlacesTitle: 'प्रमुख दर्शनीय और लोकप्रिय स्थान',
    countriesMilitaryTitle: 'सैन्य और रक्षा विवरण',
    countriesSeasonsTitle: 'मौसम और जलवायु चक्र',
    countriesOverviewTitle: 'देश परिचय',
    countriesGovernmentLabel: 'शासन प्रणाली',
    countriesDrivingSideLabel: 'वाहन चलाने की दिशा',
    countriesTldLabel: 'इंटरनेट डोमेन (TLD)',
    countriesDemonymLabel: 'नागरिक संज्ञा',
    countriesSymbolsLabel: 'राष्ट्रीय प्रतीक',
    countriesPopulationLabel: 'जनसंख्या',
    countriesAreaLabel: 'क्षेत्रफल',
    countriesCurrencyLabel: 'मुद्राएँ',
    countriesLanguageLabel: 'भाषाएँ',
    countriesCallingCodeLabel: 'कॉलिंग कोड',
    countriesTimezoneLabel: 'समय क्षेत्र',
    countriesBordersLabel: 'पड़ोसी देश',
    countriesOpenMapLabel: 'OpenStreetMap पर देखें',
    countriesBackToList: 'सभी देशों पर वापस जाएँ',
    countriesNoResults: 'आपकी खोज या महाद्वीप फ़िल्टर से कोई देश नहीं मिला।',
    // Movies Module
    moviesTitle: 'फ़िल्में खोजें',
    moviesSubtitle: 'भाषा, शैली, रिलीज़ तिथि, आधिकारिक ट्रेलर और कहाँ देखें विकल्पों के साथ फ़िल्में देखें।',
    moviesSearchPlaceholder: 'फ़िल्म का नाम, निर्देशक, भाषा या शैली खोजें...',
    moviesTabFeatured: 'फ़ीचर्ड',
    moviesTabTrending: 'ट्रेंडिंग',
    moviesTabPopular: 'लोकप्रिय',
    moviesTabTopRated: 'शीर्ष रेटेड',
    moviesTabFavourites: 'सहेजी गई',
    moviesSortRank: 'प्रमुख क्रम',
    moviesSortYear: 'नवीनतम रिलीज़',
    moviesSortTitle: 'शीर्षक (A–Z)',
    moviesLanguageFilterLabel: 'भाषा चुनें',
    moviesLanguageLabel: 'मूल भाषा',
    moviesDubbedLabel: 'डब की गई व क्षेत्रीय भाषाएँ',
    moviesDubbedNote: 'क्षेत्रीय रिलीज़ और उपलब्ध ऑडियो/डब संस्करणों पर आधारित।',
    moviesWhereToWatchTitle: 'कहाँ देखें (Where to Watch)',
    moviesWhereToWatchNote: 'आधिकारिक Apple TV पृष्ठ और OTT प्लेटफ़ॉर्म खोज लिंक।',
    moviesWatchTrailer: 'प्रीव्यू ट्रेलर चलाएँ',
    moviesCloseTrailer: 'ट्रेलर बंद करें',
    moviesOfficialLink: 'आधिकारिक पृष्ठ',
    moviesRuntimeLabel: 'अवधि',
    moviesDirectorLabel: 'निर्देशक / स्टूडियो',
    moviesCountryLabel: 'देश',
    moviesAdvisoryLabel: 'रेटिंग',
    moviesReleaseLabel: 'रिलीज़ तिथि',
    moviesRecentlyViewed: 'हाल ही में देखी गई',
    moviesNoResults: 'चुनी गई भाषा, संग्रह या श्रेणी में कोई फ़िल्म नहीं मिली।',
    moviesDiscoveryNote: 'केवल खोज, रिलीज़ तिथि और आधिकारिक प्रीव्यू ट्रेलर। पूर्ण फ़िल्म डाउनलोड या अनधिकृत स्ट्रीमिंग उपलब्ध नहीं है।',
    // Grievance Module (Email-Only)
    grievanceTitle: 'शिकायत और सुझाव',
    grievanceSubtitle: 'अपनी शिकायत या सुझाव सीधे भेजें। पुष्टिकरण आपके ईमेल पर भेजा जाएगा।',
    grievancePrivacyBadge: 'कोई ब्राउज़र संग्रहण नहीं · सीधी सहायता',
    grievanceFullNameLabel: 'पूरा नाम',
    grievanceFullNamePlaceholder: 'अपना पूरा नाम लिखें',
    grievanceEmailLabel: 'आपका ईमेल पता (पुष्टिकरण के लिए अनिवार्य)',
    grievanceEmailPlaceholder: 'you@example.com',
    grievanceCategoryLabel: 'शिकायत श्रेणी',
    grievanceSubjectLabel: 'विषय',
    grievanceSubjectPlaceholder: 'अपनी समस्या का संक्षिप्त एक-पंक्ति सारांश',
    grievanceDetailsLabel: 'शिकायत का विवरण',
    grievanceDetailsPlaceholder: 'समस्या, प्रभावित मॉड्यूल या सुझाव स्पष्ट रूप से लिखें (कम से कम 15 अक्षर)...',
    grievanceSubmitBtn: 'शिकायत भेजें',
    grievanceSubmittingBtn: 'पुष्टिकरण भेजा जा रहा है...',
    grievanceSuccessTitle: 'शिकायत सफलतापूर्वक दर्ज हो गई',
    grievancePartialTitle: 'आंशिक ईमेल वितरण',
    grievanceReferenceLabel: 'संदर्भ संख्या',
    grievanceYourEmailLabel: 'पुष्टिकरण ईमेल',
    grievanceConfirmationStatusLabel: 'पुष्टिकरण स्थिति',
    grievanceDeliveredLabel: 'भेजा गया',
    grievancePendingLabel: 'लंबित',
    grievanceNewBtn: 'नई शिकायत भेजें',
    grievanceClearFormBtn: 'फ़ॉर्म साफ़ करें',
    // Additional Settings v1.1 labels
    storageSavedCountriesCount: 'सहेजे गए देश',
    storageSavedMoviesCount: 'सहेजी गई फ़िल्में',
    storageConversionsCount: 'सहेजे गए मुद्रा रूपांतरण',
    clearCountriesData: 'सहेजे गए देश साफ़ करें',
    clearMoviesData: 'फ़िल्म इतिहास साफ़ करें',
    clearConversionsData: 'रूपांतरण साफ़ करें',
    settingsGrievanceTitle: 'शिकायत और सहायता',
    settingsGrievanceDesc: 'समस्या रिपोर्ट करें या सुझाव ईमेल से भेजें। फ़ॉर्म खोलने के लिए क्लिक करें।',
    settingsOpenGrievanceBtn: 'शिकायत फ़ॉर्म खोलें',
  },
};
