import type { Category, CategoryId, SourceId } from './types';

export const CATEGORIES: Category[] = [
  {
    id: 'photo',
    label: 'Địa điểm chụp ảnh',
    emoji: '📸',
    searchTemplate: 'địa điểm check in đẹp {place}',
    placesTemplate: 'điểm tham quan check in {place}',
    placesType: 'tourist_attraction',
  },
  {
    id: 'food',
    label: 'Quán ăn',
    emoji: '🍜',
    searchTemplate: 'quán ăn ngon {place}',
    placesTemplate: 'quán ăn ngon ở {place}',
    placesType: 'restaurant',
  },
  {
    id: 'hotel',
    label: 'Khách sạn',
    emoji: '🏨',
    searchTemplate: 'review khách sạn {place}',
    placesTemplate: 'khách sạn ở {place}',
    placesType: 'hotel',
  },
  {
    id: 'homestay',
    label: 'Homestay',
    emoji: '🏡',
    searchTemplate: 'homestay đẹp {place}',
    placesTemplate: 'homestay ở {place}',
  },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function buildQuery(template: string, place: string): string {
  return template.replace('{place}', place).replace(/\s+/g, ' ').trim();
}

export const SOURCES: Record<SourceId, { label: string; color: string }> = {
  google_maps: { label: 'Google Maps', color: '#1a73e8' },
  youtube: { label: 'YouTube', color: '#e62117' },
  tiktok: { label: 'TikTok', color: '#111111' },
  facebook: { label: 'Facebook', color: '#1877f2' },
  web: { label: 'Blog / Web', color: '#0f766e' },
};
