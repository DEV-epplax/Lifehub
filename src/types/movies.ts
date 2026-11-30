export type MovieCollectionTab = 'featured' | 'trending' | 'popular' | 'top_rated';

export type MovieGenreId =
  | 'all'
  | 'action'
  | 'adventure'
  | 'comedy'
  | 'drama'
  | 'romance'
  | 'thriller'
  | 'horror'
  | 'science_fiction'
  | 'animation'
  | 'documentary'
  | 'family'
  | 'fantasy';

export type MovieLanguageId =
  | 'all'
  | 'en'
  | 'hi'
  | 'ta'
  | 'te'
  | 'ja'
  | 'ko'
  | 'es'
  | 'fr'
  | 'de';

export interface MovieGenreOption {
  id: MovieGenreId;
  labelEn: string;
  labelHi: string;
}

export interface MovieLanguageOption {
  id: MovieLanguageId;
  labelEn: string;
  labelHi: string;
}

export interface MovieWatchOption {
  name: string;
  actionLabel: string;
  kind: 'store' | 'stream_lookup';
  url: string;
}

export interface MovieSummary {
  id: string;
  title: string;
  director?: string;
  genre: string;
  genreIds: MovieGenreId[];
  language: Exclude<MovieLanguageId, 'all'>;
  languageLabel: string;
  originalLanguage: string;
  dubbedLanguages: string[];
  storefrontCountry: string;
  releaseDate?: string;
  releaseYear?: number;
  posterUrl?: string;
  backdropUrl?: string;
  overview: string;
  advisoryRating?: string;
  officialUrl?: string;
  trailerVideoUrl?: string;
  whereToWatch: MovieWatchOption[];
  collectionTags: MovieCollectionTab[];
  rank: number;
  providerSource: 'itunes' | 'tmdb';
}

export interface MovieDetail extends MovieSummary {
  runtimeMinutes?: number;
  country?: string;
  longOverview?: string;
  castNote?: string;
  providerAttribution: string;
  fetchedAt: string;
}

export interface MoviesResponse {
  movies: MovieSummary[];
  genres: MovieGenreOption[];
  languages: MovieLanguageOption[];
  providerName: string;
  providerAttribution: string;
  fetchedAt: string;
  total: number;
}
