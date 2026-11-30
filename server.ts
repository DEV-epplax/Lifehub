import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { LanguageCode } from './src/types/app.ts';
import type { NewsCategoryId } from './src/types/news.ts';
import {
  getAllCuratedChannels,
  validateHlsStreamUrl,
  verifyChannelLiveStatus,
} from './server/channelRegistry.ts';
import { getNewsFeed, getNewsHomepageBundle } from './server/newsProvider.ts';
import {
  MAX_PLAYLIST_BYTES,
  parseM3uPlaylistContent,
  PlaylistParseError,
} from './server/playlistParser.ts';
import { safeExternalFetch, SsrfValidationError } from './server/ssrfGuard.ts';
import { getCurrencyHistory, getCurrencyRates } from './server/currencyProvider.ts';
import { getAllCountries, getCountryDetail } from './server/countriesProvider.ts';
import { getMovieDetail, getMoviesCatalog } from './server/moviesProvider.ts';
import {
  getGrievanceStatus,
  GrievanceValidationError,
  submitGrievanceEmail,
} from './server/grievanceService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_CATEGORIES = new Set<NewsCategoryId>([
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
  'environment',
  'trending',
  'more',
]);

function parseLang(raw: unknown): LanguageCode {
  return raw === 'hi' ? 'hi' : 'en';
}

function parseCategory(raw: unknown): NewsCategoryId {
  if (typeof raw === 'string' && VALID_CATEGORIES.has(raw as NewsCategoryId)) {
    return raw as NewsCategoryId;
  }
  return 'country';
}

