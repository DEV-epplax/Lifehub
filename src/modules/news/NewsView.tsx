import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  Clock,
  Flame,
  Info,
  LayoutGrid,
  MapPin,
  Newspaper,
  Play,
  Radio,
  RefreshCw,
  Search,
  Trash2,
  Tv,
  X,
  Zap,
} from 'lucide-react';
import { type FormEvent, type TouchEvent, useCallback, useEffect, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/translations';
import { newsApiService } from '../../services/newsApiService';
import { storageService } from '../../services/storageService';
import type { AppPreferences } from '../../types/app';
import type {
  ChannelRecord,
  NewsArticle,
  NewsCategoryId,
  NewsFeedResponse,
} from '../../types/news';
import type { CityLocation } from '../../types/weather';
import { ArticleDetailView } from './components/ArticleDetailView';
import {
  ALL_NEWS_CATEGORIES,
  CategoryBrowserView,
  renderCategoryIcon,
} from './components/CategoryBrowserModal';
import { LiveTvView } from './components/LiveTvView';
import { NewsCard, NewsCardSkeleton } from './components/NewsCard';

interface NewsViewProps {
  weatherCity: CityLocation | null;
  preferences: AppPreferences;
  t: TranslationDictionary;
}

type NewsScreenMode = 'home' | 'category' | 'search' | 'more' | 'live_tv' | 'article';

interface FeedBucket {
  articles: NewsArticle[];
  nextCursor: string | null;
  hasMore: boolean;
  totalAvailable?: number;
  loading: boolean;
  loadingMore: boolean;
  refreshing: boolean;
  error: string | null;
  pageError: string | null;
  coverageLabel?: string;
  trendingLabel?: string;
  limitationNote?: string;
  initialized: boolean;
}

const EMPTY_BUCKET: FeedBucket = {
  articles: [],
  nextCursor: null,
  hasMore: false,
  loading: false,
  loadingMore: false,
  refreshing: false,
  error: null,
  pageError: null,
  initialized: false,
};

const HOMEPAGE_CIRCULAR_CATEGORIES: NewsCategoryId[] = [
  'local',
  'live_tv',
  'breaking',
  'state',
  'country',
  'international',
  'politics',
  'sports',
  'business',
  'technology',
  'entertainment',
  'education',
  'health',
  'science',
  'weather',
  'trending',
  'more',
];

function dedupAppendArticles(existing: NewsArticle[], incoming: NewsArticle[]): NewsArticle[] {
  const seen = new Set(existing.map((a) => a.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function NewsView({ weatherCity, preferences, t }: NewsViewProps) {
  const [screenMode, setScreenMode] = useState<NewsScreenMode>('home');
  const [activeCategory, setActiveCategory] = useState<NewsCategoryId>('country');
  const [searchDraft, setSearchDraft] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    storageService.getNewsRecentSearches()
  );
  const [favCategoryIds, setFavCategoryIds] = useState<NewsCategoryId[]>(() =>
    storageService.getFavouriteCategoryIds()
  );

  // Homepage bundle (Local + Breaking + Top Headlines + Trending + Latest batch 1)
  const [homeData, setHomeData] = useState<NewsFeedResponse | null>(null);
  const [homeLoading, setHomeLoading] = useState(true);
  const [homeRefreshing, setHomeRefreshing] = useState(false);
  const [homeError, setHomeError] = useState<string | null>(null);
  const homeLoadedKeyRef = useRef<string>('');

  // Independent per-feed infinite scroll buckets (Latest Home + Category + Search)
  const [feedStore, setFeedStore] = useState<Record<string, FeedBucket>>({});
  const feedStoreRef = useRef<Record<string, FeedBucket>>({});
  feedStoreRef.current = feedStore;
  const inFlightKeysRef = useRef<Set<string>>(new Set());

  // Live TV preview strip on Homepage
  const [previewChannels, setPreviewChannels] = useState<ChannelRecord[]>([]);
  const [selectedLiveChannelId, setSelectedLiveChannelId] = useState<string | null>(null);

  // Article reader + return navigation state
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [returnModeFromArticle, setReturnModeFromArticle] = useState<'home' | 'category' | 'search'>(
    'home'
  );
  const [returnModeFromSubView, setReturnModeFromSubView] = useState<'home' | 'category' | 'search'>(
    'home'
  );

  // Exact scroll position memory per screen mode (PRD v2.7 Sec 12 & 27)
  const savedScrollYRef = useRef<Record<'home' | 'category' | 'search', number>>({
    home: 0,
    category: 0,
    search: 0,
  });
  const pendingRestoreModeRef = useRef<'home' | 'category' | 'search' | null>(null);

  // Infinite scroll sentinel
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);

  // Mobile Pull-to-Refresh touch tracking
  const touchStartYRef = useRef<number | null>(null);
  const [pullDistance, setPullDistance] = useState(0);

  const cityParam = weatherCity?.name;
  const stateParam = weatherCity?.admin1;
  const countryParam = weatherCity?.country;

  const homeContextKey = `${preferences.language}|${cityParam ?? ''}|${stateParam ?? ''}|${countryParam ?? ''}`;
  const homeLatestKey = `${homeContextKey}|latest_home`;
  const activeFeedKey =
    screenMode === 'category'
      ? `${homeContextKey}|cat|${activeCategory}`
      : screenMode === 'search'
        ? `${homeContextKey}|search|${submittedSearch}`
        : homeLatestKey;

  const loadHomepage = useCallback(
    async (options?: { refreshOnly?: boolean }) => {
      const requestKey = `home:${homeContextKey}`;
      if (inFlightKeysRef.current.has(requestKey)) return;
      inFlightKeysRef.current.add(requestKey);

      if (options?.refreshOnly) {
        setHomeRefreshing(true);
      } else {
        setHomeLoading(true);
      }
      setHomeError(null);

      try {
        const res = await newsApiService.getNewsHomepage({
          lang: preferences.language,
          city: cityParam,
          state: stateParam,
          country: countryParam,
        });
        setHomeData(res);
        homeLoadedKeyRef.current = homeContextKey;

        // Seed or refresh the Homepage "Latest News" infinite scroll bucket
        setFeedStore((prev) => ({
          ...prev,
          [homeLatestKey]: {
            articles: res.articles,
            nextCursor: res.nextCursor ?? null,
            hasMore: Boolean(res.hasMore),
            totalAvailable: res.totalAvailable,
            loading: false,
            loadingMore: false,
            refreshing: false,
            error: null,
            pageError: null,
            coverageLabel: res.coverageLabel,
            initialized: true,
          },
        }));
      } catch (err) {
        setHomeError(err instanceof Error ? err.message : 'Unable to load news homepage.');
      } finally {
        inFlightKeysRef.current.delete(requestKey);
        setHomeLoading(false);
        setHomeRefreshing(false);
      }
    },
    [cityParam, countryParam, homeContextKey, homeLatestKey, preferences.language, stateParam]
  );

  const loadFeedPage = useCallback(
    async (opts: {
      bucketKey: string;
      category: NewsCategoryId;
      queryText?: string;
      cursor?: string | null;
      mode: 'initial' | 'append' | 'refresh';
    }) => {
      const inflightId = `${opts.bucketKey}|${opts.cursor ?? 'first'}|${opts.mode}`;
      if (inFlightKeysRef.current.has(inflightId)) return;
      inFlightKeysRef.current.add(inflightId);

      setFeedStore((prev) => {
        const current = prev[opts.bucketKey] ?? EMPTY_BUCKET;
        return {
          ...prev,
          [opts.bucketKey]: {
            ...current,
            loading: opts.mode === 'initial',
            loadingMore: opts.mode === 'append',
            refreshing: opts.mode === 'refresh',
            error: opts.mode === 'initial' ? null : current.error,
            pageError: opts.mode === 'append' ? null : current.pageError,
          },
        };
      });

      try {
        const res = await newsApiService.getNewsFeed({
          category: opts.category,
          lang: preferences.language,
          city: cityParam,
          state: stateParam,
          country: countryParam,
          q: opts.queryText,
          cursor: opts.mode === 'append' ? opts.cursor : undefined,
          limit: 12,
        });

        setFeedStore((prev) => {
          const current = prev[opts.bucketKey] ?? EMPTY_BUCKET;
          const nextArticles =
            opts.mode === 'append'
              ? dedupAppendArticles(current.articles, res.articles)
              : res.articles;
          return {
            ...prev,
            [opts.bucketKey]: {
              articles: nextArticles,
              nextCursor: res.nextCursor ?? null,
              hasMore: Boolean(res.hasMore),
              totalAvailable: res.totalAvailable,
              loading: false,
              loadingMore: false,
              refreshing: false,
              error: null,
              pageError: null,
              coverageLabel: res.coverageLabel,
              trendingLabel: res.trendingLabel,
              limitationNote: res.limitationNote,
              initialized: true,
            },
          };
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load news stories.';
        setFeedStore((prev) => {
          const current = prev[opts.bucketKey] ?? EMPTY_BUCKET;
          return {
            ...prev,
            [opts.bucketKey]: {
              ...current,
              loading: false,
              loadingMore: false,
              refreshing: false,
              error: opts.mode === 'initial' ? msg : current.error,
              pageError: opts.mode === 'append' ? msg : current.pageError,
            },
          };
        });
      } finally {
        inFlightKeysRef.current.delete(inflightId);
      }
    },
    [cityParam, countryParam, preferences.language, stateParam]
  );

  // Initial load & Weather city/language sync without wiping cached feeds on Article return
  useEffect(() => {
    if (screenMode === 'home' && homeLoadedKeyRef.current !== homeContextKey) {
      void loadHomepage();
    } else if (screenMode === 'category') {
      const bucket = feedStoreRef.current[activeFeedKey];
      if (!bucket?.initialized && !bucket?.loading) {
        void loadFeedPage({
          bucketKey: activeFeedKey,
          category: activeCategory,
          mode: 'initial',
        });
      }
    } else if (screenMode === 'search' && submittedSearch) {
      const bucket = feedStoreRef.current[activeFeedKey];
      if (!bucket?.initialized && !bucket?.loading) {
        void loadFeedPage({
          bucketKey: activeFeedKey,
          category: 'country',
          queryText: submittedSearch,
          mode: 'initial',
        });
      }
    }
  }, [
    activeCategory,
    activeFeedKey,
    homeContextKey,
    loadFeedPage,
    loadHomepage,
    screenMode,
    submittedSearch,
  ]);

  // Load curated channels once for Homepage Live News Entry strip (PRD Sec 2 #8)
  useEffect(() => {
    let active = true;
    newsApiService
      .getChannels()
      .then((res) => {
        if (!active) return;
        const verified = res.channels.filter((ch) => ch.rightsStatus === 'Verified');
        setPreviewChannels(verified.slice(0, 8));
      })
      .catch(() => {
        // Non-blocking preview strip
      });
    return () => {
      active = false;
    };
  }, []);

  // Restore exact scroll position when returning from Article / Live TV / More (PRD Sec 12 & 27)
  useEffect(() => {
    if (
      (screenMode === 'home' || screenMode === 'category' || screenMode === 'search') &&
      pendingRestoreModeRef.current === screenMode
    ) {
      const targetY = savedScrollYRef.current[screenMode] ?? 0;
      pendingRestoreModeRef.current = null;
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      });
    }
  }, [screenMode]);

  const activeBucket = feedStore[activeFeedKey] ?? EMPTY_BUCKET;

  const triggerLoadMore = useCallback(() => {
    const current = feedStoreRef.current[activeFeedKey];
    if (!current || !current.initialized) return;
    if (!current.hasMore || !current.nextCursor) return;
    if (current.loading || current.loadingMore || current.pageError) return;

    const targetCategory: NewsCategoryId =
      screenMode === 'category' ? activeCategory : 'country';
    const targetQuery = screenMode === 'search' ? submittedSearch : undefined;

    void loadFeedPage({
      bucketKey: activeFeedKey,
      category: targetCategory,
      queryText: targetQuery,
      cursor: current.nextCursor,
      mode: 'append',
    });
  }, [activeCategory, activeFeedKey, loadFeedPage, screenMode, submittedSearch]);

  // Infinite scroll IntersectionObserver on Home Latest News, Category, and Search feeds
  useEffect(() => {
    if (screenMode !== 'home' && screenMode !== 'category' && screenMode !== 'search') return;
    const node = loadMoreSentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerLoadMore();
        }
      },
      { rootMargin: '280px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [screenMode, triggerLoadMore, activeBucket.articles.length, activeBucket.hasMore]);

  const captureCurrentScroll = (mode: NewsScreenMode) => {
    if (mode === 'home' || mode === 'category' || mode === 'search') {
      savedScrollYRef.current[mode] = window.scrollY;
    }
  };

  const handleSelectCategory = (category: NewsCategoryId) => {
    if (category === 'live_tv') {
      captureCurrentScroll(screenMode);
      setReturnModeFromSubView(
        screenMode === 'category' || screenMode === 'search' ? screenMode : 'home'
      );
      setSelectedLiveChannelId(null);
      setScreenMode('live_tv');
      return;
    }
    if (category === 'more') {
      captureCurrentScroll(screenMode);
      setReturnModeFromSubView(
        screenMode === 'category' || screenMode === 'search' ? screenMode : 'home'
      );
      setScreenMode('more');
      return;
    }
    captureCurrentScroll(screenMode);
    setActiveCategory(category);
    setScreenMode('category');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = searchDraft.trim();
    if (!clean) return;
    setRecentSearches(storageService.addNewsRecentSearch(clean));
    setSubmittedSearch(clean);
    setScreenMode('search');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectQuickSearch = (term: string) => {
    setSearchDraft(term);
    setSubmittedSearch(term);
    setRecentSearches(storageService.addNewsRecentSearch(term));
    setScreenMode('search');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenArticle = (
    article: NewsArticle,
    sourceMode: 'home' | 'category' | 'search'
  ) => {
    savedScrollYRef.current[sourceMode] = window.scrollY;
    setReturnModeFromArticle(sourceMode);
    storageService.recordOpenedArticle(article);
    setSelectedArticle(article);
    setScreenMode('article');
  };

  const handleRefreshActiveView = () => {
    if (screenMode === 'home') {
      void loadHomepage({ refreshOnly: true });
    } else if (screenMode === 'category') {
      void loadFeedPage({
        bucketKey: activeFeedKey,
        category: activeCategory,
        mode: 'refresh',
      });
    } else if (screenMode === 'search' && submittedSearch) {
      void loadFeedPage({
        bucketKey: activeFeedKey,
        category: 'country',
        queryText: submittedSearch,
        mode: 'refresh',
      });
    }
  };

  // Mobile Pull-to-Refresh handlers
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (window.scrollY <= 2 && e.touches.length === 1) {
      touchStartYRef.current = e.touches[0].clientY;
    } else {
      touchStartYRef.current = null;
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartYRef.current === null || window.scrollY > 2) return;
    const delta = e.touches[0].clientY - touchStartYRef.current;
    if (delta > 0) {
      setPullDistance(Math.min(84, delta * 0.55));
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= 56) {
      handleRefreshActiveView();
    }
    touchStartYRef.current = null;
    setPullDistance(0);
  };

  if (screenMode === 'live_tv') {
    return (
      <LiveTvView
        preferences={preferences}
        initialChannelId={selectedLiveChannelId}
        onBackToNews={() => {
          pendingRestoreModeRef.current = returnModeFromSubView;
          setSelectedLiveChannelId(null);
          setScreenMode(returnModeFromSubView);
        }}
        t={t}
      />
    );
  }

  if (screenMode === 'more') {
    return (
      <CategoryBrowserView
        activeCategory={activeCategory}
        favouriteCategoryIds={favCategoryIds}
        onToggleFavouriteCategory={(catId) =>
          setFavCategoryIds(storageService.toggleFavouriteCategoryId(catId))
        }
        onSelectCategory={handleSelectCategory}
        onBack={() => {
          pendingRestoreModeRef.current = returnModeFromSubView;
          setScreenMode(returnModeFromSubView);
        }}
        t={t}
      />
    );
  }

  if (screenMode === 'article' && selectedArticle) {
    const relatedPool =
      returnModeFromArticle === 'home'
        ? [
            ...(homeData?.localArticles ?? []),
            ...(homeData?.breakingArticles ?? []),
            ...(homeData?.topHeadlines ?? []),
            ...(feedStore[homeLatestKey]?.articles ?? []),
          ]
        : activeBucket.articles;

    return (
      <ArticleDetailView
        article={selectedArticle}
        relatedArticles={relatedPool}
        language={preferences.language}
        onBack={() => {
          pendingRestoreModeRef.current = returnModeFromArticle;
          setScreenMode(returnModeFromArticle);
        }}
        onSelectArticle={(nextArt) => {
          storageService.recordOpenedArticle(nextArt);
          setSelectedArticle(nextArt);
        }}
        t={t}
      />
    );
  }

  const getCategoryMeta = (catId: NewsCategoryId) => {
    if (catId === 'more') {
      return { label: t.newsCatMore, icon: <LayoutGrid className="w-5 h-5" aria-hidden="true" /> };
    }
    const found = ALL_NEWS_CATEGORIES.find((c) => c.id === catId);
    if (!found) {
      return { label: catId, icon: <Newspaper className="w-5 h-5" aria-hidden="true" /> };
    }
    return {
      label: String(t[found.labelKey]),
      icon: renderCategoryIcon(found.iconName, 'w-5 h-5'),
    };
  };

  // Pin any user-starred favourite categories right after live_tv while preserving core order
  const orderedCircularCategories: NewsCategoryId[] = [
    ...HOMEPAGE_CIRCULAR_CATEGORIES.slice(0, 2),
    ...favCategoryIds.filter(
      (id) => id !== 'local' && id !== 'live_tv' && id !== 'more'
    ),
    ...HOMEPAGE_CIRCULAR_CATEGORIES.slice(2).filter((id) => !favCategoryIds.includes(id)),
  ];

  const renderPaginationFooter = (bucket: FeedBucket) => (
    <div ref={loadMoreSentinelRef} className="pt-2 space-y-3">
      {bucket.loadingMore && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <NewsCardSkeleton key={idx} />
            ))}
          </div>
          <p className="text-center text-xs text-[#6A527A] dark:text-[#D6BEDC] flex items-center justify-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#E54F6D]" aria-hidden="true" />
            <span>{t.newsLoadingMore}</span>
          </p>
        </div>
      )}

      {bucket.pageError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200"
        >
          <span>{bucket.pageError}</span>
          <button
            type="button"
            onClick={() => triggerLoadMore()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.newsRetryPage}</span>
          </button>
        </div>
      )}

      {!bucket.loading && !bucket.loadingMore && bucket.hasMore && !bucket.pageError && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => triggerLoadMore()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
            <span>{t.newsLoadMore}</span>
          </button>
        </div>
      )}

      {!bucket.loading &&
        !bucket.loadingMore &&
        bucket.initialized &&
        !bucket.hasMore &&
        bucket.articles.length > 0 && (
          <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226]/65 border border-[#ECCAD1] dark:border-[#513666] px-4 py-3 text-center text-xs text-[#6A527A] dark:text-[#D6BEDC]">
            {t.newsEndOfFeed} ({bucket.articles.length})
          </div>
        )}
    </div>
  );

  return (
    <div
      className="space-y-6"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Mobile Pull-to-Refresh visual indicator */}
      {pullDistance > 8 && (
        <div
          className="flex items-center justify-center gap-2 text-xs font-semibold text-[#724E91] dark:text-[#74D3AE] transition-all"
          style={{ height: `${Math.round(pullDistance * 0.5)}px` }}
        >
          <RefreshCw
            className={`w-4 h-4 ${pullDistance >= 56 ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{t.newsPullToRefresh}</span>
        </div>
      )}

      {/* PRD v2.7 Order #1: Search Bar */}
      <section className="pb-4 border-b border-[#ECCAD1] dark:border-[#513666] space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder={t.newsSearchPlaceholder}
              aria-label={t.newsSearchPlaceholder}
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
            />
            {searchDraft && (
              <button
                type="button"
                onClick={() => setSearchDraft('')}
                aria-label={t.clearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6A527A] dark:text-[#D6BEDC] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-11 px-4 sm:px-5 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs sm:text-sm hover:bg-[#D63B5B] transition-colors cursor-pointer shrink-0"
          >
            {t.newsSearchButton}
          </button>
        </form>

        {/* Recent Searches + Clear History */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-[#6A527A] dark:text-[#D6BEDC]">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.newsRecentSearches}:</span>
            </span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleSelectQuickSearch(term)}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
              >
                {term}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                storageService.clearNewsRecentSearches();
                setRecentSearches([]);
              }}
              className="ml-auto inline-flex items-center gap-1 text-[#6A527A] dark:text-[#D6BEDC] hover:text-rose-500 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
              <span>{t.newsClearHistory}</span>
            </button>
          </div>
        )}
      </section>

      {/* PRD v2.7 Order #2: Circular Category Icons */}
      <nav aria-label="News categories" className="overflow-x-auto pb-1.5">
        <div className="flex items-start gap-3 sm:gap-4 min-w-max">
          {orderedCircularCategories.map((catId) => {
            const meta = getCategoryMeta(catId);
            const isSelected = screenMode === 'category' && activeCategory === catId;

            return (
              <button
                key={catId}
                type="button"
                onClick={() => handleSelectCategory(catId)}
                className="group flex flex-col items-center gap-2 w-16 sm:w-[74px] cursor-pointer focus:outline-none shrink-0"
              >
                <span
                  className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full border flex items-center justify-center transition-all shadow-sm ${
                    catId === 'live_tv'
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400 group-hover:bg-rose-500 group-hover:text-white'
                      : isSelected
                        ? 'bg-[#E54F6D] border-[#E54F6D] text-white'
                        : 'bg-white dark:bg-[#2B1B38] border-[#ECCAD1] dark:border-[#513666] text-[#724E91] dark:text-[#74D3AE] group-hover:border-[#E54F6D] group-hover:bg-[#E54F6D]/15'
                  }`}
                >
                  {meta.icon}
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-center text-[#261633] dark:text-[#FDF2F4] leading-tight line-clamp-2">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Top-Level Error State */}
      {(screenMode === 'home' ? homeError : activeBucket.error) && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/35 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-800 dark:text-rose-200"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{screenMode === 'home' ? homeError : activeBucket.error}</span>
          </span>
          <button
            type="button"
            onClick={handleRefreshActiveView}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.retryButton}</span>
          </button>
        </div>
      )}

      {/* Category or Search Results View with Independent Infinite Scrolling */}
      {screenMode === 'category' || screenMode === 'search' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  pendingRestoreModeRef.current = 'home';
                  setSubmittedSearch('');
                  setScreenMode('home');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t.newsBackToHome}</span>
              </button>
              <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                {screenMode === 'search'
                  ? `"${submittedSearch}"`
                  : getCategoryMeta(activeCategory).label}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
              {activeBucket.trendingLabel && (
                <span className="font-semibold text-[#724E91] dark:text-[#F8C630]">
                  {activeBucket.trendingLabel}
                </span>
              )}
              {activeBucket.trendingLabel && activeBucket.coverageLabel && screenMode === 'category' && (
                <span aria-hidden="true">·</span>
              )}
              {activeBucket.coverageLabel && screenMode === 'category' && (
                <span>{activeBucket.coverageLabel}</span>
              )}
              <button
                type="button"
                onClick={handleRefreshActiveView}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#724E91] dark:text-[#74D3AE] cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${activeBucket.refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.refreshWeather}</span>
              </button>
            </div>
          </div>

          {activeBucket.limitationNote && (
            <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-2.5 text-xs text-[#6A527A] dark:text-[#D6BEDC] flex items-center gap-2">
              <Info className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0" aria-hidden="true" />
              <span>{activeBucket.limitationNote}</span>
            </div>
          )}

          {activeBucket.loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <NewsCardSkeleton key={idx} />
              ))}
            </div>
          ) : activeBucket.articles.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
                {t.newsNoResultsTitle}
              </p>
              <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">{t.newsNoResultsBody}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeBucket.articles.map((art) => (
                  <NewsCard
                    key={art.id}
                    article={art}
                    language={preferences.language}
                    onSelect={(a) => handleOpenArticle(a, screenMode)}
                  />
                ))}
              </div>
              {renderPaginationFooter(activeBucket)}
            </>
          )}
        </section>
      ) : (
        /* PRD v2.7 Sec 2 Homepage Order:
           3. Local News -> 4. Breaking News -> 5. Top Headlines -> 6. Trending News -> 7. Latest News (Infinite Scroll) -> 8. Live News Entry */
        <div className="space-y-8">
          {/* #3 Local News */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.newsLocalTitle}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                {weatherCity && (
                  <span className="font-medium text-[#724E91] dark:text-[#74D3AE]">
                    {t.newsSyncedWithWeather}: {weatherCity.name}
                  </span>
                )}
                {weatherCity && homeData?.coverageLabel && <span aria-hidden="true">·</span>}
                {homeData?.coverageLabel && <span>{homeData.coverageLabel}</span>}
              </div>
            </div>

            {homeLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <NewsCardSkeleton key={idx} />
                ))}
              </div>
            ) : (homeData?.localArticles?.length ?? 0) === 0 ? (
              <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                {t.newsNoResultsTitle}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {homeData?.localArticles?.map((art) => (
                  <NewsCard
                    key={art.id}
                    article={art}
                    language={preferences.language}
                    onSelect={(a) => handleOpenArticle(a, 'home')}
                  />
                ))}
              </div>
            )}
          </section>

          {/* #4 Breaking News */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-rose-500" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.newsBreakingTitle}
                </h2>
              </div>
              {homeData?.breakingRuleNote && (
                <span className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
                  {homeData.breakingRuleNote}
                </span>
              )}
            </div>

            {homeLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <NewsCardSkeleton key={idx} compact />
                ))}
              </div>
            ) : (homeData?.breakingArticles?.length ?? 0) === 0 ? (
              <div className="rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] px-4 py-3 text-xs text-[#6A527A] dark:text-[#D6BEDC] flex items-center gap-2">
                <Info className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] shrink-0" aria-hidden="true" />
                <span>{homeData?.limitationNote || t.newsNoResultsTitle}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {homeData?.breakingArticles?.map((art) => (
                  <NewsCard
                    key={art.id}
                    article={art}
                    language={preferences.language}
                    onSelect={(a) => handleOpenArticle(a, 'home')}
                    compact
                  />
                ))}
              </div>
            )}
          </section>

          {/* #5 Top Headlines */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.newsTopHeadlinesTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleRefreshActiveView}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${homeLoading || homeRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.refreshWeather}</span>
              </button>
            </div>

            {homeLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <NewsCardSkeleton key={idx} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(homeData?.topHeadlines ?? []).map((art) => (
                  <NewsCard
                    key={art.id}
                    article={art}
                    language={preferences.language}
                    onSelect={(a) => handleOpenArticle(a, 'home')}
                  />
                ))}
              </div>
            )}
          </section>

          {/* #6 Trending News */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.newsTrendingTitle}
                </h2>
              </div>
              <div className="flex items-center gap-2.5 text-xs">
                {homeData?.trendingLabel && (
                  <span className="font-medium text-[#6A527A] dark:text-[#D6BEDC]">
                    {homeData.trendingLabel}
                  </span>
                )}
                {homeData?.trendingLabel && (
                  <span aria-hidden="true" className="text-[#ECCAD1] dark:text-[#513666]">
                    ·
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleSelectCategory('trending')}
                  className="font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline cursor-pointer"
                >
                  {t.newsCatMore}
                </button>
              </div>
            </div>

            {homeLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <NewsCardSkeleton key={idx} compact />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(homeData?.trendingArticles ?? []).map((art) => (
                  <NewsCard
                    key={art.id}
                    article={art}
                    language={preferences.language}
                    onSelect={(a) => handleOpenArticle(a, 'home')}
                    compact
                  />
                ))}
              </div>
            )}
          </section>

          {/* #7 Live News Entry / Verified Channels Strip (placed cleanly ahead of endless Latest stream OR accessible anytime; wait PRD v2.7 Sec 2 lists #7 Latest News with Infinite Scroll then #8 Live News Entry — let's keep exact #7 -> #8 order!) */}

          {/* #7 Latest News Feed with Infinite Scrolling */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-[#724E91] dark:text-[#74D3AE]" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
                  {t.newsLatestTitle}
                </h2>
              </div>
              {activeBucket.totalAvailable && (
                <span className="text-xs text-[#6A527A] dark:text-[#D6BEDC] tabular-nums">
                  {activeBucket.articles.length} / {activeBucket.totalAvailable}
                </span>
              )}
            </div>

            {homeLoading && activeBucket.articles.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <NewsCardSkeleton key={idx} />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeBucket.articles.map((art) => (
                    <NewsCard
                      key={art.id}
                      article={art}
                      language={preferences.language}
                      onSelect={(a) => handleOpenArticle(a, 'home')}
                    />
                  ))}
                </div>
                {renderPaginationFooter(activeBucket)}
              </>
            )}
          </section>

          {/* #8 Live News Entry / Section */}
          <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Tv className="w-5 h-5 text-[#E54F6D] shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#261633] dark:text-[#FDF2F4]">
                    {t.newsLiveNewsSectionTitle}
                  </h2>
                  <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
                    {t.newsLiveTvSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectCategory('live_tv')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E54F6D] text-white text-xs font-semibold hover:bg-[#D63B5B] transition-colors cursor-pointer"
              >
                <Tv className="w-4 h-4" aria-hidden="true" />
                <span>{t.newsExploreAllLiveChannels}</span>
              </button>
            </div>

            {previewChannels.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {previewChannels.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      captureCurrentScroll('home');
                      setReturnModeFromSubView('home');
                      setSelectedLiveChannelId(ch.id);
                      setScreenMode('live_tv');
                    }}
                    className="rounded-xl p-3 bg-[#FDF5F6] dark:bg-[#1D1226]/70 border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-left flex items-center gap-2.5 transition-all cursor-pointer"
                  >
                    <span
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[9px] font-bold text-white shrink-0 text-center px-0.5 leading-tight"
                      style={{ backgroundColor: ch.accentColor }}
                    >
                      {ch.logoText}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#261633] dark:text-[#FDF2F4] truncate">
                        {ch.name}
                      </p>
                      <p className="text-[11px] text-[#6A527A] dark:text-[#D6BEDC] truncate">
                        {ch.country}
                      </p>
                    </div>
                    <Play
                      className="w-3.5 h-3.5 text-[#724E91] dark:text-[#74D3AE] shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
