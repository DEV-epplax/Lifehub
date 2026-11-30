import type {
  MovieCollectionTab,
  MovieDetail,
  MovieGenreId,
  MovieGenreOption,
  MovieLanguageId,
  MovieLanguageOption,
  MovieSummary,
  MovieWatchOption,
  MoviesResponse,
} from '../src/types/movies.ts';

export const MOVIE_GENRES: MovieGenreOption[] = [
  { id: 'all', labelEn: 'All Genres', labelHi: 'सभी श्रेणियाँ' },
  { id: 'action', labelEn: 'Action', labelHi: 'एक्शन' },
  { id: 'adventure', labelEn: 'Adventure', labelHi: 'एडवेंचर' },
  { id: 'comedy', labelEn: 'Comedy', labelHi: 'कॉमेडी' },
  { id: 'drama', labelEn: 'Drama', labelHi: 'ड्रामा' },
  { id: 'romance', labelEn: 'Romance', labelHi: 'रोमांस' },
  { id: 'thriller', labelEn: 'Thriller', labelHi: 'थ्रिलर' },
  { id: 'horror', labelEn: 'Horror', labelHi: 'हॉरर' },
  { id: 'science_fiction', labelEn: 'Science Fiction', labelHi: 'साइंस फ़िक्शन' },
  { id: 'animation', labelEn: 'Animation', labelHi: 'एनीमेशन' },
  { id: 'documentary', labelEn: 'Documentary', labelHi: 'डॉक्यूमेंट्री' },
  { id: 'family', labelEn: 'Family', labelHi: 'फ़ैमिली' },
  { id: 'fantasy', labelEn: 'Fantasy', labelHi: 'फ़ैंटेसी' },
];

export const MOVIE_LANGUAGES: MovieLanguageOption[] = [
  { id: 'all', labelEn: 'All Languages', labelHi: 'सभी भाषाएँ' },
  { id: 'en', labelEn: 'English', labelHi: 'अंग्रेज़ी (English)' },
  { id: 'hi', labelEn: 'Hindi / Indian', labelHi: 'हिंदी / भारतीय' },
  { id: 'ta', labelEn: 'Tamil', labelHi: 'तमिल (Tamil)' },
  { id: 'te', labelEn: 'Telugu', labelHi: 'तेलुगु (Telugu)' },
  { id: 'ja', labelEn: 'Japanese', labelHi: 'जापानी (Japanese)' },
  { id: 'ko', labelEn: 'Korean', labelHi: 'कोरियन (Korean)' },
  { id: 'es', labelEn: 'Spanish', labelHi: 'स्पैनिश (Spanish)' },
  { id: 'fr', labelEn: 'French', labelHi: 'फ़्रेंच (French)' },
  { id: 'de', labelEn: 'German', labelHi: 'जर्मन (German)' },
];

interface FeedSourceSpec {
  url: string;
  tag: MovieCollectionTab;
  storefront: string;
  defaultLang: Exclude<MovieLanguageId, 'all'>;
  forcedGenre?: MovieGenreId;
}

