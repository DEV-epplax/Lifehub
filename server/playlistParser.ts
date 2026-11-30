import type { PlaylistEntry } from '../src/types/news.ts';
import { sanitizeExternalImageUrl } from './ssrfGuard.ts';

export const MAX_PLAYLIST_BYTES = 512 * 1024; // 512 KB
export const MAX_PLAYLIST_LINES = 2500;
export const MAX_PLAYLIST_ENTRIES = 500;
export const MAX_PARSE_TIME_MS = 1500;

export class PlaylistParseError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'PlaylistParseError';
    this.statusCode = statusCode;
  }
}

function cleanText(input: string, maxLen = 120): string {
  return input
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function extractAttr(extinfLine: string, attrName: string): string | null {
  const regex = new RegExp(`${attrName}\\s*=\\s*"([^"]*)"`, 'i');
  const match = extinfLine.match(regex);
  if (!match || !match[1]) return null;
  const cleaned = cleanText(match[1], 300);
  return cleaned.length > 0 ? cleaned : null;
}

function isSafeStreamUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      host === '::1'
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function parseM3uPlaylistContent(rawContent: string): {
  entries: PlaylistEntry[];
  skippedUnsafeCount: number;
} {
  if (typeof rawContent !== 'string' || rawContent.trim().length === 0) {
    throw new PlaylistParseError('Playlist content is empty.');
  }

  const byteSize = Buffer.byteLength(rawContent, 'utf-8');
  if (byteSize > MAX_PLAYLIST_BYTES) {
    throw new PlaylistParseError('Playlist exceeds maximum allowed 512 KB size limit.', 413);
  }

  const lines = rawContent.split(/\r?\n/);
  if (lines.length > MAX_PLAYLIST_LINES) {
    throw new PlaylistParseError(
      `Playlist exceeds maximum allowed ${MAX_PLAYLIST_LINES} lines.`,
      413
    );
  }

  const firstNonEmpty = lines.find((l) => l.trim().length > 0)?.trim() ?? '';
  if (!firstNonEmpty.toUpperCase().startsWith('#EXTM3U') && !firstNonEmpty.toUpperCase().startsWith('#EXTINF')) {
    throw new PlaylistParseError('Invalid M3U/M3U8 header. File must start with #EXTM3U.');
  }

  const startMs = Date.now();
  const entries: PlaylistEntry[] = [];
  let skippedUnsafeCount = 0;

  let pendingMeta: {
    name: string;
    groupTitle: string;
    tvgId: string | null;
    tvgName: string | null;
    tvgLogo: string | null;
  } | null = null;

  for (let i = 0; i < lines.length; i += 1) {
    if (Date.now() - startMs > MAX_PARSE_TIME_MS) {
      throw new PlaylistParseError('Playlist parsing timed out due to excessive complexity.', 408);
    }

    const line = lines[i].trim();
    if (!line) continue;

    if (line.toUpperCase().startsWith('#EXTINF:')) {
      const commaIdx = line.indexOf(',');
      const rawTitle = commaIdx >= 0 ? line.slice(commaIdx + 1) : '';
      const tvgName = extractAttr(line, 'tvg-name');
      const tvgId = extractAttr(line, 'tvg-id');
      const groupTitle = extractAttr(line, 'group-title') ?? 'General';
      const rawLogo = extractAttr(line, 'tvg-logo');
      const tvgLogo = sanitizeExternalImageUrl(rawLogo);
      const displayName = cleanText(rawTitle || tvgName || 'Untitled Stream', 100);

      pendingMeta = {
        name: displayName || 'Untitled Stream',
        groupTitle,
        tvgId,
        tvgName,
        tvgLogo,
      };
      continue;
    }

    if (line.startsWith('#')) {
      continue;
    }

    const safeUrl = isSafeStreamUrl(line);
    if (!safeUrl) {
      skippedUnsafeCount += 1;
      pendingMeta = null;
      continue;
    }

    const entryId = `pl-${entries.length + 1}-${Buffer.from(safeUrl).toString('base64url').slice(0, 12)}`;
    entries.push({
      id: entryId,
      name: pendingMeta?.name ?? cleanText(new URL(safeUrl).hostname, 80),
      streamUrl: safeUrl,
      groupTitle: pendingMeta?.groupTitle ?? 'General',
      tvgId: pendingMeta?.tvgId ?? null,
      tvgName: pendingMeta?.tvgName ?? null,
      tvgLogo: pendingMeta?.tvgLogo ?? null,
      availabilityStatus: 'Unknown',
      lastCheckedAt: null,
    });

    pendingMeta = null;

    if (entries.length >= MAX_PLAYLIST_ENTRIES) {
      break;
    }
  }

  if (entries.length === 0) {
    throw new PlaylistParseError(
      'No valid HTTP/HTTPS stream URLs were found in this M3U/M3U8 playlist.'
    );
  }

  return { entries, skippedUnsafeCount };
}
