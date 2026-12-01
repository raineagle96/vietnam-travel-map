import type { CategoryId, SourceId, TravelItem } from '../../../shared/types';

export interface ProviderInput {
  /** Tên địa danh dùng để tìm (vd "Đà Lạt") */
  place: string;
  /** Tên tỉnh mới (vd "Lâm Đồng") – để làm rõ ngữ cảnh */
  province: string;
  category: CategoryId;
  signal: AbortSignal;
}

export interface Provider {
  /** Một provider có thể trả về nhiều nguồn (vd Brave → tiktok, facebook, web) */
  sources: SourceId[];
  enabled: boolean;
  search(input: ProviderInput): Promise<TravelItem[]>;
}

export async function fetchJson<T>(url: string, init: RequestInit & { signal: AbortSignal }): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}
