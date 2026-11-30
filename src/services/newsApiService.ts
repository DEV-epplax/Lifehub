import type { LanguageCode } from '../types/app';
import type {
  ChannelAvailabilityStatus,
  ChannelRecord,
  ChannelVerificationResult,
  NewsCategoryId,
  NewsFeedResponse,
  PlaylistEntry,
} from '../types/news';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : `Request failed with HTTP ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export const newsApiService = {
  getNewsHomepage(
    params: {
      lang: LanguageCode;
      city?: string;
      state?: string;
      country?: string;
    },
    signal?: AbortSignal
  ): Promise<NewsFeedResponse> {
    const qs = new URLSearchParams({ lang: params.lang });
    if (params.city) qs.set('city', params.city);
    if (params.state) qs.set('state', params.state);
    if (params.country) qs.set('country', params.country);
    return fetchJson<NewsFeedResponse>(`/api/news/home?${qs.toString()}`, { signal });
  },

  getNewsFeed(
    params: {
      category: NewsCategoryId;
      lang: LanguageCode;
      city?: string;
      state?: string;
      country?: string;
      q?: string;
      cursor?: string | null;
      limit?: number;
    },
    signal?: AbortSignal
  ): Promise<NewsFeedResponse> {
    const qs = new URLSearchParams({
      category: params.category,
      lang: params.lang,
    });
    if (params.city) qs.set('city', params.city);
    if (params.state) qs.set('state', params.state);
    if (params.country) qs.set('country', params.country);
    if (params.q) qs.set('q', params.q);
    if (params.cursor) qs.set('cursor', params.cursor);
    if (params.limit) qs.set('limit', String(params.limit));
    return fetchJson<NewsFeedResponse>(`/api/news/feed?${qs.toString()}`, { signal });
  },

  getChannels(signal?: AbortSignal): Promise<{ channels: ChannelRecord[]; checkedAt: string }> {
    return fetchJson<{ channels: ChannelRecord[]; checkedAt: string }>('/api/news/channels', {
      signal,
    });
  },

  verifyChannelStatus(
    channelId: string,
    signal?: AbortSignal
  ): Promise<ChannelVerificationResult> {
    return fetchJson<ChannelVerificationResult>(
      `/api/news/channels/${encodeURIComponent(channelId)}/verify`,
      { signal }
    );
  },

  validateStreamUrl(
    streamUrl: string,
    signal?: AbortSignal
  ): Promise<{
    availabilityStatus: ChannelAvailabilityStatus;
    detailMessage: string;
    lastCheckedAt: string;
    httpStatus?: number;
  }> {
    return fetchJson('/api/news/stream/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ streamUrl }),
      signal,
    });
  },

  parsePlaylistContent(
    content: string
  ): Promise<{ entries: PlaylistEntry[]; skippedUnsafeCount: number }> {
    return fetchJson('/api/news/playlists/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
  },

  importPlaylistFromUrl(
    url: string
  ): Promise<{ entries: PlaylistEntry[]; skippedUnsafeCount: number }> {
    return fetchJson('/api/news/playlists/import-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
  },
};
