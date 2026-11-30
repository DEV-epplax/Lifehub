import { ArrowLeft, Clock, ExternalLink, Info, Newspaper, Zap } from 'lucide-react';
import { useEffect } from 'react';
import type { TranslationDictionary } from '../../../i18n/translations';
import type { LanguageCode } from '../../../types/app';
import type { NewsArticle } from '../../../types/news';
import { NewsCard } from './NewsCard';

interface ArticleDetailViewProps {
  article: NewsArticle;
  relatedArticles: NewsArticle[];
  language: LanguageCode;
  onBack: () => void;
  onSelectArticle: (article: NewsArticle) => void;
  t: TranslationDictionary;
}

function getSafeHref(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function ArticleDetailView({
  article,
  relatedArticles,
  language,
  onBack,
  onSelectArticle,
  t,
}: ArticleDetailViewProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [article.id]);

  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-US';
  const publishedFull = Number.isFinite(Date.parse(article.publishedAt))
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(article.publishedAt))
    : '';

  const safeArticleHref = getSafeHref(article.url);
  const related = relatedArticles.filter((a) => a.id !== article.id).slice(0, 3);

  const bodyParagraphs: string[] =
    article.paragraphs && article.paragraphs.length > 0
      ? article.paragraphs
      : article.content
        ? article.content
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] hover:border-[#E54F6D] text-xs sm:text-sm font-semibold text-[#261633] dark:text-[#FDF2F4] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.newsBackToFeed}</span>
        </button>

        {safeArticleHref && (
          <a
            href={safeArticleHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E54F6D] text-white font-semibold text-xs sm:text-sm hover:bg-[#D63B5B] transition-colors"
          >
            <span>{t.newsReadAtPublisher}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        )}
      </div>

      <article className="rounded-2xl bg-white dark:bg-[#2B1B38] border border-[#ECCAD1] dark:border-[#513666] overflow-hidden">
        {article.imageUrl ? (
          <div className="max-h-[400px] w-full bg-[#FAE3E3] dark:bg-[#1D1226] overflow-hidden border-b border-[#ECCAD1] dark:border-[#513666]">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full max-h-[400px] object-cover"
            />
          </div>
        ) : (
          <div className="h-32 w-full bg-[#FAE3E3] dark:bg-[#1D1226] border-b border-[#ECCAD1] dark:border-[#513666] flex items-center justify-center">
            <Newspaper className="w-10 h-10 text-[#724E91]/45 dark:text-[#74D3AE]/40" aria-hidden="true" />
          </div>
        )}

        <div className="p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-[#E54F6D]/15 text-[#724E91] dark:text-[#74D3AE] font-semibold">
              {article.publisher}
            </span>

            {article.isBreaking && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language === 'hi' ? 'ब्रेकिंग न्यूज़' : 'Breaking News'}</span>
              </span>
            )}

            <span
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                article.hasFullContent
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              {article.hasFullContent ? t.newsFullContentBadge : t.newsSummaryBadge}
            </span>

            {article.coverageLabel && (
              <span className="px-2.5 py-1 rounded-lg bg-[#FDF5F6] dark:bg-[#1D1226] border border-[#ECCAD1] dark:border-[#513666] text-[#6A527A] dark:text-[#D6BEDC]">
                {article.coverageLabel}
              </span>
            )}

            {publishedFull && (
              <span className="inline-flex items-center gap-1.5 text-[#6A527A] dark:text-[#D6BEDC] tabular-nums ml-auto">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {t.newsPublishedLabel}: {publishedFull}
                </span>
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-3xl font-bold leading-tight text-[#261633] dark:text-[#FDF2F4]">
            {article.title}
          </h1>

          {article.description && (
            <p className="text-sm sm:text-base text-[#261633] dark:text-[#FDF2F4] leading-relaxed font-medium">
              {article.description}
            </p>
          )}

          {bodyParagraphs.length > 0 && (
            <div className="pt-3 border-t border-[#ECCAD1] dark:border-[#513666] space-y-4 text-sm sm:text-base text-[#261633]/90 dark:text-[#D6BEDC] leading-relaxed">
              {bodyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          )}

          {/* Truthful summary vs full-content disclosure */}
          <div className="rounded-xl bg-[#FDF5F6] dark:bg-[#1D1226]/70 border border-[#ECCAD1] dark:border-[#513666] px-4 py-3.5 flex items-start gap-2.5 text-xs text-[#6A527A] dark:text-[#D6BEDC]">
            <Info className="w-4 h-4 text-[#724E91] dark:text-[#74D3AE] mt-0.5 shrink-0" aria-hidden="true" />
            <div className="space-y-1.5">
              <p>{article.contentRightsNote || t.newsMissingBodyNotice}</p>
              {safeArticleHref && (
                <a
                  href={safeArticleHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#724E91] dark:text-[#74D3AE] hover:underline"
                >
                  <span>{t.newsReadAtPublisher}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[#261633] dark:text-[#FDF2F4]">
            {t.newsRelatedStories}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {related.map((rel) => (
              <NewsCard
                key={rel.id}
                article={rel}
                language={language}
                onSelect={onSelectArticle}
                compact
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
