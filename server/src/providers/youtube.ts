import { buildQuery, getCategory } from '../../../shared/categories';
import type { TravelItem } from '../../../shared/types';
import { fetchJson, type Provider } from './types';

/**
 * YouTube Data API v3 – search.list
 * Docs: https://developers.google.com/youtube/v3/docs/search/list
 * Mỗi lần gọi tốn 100 đơn vị quota (mặc định 10.000/ngày) → cache là bắt buộc.
 */

interface YoutubeResponse {
  items?: Array<{
    id: { videoId?: string };
    snippet: {
      title: string;
      description: string;
      channelTitle: string;
      publishedAt: string;
      thumbnails?: { medium?: { url: string }; high?: { url: string } };
    };
  }>;
}

const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export function mapYoutube(data: YoutubeResponse, category: TravelItem['category']): TravelItem[] {
  return (data.items ?? [])
    .filter((v) => v.id.videoId)
    .map((v) => ({
      id: `yt:${v.id.videoId}`,
      source: 'youtube',
      category,
      title: decode(v.snippet.title),
      url: `https://www.youtube.com/watch?v=${v.id.videoId}`,
      description: decode(v.snippet.description),
      thumbnail: v.snippet.thumbnails?.medium?.url ?? v.snippet.thumbnails?.high?.url,
      author: v.snippet.channelTitle,
      publishedAt: v.snippet.publishedAt,
    }));
}

export function youtubeProvider(apiKey: string): Provider {
  return {
    sources: ['youtube'],
    enabled: Boolean(apiKey),
    async search({ place, category, signal }) {
      const q = buildQuery(getCategory(category).searchTemplate, place);
      const params = new URLSearchParams({
        part: 'snippet',
        type: 'video',
        maxResults: '8',
        q,
        regionCode: 'VN',
        relevanceLanguage: 'vi',
        safeSearch: 'moderate',
        key: apiKey,
      });
      const data = await fetchJson<YoutubeResponse>(`https://www.googleapis.com/youtube/v3/search?${params}`, { signal });
      return mapYoutube(data, category);
    },
  };
}
