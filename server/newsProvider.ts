import crypto from 'node:crypto';
import { XMLParser } from 'fast-xml-parser';
import type { LanguageCode } from '../src/types/app.ts';
import type { NewsArticle, NewsCategoryId, NewsFeedResponse } from '../src/types/news.ts';
import { sanitizeExternalImageUrl } from './ssrfGuard.ts';

const NEWS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const CACHE_MAX_ENTRIES = 80;
const DEFAULT_PAGE_SIZE = 12;

interface CachedFullFeed {
  expiresAt: number;
  articles: NewsArticle[];
  provider: 'newsdata' | 'public_rss';
  fetchedAt: number;
  coverageLevel: 'city' | 'state' | 'country' | 'global';
  coverageLabel: string;
  nextExternalPage?: string | null;
  limitationNote?: string;
}

const fullFeedCache = new Map<string, CachedFullFeed>();

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

const BREAKING_KEYWORDS_EN = [
  'breaking',
  'urgent',
  'just in',
  'developing',
  'alert',
  'emergency',
  'earthquake',
  'cyclone',
  'evacuation',
  'resigns',
  'verdict',
];

const BREAKING_KEYWORDS_HI = [
  'ब्रेकिंग',
  'ताज़ा',
  'अलर्ट',
  'आपात',
  'भूकंप',
  'चक्रवात',
  'इस्तीफा',
  'बड़ा फैसला',
];

function stripHtmlAndDecode(raw: unknown, maxLen = 420): string {
  if (typeof raw !== 'string') return '';
  const withoutTags = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

  return withoutTags.slice(0, maxLen);
}

function extractParagraphs(raw: unknown, maxTotalChars = 2400): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  const withBreaks = raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  const lines = withBreaks
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 25);

  const kept: string[] = [];
  let count = 0;
  for (const line of lines) {
    if (count + line.length > maxTotalChars) break;
    kept.push(line);
    count += line.length;
  }
  return kept;
}

