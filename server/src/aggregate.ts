import type { CategoryId, ProviderStatus, SearchResponse, SourceId, TravelItem } from '../../shared/types';
import { TtlCache } from './cache';
import type { Provider } from './providers/types';

export interface AggregatorOptions {
  providers: Provider[];
  cacheTtlMs: number;
  timeoutMs: number;
}

/** Bỏ kết quả trùng (cùng URL, bỏ query string tracking) */
export function dedupe(items: TravelItem[]): TravelItem[] {
  const seen = new Set<string>();
  return items.filter((it) => {
    const key = it.url.replace(/[?#].*$/, '').replace(/\/$/, '').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Xen kẽ kết quả giữa các nguồn để người dùng thấy đa dạng ngay từ đầu danh sách */
export function interleave(items: TravelItem[]): TravelItem[] {
  const groups = new Map<SourceId, TravelItem[]>();
  for (const it of items) {
    if (!groups.has(it.source)) groups.set(it.source, []);
    groups.get(it.source)!.push(it);
  }
  const lists = [...groups.values()];
  const out: TravelItem[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) {
    for (const l of lists) if (i < l.length) out.push(l[i]);
  }
  return out;
}

export function createAggregator({ providers, cacheTtlMs, timeoutMs }: AggregatorOptions) {
  const cache = new TtlCache<SearchResponse>(cacheTtlMs);
  const active = providers.filter((p) => p.enabled);

  async function search(province: string, place: string, category: CategoryId): Promise<SearchResponse> {
    const key = `${province}|${place}|${category}`.toLowerCase();
    const hit = cache.get(key);
    if (hit) return { ...hit, cached: true };

    const settled = await Promise.allSettled(
      active.map((p) => p.search({ province, place, category, signal: AbortSignal.timeout(timeoutMs) })),
    );

    const statuses: ProviderStatus[] = [];
    const all: TravelItem[] = [];
    settled.forEach((r, i) => {
      const p = active[i];
      if (r.status === 'fulfilled') {
        all.push(...r.value);
        for (const s of p.sources) {
          statuses.push({ source: s, ok: true, count: r.value.filter((x) => x.source === s).length });
        }
      } else {
        const error = r.reason instanceof Error ? r.reason.message : String(r.reason);
        console.warn(`[provider ${p.sources.join('/')}] ${error}`);
        for (const s of p.sources) statuses.push({ source: s, ok: false, count: 0, error: 'Không lấy được dữ liệu' });
      }
    });

    const response: SearchResponse = {
      query: { province, place, category },
      items: interleave(dedupe(all)),
      providers: statuses,
      cached: false,
      fetchedAt: new Date().toISOString(),
    };
    // Chỉ cache khi có ít nhất một nguồn thành công
    if (statuses.some((s) => s.ok)) cache.set(key, response);
    return response;
  }

  return { search, active };
}
