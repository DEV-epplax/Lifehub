import {
  Calendar,
  Clock,
  ExternalLink,
  Film,
  Globe,
  Heart,
  Play,
  Search,
  Tv,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { modulesApiService } from '../../services/modulesApiService';
import { storageService } from '../../services/storageService';
import type { LanguageCode } from '../../types/app';
import type {
  MovieCollectionTab,
  MovieDetail,
  MovieGenreId,
  MovieLanguageId,
  MovieSummary,
  MoviesResponse,
} from '../../types/movies';

interface MoviesViewProps {
  language: LanguageCode;
  t: TranslationDictionary;
}

type SortMode = 'rank' | 'year' | 'title';

export function MoviesView({ language, t }: MoviesViewProps) {
  const [catalog, setCatalog] = useState<MoviesResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MovieCollectionTab | 'favourites'>('featured');
  const [activeLanguage, setActiveLanguage] = useState<MovieLanguageId>('all');
  const [activeGenre, setActiveGenre] = useState<MovieGenreId>('all');
  const [sortBy, setSortBy] = useState<SortMode>('rank');
  const [query, setQuery] = useState<string>('');
  const [favMovies, setFavMovies] = useState<MovieSummary[]>(() =>
    storageService.getFavouriteMovies()
  );
  const [recentMovies, setRecentMovies] = useState<MovieSummary[]>(() =>
    storageService.getRecentViewedMovies()
  );
  const [selectedDetail, setSelectedDetail] = useState<MovieDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [showTrailer, setShowTrailer] = useState<boolean>(false);

  const loadCatalog = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await modulesApiService.getMoviesCatalog(signal);
      if (!signal?.aborted) {
        setCatalog(data);
        setLoading(false);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!signal?.aborted) {
        setError(err instanceof Error ? err.message : 'Unable to load movies catalog.');
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadCatalog(controller.signal);
    return () => controller.abort();
  }, [loadCatalog]);

  useEffect(() => {
    if (!selectedDetail && !detailLoading) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedDetail(null);
        setShowTrailer(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDetail, detailLoading]);

  const openMovieDetail = async (movie: MovieSummary) => {
    setRecentMovies(storageService.recordViewedMovie(movie));
    setShowTrailer(false);
    setDetailLoading(true);
    try {
      const detail = await modulesApiService.getMovieDetail(movie.id);
      setSelectedDetail(detail);
      setDetailLoading(false);
    } catch {
      setSelectedDetail({
        ...movie,
        longOverview: movie.overview,
        providerAttribution: catalog?.providerAttribution || 'Official catalog metadata.',
        fetchedAt: new Date().toISOString(),
      });
      setDetailLoading(false);
    }
  };

  const handleToggleFav = (movie: MovieSummary) => {
    setFavMovies(storageService.toggleFavouriteMovie(movie));
  };

  const favIds = useMemo(() => new Set(favMovies.map((m) => m.id)), [favMovies]);

  const visibleMovies = useMemo(() => {
    const source = activeTab === 'favourites' ? favMovies : catalog?.movies ?? [];
    const q = query.trim().toLowerCase();

    const filtered = source.filter((m) => {
      if (
        activeTab !== 'favourites' &&
        !q &&
        activeGenre === 'all' &&
        activeLanguage === 'all' &&
        !m.collectionTags.includes(activeTab)
      ) {
        return false;
      }
      if (activeLanguage !== 'all' && m.language !== activeLanguage) {
        return false;
      }
      if (activeGenre !== 'all' && !m.genreIds.includes(activeGenre)) {
        return false;
      }
      if (q) {
        return (
          m.title.toLowerCase().includes(q) ||
          (m.director?.toLowerCase().includes(q) ?? false) ||
          m.genre.toLowerCase().includes(q) ||
          (m.languageLabel?.toLowerCase().includes(q) ?? false) ||
          (m.dubbedLanguages?.some((d) => d.toLowerCase().includes(q)) ?? false)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'year') {
        const dateA = a.releaseDate || `${a.releaseYear ?? 0}`;
        const dateB = b.releaseDate || `${b.releaseYear ?? 0}`;
        return dateB.localeCompare(dateA);
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return a.rank - b.rank;
    });
  }, [activeTab, activeLanguage, activeGenre, catalog, favMovies, query, sortBy]);

  const isSafeHttps = (url?: string) => {
    if (!url) return false;
    try {
      return new URL(url).protocol === 'https:';
    } catch {
      return false;
    }
  };

  const formatReleaseDisplay = (releaseDate?: string, releaseYear?: number) => {
    if (releaseDate) {
      try {
        const parsed = new Date(`${releaseDate}T00:00:00Z`);
        if (!Number.isNaN(parsed.getTime())) {
          return parsed.toLocaleDateString(language === 'hi' ? 'en-IN' : 'en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
          });
        }
      } catch {
        return releaseDate;
      }
    }
    return releaseYear ? String(releaseYear) : undefined;
  };

  return (
    <div className="space-y-6">
      {/* Editorial Cinema Header Directly on Canvas */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#261633] dark:text-[#FDF2F4]">
              {t.moviesTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1">
              {t.moviesSubtitle}
            </p>
          </div>

          {catalog && (
            <p className="text-xs font-medium text-[#6A527A] dark:text-[#D6BEDC] tabular-nums shrink-0">
              {visibleMovies.length} / {catalog.total} · {t.moviesDiscoveryNote}
            </p>
          )}
        </div>

        {/* Crisp Underline Collection Tabs */}
        <nav
          aria-label="Movie collections"
          className="flex items-center gap-6 overflow-x-auto border-b border-[#ECCAD1] dark:border-[#513666]"
        >
          {(
            [
              { id: 'featured', label: t.moviesTabFeatured },
              { id: 'trending', label: t.moviesTabTrending },
              { id: 'popular', label: t.moviesTabPopular },
              { id: 'top_rated', label: t.moviesTabTopRated },
              { id: 'favourites', label: `${t.moviesTabFavourites} (${favMovies.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#E54F6D] text-[#261633] dark:text-[#FDF2F4]'
                  : 'border-transparent text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Single Unified Search + Language + Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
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
                  storageService.addMovieRecentSearch(query.trim());
                }
              }}
              placeholder={t.moviesSearchPlaceholder}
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

          <div className="flex items-center gap-2 shrink-0">
            {(catalog?.languages?.length ?? 0) > 0 && (
              <select
                aria-label={t.moviesLanguageFilterLabel}
                value={activeLanguage}
                onChange={(e) => setActiveLanguage(e.target.value as MovieLanguageId)}
                className="h-10 px-3 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
              >
                {(catalog?.languages ?? []).map((langOpt) => (
                  <option key={langOpt.id} value={langOpt.id}>
                    {langOpt.id === 'all'
                      ? `${t.moviesLanguageFilterLabel}: ${language === 'hi' ? langOpt.labelHi : langOpt.labelEn}`
                      : language === 'hi'
                        ? langOpt.labelHi
                        : langOpt.labelEn}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Sort movies"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
            >
              <option value="rank">{t.moviesSortRank}</option>
              <option value="year">{t.moviesSortYear}</option>
              <option value="title">{t.moviesSortTitle}</option>
            </select>
          </div>
        </div>

        {/* Clean Single-Row Scrollable Genre Strip */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {(catalog?.genres ?? []).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGenre(g.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                activeGenre === g.id
                  ? 'bg-[#FAE3E3] dark:bg-[#39244A] text-[#724E91] dark:text-[#74D3AE] font-semibold'
                  : 'text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4]'
              }`}
            >
              {language === 'hi' ? g.labelHi : g.labelEn}
            </button>
          ))}
        </div>
      </header>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 p-4 flex items-center justify-between gap-3 text-sm text-rose-700 dark:text-rose-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadCatalog()}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 font-semibold text-xs cursor-pointer"
          >
            {t.retryButton}
          </button>
        </div>
      )}

      {/* Recently Viewed Strip */}
      {recentMovies.length > 0 && activeTab !== 'favourites' && !query && (
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4]">
            {t.moviesRecentlyViewed}
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {recentMovies.slice(0, 6).map((m) => (
              <button
                key={`recent-${m.id}`}
                type="button"
                onClick={() => void openMovieDetail(m)}
                className="shrink-0 w-48 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] p-2.5 flex items-center gap-2.5 text-left cursor-pointer"
              >
                {m.posterUrl ? (
                  <img
                    src={m.posterUrl}
                    alt=""
                    className="w-10 h-14 object-cover rounded-lg shrink-0"
                  />
                ) : (
                  <span className="w-10 h-14 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] shrink-0" />
                )}
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] truncate">
                    {m.title}
                  </span>
                  <span className="block text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate mt-0.5 tabular-nums">
                    {m.releaseDate || m.releaseYear || m.genre}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Editorial Poster Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] animate-pulse"
            />
          ))}
        </div>
      ) : visibleMovies.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-8 text-center text-sm text-[#6A527A] dark:text-[#D6BEDC]">
          {t.moviesNoResults}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {visibleMovies.map((movie) => {
            const isFav = favIds.has(movie.id);
            const releaseStr = formatReleaseDisplay(movie.releaseDate, movie.releaseYear);
            return (
              <article key={movie.id} className="group flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void openMovieDetail(movie)}
                  className="text-left cursor-pointer focus:outline-none space-y-2.5"
                >
                  <div className="aspect-[2/3] rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] group-hover:border-[#E54F6D] relative overflow-hidden transition-colors">
                    {movie.posterUrl ? (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Film className="w-8 h-8 text-[#6A527A] dark:text-[#D6BEDC]" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 px-0.5">
                    <h3 className="text-sm font-bold text-[#261633] dark:text-[#FDF2F4] line-clamp-2 leading-snug group-hover:text-[#E54F6D] transition-colors">
                      {movie.title}
                    </h3>
                    <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                      {movie.languageLabel || 'English'} · {movie.genre}
                    </p>
                    {movie.dubbedLanguages && movie.dubbedLanguages.length > 1 && (
                      <p className="text-[11px] font-medium text-[#724E91] dark:text-[#74D3AE] truncate">
                        Dubbed: {movie.dubbedLanguages.slice(0, 2).join(' · ')}
                        {movie.dubbedLanguages.length > 2
                          ? ` +${movie.dubbedLanguages.length - 2}`
                          : ''}
                      </p>
                    )}
                    {releaseStr && (
                      <p className="text-[11px] text-[#6A527A]/85 dark:text-[#D6BEDC]/85 truncate tabular-nums">
                        {releaseStr}
                      </p>
                    )}
                  </div>
                </button>

                <div className="flex items-center justify-between gap-2 px-0.5 mt-auto">
                  <button
                    type="button"
                    onClick={() => void openMovieDetail(movie)}
                    className="text-[11px] font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
                  >
                    {movie.trailerVideoUrl ? t.moviesWatchTrailer : 'Where to Watch & Info'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFav(movie)}
                    aria-label={isFav ? t.removeFromFavourites : t.addToFavourites}
                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#FAE3E3] dark:hover:bg-[#39244A] cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav ? 'text-[#E54F6D] fill-[#E54F6D]' : 'text-[#6A527A] dark:text-[#D6BEDC]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Movie Detail, Dubbed Languages, Where to Watch & Legal Trailer Preview Modal */}
      {(selectedDetail || detailLoading) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedDetail?.title || 'Movie detail'}
          className="fixed inset-0 z-50 bg-[#140B1C]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => {
            setSelectedDetail(null);
            setShowTrailer(false);
          }}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading && !selectedDetail ? (
              <div className="py-12 text-center text-sm text-[#6A527A] dark:text-[#D6BEDC]">
                Loading movie details...
              </div>
            ) : (
              selectedDetail && (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-[#261633] dark:text-[#FDF2F4]">
                        {selectedDetail.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#6A527A] dark:text-[#D6BEDC] mt-1 tabular-nums">
                        {selectedDetail.languageLabel || 'English'}
                        {' · '}
                        {selectedDetail.genre}
                        {selectedDetail.releaseYear ? ` · ${selectedDetail.releaseYear}` : ''}
                        {selectedDetail.runtimeMinutes
                          ? ` · ${selectedDetail.runtimeMinutes} min`
                          : ''}
                        {selectedDetail.advisoryRating
                          ? ` · ${selectedDetail.advisoryRating}`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDetail(null);
                        setShowTrailer(false);
                      }}
                      aria-label={t.closeModal}
                      className="w-9 h-9 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] flex items-center justify-center text-[#261633] dark:text-[#FDF2F4] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {showTrailer && isSafeHttps(selectedDetail.trailerVideoUrl) ? (
                    <div className="space-y-2">
                      <video
                        key={selectedDetail.trailerVideoUrl}
                        src={selectedDetail.trailerVideoUrl}
                        controls
                        autoPlay
                        playsInline
                        className="w-full max-h-[380px] rounded-xl bg-black"
                      />
                      <button
                        type="button"
                        onClick={() => setShowTrailer(false)}
                        className="text-xs font-medium text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
                      >
                        {t.moviesCloseTrailer}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-5">
                      {selectedDetail.posterUrl && (
                        <img
                          src={selectedDetail.posterUrl}
                          alt={selectedDetail.title}
                          className="w-36 sm:w-44 aspect-[2/3] object-cover rounded-xl border border-[#ECCAD1] dark:border-[#513666] shrink-0 self-start"
                        />
                      )}
                      <div className="space-y-4 flex-1 min-w-0">
                        <p className="text-sm leading-relaxed text-[#261633] dark:text-[#FDF2F4]">
                          {selectedDetail.longOverview || selectedDetail.overview}
                        </p>

                        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-3 border-t border-[#ECCAD1] dark:border-[#513666]">
                          <div>
                            <dt className="text-[#6A527A] dark:text-[#D6BEDC]">
                              {t.moviesDirectorLabel}
                            </dt>
                            <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] mt-0.5">
                              {selectedDetail.director || t.unavailable}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" aria-hidden="true" />
                              <span>{t.moviesReleaseLabel}</span>
                            </dt>
                            <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-0.5">
                              {formatReleaseDisplay(
                                selectedDetail.releaseDate,
                                selectedDetail.releaseYear
                              ) || t.unavailable}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1">
                              <Globe className="w-3 h-3" aria-hidden="true" />
                              <span>{t.moviesLanguageLabel}</span>
                            </dt>
                            <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] mt-0.5">
                              {selectedDetail.languageLabel || 'English'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#6A527A] dark:text-[#D6BEDC] inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              <span>{t.moviesRuntimeLabel}</span>
                            </dt>
                            <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] tabular-nums mt-0.5">
                              {selectedDetail.runtimeMinutes
                                ? `${selectedDetail.runtimeMinutes} min`
                                : t.unavailable}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#6A527A] dark:text-[#D6BEDC]">
                              {t.moviesCountryLabel}
                            </dt>
                            <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] mt-0.5">
                              {selectedDetail.country ||
                                selectedDetail.storefrontCountry ||
                                t.unavailable}
                            </dd>
                          </div>
                          {selectedDetail.advisoryRating && (
                            <div>
                              <dt className="text-[#6A527A] dark:text-[#D6BEDC]">
                                {t.moviesAdvisoryLabel}
                              </dt>
                              <dd className="font-semibold text-[#261633] dark:text-[#FDF2F4] mt-0.5">
                                {selectedDetail.advisoryRating}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <div className="flex flex-wrap gap-2.5 pt-2">
                          {isSafeHttps(selectedDetail.trailerVideoUrl) && (
                            <button
                              type="button"
                              onClick={() => setShowTrailer(true)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E54F6D] text-white text-xs font-semibold hover:bg-[#D63B5B] cursor-pointer"
                            >
                              <Play className="w-4 h-4" aria-hidden="true" />
                              <span>{t.moviesWatchTrailer}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleToggleFav(selectedDetail)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                favIds.has(selectedDetail.id)
                                  ? 'text-[#E54F6D] fill-[#E54F6D]'
                                  : 'text-[#6A527A] dark:text-[#D6BEDC]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>
                              {favIds.has(selectedDetail.id)
                                ? t.removeFromFavourites
                                : t.addToFavourites}
                            </span>
                          </button>

                          {isSafeHttps(selectedDetail.officialUrl) && (
                            <a
                              href={selectedDetail.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-medium text-[#261633] dark:text-[#FDF2F4]"
                            >
                              <span>{t.moviesOfficialLink}</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dubbed & Localized Audio Languages (Clean Hairline Section) */}
                  {selectedDetail.dubbedLanguages && selectedDetail.dubbedLanguages.length > 0 && (
                    <div className="pt-4 border-t border-[#ECCAD1] dark:border-[#513666] space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <h3 className="text-xs font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                          <span>{t.moviesDubbedLabel}</span>
                        </h3>
                        <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                          {t.moviesDubbedNote}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] leading-relaxed">
                        {selectedDetail.dubbedLanguages.join(' · ')}
                      </p>
                    </div>
                  )}

                  {/* Where to Watch Platforms (Clean Hairline Section) */}
                  {selectedDetail.whereToWatch && selectedDetail.whereToWatch.length > 0 && (
                    <div className="pt-4 border-t border-[#ECCAD1] dark:border-[#513666] space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <h3 className="text-xs font-bold text-[#261633] dark:text-[#FDF2F4] inline-flex items-center gap-1.5">
                          <Tv className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                          <span>{t.moviesWhereToWatchTitle}</span>
                        </h3>
                        <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                          {t.moviesWhereToWatchNote}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {selectedDetail.whereToWatch.map((opt) =>
                          isSafeHttps(opt.url) ? (
                            <a
                              key={opt.name}
                              href={opt.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-colors"
                            >
                              <div className="min-w-0">
                                <span className="block text-xs font-bold text-[#261633] dark:text-[#FDF2F4] truncate">
                                  {opt.name}
                                </span>
                                <span className="block text-[10px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                                  {opt.actionLabel}
                                </span>
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE] shrink-0" aria-hidden="true" />
                            </a>
                          ) : null
                        )}
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] border-t border-[#ECCAD1] dark:border-[#513666] pt-3">
                    {selectedDetail.providerAttribution}
                  </p>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