function normalizeTitleForDedup(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s*[-–|]\s*[^-–|]{2,40}$/, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePubDate(raw: unknown): string {
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return new Date().toISOString();
}

function makeArticleId(url: string, title: string): string {
  return crypto
    .createHash('sha1')
    .update(`${url}|${title}`)
    .digest('hex')
    .slice(0, 14);
}

function extractRssImage(item: Record<string, unknown>): string | null {
  const candidates: Array<unknown> = [
    (item['media:thumbnail'] as Record<string, unknown> | undefined)?.['@_url'],
    (item['media:content'] as Record<string, unknown> | undefined)?.['@_url'],
    (item.enclosure as Record<string, unknown> | undefined)?.['@_url'],
  ];

  if (Array.isArray(item['media:content'])) {
    for (const mc of item['media:content']) {
      if (mc && typeof mc === 'object' && '@_url' in mc) {
        candidates.push((mc as Record<string, unknown>)['@_url']);
      }
    }
  }

  for (const cand of candidates) {
    const safe = sanitizeExternalImageUrl(typeof cand === 'string' ? cand : null);
    if (safe) return safe;
  }

  if (typeof item.description === 'string') {
    const imgMatch = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (imgMatch?.[1]) {
      return sanitizeExternalImageUrl(imgMatch[1]);
    }
  }

  return null;
}

function extractGoogleNewsSourceAndTitle(
  rawTitle: string,
  sourceNode: unknown,
  fallbackPublisher: string
): { cleanTitle: string; publisher: string; publisherUrl: string | null } {
  let publisher = fallbackPublisher;
  let publisherUrl: string | null = null;

  if (sourceNode && typeof sourceNode === 'object') {
    const srcObj = sourceNode as Record<string, unknown>;
    if (typeof srcObj['#text'] === 'string' && srcObj['#text'].trim()) {
      publisher = srcObj['#text'].trim();
    }
    if (typeof srcObj['@_url'] === 'string') {
      publisherUrl = sanitizeExternalImageUrl(srcObj['@_url']);
    }
  } else if (typeof sourceNode === 'string' && sourceNode.trim()) {
    publisher = sourceNode.trim();
  }

  let cleanTitle = rawTitle;
  const splitIdx = rawTitle.lastIndexOf(' - ');
  if (splitIdx > 12) {
    const suffix = rawTitle.slice(splitIdx + 3).trim();
    if (suffix.length >= 2 && suffix.length <= 45) {
      if (publisher === fallbackPublisher) {
        publisher = suffix;
      }
      cleanTitle = rawTitle.slice(0, splitIdx).trim();
    }
  }

  return { cleanTitle, publisher, publisherUrl };
}

interface RssSourceSpec {
  url: string;
  publisher: string;
  language: LanguageCode;
}

function buildGoogleNewsSearchRssUrl(query: string, lang: LanguageCode): string {
  const encoded = encodeURIComponent(query);
  if (lang === 'hi') {
    return `https://news.google.com/rss/search?q=${encoded}&hl=hi&gl=IN&ceid=IN:hi`;
  }
  return `https://news.google.com/rss/search?q=${encoded}&hl=en-IN&gl=IN&ceid=IN:en`;
}

function getRssSourcesForCategory(
  category: NewsCategoryId,
  lang: LanguageCode,
  options: { city?: string; state?: string; country?: string; query?: string }
): RssSourceSpec[] {
  if (options.query && options.query.trim().length > 0) {
    return [
      {
        url: buildGoogleNewsSearchRssUrl(options.query.trim(), lang),
        publisher: lang === 'hi' ? 'समाचार खोज' : 'News Search',
        language: lang,
      },
    ];
  }

  if (lang === 'hi') {
    switch (category) {
      case 'local': {
        const target = options.city || options.state || options.country || 'भारत';
        return [
          {
            url: `https://news.google.com/rss/headlines/section/geo/${encodeURIComponent(target)}?hl=hi&gl=IN&ceid=IN:hi`,
            publisher: target,
            language: 'hi',
          },
          {
            url: buildGoogleNewsSearchRssUrl(`${target} समाचार`, 'hi'),
            publisher: target,
            language: 'hi',
          },
        ];
      }
      case 'state': {
        const targetState = options.state || 'भारत राज्य';
        return [
          {
            url: buildGoogleNewsSearchRssUrl(`${targetState} समाचार`, 'hi'),
            publisher: targetState,
            language: 'hi',
          },
          {
            url: `https://news.google.com/rss/headlines/section/geo/${encodeURIComponent(targetState)}?hl=hi&gl=IN&ceid=IN:hi`,
            publisher: targetState,
            language: 'hi',
          },
        ];
      }
      case 'country':
      case 'breaking':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/NATION?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'Google News India (HI)',
            language: 'hi',
          },
          {
            url: 'https://feeds.bbci.co.uk/hindi/rss.xml',
            publisher: 'BBC News हिंदी',
            language: 'hi',
          },
          {
            url: 'https://news.google.com/rss?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'Google News (HI)',
            language: 'hi',
          },
        ];
      case 'international':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'Google News World (HI)',
            language: 'hi',
          },
          {
            url: 'https://feeds.bbci.co.uk/hindi/rss.xml',
            publisher: 'BBC News हिंदी',
            language: 'hi',
          },
        ];
      case 'politics':
        return [
          {
            url: buildGoogleNewsSearchRssUrl('राजनीति भारत संसद सरकार', 'hi'),
            publisher: 'राजनीति फ़ीड',
            language: 'hi',
          },
        ];
      case 'sports':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'खेल समाचार',
            language: 'hi',
          },
        ];
      case 'business':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'व्यापार समाचार',
            language: 'hi',
          },
        ];
      case 'technology':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'टेक्नोलॉजी समाचार',
            language: 'hi',
          },
        ];
      case 'science':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'विज्ञान समाचार',
            language: 'hi',
          },
        ];
      case 'health':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/HEALTH?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'स्वास्थ्य समाचार',
            language: 'hi',
          },
        ];
      case 'entertainment':
        return [
          {
            url: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'मनोरंजन समाचार',
            language: 'hi',
          },
        ];
      case 'education':
        return [
          {
            url: buildGoogleNewsSearchRssUrl('शिक्षा परीक्षा परिणाम विश्वविद्यालय छात्रवृत्ति', 'hi'),
            publisher: 'शिक्षा समाचार',
            language: 'hi',
          },
        ];
      case 'weather':
        return [
          {
            url: buildGoogleNewsSearchRssUrl('मौसम विभाग बारिश तापमान अलर्ट भारत', 'hi'),
            publisher: 'मौसम समाचार',
            language: 'hi',
          },
        ];
      case 'environment':
        return [
          {
            url: buildGoogleNewsSearchRssUrl('पर्यावरण जलवायु प्रदूषण संरक्षण', 'hi'),
            publisher: 'पर्यावरण समाचार',
            language: 'hi',
          },
        ];
      case 'trending':
      default:
        return [
          {
            url: 'https://news.google.com/rss?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'Google News (HI)',
            language: 'hi',
          },
          {
            url: 'https://feeds.bbci.co.uk/hindi/rss.xml',
            publisher: 'BBC News हिंदी',
            language: 'hi',
          },
          {
            url: 'https://news.google.com/rss/headlines/section/topic/NATION?hl=hi&gl=IN&ceid=IN:hi',
            publisher: 'Google News India (HI)',
            language: 'hi',
          },
        ];
    }
  }

  // English feeds
  switch (category) {
    case 'local': {
      const target = options.city || options.state || options.country || 'India';
      return [
        {
          url: `https://news.google.com/rss/headlines/section/geo/${encodeURIComponent(target)}?hl=en-IN&gl=IN&ceid=IN:en`,
          publisher: target,
          language: 'en',
        },
        {
          url: buildGoogleNewsSearchRssUrl(`${target} local news`, 'en'),
          publisher: target,
          language: 'en',
        },
      ];
    }
    case 'state': {
      const targetState = options.state || 'India';
      return [
        {
          url: buildGoogleNewsSearchRssUrl(`${targetState} news`, 'en'),
          publisher: targetState,
          language: 'en',
        },
        {
          url: `https://news.google.com/rss/headlines/section/geo/${encodeURIComponent(targetState)}?hl=en-IN&gl=IN&ceid=IN:en`,
          publisher: targetState,
          language: 'en',
        },
      ];
    }
    case 'country':
    case 'breaking':
      return [
        {
          url: 'https://www.thehindu.com/news/national/feeder/default.rss',
          publisher: 'The Hindu',
          language: 'en',
        },
        {
          url: 'https://news.google.com/rss/headlines/section/topic/NATION?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Google News India',
          language: 'en',
        },
        {
          url: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Google News Top Stories',
          language: 'en',
        },
      ];
    case 'international':
      return [
        {
          url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
          publisher: 'BBC World News',
          language: 'en',
        },
        {
          url: 'https://www.aljazeera.com/xml/rss/all.xml',
          publisher: 'Al Jazeera English',
          language: 'en',
        },
        {
          url: 'https://rss.dw.com/xml/rss-en-all',
          publisher: 'DW News',
          language: 'en',
        },
      ];
    case 'politics':
      return [
        {
          url: buildGoogleNewsSearchRssUrl('India politics government parliament policy', 'en'),
          publisher: 'Politics Feed',
          language: 'en',
        },
      ];
    case 'sports':
      return [
        {
          url: 'https://www.thehindu.com/sport/feeder/default.rss',
          publisher: 'The Hindu Sport',
          language: 'en',
        },
        {
          url: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Google News Sports',
          language: 'en',
        },
      ];
    case 'business':
      return [
        {
          url: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Business Feed',
          language: 'en',
        },
        {
          url: 'https://www.thehindu.com/business/feeder/default.rss',
          publisher: 'The Hindu Business',
          language: 'en',
        },
      ];
    case 'technology':
      return [
        {
          url: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Technology Feed',
          language: 'en',
        },
      ];
    case 'science':
      return [
        {
          url: 'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Science Feed',
          language: 'en',
        },
      ];
    case 'health':
      return [
        {
          url: 'https://news.google.com/rss/headlines/section/topic/HEALTH?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Health Feed',
          language: 'en',
        },
      ];
    case 'entertainment':
      return [
        {
          url: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Entertainment Feed',
          language: 'en',
        },
      ];
    case 'education':
      return [
        {
          url: buildGoogleNewsSearchRssUrl('India education exam university CBSE UGC scholarship', 'en'),
          publisher: 'Education Feed',
          language: 'en',
        },
      ];
    case 'weather':
      return [
        {
          url: buildGoogleNewsSearchRssUrl('IMD weather forecast monsoon heatwave cyclone India', 'en'),
          publisher: 'Weather News Feed',
          language: 'en',
        },
      ];
    case 'environment':
      return [
        {
          url: buildGoogleNewsSearchRssUrl('climate environment air quality sustainability conservation', 'en'),
          publisher: 'Environment Feed',
          language: 'en',
        },
      ];
    case 'trending':
    default:
      return [
        {
          url: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en',
          publisher: 'Google News India',
          language: 'en',
        },
        {
          url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
          publisher: 'BBC News',
          language: 'en',
        },
        {
          url: 'https://www.thehindu.com/news/national/feeder/default.rss',
          publisher: 'The Hindu',
          language: 'en',
        },
      ];
  }
}

