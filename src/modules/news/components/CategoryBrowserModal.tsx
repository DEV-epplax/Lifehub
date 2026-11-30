import {
  ArrowLeft,
  Briefcase,
  CloudSun,
  Cpu,
  Flame,
  FlaskConical,
  Globe,
  GraduationCap,
  HeartPulse,
  Landmark,
  Leaf,
  MapPin,
  Radio,
  Search,
  Sparkles,
  Star,
  Trophy,
  Tv,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { NewsCategoryId } from '../../../types/news';

export interface CategoryCatalogItem {
  id: NewsCategoryId;
  labelKey: keyof TranslationDictionary;
  iconName:
    | 'MapPin'
    | 'Tv'
    | 'Zap'
    | 'Landmark'
    | 'Globe'
    | 'Radio'
    | 'Trophy'
    | 'Flame'
    | 'Briefcase'
    | 'Cpu'
    | 'FlaskConical'
    | 'HeartPulse'
    | 'Sparkles'
    | 'GraduationCap'
    | 'CloudSun'
    | 'Leaf';
  group: 'core' | 'extended';
}

export const ALL_NEWS_CATEGORIES: CategoryCatalogItem[] = [
  { id: 'local', labelKey: 'newsCatLocal', iconName: 'MapPin', group: 'core' },
  { id: 'live_tv', labelKey: 'newsCatLiveTv', iconName: 'Tv', group: 'core' },
  { id: 'breaking', labelKey: 'newsCatBreaking', iconName: 'Zap', group: 'core' },
  { id: 'state', labelKey: 'newsCatState', iconName: 'Landmark', group: 'core' },
  { id: 'country', labelKey: 'newsCatCountry', iconName: 'Radio', group: 'core' },
  { id: 'international', labelKey: 'newsCatInternational', iconName: 'Globe', group: 'core' },
  { id: 'politics', labelKey: 'newsCatPolitics', iconName: 'Landmark', group: 'core' },
  { id: 'sports', labelKey: 'newsCatSports', iconName: 'Trophy', group: 'core' },
  { id: 'trending', labelKey: 'newsCatTrending', iconName: 'Flame', group: 'core' },
  { id: 'business', labelKey: 'newsCatBusiness', iconName: 'Briefcase', group: 'extended' },
  { id: 'technology', labelKey: 'newsCatTechnology', iconName: 'Cpu', group: 'extended' },
  { id: 'entertainment', labelKey: 'newsCatEntertainment', iconName: 'Sparkles', group: 'extended' },
  { id: 'education', labelKey: 'newsCatEducation', iconName: 'GraduationCap', group: 'extended' },
  { id: 'health', labelKey: 'newsCatHealth', iconName: 'HeartPulse', group: 'extended' },
  { id: 'science', labelKey: 'newsCatScience', iconName: 'FlaskConical', group: 'extended' },
  { id: 'weather', labelKey: 'newsCatWeather', iconName: 'CloudSun', group: 'extended' },
  { id: 'environment', labelKey: 'newsCatEnvironment', iconName: 'Leaf', group: 'extended' },
];

export function renderCategoryIcon(name: CategoryCatalogItem['iconName'], className = 'w-5 h-5') {
  switch (name) {
    case 'MapPin':
      return <MapPin className={className} aria-hidden="true" />;
    case 'Tv':
      return <Tv className={className} aria-hidden="true" />;
    case 'Zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'Landmark':
      return <Landmark className={className} aria-hidden="true" />;
    case 'Globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'Radio':
      return <Radio className={className} aria-hidden="true" />;
    case 'Trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'Flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'Briefcase':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'Cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'FlaskConical':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'HeartPulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'GraduationCap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'CloudSun':
      return <CloudSun className={className} aria-hidden="true" />;
    case 'Leaf':
      return <Leaf className={className} aria-hidden="true" />;
  }
}

interface CategoryBrowserViewProps {
  activeCategory: NewsCategoryId;
  favouriteCategoryIds: NewsCategoryId[];
  onToggleFavouriteCategory: (categoryId: NewsCategoryId) => void;
  onSelectCategory: (category: NewsCategoryId) => void;
  onBack: () => void;
  t: TranslationDictionary;
}

export function CategoryBrowserView({
  activeCategory,
  favouriteCategoryIds,
  onToggleFavouriteCategory,
  onSelectCategory,
  onBack,
  t,
}: CategoryBrowserViewProps) {
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();
  const filtered = ALL_NEWS_CATEGORIES.filter((cat) => {
    if (!trimmed) return true;
    const label = String(t[cat.labelKey]).toLowerCase();
    return label.includes(trimmed) || cat.id.toLowerCase().includes(trimmed);
  }).sort((a, b) => {
    const favA = favouriteCategoryIds.includes(a.id) ? 1 : 0;
    const favB = favouriteCategoryIds.includes(b.id) ? 1 : 0;
    return favB - favA;
  });

  return (
    <section className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECCAD1] dark:border-[#513666]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs font-semibold text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.newsBackToHome}</span>
          </button>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#261633] dark:text-[#FDF2F4]">
              {t.newsCategoryBrowserTitle}
            </h2>
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC]">
              {t.newsCategoryBrowserSubtitle}
            </p>
          </div>
        </div>

        {favouriteCategoryIds.length > 0 && (
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold">
            {t.newsFavCategories}: {favouriteCategoryIds.length}
          </span>
        )}
      </div>

      {/* Category Search */}
      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-[#6A527A] dark:text-[#D6BEDC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.newsCategorySearchPlaceholder}
          aria-label={t.newsCategorySearchPlaceholder}
          className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-sm text-[#261633] dark:text-[#FDF2F4] focus:outline-none focus:border-[#E54F6D]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t.clearSearch}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6A527A] dark:text-[#D6BEDC] hover:text-[#261633] dark:hover:text-[#FDF2F4] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226]/65 border border-[#ECCAD1] dark:border-[#513666] p-8 text-center">
          <p className="text-sm font-semibold text-[#261633] dark:text-[#FDF2F4]">
            {t.newsNoResultsTitle}
          </p>
          <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] mt-1">
            {t.newsFutureCategoriesNote}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((cat) => {
            const active = activeCategory === cat.id;
            const isFav = favouriteCategoryIds.includes(cat.id);
            return (
              <div
                key={cat.id}
                className={`rounded-xl p-3.5 border transition-all flex items-center justify-between gap-2 ${
                  active
                    ? 'border-[#E54F6D] bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE]'
                    : 'border-[#ECCAD1] dark:border-[#513666] bg-[#FDF5F6] dark:bg-[#1D1226]/65 hover:border-[#E54F6D]/60 text-[#261633] dark:text-[#FDF2F4]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-full bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] flex items-center justify-center text-[#724E91] dark:text-[#74D3AE] shrink-0">
                    {renderCategoryIcon(cat.iconName, 'w-5 h-5')}
                  </span>
                  <span className="text-sm font-semibold truncate">{t[cat.labelKey]}</span>
                </button>

                {cat.id !== 'live_tv' && (
                  <button
                    type="button"
                    onClick={() => onToggleFavouriteCategory(cat.id)}
                    aria-label={isFav ? t.removeFromFavourites : t.addToFavourites}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/70 dark:hover:bg-[#2B1B38] cursor-pointer shrink-0"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        isFav
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#6A527A] dark:text-[#D6BEDC]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] pt-1">
        {t.newsFutureCategoriesNote}
      </p>
    </section>
  );
}