async function createServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.disable('x-powered-by');
  app.use(express.json({ limit: '700kb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=()');
    next();
  });

  // 1. News Homepage bundle (Local + Breaking + Top Headlines)
  app.get('/api/news/home', async (req, res) => {
    try {
      const lang = parseLang(req.query.lang);
      const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 80) : undefined;
      const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 80) : undefined;
      const country =
        typeof req.query.country === 'string' ? req.query.country.slice(0, 80) : undefined;

      const bundle = await getNewsHomepageBundle({ lang, city, state, country });
      res.json(bundle);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load news homepage.',
      });
    }
  });

  // 2. Category / Search News Feed
  app.get('/api/news/feed', async (req, res) => {
    try {
      const category = parseCategory(req.query.category);
      const lang = parseLang(req.query.lang);
      const city = typeof req.query.city === 'string' ? req.query.city.slice(0, 80) : undefined;
      const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 80) : undefined;
      const country =
        typeof req.query.country === 'string' ? req.query.country.slice(0, 80) : undefined;
      const query = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : undefined;
      const cursor =
        typeof req.query.cursor === 'string' ? req.query.cursor.slice(0, 80) : undefined;
      const rawLimit =
        typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : undefined;
      const limit =
        typeof rawLimit === 'number' && Number.isFinite(rawLimit) ? rawLimit : undefined;

      const feed = await getNewsFeed({
        category,
        lang,
        city,
        state,
        country,
        query,
        cursor,
        limit,
      });
      res.json(feed);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load news feed.',
      });
    }
  });

  // 3. Curated Live TV Channels Catalogue
  app.get('/api/news/channels', (_req, res) => {
    res.json({
      channels: getAllCuratedChannels(),
      checkedAt: new Date().toISOString(),
    });
  });

  // 4. Verify single channel live & rights/embed status
  app.get('/api/news/channels/:id/verify', async (req, res) => {
    try {
      const channelId = String(req.params.id || '').slice(0, 80);
      const result = await verifyChannelLiveStatus(channelId);
      if (!result) {
        res.status(404).json({ error: 'Channel not found in registry.' });
        return;
      }
      res.json(result);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Channel verification failed.',
      });
    }
  });

  // 5. Validate external HLS stream URL (SSRF-protected)
  app.post('/api/news/stream/validate', async (req, res) => {
    const streamUrl = typeof req.body?.streamUrl === 'string' ? req.body.streamUrl : '';
    if (!streamUrl.trim()) {
      res.status(400).json({ error: 'streamUrl is required.' });
      return;
    }
    const result = await validateHlsStreamUrl(streamUrl);
    res.json({
      ...result,
      lastCheckedAt: new Date().toISOString(),
    });
  });

  // 6. Import M3U/M3U8 playlist from uploaded text content
  app.post('/api/news/playlists/parse', (req, res) => {
    try {
      const content = typeof req.body?.content === 'string' ? req.body.content : '';
      const parsed = parseM3uPlaylistContent(content);
      res.json(parsed);
    } catch (err) {
      if (err instanceof PlaylistParseError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      res.status(400).json({ error: 'Invalid playlist file content.' });
    }
  });

  // 7. Import M3U/M3U8 playlist from URL (SSRF-protected, never logs sensitive URLs)
  app.post('/api/news/playlists/import-url', async (req, res) => {
    try {
      const playlistUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!playlistUrl) {
        res.status(400).json({ error: 'Playlist URL is required.' });
        return;
      }

      const { response, bodyText } = await safeExternalFetch(playlistUrl, {
        timeoutMs: 6500,
        maxBytes: MAX_PLAYLIST_BYTES,
        maxRedirects: 2,
      });

      if (!response.ok) {
        res.status(502).json({
          error: `Remote playlist URL returned HTTP ${response.status}.`,
        });
        return;
      }

      const parsed = parseM3uPlaylistContent(bodyText);
      res.json(parsed);
    } catch (err) {
      if (err instanceof SsrfValidationError || err instanceof PlaylistParseError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      res.status(502).json({ error: 'Could not retrieve remote M3U/M3U8 playlist.' });
    }
  });


  // 9. Currency Exchange Rates (Daily Reference)
  app.get('/api/currency/rates', async (req, res) => {
    try {
      const base = typeof req.query.base === 'string' ? req.query.base.slice(0, 8) : 'USD';
      const data = await getCurrencyRates(base);
      res.json(data);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load exchange rates.',
      });
    }
  });

  // 10. Currency Historical ECB Reference Series
  app.get('/api/currency/history', async (req, res) => {
    try {
      const base = typeof req.query.base === 'string' ? req.query.base.slice(0, 8) : 'USD';
      const target = typeof req.query.target === 'string' ? req.query.target.slice(0, 8) : 'INR';
      const rawDays =
        typeof req.query.days === 'string' ? Number.parseInt(req.query.days, 10) : 14;
      const data = await getCurrencyHistory(base, target, Number.isFinite(rawDays) ? rawDays : 14);
      res.json(data);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load currency trend.',
      });
    }
  });

  // 11. Explore Countries Directory
  app.get('/api/countries', async (_req, res) => {
    try {
      const data = await getAllCountries();
      res.json(data);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load countries directory.',
      });
    }
  });

  // 12. Explore Country Detail + World Bank Population Freshness
  app.get('/api/countries/:code', async (req, res) => {
    try {
      const code = String(req.params.code || '').slice(0, 10);
      const detail = await getCountryDetail(code);
      if (!detail) {
        res.status(404).json({ error: 'Country not found.' });
        return;
      }
      res.json(detail);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load country profile.',
      });
    }
  });

  // 13. Movies Discovery Catalog
  app.get('/api/movies', async (_req, res) => {
    try {
      const catalog = await getMoviesCatalog();
      res.json(catalog);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load movies catalog.',
      });
    }
  });

  // 14. Movie Detail & Trailer Preview Metadata
  app.get('/api/movies/:id', async (req, res) => {
    try {
      const id = String(req.params.id || '').slice(0, 24);
      const detail = await getMovieDetail(id);
      if (!detail) {
        res.status(404).json({ error: 'Movie not found.' });
        return;
      }
      res.json(detail);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to load movie detail.',
      });
    }
  });

  // 15. Grievance Configuration Readiness Status (no secrets exposed)
  app.get('/api/grievance/status', (_req, res) => {
    res.json(getGrievanceStatus());
  });

  // 16. Grievance Email-Only Submission (Zero database / storage persistence)
  app.post('/api/grievance/submit', async (req, res) => {
    try {
      const clientIp =
        (typeof req.headers['x-forwarded-for'] === 'string'
          ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
          : undefined) ||
        req.socket.remoteAddress ||
        'unknown';

      const result = await submitGrievanceEmail(req.body, clientIp);
      res.status(result.partialFailure ? 207 : 200).json(result);
    } catch (err) {
      if (err instanceof GrievanceValidationError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: 'Unable to process grievance email request right now.' });
    }
  });


  // Mount Vite dev middleware or serve compiled static bundle in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LifeHub server listening on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
