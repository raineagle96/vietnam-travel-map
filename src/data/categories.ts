export type CategoryId = 'photo' | 'food' | 'hotel' | 'homestay';

export interface Category {
  id: CategoryId;
  label: string;
  emoji: string;
  /** Từ khoá gốc – ghép với tên địa danh để tìm trên mạng xã hội */
  keyword: string;
  /** Các ý tưởng tìm kiếm cụ thể hơn, người dùng bấm để thu hẹp từ khoá */
  ideas: string[];
}

export const CATEGORIES: Category[] = [
  {
    id: 'photo',
    label: 'Địa điểm chụp ảnh',
    emoji: '📸',
    keyword: 'địa điểm check in đẹp',
    ideas: ['sống ảo', 'săn mây', 'ngắm hoàng hôn', 'quán cà phê view đẹp', 'chụp ảnh cưới'],
  },
  {
    id: 'food',
    label: 'Quán ăn',
    emoji: '🍜',
    keyword: 'quán ăn ngon',
    ideas: ['ăn vặt', 'quán địa phương', 'ăn đêm', 'hải sản', 'giá rẻ', 'quán chay'],
  },
  {
    id: 'hotel',
    label: 'Khách sạn',
    emoji: '🏨',
    keyword: 'review khách sạn',
    ideas: ['giá rẻ', 'view biển', 'resort', 'trung tâm', 'cho gia đình'],
  },
  {
    id: 'homestay',
    label: 'Homestay',
    emoji: '🏡',
    keyword: 'homestay',
    ideas: ['view đẹp', 'giá rẻ', 'cho nhóm đông', 'có hồ bơi', 'gần trung tâm'],
  },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

/** Ghép từ khoá tìm kiếm: "quán ăn ngon ăn vặt Đà Lạt" */
export function buildQuery(category: Category, place: string, idea: string | null): string {
  return [category.keyword, idea, place].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}
