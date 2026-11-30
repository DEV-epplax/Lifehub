import type { LanguageCode } from './app.ts';

export type NewsCategoryId =
  | 'local'
  | 'live_tv'
  | 'breaking'
  | 'state'
  | 'country'
  | 'international'
  | 'politics'
  | 'sports'
  | 'business'
  | 'technology'
  | 'entertainment'
  | 'education'
  | 'health'
  | 'science'
  | 'weather'
  | 'environment'
  | 'trending'
  | 'more';

export interface NewsArticle {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  paragraphs?: string[];
  hasFullContent?: boolean;
  contentRightsNote: string | null;
  url: string;
  imageUrl: string | null;
  publisher: string;
  publisherUrl: string | null;
  publishedAt: string;
  language: LanguageCode | string;
  category: NewsCategoryId;
  isBreaking: boolean;
  breakingReason?: string;
  sourceCount?: number;
  coverageLevel?: 'city' | 'state' | 'country' | 'global';
  coverageLabel?: string;
  providerName: string;
}

export interface NewsFeedResponse {
  articles: NewsArticle[];
  localArticles?: NewsArticle[];
  breakingArticles?: NewsArticle[];
  topHeadlines?: NewsArticle[];
  trendingArticles?: NewsArticle[];
  category: NewsCategoryId;
  language: LanguageCode;
  provider: 'newsdata' | 'public_rss';
  fetchedAt: number;
  coverageLevel: 'city' | 'state' | 'country' | 'global';
  coverageLabel: string;
  cursor?: string | null;
  nextCursor: string | null;
  hasMore: boolean;
  totalAvailable?: number;
  isApproximateTrending?: boolean;
  trendingLabel?: string;
  breakingRuleNote?: string;
  limitationNote?: string;
  cached?: boolean;
}

export type ContinentName =
  | 'Asia'
  | 'Africa'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Oceania';

export type ChannelSourceType = 'hls' | 'youtube_live' | 'official_embed' | 'unverified';

export type ChannelRightsStatus =
  | 'Verified'
  | 'Pending'
  | 'Restricted'
  | 'Expired'
  | 'Rejected';

export type ChannelAvailabilityStatus =
  | 'Live'
  | 'Scheduled'
  | 'Offline'
  | 'Unavailable'
  | 'Unknown';

export type BroadcasterType = 'public' | 'private';

export interface ChannelRecord {
  id: string;
  name: string;
  logoText: string;
  logoUrl: string | null;
  accentColor: string;
  country: string;
  countryCode: string;
  continent: ContinentName;
  stateRegion: string | null;
  city: string | null;
  language: string;
  languageCode: string;
  category: 'National' | 'Regional' | 'State' | 'International';
  broadcaster: string;
  broadcasterType: BroadcasterType;
  sourceType: ChannelSourceType;
  streamUrl: string | null;
  youtubeChannelId: string | null;
  liveVideoId: string | null;
  officialReferenceUrl: string;
  rightsStatus: ChannelRightsStatus;
  availabilityStatus: ChannelAvailabilityStatus;
  lastCheckedAt: string | null;
  capabilities: {
    inlinePlayback: boolean;
    qualitySelection: boolean;
    outboundLink: boolean;
  };
  rightsNote: string;
}

export interface ChannelVerificationResult {
  channelId: string;
  availabilityStatus: ChannelAvailabilityStatus;
  rightsStatus: ChannelRightsStatus;
  inlinePlayback: boolean;
  liveVideoId: string | null;
  lastCheckedAt: string;
  detailMessage: string;
  httpStatus?: number;
}

export interface PlaylistEntry {
  id: string;
  name: string;
  streamUrl: string;
  groupTitle: string;
  tvgId: string | null;
  tvgName: string | null;
  tvgLogo: string | null;
  availabilityStatus: ChannelAvailabilityStatus;
  lastCheckedAt: string | null;
}

export interface UserPlaylist {
  id: string;
  name: string;
  sourceType: 'file' | 'url';
  sourceUrl: string | null;
  enabled: boolean;
  authorizedByUser: boolean;
  rightsStatus: 'Pending';
  importedAt: string;
  lastRefreshedAt: string | null;
  entries: PlaylistEntry[];
}
