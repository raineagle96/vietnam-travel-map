import express from 'express';
import { CATEGORY_IDS } from '../../shared/categories';
import type { CategoryId, HealthResponse, SourceId } from '../../shared/types';
import { createAggregator } from './aggregate';
import { config } from './config';
import { braveSearchProvider } from './providers/braveSearch';
import { googlePlacesProvider, resolvePhotoUrl } from './providers/googlePlaces';
import { youtubeProvider } from './providers/youtube';
import { TtlCache } from './cache';

const providers = [
  googlePlacesProvider(config.keys.googlePlaces),
  youtubeProvider(config.keys.youtube),
  braveSearchProvider(config.keys.brave),
];

const aggregator = createAggregator({
  providers,
  cacheTtlMs: config.cacheTtlMs,
  timeoutMs: config.providerTimeoutMs,
});

const app = express();
app.disable('x-powered-by');

// ---- CORS ----
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowAll = config.corsOrigins.includes('*');
  if (origin && (allowAll || config.corsOrigins.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', allowAll ? '*' : origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ---- Giới hạn tần suất đơn giản theo IP (60 request / phút) ----
const hits = new Map<string, { n: number; reset: number }>();
app.use('/api/search', (req, res, next) => {
  const ip = req.ip ?? 'unknown';
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now > h.reset) hits.set(ip, { n: 1, reset: now + 60_000 });
  else if (++h.n > 60) return res.status(429).json({ error: 'Bạn tìm hơi nhanh, thử lại sau ít phút nhé.' });
  next();
});

app.get('/api/health', (_req, res) => {
  const enabled: Record<SourceId, boolean> = {
    google_maps: false,
    youtube: false,
    tiktok: false,
    facebook: false,
    web: false,
  };
  for (const p of aggregator.active) for (const s of p.sources) enabled[s] = true;
  const body: HealthResponse = { ok: true, providers: enabled };
  res.json(body);
});

app.get('/api/search', async (req, res) => {
  const province = String(req.query.province ?? '').trim().slice(0, 80);
  const place = String(req.query.place ?? province).trim().slice(0, 80) || province;
  const category = String(req.query.category ?? 'photo') as CategoryId;

  if (!province) return res.status(400).json({ error: 'Thiếu tham số province' });
  if (!CATEGORY_IDS.includes(category)) return res.status(400).json({ error: 'category không hợp lệ' });

  try {
    const result = await aggregator.search(province, place, category);
    res.setHeader('Cache-Control', 'public, max-age=600');
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Lỗi máy chủ' });
  }
});

// Ảnh Google Places: chuyển hướng tới URL ảnh thật (không lộ API key)
const photoCache = new TtlCache<string>(12 * 3600_000, 2000);
app.get('/api/photo', async (req, res) => {
  const name = String(req.query.name ?? '');
  if (!config.keys.googlePlaces) return res.sendStatus(404);
  try {
    let url = photoCache.get(name);
    if (!url) {
      url = await resolvePhotoUrl(config.keys.googlePlaces, name);
      photoCache.set(name, url);
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.redirect(302, url);
  } catch {
    res.sendStatus(404);
  }
});

app.listen(config.port, () => {
  const on = aggregator.active.flatMap((p) => p.sources);
  console.log(`🗺️  API chạy tại http://localhost:${config.port}`);
  console.log(on.length ? `   Nguồn đang bật: ${on.join(', ')}` : '   ⚠️  Chưa có API key nào – web sẽ chạy ở chế độ demo.');
});
