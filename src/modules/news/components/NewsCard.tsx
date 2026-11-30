import { Clock, Newspaper, Zap } from 'lucide-react';
import type { LanguageCode } from '../../../types/app';
import type { NewsArticle } from '../../../types/news';

interface NewsCardProps {
  article: NewsArticle;
  language: LanguageCode;
  onSelect: (article: NewsArticle) => void;
  compact?: boolean;
}

export function formatPublishedTime(isoString: string, language: LanguageCode): string {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60000));

  if (diffMin < 1) {
    return language === 'hi' ? 'अभी' : 'Just now';
  }
  if (diffMin < 60) {
    return language === 'hi' ? `${diffMin} मि पहले` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return language === 'hi' ? `${diffHr} घं पहले` : `${diffHr}h ago`;
  }

  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

export function NewsCard({ article, language, onSelect, compact = false }: NewsCardProps) {
  const timeLabel = formatPublishedTime(article.publishedAt, language);

  return (
    <button
      type="button"
      onClick={() => onSelect(article)}
      className="group w-full text-left rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] transition-all overflow-hidden flex flex-col cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E54F6D]"
    >
      {!compact && (
        <div className="relative h-40 w-full bg-[#FAE3E3] dark:bg-[#1D1226] overflow-hidden border-b border-[#ECCAD1]/70 dark:border-[#513666]/70">
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Newspaper
                className="w-9 h-9 text-[#724E91]/45 dark:text-[#74D3AE]/40"
                aria-hidden="true"
              />
            </div>
          )}

          {article.isBreaking && (
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] font-bold shadow">
              <Zap className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>{language === 'hi' ? 'ब्रेकिंग' : 'BREAKING'}</span>
            </span>
          )}
        </div>
      )}

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {compact && article.isBreaking && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-semibold">
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span>{language === 'hi' ? 'ब्रेकिंग' : 'Breaking'}</span>
            </span>
          )}
          <h3 className="text-sm sm:text-[15px] font-semibold leading-snug text-[#261633] dark:text-[#FDF2F4] group-hover:text-[#724E91] dark:group-hover:text-[#E54F6D] transition-colors line-clamp-3">
            {article.title}
          </h3>
          {!compact && article.description && (
            <p className="text-xs text-[#6A527A] dark:text-[#D6BEDC] line-clamp-2 leading-relaxed">
              {article.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ECCAD1]/60 dark:border-[#513666]/60 text-[11px] text-[#6A527A] dark:text-[#D6BEDC]">
          <span className="font-semibold text-[#724E91] dark:text-[#74D3AE] truncate">
            {article.publisher}
          </span>
          {timeLabel && (
            <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
              <Clock className="w-3 h-3" aria-hidden="true" />
              <span>{timeLabel}</span>
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

export function NewsCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] overflow-hidden animate-pulse">
      {!compact && <div className="h-40 w-full bg-[#ECCAD1]/70 dark:bg-[#513666]/70" />}
      <div className="p-4 space-y-2.5">
        <div className="h-4 bg-[#ECCAD1] dark:bg-[#513666] rounded w-11/12" />
        <div className="h-4 bg-[#ECCAD1] dark:bg-[#513666] rounded w-3/4" />
        <div className="pt-2 flex justify-between">
          <div className="h-3 bg-[#ECCAD1] dark:bg-[#513666] rounded w-24" />
          <div className="h-3 bg-[#ECCAD1] dark:bg-[#513666] rounded w-14" />
        </div>
      </div>
    </div>
  );
}
