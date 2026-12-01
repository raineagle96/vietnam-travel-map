import type { CategoryId } from '../../../shared/types';

/**
 * Link tìm kiếm trực tiếp trên từng nền tảng – hoạt động KHÔNG cần API key.
 * Đây là "lưới an toàn": kể cả khi API chưa cấu hình, người dùng vẫn mở được
 * kết quả mới nhất trên TikTok/Facebook/... chỉ với một cú bấm, đúng từ khoá.
 */
export interface DeepLink {
  id: string;
  label: string;
  url: string;
  color: string;
}

const enc = encodeURIComponent;

export function buildDeepLinks(query: string, place: string, category: CategoryId | 'all'): DeepLink[] {
  const links: DeepLink[] = [
    { id: 'tiktok', label: 'TikTok', color: '#111', url: `https://www.tiktok.com/search?q=${enc(query)}` },
    { id: 'facebook', label: 'Facebook', color: '#1877f2', url: `https://www.facebook.com/search/top?q=${enc(query)}` },
    { id: 'youtube', label: 'YouTube', color: '#e62117', url: `https://www.youtube.com/results?search_query=${enc(query)}` },
    { id: 'maps', label: 'Google Maps', color: '#1a73e8', url: `https://www.google.com/maps/search/${enc(query)}` },
    { id: 'instagram', label: 'Instagram', color: '#c13584', url: `https://www.instagram.com/explore/search/keyword/?q=${enc(query)}` },
  ];
  if (category === 'hotel' || category === 'homestay' || category === 'all') {
    links.push(
      { id: 'booking', label: 'Booking', color: '#003580', url: `https://www.booking.com/searchresults.vi.html?ss=${enc(place)}` },
      { id: 'airbnb', label: 'Airbnb', color: '#ff385c', url: `https://www.airbnb.com.vn/s/${enc(place)}/homes` },
    );
  }
  return links;
}
