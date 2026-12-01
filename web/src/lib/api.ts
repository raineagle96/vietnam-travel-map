import type { CategoryId, HealthResponse, SearchResponse } from '../../../shared/types';

/** Địa chỉ backend. Để trống khi chạy dev (Vite proxy /api → localhost:8787). */
export const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '');

export async function getHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null;
    return (await res.json()) as HealthResponse;
  } catch {
    return null;
  }
}

export async function searchTravel(
  province: string,
  place: string,
  category: CategoryId,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ province, place, category });
  const res = await fetch(`${API_BASE}/api/search?${params}`, { signal });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Lỗi ${res.status}`);
  }
  return res.json();
}

/** Ảnh Google Places đi qua proxy của server → cần gắn API_BASE */
export function resolveThumb(url?: string): string | undefined {
  if (!url) return undefined;
  return url.startsWith('/api/') ? `${API_BASE}${url}` : url;
}