async function fetchSingleRssFeed(
  spec: RssSourceSpec,
  category: NewsCategoryId
): Promise<NewsArticle[]> {
  const response = await fetch(spec.url, {
    signal: AbortSignal.timeout(6500),
    headers: {
      'User-Agent': 'LifeHub/2.7 (+https://open-meteo.com)',
      Accept: 'application/rss+xml, application/xml, text/xml',
    },
  });

  if (!response.ok) {
    throw new Error(`RSS upstream returned HTTP ${response.status}`);
  }

  const xmlText = await response.text();
  if (!xmlText || xmlText.length < 100) {
    return [];
  }

  const parsed = xmlParser.parse(xmlText) as Record<string, unknown>;
  const rssChannel = (parsed.rss as Record<string, unknown> | undefined)?.channel as
    | Record<string, unknown>
    | undefined;
  const rawItems = rssChannel?.item ?? (parsed.feed as Record<string, unknown> | undefined)?.entry;
  const itemsList = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];

  const articles: NewsArticle[] = [];

  // Do NOT artificially cap at 10-28 items; retain up to 100 parsed RSS entries for genuine infinite scrolling
  for (const raw of itemsList.slice(0, 100)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;

    const rawTitle = stripHtmlAndDecode(
      typeof item.title === 'object' && item.title !== null
        ? (item.title as Record<string, unknown>)['#text']
        : item.title,
      240
    );
    const rawLink =
      typeof item.link === 'string'
        ? item.link
        : typeof item.link === 'object' && item.link !== null
          ? String((item.link as Record<string, unknown>)['@_href'] ?? '')
          : '';

    const safeUrl = sanitizeExternalImageUrl(rawLink);
    if (!rawTitle || !safeUrl) continue;

    const isGoogleNews = spec.url.includes('news.google.com');
    const { cleanTitle, publisher, publisherUrl } = isGoogleNews
      ? extractGoogleNewsSourceAndTitle(rawTitle, item.source, spec.publisher)
      : { cleanTitle: rawTitle, publisher: spec.publisher, publisherUrl: null };

    const rawDesc = item.description ?? item.summary ?? null;
    const cleanDesc = stripHtmlAndDecode(rawDesc, 360) || null;
    const encodedBody = item['content:encoded'];
    const paragraphs = extractParagraphs(encodedBody);
    const hasFullContent = paragraphs.length >= 2;
    const imageUrl = extractRssImage(item);
    const publishedAt = parsePubDate(item.pubDate ?? item.published ?? item.updated);

    articles.push({
      id: makeArticleId(safeUrl, cleanTitle),
      title: cleanTitle,
      description:
        cleanDesc && cleanDesc.toLowerCase() !== cleanTitle.toLowerCase()
          ? cleanDesc
          : null,
      content: hasFullContent ? paragraphs.join('\n\n') : null,
      paragraphs: hasFullContent ? paragraphs : undefined,
      hasFullContent,
      contentRightsNote:
        hasFullContent
          ? spec.language === 'hi'
            ? 'प्रकाशक के RSS फ़ीड से उपलब्ध अनुमोदित लेख सामग्री दिखाई जा रही है।'
            : 'Authorized article paragraphs supplied directly by publisher RSS feed.'
          : spec.language === 'hi'
            ? 'प्रकाशक के अधिकारों के अनुसार केवल सारांश उपलब्ध है; पूरा लेख मूल प्रकाशक की साइट पर पढ़ें।'
            : 'Provider supplied headline and summary only. Open the original publisher link to read the full article.',
      url: safeUrl,
      imageUrl,
      publisher,
      publisherUrl,
      publishedAt,
      language: spec.language,
      category,
      isBreaking: false,
      providerName: isGoogleNews ? 'Public News RSS' : spec.publisher,
    });
  }

  return articles;
}

