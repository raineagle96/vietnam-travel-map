import { geoMercator, geoPath } from 'd3-geo';
import { select } from 'd3-selection';
import 'd3-transition';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PROVINCE_BY_MA, type Region } from '../data/provinces';

export interface ProvinceProps {
  ma: string;
  name: string;
  merged: string;
  type: string;
  area: number;
  pop: number;
}
export type ProvinceFeature = Feature<MultiPolygon, ProvinceProps>;

interface Props {
  features: FeatureCollection<MultiPolygon, ProvinceProps>;
  selected: string | null;
  onSelect: (ma: string) => void;
}

/** Phần đất liền của tỉnh (bỏ Hoàng Sa, Trường Sa – kinh độ > 110°E) để đặt nhãn và zoom */
function mainland(f: ProvinceFeature): Feature<Polygon | MultiPolygon, ProvinceProps> {
  const g = f.geometry as Polygon | MultiPolygon;
  if (g.type !== 'MultiPolygon') return f;
  const coords = g.coordinates.filter((poly) => poly[0][0][0] < 110);
  return coords.length ? { ...f, geometry: { type: 'MultiPolygon', coordinates: coords } } : f;
}

const W = 760;
const H = 800;

const REGION_FILL: Record<Region, string> = {
  north: 'var(--north)',
  central: 'var(--central)',
  south: 'var(--south)',
};

export function VietnamMap({ features, selected, onSelect }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown>>();
  const [hover, setHover] = useState<{ ma: string; x: number; y: number } | null>(null);

  // Phép chiếu: căn theo đất liền để bản đồ to, rõ; quần đảo vẫn hiển thị ở phía Đông
  const { path, projection } = useMemo(() => {
    const projection = geoMercator().fitExtent(
      [
        [16, 16],
        [W - 16, H - 16],
      ],
      { type: 'MultiPoint', coordinates: [[102.1, 23.4], [117.8, 8.4]] } as never,
    );
    return { path: geoPath(projection), projection };
  }, []);

  const shapes = useMemo(
    () =>
      features.features.map((f) => ({
        ma: f.properties.ma,
        name: f.properties.name,
        d: path(f) ?? '',
        // Tâm nhãn tính trên phần đất liền (bỏ Hoàng Sa, Trường Sa) để nhãn không trôi ra biển
        centroid: path.centroid(mainland(f)),
        region: PROVINCE_BY_MA.get(f.properties.ma)?.region ?? 'north',
      })),
    [features, path],
  );

  useEffect(() => {
    if (!svgRef.current || !gRef.current) return;
    const z = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 12])
      .translateExtent([
        [0, 0],
        [W, H],
      ])
      .on('zoom', (e) => {
        gRef.current!.setAttribute('transform', e.transform.toString());
        gRef.current!.style.setProperty('--k', String(e.transform.k));
      });
    zoomRef.current = z;
    select(svgRef.current).call(z);
  }, []);

  // Phóng to vào tỉnh được chọn
  useEffect(() => {
    if (!svgRef.current || !zoomRef.current) return;
    const svg = select(svgRef.current);
    if (!selected) {
      svg.transition().duration(600).call(zoomRef.current.transform, zoomIdentity);
      return;
    }
    const f = features.features.find((x) => x.properties.ma === selected);
    if (!f) return;
    // Bỏ các đảo xa khi tính khung để zoom vào phần đất liền của tỉnh
    const [[x0, y0], [x1, y1]] = path.bounds(mainland(f));
    const k = Math.min(5, 0.6 / Math.max((x1 - x0) / W, (y1 - y0) / H));
    const t = zoomIdentity
      .translate(W / 2, H / 2)
      .scale(k)
      .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    svg.transition().duration(750).call(zoomRef.current.transform, t);
  }, [selected, features, path]);

  const zoomBy = (factor: number) => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, factor);
  };

  const hoverName = hover ? features.features.find((f) => f.properties.ma === hover.ma)?.properties : null;
  const hs = projection([112.0, 16.5]);
  const ts = projection([114.3, 10.0]);

  return (
    <div className="map-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="vn-map"
        role="img"
        aria-label="Bản đồ hành chính Việt Nam 34 tỉnh, thành phố"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <pattern id="sea" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 5 Q2.5 3 5 5 T10 5" fill="none" stroke="var(--sea-line)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#sea)" />
        <g ref={gRef}>
          {shapes.map((s) => (
            <path
              key={s.ma}
              d={s.d}
              className={`province ${selected === s.ma ? 'is-selected' : ''} ${selected && selected !== s.ma ? 'is-dim' : ''}`}
              style={{ fill: REGION_FILL[s.region] }}
              tabIndex={0}
              role="button"
              aria-label={s.name}
              onClick={() => onSelect(s.ma)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(s.ma)}
              onMouseMove={(e) => {
                const r = svgRef.current!.getBoundingClientRect();
                setHover({ ma: s.ma, x: e.clientX - r.left, y: e.clientY - r.top });
              }}
            />
          ))}
          {hs && (
            <text x={hs[0]} y={hs[1]} className="island-label">
              Q.đ. Hoàng Sa
            </text>
          )}
          {ts && (
            <text x={ts[0]} y={ts[1]} className="island-label">
              Q.đ. Trường Sa
            </text>
          )}
          <text x={W - 190} y={H * 0.42} className="sea-label">
            Biển Đông
          </text>
          {shapes.map((s) => (
            <text key={`l-${s.ma}`} x={s.centroid[0]} y={s.centroid[1]} className={`province-label ${selected === s.ma ? 'is-on' : ''}`}>
              {s.name.replace('TP. ', '')}
            </text>
          ))}
        </g>
      </svg>

      {hover && hoverName && (
        <div className="map-tooltip" style={{ left: hover.x + 14, top: hover.y + 14 }}>
          <strong>{hoverName.name}</strong>
          {hoverName.merged !== hoverName.name && <span>gồm: {hoverName.merged}</span>}
        </div>
      )}

      <div className="map-controls">
        <button onClick={() => zoomBy(1.6)} aria-label="Phóng to">+</button>
        <button onClick={() => zoomBy(1 / 1.6)} aria-label="Thu nhỏ">−</button>
        <button onClick={() => svgRef.current && zoomRef.current && select(svgRef.current).transition().call(zoomRef.current.transform, zoomIdentity)} aria-label="Xem toàn quốc">⤢</button>
      </div>

      <div className="map-legend">
        <span><i style={{ background: 'var(--north)' }} />Miền Bắc</span>
        <span><i style={{ background: 'var(--central)' }} />Miền Trung & Tây Nguyên</span>
        <span><i style={{ background: 'var(--south)' }} />Miền Nam</span>
      </div>
    </div>
  );
}
