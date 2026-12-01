import { buildQuery, getCategory } from '../../../shared/categories';
import type { TravelItem } from '../../../shared/types';
import { fetchJson, type Provider } from './types';

/**
 * Google Places API (New) – Text Search
 * Docs: https://developers.google.com/maps/documentation/places/web-service/text-search
 * Trả về địa điểm thật trên Google Maps kèm điểm đánh giá, số lượt review, ảnh.
 */

interface PlacesResponse {
  places?: Array<{
    id: string;
    displayName?: { text: string };
    formattedAddress?: string;
    rating?: number;
    userRatingCount?: number;
    googleMapsUri?: string;
    location?: { latitude: number; longitude: number };
    priceLevel?: string;
    editorialSummary?: { text: string };
    primaryTypeDisplayName?: { text: string };
    photos?: Array<{ name: string }>;
  }>;
}

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.rating',
  'places.userRatingCount',
  'places.googleMapsUri',
  'places.location',
  'places.priceLevel',
  'places.editorialSummary',
  'places.primaryTypeDisplayName',
  'places.photos',
].join(',');

const PRICE_LABEL: Record<string, string> = {
  PRICE_LEVEL_INEXPENSIVE: '$',
  PRICE_LEVEL_MODERATE: '$$',
  PRICE_LEVEL_EXPENSIVE: '$$$',
  PRICE_LEVEL_VERY_EXPENSIVE: '$$$$',
};

export function mapPlaces(data: PlacesResponse, category: TravelItem['category']): TravelItem[] {
  return (data.places ?? []).map((p) => ({
    id: `gm:${p.id}`,
    source: 'google_maps',
    category,
    title: p.displayName?.text ?? 'Không tên',
    url: p.googleMapsUri ?? `https://www.google.com/maps/place/?q=place_id:${p.id}`,
    description: p.editorialSummary?.text ?? p.primaryTypeDisplayName?.text,
    // Ảnh đi qua proxy /api/photo để không lộ API key ra trình duyệt
    thumbnail: p.photos?.[0] ? `/api/photo?name=${encodeURIComponent(p.photos[0].name)}` : undefined,
    rating: p.rating,
    ratingCount: p.userRatingCount,
    address: p.formattedAddress,
    location: p.location ? { lat: p.location.latitude, lng: p.location.longitude } : undefined,
    priceLevel: p.priceLevel ? PRICE_LABEL[p.priceLevel] : undefined,
  }));
}

export function googlePlacesProvider(apiKey: string): Provider {
  return {
    sources: ['google_maps'],
    enabled: Boolean(apiKey),
    async search({ place, province, category, signal }) {
      const cat = getCategory(category);
      const textQuery = `${buildQuery(cat.placesTemplate, place)}${place === province ? '' : `, ${province}`}`;
      const data = await fetchJson<PlacesResponse>('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': FIELD_MASK,
        },
        body: JSON.stringify({
          textQuery,
          languageCode: 'vi',
          regionCode: 'VN',
          pageSize: 12,
          ...(cat.placesType ? { includedType: cat.placesType } : {}),
        }),
      });
      return mapPlaces(data, category);
    },
  };
}

/** Lấy URL ảnh thật từ tên ảnh (photo resource name) – dùng cho route /api/photo */
export async function resolvePhotoUrl(apiKey: string, name: string, maxWidth = 480): Promise<string> {
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(name)) throw new Error('Tên ảnh không hợp lệ');
  const url = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidth}&skipHttpRedirect=true&key=${apiKey}`;
  const data = await fetchJson<{ photoUri: string }>(url, { signal: AbortSignal.timeout(8000) });
  return data.photoUri;
}