function applyConservativeBreakingAndDedup(
  rawArticles: NewsArticle[],
  lang: LanguageCode
): NewsArticle[] {
  const nowMs = Date.now();
  const breakingWindowMs = 4 * 60 * 60 * 1000; // 4 hours max
  const keywords = lang === 'hi' ? BREAKING_KEYWORDS_HI : BREAKING_KEYWORDS_EN;

  const titleGroups = new Map<string, Set<string>>();
  for (const art of rawArticles) {
    const norm = normalizeTitleForDedup(art.title);
    if (!norm) continue;
    const set = titleGroups.get(norm) ?? new Set<string>();
    set.add(art.publisher.toLowerCase());
    titleGroups.set(norm, set);
  }

  const seenKeys = new Set<string>();
  const deduped: NewsArticle[] = [];

  for (const art of rawArticles) {
    const norm = normalizeTitleForDedup(art.title);
    const key = norm || art.url;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const distinctPublishers = titleGroups.get(norm)?.size ?? 1;
    const ageMs = Math.max(0, nowMs - Date.parse(art.publishedAt));
    const lowerTitle = art.title.toLowerCase();
    const hasKeyword = keywords.some((kw) => lowerTitle.includes(kw));

    const isBreaking = ageMs <= breakingWindowMs && (hasKeyword || distinctPublishers >= 2);

    deduped.push({
      ...art,
      sourceCount: distinctPublishers,
      isBreaking,
      breakingReason: isBreaking
        ? hasKeyword
          ? lang === 'hi'
            ? 'शीर्षक में ताज़ा अलर्ट संकेत और 4 घंटे के भीतर प्रकाशित'
            : 'Urgent signal in headline & published within 4h'
          : lang === 'hi'
            ? `${distinctPublishers} प्रकाशकों द्वारा ताज़ा रिपोर्ट`
            : `Corroborated across ${distinctPublishers} publishers within 4h`
        : undefined,
    });
  }

  deduped.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return deduped;
}

