import { describe, expect, it } from 'vitest';
import type { TravelItem } from '../../shared/types';
import { createAggregator, dedupe, interleave } from './aggregate';
import { mapBrave } from './providers/braveSearch';
import { mapPlaces } from './providers/googlePlaces';
import { mapYoutube } from './providers/youtube';
import type { Provider } from './providers/types';

const item = (source: TravelItem['source'], url: string): TravelItem => ({
  id: url,
  source,
  category: 'food',
  title: url,
  url,
});

describe('dedupe & interleave', () => {
  it('bỏ URL trùng (kể cả khác query string)', () => {
    const out = dedupe([item('web', 'https://a.vn/x?utm=1'), item('web', 'https://a.vn/x'), item('web', 'https://a.vn/y')]);
    expect(out.map((i) => i.url)).toEqual(['https://a.vn/x?utm=1', 'https://a.vn/y']);
  });

  it('xen kẽ các nguồn', () => {
    const out = interleave([item('web', '1'), item('web', '2'), item('youtube', '3'), item('tiktok', '4')]);
    expect(out.map((i) => i.source)).toEqual(['web', 'youtube', 'tiktok', 'web']);
  });
});

describe('chuẩn hoá dữ liệu từng nguồn', () => {
  it('Google Places', () => {
    const [p] = mapPlaces(
      {
        places: [
          {
            id: 'abc',
            displayName: { text: 'Bánh căn Nhà Chung' },
            rating: 4.6,
            userRatingCount: 1200,
            googleMapsUri: 'https://maps.google.com/?cid=1',
            photos: [{ name: 'places/abc/photos/xyz' }],
            priceLevel: 'PRICE_LEVEL_INEXPENSIVE',
          },
        ],
      },
      'food',
    );
    expect(p).toMatchObject({ source: 'google_maps', rating: 4.6, ratingCount: 1200, priceLevel: '$' });
    expect(p.thumbnail).toBe('/api/photo?name=places%2Fabc%2Fphotos%2Fxyz');
  });

  it('YouTube giải mã ký tự HTML', () => {
    const [v] = mapYoutube(
      { items: [{ id: { videoId: 'v1' }, snippet: { title: 'Đà Lạt &amp; Mũi Né', description: '', channelTitle: 'K', publishedAt: '2026-01-01' } }] },
      'photo',
    );
    expect(v.title).toBe('Đà Lạt & Mũi Né');
    expect(v.url).toBe('https://www.youtube.com/watch?v=v1');
  });

  it('Brave lọc đúng link video TikTok', () => {
    const out = mapBrave(
      {
        web: {
          results: [
            { title: '<strong>Quán</strong> ngon', url: 'https://www.tiktok.com/@a/video/123' },
            { title: 'Trang tag', url: 'https://www.tiktok.com/tag/dalat' },
          ],
        },
      },
      'tiktok',
      'food',
      (u) => /tiktok\.com\/@[^/]+\/(video|photo)\//.test(u),
    );
    expect(out).toHaveLength(1);
    expect(out[0].title).toBe('Quán ngon');
  });
});

describe('aggregator', () => {
  const ok: Provider = { sources: ['youtube'], enabled: true, search: async () => [item('youtube', 'https://y/1')] };
  const fail: Provider = { sources: ['google_maps'], enabled: true, search: async () => { throw new Error('quota'); } };
  const off: Provider = { sources: ['web'], enabled: false, search: async () => [item('web', 'x')] };

  it('một nguồn lỗi không làm hỏng cả kết quả, nguồn tắt bị bỏ qua, có cache', async () => {
    const agg = createAggregator({ providers: [ok, fail, off], cacheTtlMs: 60_000, timeoutMs: 1000 });
    const r1 = await agg.search('Lâm Đồng', 'Đà Lạt', 'food');
    expect(r1.items).toHaveLength(1);
    expect(r1.providers).toEqual([
      { source: 'youtube', ok: true, count: 1 },
      { source: 'google_maps', ok: false, count: 0, error: 'Không lấy được dữ liệu' },
    ]);
    const r2 = await agg.search('Lâm Đồng', 'Đà Lạt', 'food');
    expect(r2.cached).toBe(true);
  });
});
