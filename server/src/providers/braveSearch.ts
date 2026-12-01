import { buildQuery, getCategory } from '../../../shared/categories';
import type { SourceId, TravelItem } from '../../../shared/types';
import { fetchJson, type Provider } from './types';

/**
 * Brave Search API – tìm theo từ khoá trên toàn web.
 * Docs: https://api-dashboard.search.brave.com/app/documentation/web-search
 *
 * Vì TikTok và Facebook KHÔNG có API công khai cho phép tìm bài viết/video theo từ khoá
 * (TikTok Research API chỉ dành cho nhà nghiên cứu được duyệt; Facebook Graph API không
 * cho tìm bài công khai), ta dùng công cụ tìm kiếm với toán tử `site:` để lấy các bài/video
 * công khai đã được index, rồi dẫn link về bài gốc.
 */

interface BraveResponse {
  web?: {
    results?: Array<{
      title: string;
      url: string;
      description?: string;
      age?: string;
      page_age?: string;
      thumbnail?: { src?: string };
      profile?: { name?: string };
      meta_url?: { hostname?: string };
    }>;
  };
}

const stripHtml = (s = '') => s.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');

const TARGETS: Array<{ source: SourceId; prefix: string; filter?: (url: string) => boolean }> = [
  { source: 'tiktok', prefix: 'site:tiktok.com', filter: (u) => /tiktok\.com\/@[^/]+\/(video|photo)\//.test(u) },
  { source: 'facebook', prefix: 'site:facebook.com', filter: (u) => /facebook\.com\//.test(u) && !/\/login|\/sharer/.test(u) },
  // Blog/web: loại trừ mạng xã hội để không trùng với 2 nguồn trên
  { source: 'web', prefix: '-site:tiktok.com -site:facebook.com -site:youtube.com review' },
];

export function mapBrave(data: BraveResponse, source: SourceId, category: TravelItem['category'], filter?: (u: string) => boolean): TravelItem[] {
  return (data.web?.results ?? [])
    .filter((r) => (filter ? filter(r.url) : true))
    .map((r) => ({
      id: `${source}:${r.url}`,
      source,
      category,
      title: stripHtml(r.title),
      url: r.url,
      description: stripHtml(r.description),
      thumbnail: r.thumbnail?.src,
      author: r.profile?.name ?? r.meta_url?.hostname,
      publishedAt: r.page_age,
    }));
}

export function braveSearchProvider(apiKey: string): Provider {
  return {
    sources: TARGETS.map((t) => t.source),
    enabled: Boolean(apiKey),
    async search({ place, category, signal }) {
      const base = buildQuery(getCategory(category).searchTemplate, place);
      const results = await Promise.allSettled(
        TARGETS.map(async (t) => {
          const params = new URLSearchParams({
            q: `${base} ${t.prefix}`,
            country: 'VN',
            search_lang: 'vi',
            count: '10',
            safesearch: 'moderate',
          });
          const data = await fetchJson<BraveResponse>(`https://api.search.brave.com/res/v1/web/search?${params}`, {
            signal,
            headers: { Accept: 'application/json', 'X-Subscription-Token': apiKey },
          });
          return mapBrave(data, t.source, category, t.filter);
        }),
      );
      const ok = results.filter((r): r is PromiseFulfilledResult<TravelItem[]> => r.status === 'fulfilled');
      if (ok.length === 0) throw (results[0] as PromiseRejectedResult).reason;
      return ok.flatMap((r) => r.value);
    },
  };
}