async function fetchFromNewsDataIo(
  apiKey: string,
  category: NewsCategoryId,
  lang: LanguageCode,
  options: { city?: string; state?: string; country?: string; query?: string; pageToken?: string }
): Promise<{ articles: NewsArticle[]; nextPage: string | null }> {
  const params = new URLSearchParams();
  params.set('apikey', apiKey);
  params.set('language', lang);
  if (options.pageToken) {
    params.set('page', options.pageToken);
  }

  if (options.query) {
    params.set('q', options.query);
  } else if (category === 'local') {
    params.set('q', options.city || options.state || 'India');
  } else if (category === 'state' && options.state) {
    params.set('q', options.state);
  } else if (category === 'weather') {
    params.set('q', 'weather forecast monsoon cyclone IMD');
  } else if (category === 'country') {
    params.set('country', 'in');
  } else if (category === 'sports') {
    params.set('category', 'sports');
  } else if (category === 'politics') {
    params.set('category', 'politics');
  } else if (category === 'business') {
    params.set('category', 'business');
  } else if (category === 'technology') {
    params.set('category', 'technology');
  } else if (category === 'science') {
    params.set('category', 'science');
  } else if (category === 'health') {
    params.set('category', 'health');
  } else if (category === 'entertainment') {
    params.set('category', 'entertainment');
  } else if (category === 'education') {
    params.set('category', 'education');
  } else if (category === 'environment') {
    params.set('category', 'environment');
  } else if (category === 'international') {
    params.set('category', 'world');
  } else {
    params.set('category', 'top');
  }

  const endpoint = `https://newsdata.io/api/1/latest?${params.toString()}`;
  const resp = await fetch(endpoint, { signal: AbortSignal.timeout(6000) });
  if (resp.status === 429) {
    throw new Error('NewsData.io rate limit reached');
  }
  if (!resp.ok) {
    throw new Error(`NewsData.io returned HTTP ${resp.status}`);
  }

  const data = (await resp.json()) as {
    status?: string;
    nextPage?: string;
    results?: Array<Record<string, unknown>>;
  };

  if (!Array.isArray(data.results)) return { articles: [], nextPage: null };

  const articles = data.results
    .map((row): NewsArticle | null => {
      const title = stripHtmlAndDecode(row.title, 240);
      const url = sanitizeExternalImageUrl(typeof row.link === 'string' ? row.link : null);
      if (!title || !url) return null;

      const description = stripHtmlAndDecode(row.description, 360) || null;
      const rawContent = typeof row.content === 'string' ? row.content : null;
      const hasPaidPlaceholder = rawContent?.includes('ONLY AVAILABLE IN PAID PLANS') ?? false;
      const paragraphs = !hasPaidPlaceholder && rawContent ? extractParagraphs(rawContent) : [];
      const cleanContent =
        !hasPaidPlaceholder && rawContent ? stripHtmlAndDecode(rawContent, 2400) || null : null;

      const imageUrl = sanitizeExternalImageUrl(
        typeof row.image_url === 'string' ? row.image_url : null
      );
      const publisher =
        typeof row.source_name === 'string'
          ? row.source_name
          : typeof row.source_id === 'string'
            ? row.source_id
            : 'NewsData.io';

      const hasFullContent = Boolean(cleanContent && cleanContent.length > 180);

      return {
        id: makeArticleId(url, title),
        title,
        description,
        content: hasFullContent ? cleanContent : null,
        paragraphs: paragraphs.length >= 2 ? paragraphs : undefined,
        hasFullContent,
        contentRightsNote: hasFullContent
          ? 'Full text supplied via authorized NewsData.io provider.'
          : 'Summary and metadata supplied via NewsData.io. Open original publisher link for complete coverage.',
        url,
        imageUrl,
        publisher,
        publisherUrl: sanitizeExternalImageUrl(
          typeof row.source_url === 'string' ? row.source_url : null
        ),
        publishedAt: parsePubDate(row.pubDate),
        language: lang,
        category,
        isBreaking: false,
        providerName: 'NewsData.io',
      };
    })
    .filter((item): item is NewsArticle => item !== null);

  return {
    articles,
    nextPage: typeof data.nextPage === 'string' && data.nextPage ? data.nextPage : null,
  };
}

