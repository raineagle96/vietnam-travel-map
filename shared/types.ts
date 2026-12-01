/**
 * Kiểu dữ liệu dùng chung giữa web (frontend) và server (API gom dữ liệu).
 * Khi phát triển thành app (React Native/Expo) có thể dùng lại file này.
 */

export type CategoryId = 'photo' | 'food' | 'hotel' | 'homestay';

/** Nguồn dữ liệu mà một kết quả được lấy về */
export type SourceId = 'google_maps' | 'youtube' | 'tiktok' | 'facebook' | 'web';

export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
  /** Mẫu câu tìm kiếm – {place} sẽ được thay bằng tên địa danh */
  searchTemplate: string;
  /** Mẫu câu cho Google Places (tìm địa điểm thực tế trên bản đồ) */
  placesTemplate: string;
  /** Loại địa điểm của Google Places API (New) – để lọc chính xác hơn */
  placesType?: string;
}

/** Một kết quả đã được chuẩn hoá về cùng một định dạng, bất kể nguồn nào */
export interface TravelItem {
  id: string;
  source: SourceId;
  category: CategoryId;
  title: string;
  url: string;
  description?: string;
  thumbnail?: string;
  /** Điểm đánh giá (thang 5) – chỉ có với địa điểm Google Maps */
  rating?: number;
  ratingCount?: number;
  address?: string;
  author?: string;
  publishedAt?: string;
  location?: { lat: number; lng: number };
  priceLevel?: string;
}

export interface ProviderStatus {
  source: SourceId;
  ok: boolean;
  count: number;
  error?: string;
}

export interface SearchResponse {
  query: { province: string; place: string; category: CategoryId };
  items: TravelItem[];
  providers: ProviderStatus[];
  cached: boolean;
  fetchedAt: string;
}

export interface HealthResponse {
  ok: true;
  providers: Record<SourceId, boolean>;
}
