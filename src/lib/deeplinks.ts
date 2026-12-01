import type { CategoryId } from '../data/categories';

/**
 * Link mở thẳng trang tìm kiếm của từng nền tảng với đúng từ khoá.
 * Không cần API, không cần key, không tốn phí – người dùng luôn thấy kết quả mới nhất.
 */
export interface DeepLink {
  id: string;
  label: string;
  hint: string;
  url: string;
  color: string;
}

const enc = encodeURIComponent;

export function buildDeepLinks(query: string, place: string, category: CategoryId): DeepLink[] {
  const links: DeepLink[] = [
    { id: 'tiktok', label: 'TikTok', hint: 'Video review ngắn', color: '#111111', url: `https://www.tiktok.com/search?q=${enc(query)}` },
    { id: 'facebook', label: 'Facebook', hint: 'Bài viết, hội nhóm', color: '#1877f2', url: `https://www.facebook.com/search/posts?q=${enc(query)}` },
    { id: 'youtube', label: 'YouTube', hint: 'Vlog, review dài', color: '#e62117', url: `https://www.youtube.com/results?search_query=${enc(query)}` },
    { id: 'maps', label: 'Google Maps', hint: 'Vị trí, điểm đánh giá', color: '#1a73e8', url: `https://www.google.com/maps/search/${enc(query)}` },
    { id: 'instagram', label: 'Instagram', hint: 'Ảnh đẹp', color: '#c13584', url: `https://www.instagram.com/explore/search/keyword/?q=${enc(query)}` },
    { id: 'google', label: 'Blog du lịch', hint: 'Bài review chi tiết', color: '#0f766e', url: `https://www.google.com/search?q=${enc(`${query} review blog`)}` },
  ];
  if (category === 'hotel' || category === 'homestay') {
    links.push(
      { id: 'booking', label: 'Booking', hint: 'Giá phòng, đặt chỗ', color: '#003580', url: `https://www.booking.com/searchresults.vi.html?ss=${enc(place)}` },
      { id: 'airbnb', label: 'Airbnb', hint: 'Nhà, homestay', color: '#ff385c', url: `https://www.airbnb.com.vn/s/${enc(place)}/homes` },
    );
  }
  return links;
}

/** Link nhanh cho một địa điểm cụ thể (điểm check-in, món ăn, khu vực ở) */
export function spotLinks(query: string) {
  return [
    { label: 'TikTok', url: `https://www.tiktok.com/search?q=${enc(query)}` },
    { label: 'Facebook', url: `https://www.facebook.com/search/posts?q=${enc(query)}` },
    { label: 'Bản đồ', url: `https://www.google.com/maps/search/${enc(query)}` },
  ];
}