export async function getNewsFeed(params: {
  category: NewsCategoryId;
  lang: LanguageCode;
  city?: string;
  state?: string;
  country?: string;
  query?: string;
  cursor?: string;
  limit?: number;
}): Promise<NewsFeedResponse> {
  const cleanCity = params.city?.trim() || undefined;
  const cleanState = params.state?.trim() || undefined;
  const cleanCountry = params.country?.trim() || undefined;
  const cleanQuery = params.query?.trim() || undefined;
  const pageSize = Math.min(25, Math.max(6, params.limit ?? DEFAULT_PAGE_SIZE));
  const rawCursor = params.cursor?.trim() || null;

  const baseKey = JSON.stringify({
    category: params.category,
    lang: params.lang,
    city: cleanCity ?? '',
    state: cleanState ?? '',
    country: cleanCountry ?? '',
    query: cleanQuery ?? '',
  });

  const newsDataKey = process.env.NEWSDATA_API_KEY?.trim();

  // If external provider cursor (nd:<token>), fetch directly from NewsData.io page
  if (rawCursor?.startsWith('nd:') && newsDataKey) {
    const ndToken = rawCursor.slice(3);
    const ndPage = await fetchFromNewsDataIo(newsDataKey, params.category, params.lang, {
      city: cleanCity,
      state: cleanState,
      country: cleanCountry,
      query: cleanQuery,
      pageToken: ndToken,
    });
    const processedPage = applyConservativeBreakingAndDedup(ndPage.articles, params.lang);
    return {
      articles: processedPage,
      category: params.category,
      language: params.lang,
      provider: 'newsdata',
      fetchedAt: Date.now(),
      coverageLevel: params.category === 'international' ? 'global' : 'country',
      coverageLabel: cleanCountry || (params.lang === 'hi' ? 'भारत' : 'India'),
      cursor: rawCursor,
      nextCursor: ndPage.nextPage ? `nd:${ndPage.nextPage}` : null,
      hasMore: Boolean(ndPage.nextPage),
      breakingRuleNote:
        params.lang === 'hi'
          ? 'ब्रेकिंग न्यूज़ नियम: 4 घंटे के भीतर प्रकाशित + ताज़ा अलर्ट संकेत या एकाधिक प्रकाशक पुष्टि।'
          : 'Breaking rule: Published within 4h + urgent signal or corroborated across multiple publishers.',
      cached: false,
    };
  }

  let cachedEntry = fullFeedCache.get(baseKey);
  let wasCached = false;

  if (!cachedEntry || cachedEntry.expiresAt <= Date.now()) {
    let usedProvider: 'newsdata' | 'public_rss' = 'public_rss';
    let articles: NewsArticle[] = [];
    let nextExternalPage: string | null = null;
    let coverageLevel: 'city' | 'state' | 'country' | 'global' =
      params.category === 'international' ? 'global' : 'country';
    let coverageLabel = cleanCountry || (params.lang === 'hi' ? 'भारत' : 'India');
    let limitationNote: string | undefined;

    if (newsDataKey) {
      try {
        const ndResult = await fetchFromNewsDataIo(newsDataKey, params.category, params.lang, {
          city: cleanCity,
          state: cleanState,
          country: cleanCountry,
          query: cleanQuery,
        });
        articles = ndResult.articles;
        nextExternalPage = ndResult.nextPage;
        if (articles.length > 0) {
          usedProvider = 'newsdata';
        }
      } catch {
        usedProvider = 'public_rss';
      }
    }

    // Local News strict fallback sequence (PRD Sec 4): city -> state -> country
    if (articles.length === 0 && params.category === 'local' && !cleanQuery) {
      if (cleanCity) {
        try {
          const cityFeeds = getRssSourcesForCategory('local', params.lang, { city: cleanCity });
          const cityResults = await Promise.allSettled(
            cityFeeds.map((s) => fetchSingleRssFeed(s, 'local'))
          );
          const cityArticles = cityResults.flatMap((r) =>
            r.status === 'fulfilled' ? r.value : []
          );
          if (cityArticles.length > 0) {
            articles = cityArticles;
            coverageLevel = 'city';
            coverageLabel = cleanCity;
          }
        } catch {
          // Proceed to state fallback
        }
      }

      if (articles.length === 0 && cleanState) {
        try {
          const stateFeeds = getRssSourcesForCategory('state', params.lang, { state: cleanState });
          const stateResults = await Promise.allSettled(
            stateFeeds.map((s) => fetchSingleRssFeed(s, 'local'))
          );
          const stateArticles = stateResults.flatMap((r) =>
            r.status === 'fulfilled' ? r.value : []
          );
          if (stateArticles.length > 0) {
            articles = stateArticles;
            coverageLevel = 'state';
            coverageLabel =
              params.lang === 'hi'
                ? `${cleanState} (राज्य-स्तरीय फ़ॉलबैक)`
                : `${cleanState} (State-level fallback)`;
          }
        } catch {
          // Proceed to country fallback
        }
      }

      if (articles.length === 0) {
        const countryFeeds = getRssSourcesForCategory('country', params.lang, {});
        const countryResults = await Promise.allSettled(
          countryFeeds.map((s) => fetchSingleRssFeed(s, 'local'))
        );
        articles = countryResults.flatMap((r) =>
          r.status === 'fulfilled' ? r.value : []
        );
        coverageLevel = 'country';
        coverageLabel =
          params.lang === 'hi'
            ? `${cleanCountry || 'भारत'} (राष्ट्रीय फ़ॉलबैक)`
            : `${cleanCountry || 'India'} (National fallback)`;
      }
    } else if (articles.length === 0) {
      const specs = getRssSourcesForCategory(params.category, params.lang, {
        city: cleanCity,
        state: cleanState,
        country: cleanCountry,
        query: cleanQuery,
      });
      const results = await Promise.allSettled(
        specs.map((s) => fetchSingleRssFeed(s, params.category))
      );
      articles = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));

      if (params.category === 'state' && cleanState) {
        coverageLevel = 'state';
        coverageLabel = cleanState;
      } else if (params.category === 'international') {
        coverageLevel = 'global';
        coverageLabel = params.lang === 'hi' ? 'अंतर्राष्ट्रीय' : 'International';
      }
    }

    let processed = applyConservativeBreakingAndDedup(articles, params.lang).map((item) => ({
      ...item,
      coverageLevel,
      coverageLabel,
    }));

    if (params.category === 'breaking') {
      const strictBreaking = processed.filter((a) => a.isBreaking);
      if (strictBreaking.length > 0) {
        processed = strictBreaking;
      } else {
        limitationNote =
          params.lang === 'hi'
            ? 'पिछले 4 घंटों में कोई सत्यापित ब्रेकिंग सिग्नल नहीं मिला; नवीनतम शीर्ष समाचार दिखाए जा रहे हैं।'
            : 'No stories met the conservative breaking-signal rule in the last 4 hours; showing latest verified headlines below.';
      }
    }

    if (params.category === 'trending') {
      processed.sort((a, b) => {
        const scoreA = (a.sourceCount ?? 1) * 100000000 + Date.parse(a.publishedAt);
        const scoreB = (b.sourceCount ?? 1) * 100000000 + Date.parse(b.publishedAt);
        return scoreB - scoreA;
      });
    }

    cachedEntry = {
      expiresAt: Date.now() + NEWS_CACHE_TTL_MS,
      articles: processed,
      provider: usedProvider,
      fetchedAt: Date.now(),
      coverageLevel,
      coverageLabel,
      nextExternalPage,
      limitationNote,
    };

    if (fullFeedCache.size >= CACHE_MAX_ENTRIES) {
      const oldestKey = fullFeedCache.keys().next().value;
      if (oldestKey) fullFeedCache.delete(oldestKey);
    }
    fullFeedCache.set(baseKey, cachedEntry);
  } else {
    wasCached = true;
  }

  // Offset pagination across the deduplicated feed
  const offset = rawCursor && /^\d+$/.test(rawCursor) ? Math.max(0, Number.parseInt(rawCursor, 10)) : 0;

  if (cachedEntry.provider === 'newsdata' && cachedEntry.nextExternalPage && offset === 0) {
    return {
      articles: cachedEntry.articles,
      category: params.category,
      language: params.lang,
      provider: 'newsdata',
      fetchedAt: cachedEntry.fetchedAt,
      coverageLevel: cachedEntry.coverageLevel,
      coverageLabel: cachedEntry.coverageLabel,
      cursor: null,
      nextCursor: `nd:${cachedEntry.nextExternalPage}`,
      hasMore: true,
      totalAvailable: undefined,
      isApproximateTrending: params.category === 'trending',
      trendingLabel:
        params.category === 'trending'
          ? params.lang === 'hi'
            ? 'स्रोत-वार लोकप्रिय (अनुमानित)'
            : 'Popular across sources (Approximate)'
          : undefined,
      breakingRuleNote:
        params.lang === 'hi'
          ? 'ब्रेकिंग न्यूज़ नियम: 4 घंटे के भीतर प्रकाशित + ताज़ा अलर्ट संकेत या एकाधिक प्रकाशक पुष्टि।'
          : 'Breaking rule: Published within 4h + urgent signal or corroborated across multiple publishers.',
      limitationNote: cachedEntry.limitationNote,
      cached: wasCached,
    };
  }

  const pageSlice = cachedEntry.articles.slice(offset, offset + pageSize);
  const nextOffset = offset + pageSlice.length;
  const hasMore = nextOffset < cachedEntry.articles.length;

  return {
    articles: pageSlice,
    category: params.category,
    language: params.lang,
    provider: cachedEntry.provider,
    fetchedAt: cachedEntry.fetchedAt,
    coverageLevel: cachedEntry.coverageLevel,
    coverageLabel: cachedEntry.coverageLabel,
    cursor: rawCursor,
    nextCursor: hasMore ? String(nextOffset) : null,
    hasMore,
    totalAvailable: cachedEntry.articles.length,
    isApproximateTrending: params.category === 'trending' && cachedEntry.provider !== 'newsdata',
    trendingLabel:
      params.category === 'trending'
        ? params.lang === 'hi'
          ? 'स्रोत-वार लोकप्रिय (अनुमानित)'
          : 'Popular across sources (Approximate)'
        : undefined,
    breakingRuleNote:
      params.lang === 'hi'
        ? 'ब्रेकिंग न्यूज़ नियम: 4 घंटे के भीतर प्रकाशित + ताज़ा अलर्ट संकेत या एकाधिक प्रकाशक पुष्टि।'
        : 'Breaking rule: Published within 4h + urgent signal or corroborated across multiple publishers.',
    limitationNote: cachedEntry.limitationNote,
    cached: wasCached,
  };
}

