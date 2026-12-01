import type { FeatureCollection, MultiPolygon } from 'geojson';
import type { Region } from './provinces';

/** Thuộc tính tỉnh trong file bản đồ 34 tỉnh mới (vn-34.topo.json) */
export interface ProvinceProps {
  ma: string;
  name: string;
  merged: string;
  type: string;
  area: number;
  pop: number;
}

/** Thuộc tính tỉnh trong file bản đồ 63 tỉnh cũ (vn-63.topo.json) */
export interface OldProvinceProps {
  id: string;
  name: string;
  /** mã tỉnh mới mà tỉnh cũ này được sáp nhập vào */
  newMa: string;
}

export type MapMode = 'new' | 'old';

/** Thuộc tính đã chuẩn hoá để component bản đồ vẽ được cả 2 chế độ */
export interface MapProps {
  id: string;
  name: string;
  region: Region;
  subtitle?: string;
}

export type MapFC = FeatureCollection<MultiPolygon, MapProps>;