// Verified official public Apple iTunes Top & Genre Movie RSS JSON feeds across global storefronts
const ITUNES_FEED_SPECS: FeedSourceSpec[] = [
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=60/json', tag: 'featured', storefront: 'US', defaultLang: 'en' },
  { url: 'https://itunes.apple.com/gb/rss/topmovies/limit=50/json', tag: 'featured', storefront: 'UK', defaultLang: 'en' },
  { url: 'https://itunes.apple.com/in/rss/topmovies/limit=60/json', tag: 'trending', storefront: 'IN', defaultLang: 'hi' },
  { url: 'https://itunes.apple.com/jp/rss/topmovies/limit=40/json', tag: 'trending', storefront: 'JP', defaultLang: 'ja' },
  { url: 'https://itunes.apple.com/kr/rss/topmovies/limit=40/json', tag: 'trending', storefront: 'KR', defaultLang: 'ko' },
  { url: 'https://itunes.apple.com/fr/rss/topmovies/limit=35/json', tag: 'popular', storefront: 'FR', defaultLang: 'fr' },
  { url: 'https://itunes.apple.com/es/rss/topmovies/limit=35/json', tag: 'popular', storefront: 'ES', defaultLang: 'es' },
  { url: 'https://itunes.apple.com/de/rss/topmovies/limit=35/json', tag: 'top_rated', storefront: 'DE', defaultLang: 'de' },

  // Genre Depth (US + IN + JP)
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=40/genre=4401/json', tag: 'popular', storefront: 'US', defaultLang: 'en', forcedGenre: 'action' },
  { url: 'https://itunes.apple.com/in/rss/topmovies/limit=30/genre=4401/json', tag: 'popular', storefront: 'IN', defaultLang: 'hi', forcedGenre: 'action' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=40/genre=4404/json', tag: 'popular', storefront: 'US', defaultLang: 'en', forcedGenre: 'comedy' },
  { url: 'https://itunes.apple.com/in/rss/topmovies/limit=25/genre=4404/json', tag: 'trending', storefront: 'IN', defaultLang: 'hi', forcedGenre: 'comedy' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=40/genre=4406/json', tag: 'top_rated', storefront: 'US', defaultLang: 'en', forcedGenre: 'drama' },
  { url: 'https://itunes.apple.com/in/rss/topmovies/limit=30/genre=4406/json', tag: 'top_rated', storefront: 'IN', defaultLang: 'hi', forcedGenre: 'drama' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=35/genre=4412/json', tag: 'popular', storefront: 'US', defaultLang: 'en', forcedGenre: 'romance' },
  { url: 'https://itunes.apple.com/in/rss/topmovies/limit=25/genre=4412/json', tag: 'popular', storefront: 'IN', defaultLang: 'hi', forcedGenre: 'romance' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=35/genre=4416/json', tag: 'trending', storefront: 'US', defaultLang: 'en', forcedGenre: 'thriller' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=30/genre=4408/json', tag: 'trending', storefront: 'US', defaultLang: 'en', forcedGenre: 'horror' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=35/genre=4413/json', tag: 'featured', storefront: 'US', defaultLang: 'en', forcedGenre: 'science_fiction' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=35/genre=4402/json', tag: 'top_rated', storefront: 'US', defaultLang: 'en', forcedGenre: 'animation' },
  { url: 'https://itunes.apple.com/jp/rss/topmovies/limit=25/genre=4402/json', tag: 'top_rated', storefront: 'JP', defaultLang: 'ja', forcedGenre: 'animation' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=25/genre=4405/json', tag: 'top_rated', storefront: 'US', defaultLang: 'en', forcedGenre: 'documentary' },
  { url: 'https://itunes.apple.com/us/rss/topmovies/limit=30/genre=4410/json', tag: 'popular', storefront: 'US', defaultLang: 'en', forcedGenre: 'family' },
];

const MOVIES_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const DETAIL_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

let catalogCache: { data: MoviesResponse; expiresAt: number } | null = null;
const detailCache = new Map<string, { data: MovieDetail; expiresAt: number }>();

const LANGUAGE_LABELS: Record<Exclude<MovieLanguageId, 'all'>, string> = {
  en: 'English',
  hi: 'Hindi / Indian',
  ta: 'Tamil',
  te: 'Telugu',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
};

const STOREFRONT_DUB_LABEL: Record<string, string> = {
  US: 'English',
  UK: 'English',
  IN: 'Hindi / Indian Audio',
  JP: 'Japanese',
  KR: 'Korean',
  FR: 'French',
  ES: 'Spanish',
  DE: 'German',
  IT: 'Italian',
  BR: 'Portuguese (Brazil)',
};

function detectLanguage(
  spec: FeedSourceSpec,
  title: string,
  director: string | undefined,
  summary: string
): Exclude<MovieLanguageId, 'all'> {
  const combined = `${title} ${director || ''} ${summary}`.toLowerCase();

  if (/[\u0900-\u097F]/.test(combined)) return 'hi';
  if (/[\u0B80-\u0BFF]/.test(combined)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(combined)) return 'te';
  if (/[\u3040-\u30FF]/.test(combined)) return 'ja';
  if (/[\uAC00-\uD7AF]/.test(combined)) return 'ko';

  if (/\b(tamil|kollywood)\b/i.test(combined)) return 'ta';
  if (/\b(telugu|tollywood)\b/i.test(combined)) return 'te';
  if (/\b(hindi|bollywood)\b/i.test(combined)) return 'hi';

  if (spec.storefront === 'IN') {
    const indianMarkers =
      /\b(yrf|yash raj|dharma|t-series|eros|red chillies|salman|shah rukh|aamir|akshay|hrithik|ranbir|ranveer|alia|deepika|rajinikanth|kamal haasan|vijay|ajith|prabhas|allu arjun|mahesh babu|ntr|ram charan|mohanlal|mammootty|dulquer|kapoor|khan|kumar|sharma|singh|varma|shankar|rajamouli|bhansali|hirani|rohit shetty|kareena|katrina|surya|vikram|dhanush|pushpa|baahubali|stree|jawan|pathaan|animal|kalki|munjya|laapataa|12th fail|chhaava|singham|bhool|dhurandhar|kantara|drishyam|dangal|3 idiots|sholay)\b/i;
    if (indianMarkers.test(combined)) {
      return 'hi';
    }
    return 'en';
  }

  return spec.defaultLang;
}

function extractExplicitDubMarkers(text: string): string[] {
  const found = new Set<string>();
  if (/吹替/.test(text)) found.add('Japanese (Dubbed)');
  if (/\b(vf|french dubbed|en français)\b/i.test(text)) found.add('French (Dubbed)');
  if (/\b(castellano|español|spanish)\b/i.test(text)) found.add('Spanish (Dubbed)');
  if (/\b(deutsch|german)\b/i.test(text)) found.add('German (Dubbed)');
  if (/\b(hindi dubbed|in hindi|hindi)\b/i.test(text)) found.add('Hindi');
  if (/\b(tamil)\b/i.test(text)) found.add('Tamil');
  if (/\b(telugu)\b/i.test(text)) found.add('Telugu');
  if (/\b(malayalam)\b/i.test(text)) found.add('Malayalam');
  if (/\b(kannada)\b/i.test(text)) found.add('Kannada');
  if (/\b(english)\b/i.test(text)) found.add('English');
  return Array.from(found);
}

function deriveFeedDubbedLanguages(
  storefronts: string[],
  primaryLang: Exclude<MovieLanguageId, 'all'>,
  title: string,
  overview: string
): string[] {
  const set = new Set<string>();
  const primaryLabel = LANGUAGE_LABELS[primaryLang] || 'English';
  set.add(primaryLabel);

  for (const sf of storefronts) {
    const label = STOREFRONT_DUB_LABEL[sf];
    if (label && label !== primaryLabel) {
      set.add(label);
    }
  }

  for (const marker of extractExplicitDubMarkers(`${title} ${overview}`)) {
    set.add(marker);
  }

  return normalizeDubbedList(Array.from(set));
}

function normalizeDubbedList(list: string[]): string[] {
  const clean = new Set<string>(list);
  if (clean.has('Japanese (Dubbed & Subtitled)')) {
    clean.delete('Japanese');
    clean.delete('Japanese (Dubbed)');
    clean.delete('Japanese (Localized)');
  } else if (clean.has('Japanese (Dubbed)')) {
    clean.delete('Japanese');
    clean.delete('Japanese (Localized)');
  } else if (clean.has('Japanese (Localized)')) {
    clean.delete('Japanese');
  }
  if (clean.has('Hindi / Indian Release') && clean.has('Hindi / Indian Audio')) {
    clean.delete('Hindi / Indian Audio');
  }
  return Array.from(clean);
}

function buildWhereToWatch(title: string, releaseYear?: number, officialUrl?: string): MovieWatchOption[] {
  const queryText = encodeURIComponent(releaseYear ? `${title} ${releaseYear}` : title);
  const justWatchQuery = encodeURIComponent(title);
  const options: MovieWatchOption[] = [];

  if (officialUrl && officialUrl.startsWith('https://')) {
    options.push({
      name: 'Apple TV / iTunes',
      actionLabel: 'Rent or Buy on Apple TV',
      kind: 'store',
      url: officialUrl,
    });
  }

  options.push(
    {
      name: 'JustWatch',
      actionLabel: 'Check OTT availability',
      kind: 'stream_lookup',
      url: `https://www.justwatch.com/in/search?q=${justWatchQuery}`,
    },
    {
      name: 'Amazon Prime Video',
      actionLabel: 'Search on Prime Video',
      kind: 'stream_lookup',
      url: `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${justWatchQuery}`,
    },
    {
      name: 'Netflix',
      actionLabel: 'Search on Netflix',
      kind: 'stream_lookup',
      url: `https://www.netflix.com/search?q=${justWatchQuery}`,
    },
    {
      name: 'YouTube Movies',
      actionLabel: 'Find on YouTube Movies',
      kind: 'stream_lookup',
      url: `https://www.youtube.com/results?search_query=${queryText}+official+movie+trailer`,
    }
  );

  return options;
}

function mapGenreString(rawGenre: string, forcedGenre?: MovieGenreId): MovieGenreId[] {
  const g = rawGenre.toLowerCase();
  const ids = new Set<MovieGenreId>();
  if (forcedGenre && forcedGenre !== 'all') {
    ids.add(forcedGenre);
  }
  if (g.includes('action') || g.includes('adventure')) {
    if (g.includes('action')) ids.add('action');
    if (g.includes('adventure')) ids.add('adventure');
  }
  if (g.includes('comedy')) ids.add('comedy');
  if (g.includes('drama')) ids.add('drama');
  if (g.includes('romance')) ids.add('romance');
  if (g.includes('thriller') || g.includes('mystery') || g.includes('suspense')) ids.add('thriller');
  if (g.includes('horror')) ids.add('horror');
  if (g.includes('sci-fi') || g.includes('science fiction') || g.includes('fantasy')) {
    if (g.includes('fantasy')) ids.add('fantasy');
    if (g.includes('sci')) ids.add('science_fiction');
  }
  if (g.includes('animation') || g.includes('anime')) ids.add('animation');
  if (g.includes('documentary')) ids.add('documentary');
  if (g.includes('kids') || g.includes('family')) ids.add('family');
  if (g.includes('fantasy')) ids.add('fantasy');

  if (ids.size === 0) {
    ids.add('drama');
  }
  return Array.from(ids);
}

function upscaleArtwork(url: string | undefined, size: number): string | undefined {
  if (!url || !url.startsWith('http')) return undefined;
  return url.replace(/\/\d+x\d+bb\./, `/${size}x${size}bb.`);
}

interface RawItunesEntry {
  id?: { attributes?: { 'im:id'?: string } };
  'im:name'?: { label?: string };
  'im:artist'?: { label?: string };
  'im:releaseDate'?: { label?: string };
  'im:image'?: Array<{ label?: string }>;
  category?: { attributes?: { label?: string; term?: string } };
  summary?: { label?: string };
  link?: Array<{
    attributes?: { rel?: string; type?: string; href?: string };
  }>;
}

async function fetchItunesFeed(spec: FeedSourceSpec): Promise<MovieSummary[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    const response = await fetch(spec.url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (!response.ok) return [];
    const payload = (await response.json()) as {
      feed?: { entry?: RawItunesEntry[] };
    };

    const entries = Array.isArray(payload.feed?.entry) ? payload.feed.entry : [];
    const items: MovieSummary[] = [];

    entries.forEach((entry, index) => {
      const id = entry.id?.attributes?.['im:id'];
      const title = entry['im:name']?.label?.trim();
      if (!id || !title) return;

      const images = Array.isArray(entry['im:image']) ? entry['im:image'] : [];
      const largestRaw = images[images.length - 1]?.label;
      const posterUrl = upscaleArtwork(largestRaw, 540);
      const backdropUrl = upscaleArtwork(largestRaw, 900);

      const links = Array.isArray(entry.link) ? entry.link : [];
      const officialUrl = links.find((l) => l.attributes?.rel === 'alternate')?.attributes?.href;
      const trailerVideoUrl = links.find(
        (l) =>
          l.attributes?.rel === 'enclosure' &&
          typeof l.attributes?.type === 'string' &&
          l.attributes.type.startsWith('video/')
      )?.attributes?.href;

      const rawGenre =
        entry.category?.attributes?.label || entry.category?.attributes?.term || 'Movie';
      const releaseDate = entry['im:releaseDate']?.label;
      const parsedYear = releaseDate ? new Date(releaseDate).getFullYear() : NaN;
      const releaseYear = Number.isFinite(parsedYear) ? parsedYear : undefined;
      const director = entry['im:artist']?.label?.trim() || undefined;
      const overview =
        entry.summary?.label?.trim() || 'Synopsis provided on the official title detail card.';

      const langCode = detectLanguage(spec, title, director, overview);
      const originalLanguage = LANGUAGE_LABELS[langCode];

      items.push({
        id: String(id),
        title,
        director,
        genre: rawGenre,
        genreIds: mapGenreString(`${rawGenre} ${overview}`, spec.forcedGenre),
        language: langCode,
        languageLabel: originalLanguage,
        originalLanguage,
        dubbedLanguages: deriveFeedDubbedLanguages([spec.storefront], langCode, title, overview),
        storefrontCountry: spec.storefront,
        releaseDate: releaseDate ? releaseDate.slice(0, 10) : undefined,
        releaseYear,
        posterUrl,
        backdropUrl,
        overview,
        officialUrl,
        trailerVideoUrl,
        whereToWatch: buildWhereToWatch(title, releaseYear, officialUrl),
        collectionTags: [spec.tag],
        rank: index + 1,
        providerSource: 'itunes',
      });
    });

    return items;
  } catch {
    return [];
  }
}

export async function getMoviesCatalog(): Promise<MoviesResponse> {
  const now = Date.now();
  if (catalogCache && catalogCache.expiresAt > now) {
    return catalogCache.data;
  }

  const settled = await Promise.allSettled(ITUNES_FEED_SPECS.map((s) => fetchItunesFeed(s)));
  const merged = new Map<string, MovieSummary>();
  const storefrontsById = new Map<string, Set<string>>();

  for (const res of settled) {
    if (res.status !== 'fulfilled') continue;
    for (const movie of res.value) {
      let sfSet = storefrontsById.get(movie.id);
      if (!sfSet) {
        sfSet = new Set<string>();
        storefrontsById.set(movie.id, sfSet);
      }
      sfSet.add(movie.storefrontCountry);

      const existing = merged.get(movie.id);
      if (!existing) {
        merged.set(movie.id, movie);
      } else {
        const tagSet = new Set([...existing.collectionTags, ...movie.collectionTags]);
        const genreSet = new Set([...existing.genreIds, ...movie.genreIds]);
        const isGlobalEnglishRelease =
          existing.storefrontCountry === 'US' ||
          existing.storefrontCountry === 'UK' ||
          movie.storefrontCountry === 'US' ||
          movie.storefrontCountry === 'UK';
        const preferredLang = isGlobalEnglishRelease
          ? existing.language === 'en' || movie.language === 'en'
            ? 'en'
            : existing.language
          : existing.language;
        const dubSet = new Set([...existing.dubbedLanguages, ...movie.dubbedLanguages]);

        merged.set(movie.id, {
          ...existing,
          language: preferredLang,
          languageLabel: LANGUAGE_LABELS[preferredLang],
          originalLanguage: LANGUAGE_LABELS[preferredLang],
          dubbedLanguages: normalizeDubbedList(Array.from(dubSet)),
          collectionTags: Array.from(tagSet),
          genreIds: Array.from(genreSet),
          trailerVideoUrl: existing.trailerVideoUrl || movie.trailerVideoUrl,
          officialUrl: existing.officialUrl || movie.officialUrl,
          releaseDate: existing.releaseDate || movie.releaseDate,
          rank: Math.min(existing.rank, movie.rank),
        });
      }
    }
  }

  const movies = Array.from(merged.values()).sort((a, b) => a.rank - b.rank);
  if (movies.length === 0 && catalogCache) {
    return catalogCache.data;
  }
  if (movies.length === 0) {
    throw new Error('Movie catalog provider is temporarily unavailable.');
  }

  const activeLangSet = new Set(movies.map((m) => m.language));
  const languages = MOVIE_LANGUAGES.filter(
    (opt) => opt.id === 'all' || activeLangSet.has(opt.id)
  );

  const response: MoviesResponse = {
    movies,
    genres: MOVIE_GENRES,
    languages,
    providerName: 'Apple iTunes Multi-Region Movies Catalog',
    providerAttribution:
      'Multi-region catalog metadata, dubbed/localized editions, release dates, official trailers via Apple iTunes Store, and streaming links.',
    fetchedAt: new Date().toISOString(),
    total: movies.length,
  };

  catalogCache = {
    data: response,
    expiresAt: now + MOVIES_CACHE_TTL_MS,
  };

  return response;
}

const REGIONAL_DUB_CHECK_STORES: ReadonlyArray<{ country: string; label: string }> = [
  { country: 'us', label: 'English' },
  { country: 'in', label: 'Hindi / Indian Audio' },
  { country: 'fr', label: 'French' },
  { country: 'es', label: 'Spanish' },
  { country: 'de', label: 'German' },
  { country: 'jp', label: 'Japanese' },
  { country: 'kr', label: 'Korean' },
  { country: 'it', label: 'Italian' },
  { country: 'br', label: 'Portuguese (Brazil)' },
];

interface LookupResultRow {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  primaryGenreName?: string;
  releaseDate?: string;
  artworkUrl100?: string;
  trackTimeMillis?: number;
  contentAdvisoryRating?: string;
  country?: string;
  shortDescription?: string;
  longDescription?: string;
  previewUrl?: string;
  trackViewUrl?: string;
}

async function detectRegionalDubbedEditions(
  id: string,
  baseDubs: string[]
): Promise<{
  primaryItem?: LookupResultRow;
  dubbedLanguages: string[];
}> {
  const dubSet = new Set<string>(baseDubs);
  let primaryItem: LookupResultRow | undefined;

  const settled = await Promise.allSettled(
    REGIONAL_DUB_CHECK_STORES.map(async (store) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3200);
      try {
        const res = await fetch(
          `https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&country=${store.country}`,
          { signal: controller.signal, headers: { Accept: 'application/json' } }
        );
        clearTimeout(timer);
        if (!res.ok) return null;
        const json = (await res.json()) as { results?: LookupResultRow[] };
        const row = Array.isArray(json.results) ? json.results[0] : undefined;
        return row ? { store, row } : null;
      } catch {
        clearTimeout(timer);
        return null;
      }
    })
  );

  for (const res of settled) {
    if (res.status !== 'fulfilled' || !res.value) continue;
    const { store, row } = res.value;
    if (!primaryItem && (store.country === 'us' || store.country === 'in')) {
      primaryItem = row;
    } else if (!primaryItem) {
      primaryItem = row;
    }

    const title = row.trackName || '';
    const desc = `${row.shortDescription || ''} ${row.longDescription || ''}`;

    if (store.country === 'jp') {
      if (/吹替/.test(title)) {
        dubSet.add('Japanese (Dubbed & Subtitled)');
      } else {
        dubSet.add('Japanese (Localized)');
      }
    } else if (store.country === 'in') {
      dubSet.add('Hindi / Indian Release');
      for (const m of extractExplicitDubMarkers(`${title} ${desc}`)) {
        dubSet.add(m);
      }
    } else {
      dubSet.add(store.label);
    }
  }

  return {
    primaryItem,
    dubbedLanguages: normalizeDubbedList(Array.from(dubSet)),
  };
}

export async function getMovieDetail(idRaw: string): Promise<MovieDetail | null> {
  const id = idRaw.trim();
  if (!/^\d{3,16}$/.test(id)) {
    return null;
  }

  const now = Date.now();
  const cached = detailCache.get(id);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const catalog = await getMoviesCatalog();
  const baseMovie = catalog.movies.find((m) => m.id === id);

  try {
    const { primaryItem: item, dubbedLanguages } = await detectRegionalDubbedEditions(
      id,
      baseMovie?.dubbedLanguages ?? []
    );

    if (item && item.trackName) {
      const runtimeMinutes =
        typeof item.trackTimeMillis === 'number' && item.trackTimeMillis > 0
          ? Math.round(item.trackTimeMillis / 60000)
          : undefined;
      const releaseDate = item.releaseDate
        ? item.releaseDate.slice(0, 10)
        : baseMovie?.releaseDate;
      const releaseYear = releaseDate ? new Date(releaseDate).getFullYear() : baseMovie?.releaseYear;
      const officialUrl = item.trackViewUrl || baseMovie?.officialUrl;
      const langCode = baseMovie?.language || 'en';
      const origLang = baseMovie?.originalLanguage || LANGUAGE_LABELS[langCode];

      const detail: MovieDetail = {
        id,
        title: item.trackName,
        director: item.artistName || baseMovie?.director,
        genre: item.primaryGenreName || baseMovie?.genre || 'Movie',
        genreIds:
          baseMovie?.genreIds ||
          mapGenreString(`${item.primaryGenreName || ''} ${item.longDescription || ''}`),
        language: langCode,
        languageLabel: baseMovie?.languageLabel || origLang,
        originalLanguage: origLang,
        dubbedLanguages: dubbedLanguages.length > 0 ? dubbedLanguages : [origLang],
        storefrontCountry: baseMovie?.storefrontCountry || item.country || 'US',
        releaseDate,
        releaseYear: Number.isFinite(releaseYear) ? releaseYear : undefined,
        posterUrl: upscaleArtwork(item.artworkUrl100, 600) || baseMovie?.posterUrl,
        backdropUrl: upscaleArtwork(item.artworkUrl100, 1000) || baseMovie?.backdropUrl,
        overview: item.shortDescription || baseMovie?.overview || item.longDescription || '',
        longOverview: item.longDescription || item.shortDescription || baseMovie?.overview,
        advisoryRating: item.contentAdvisoryRating || baseMovie?.advisoryRating,
        officialUrl,
        trailerVideoUrl: item.previewUrl || baseMovie?.trailerVideoUrl,
        whereToWatch: buildWhereToWatch(
          item.trackName,
          Number.isFinite(releaseYear) ? releaseYear : undefined,
          officialUrl
        ),
        collectionTags: baseMovie?.collectionTags || ['featured'],
        rank: baseMovie?.rank || 1,
        providerSource: 'itunes',
        runtimeMinutes,
        country: item.country || undefined,
        providerAttribution:
          'Catalog metadata, multi-region dubbed editions & trailers via Apple iTunes Store.',
        fetchedAt: new Date().toISOString(),
      };

      detailCache.set(id, { data: detail, expiresAt: now + DETAIL_CACHE_TTL_MS });
      return detail;
    }
  } catch {
    // Fallback cleanly to baseMovie if lookup temporarily fails
  }

  if (!baseMovie) return null;

  const fallbackDetail: MovieDetail = {
    ...baseMovie,
    longOverview: baseMovie.overview,
    providerAttribution:
      'Catalog metadata, multi-region dubbed editions & trailers via Apple iTunes Store.',
    fetchedAt: new Date().toISOString(),
  };

  return fallbackDetail;
}