export async function getNewsHomepageBundle(params: {
  lang: LanguageCode;
  city?: string;
  state?: string;
  country?: string;
}): Promise<NewsFeedResponse> {
  const [localRes, headlinesRes, trendingRes] = await Promise.all([
    getNewsFeed({
      category: 'local',
      lang: params.lang,
      city: params.city,
      state: params.state,
      country: params.country,
      limit: 12,
    }),
    getNewsFeed({
      category: 'country',
      lang: params.lang,
      country: params.country,
      limit: 12,
    }),
    getNewsFeed({
      category: 'trending',
      lang: params.lang,
      country: params.country,
      limit: 8,
    }),
  ]);

  const combinedPool = applyConservativeBreakingAndDedup(
    [...localRes.articles, ...headlinesRes.articles, ...trendingRes.articles],
    params.lang
  );

  const breakingArticles = combinedPool.filter((a) => a.isBreaking).slice(0, 8);

  return {
    articles: headlinesRes.articles,
    localArticles: localRes.articles.slice(0, 6),
    breakingArticles,
    topHeadlines: headlinesRes.articles.slice(0, 6),
    trendingArticles: trendingRes.articles.slice(0, 6),
    category: 'country',
    language: params.lang,
    provider: headlinesRes.provider,
    fetchedAt: Date.now(),
    coverageLevel: localRes.coverageLevel,
    coverageLabel: localRes.coverageLabel,
    cursor: null,
    nextCursor: headlinesRes.nextCursor,
    hasMore: headlinesRes.hasMore,
    totalAvailable: headlinesRes.totalAvailable,
    isApproximateTrending: trendingRes.isApproximateTrending,
    trendingLabel:
      trendingRes.trendingLabel ??
      (params.lang === 'hi'
        ? 'स्रोत-वार लोकप्रिय (अनुमानित)'
        : 'Popular across sources (Approximate)'),
    breakingRuleNote: headlinesRes.breakingRuleNote,
    limitationNote:
      breakingArticles.length === 0
        ? params.lang === 'hi'
          ? 'इस समय ब्रेकिंग नियम से मेल खाने वाली कोई ताज़ा खबर नहीं है; केवल सत्यापित शीर्ष समाचार दिखाए जा रहे हैं।'
          : 'No items currently meet the conservative Breaking News rule; showing verified Top Headlines.'
        : undefined,
    cached: Boolean(localRes.cached && headlinesRes.cached),
  };
}
