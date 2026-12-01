import { geoMercator, geoPath } from 'd3-geo';
import { select } from 'd3-selection';
import 'd3-transition';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import type { Feature, MultiPolygon, Polygon } from 'geojson';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MapFC, MapProps } from '../data/geo';
import type { Region } from '../data/provinces';

interface Props {
  features: MapFC;
  selected: string | null;
  onSelect: (id: string) => void;
  ariaLabel: string;
  /** Lớp bản đồ đang trượt ra – chỉ để hiển thị, không tương tác */
  frozen?: boolean;
}

type MapFeature = Feature<MultiPolygon, MapProps>;

/** Phần đất liền của tỉnh (bỏ Hoàng Sa, Trường Sa – kinh độ > 110°E) để đặt nhãn và zoom */
function mainland(f: MapFeature): Feature<Polygon | MultiPolygon, MapProps> {
  const g = f.geometry as Polygon | MultiPolygon;
  if (g.type !== 'MultiPolygon') return f;
  const coords = g.coordinates.filter((poly) => poly[0][0][0] < 110);
  return coords.length ? { ...f, geometry: { type: 'MultiPolygon', coordinates: coords } } : f;
}

const W = 760;
const H = 800;

/** Số lớp xếp chồng tạo độ dày khối 3D. Độ cao nổi (--lift) được animate trong CSS: 0 → 14px trong 0.5s */
const LAYERS = 10;

const REGION_FILL: Record<Region, string> = {
  north: 'var(--north)',
  central: 'var(--central)',
  south: 'var(--south)',
};

// Phép chiếu dùng chung cho cả 2 bản đồ để khi chuyển đổi, vị trí các tỉnh khớp nhau
const projection = geoMercator().fitExtent(
  [
    [16, 16],
    [W - 16, H - 16],
  ],
  { type: 'MultiPoint', coordinates: [[102.1, 23.4], [117.8, 8.4]] } as never,
);
const path = geoPath(projection);

export function VietnamMap({ features, selected, onSelect, ariaLabel, frozen }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown>>();
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);

  const shapes = useMemo(
    () =>
      features.features.map((f) => {
        const [[x0, y0], [x1, y1]] = path.bounds(mainland(f));
        return {
        id: f.properties.id,
        // Tỉnh nhỏ: ẩn nhãn khi xem toàn quốc để không đè nhau, phóng to thì hiện
        small: x1 - x0 < 34 && y1 - y0 < 34,
        name: f.properties.name,
        d: path(f) ?? '',
        // Tâm nhãn tính trên phần đất liền để nhãn không trôi ra biển
        centroid: path.centroid(mainland(f)),
        region: f.properties.region,
        };
      }),
    [features],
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
        gRef.current!.dataset.z = e.transform.k > 2 ? 'in' : 'out';
      });
    zoomRef.current = z;
    if (!frozen) select(svgRef.current).call(z);
  }, [frozen]);

  // Phóng to vào tỉnh được chọn (lớp đang trượt ra thì giữ nguyên khung nhìn, không animate)
  useEffect(() => {
    if (!svgRef.current || !zoomRef.current) return;
    const svg = select(svgRef.current);
    const f = selected ? features.features.find((x) => x.properties.id === selected) : undefined;
    let t = zoomIdentity;
    if (f) {
      const [[x0, y0], [x1, y1]] = path.bounds(mainland(f));
      const k = Math.min(5, 0.6 / Math.max((x1 - x0) / W, (y1 - y0) / H));
      t = zoomIdentity
        .translate(W / 2, H / 2)
        .scale(k)
        .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    }
    if (frozen) svg.call(zoomRef.current.transform, t);
    else svg.transition().duration(f ? 750 : 600).call(zoomRef.current.transform, t);
  }, [selected, features, frozen]);

  const zoomBy = (factor: number) => {
    if (svgRef.current && zoomRef.current) select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, factor);
  };

  const hoverProps = hover ? features.features.find((f) => f.properties.id === hover.id)?.properties : null;
  const sel = selected ? shapes.find((s) => s.id === selected) : undefined;
  const hs = projection([112.0, 16.5]);
  const ts = projection([114.3, 10.0]);

  return (
    <div className="map-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="vn-map"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <pattern id="sea" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 5 Q2.5 3 5 5 T10 5" fill="none" stroke="var(--sea-line)" strokeWidth="0.6" />
          </pattern>
          <filter id="float-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <linearGradient id="float-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff8a4c" />
            <stop offset="100%" stopColor="#d9480f" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sea)" />
        <g ref={gRef} data-z="out">
          {shapes.map((s) => (
            <path
              key={s.id}
              d={s.d}
              className={`province ${selected === s.id ? 'is-selected' : ''} ${selected && selected !== s.id ? 'is-dim' : ''}`}
              style={{ fill: REGION_FILL[s.region] }}
              tabIndex={frozen ? -1 : 0}
              role="button"
              aria-label={s.name}
              onClick={() => onSelect(s.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(s.id)}
              onMouseMove={(e) => {
                const r = svgRef.current!.getBoundingClientRect();
                setHover({ id: s.id, x: e.clientX - r.left, y: e.clientY - r.top });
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
          {shapes.map((s) =>
            s.id === selected ? null : (
              <text key={`l-${s.id}`} x={s.centroid[0]} y={s.centroid[1]} className={`province-label ${s.small ? 'small' : ''}`}>
                {s.name.replace('TP. ', '')}
              </text>
            ),
          )}

          {/* Tỉnh được chọn "nổi" lên dạng khối 3D: bóng đổ dưới đất + các lớp thân khối + mặt trên */}
          {sel && (
            <g key={sel.id} className="float3d" aria-hidden="true">
              <path d={sel.d} className="float-shadow" filter="url(#float-blur)" />
              <g className="float-body">
                {Array.from({ length: LAYERS }, (_, i) => LAYERS - i).map((i) => (
                  <path
                    key={i}
                    d={sel.d}
                    className="float-side"
                    // Lớp thứ i nằm ở độ cao (1 - i/LAYERS) × lift → khi lift tăng, khối dày dần lên
                    style={{ transform: `translateY(calc(var(--lift) * ${-(1 - i / LAYERS)}px / var(--k, 1)))` }}
                  />
                ))}
                <g style={{ transform: 'translateY(calc(var(--lift) * -1px / var(--k, 1)))' }}>
                  <path d={sel.d} className="float-top" />
                  <text x={sel.centroid[0]} y={sel.centroid[1]} className="province-label is-on">
                    {sel.name.replace('TP. ', '')}
                  </text>
                </g>
              </g>
            </g>
          )}
        </g>
      </svg>

      {hover && hoverProps && !frozen && (
        <div className="map-tooltip" style={{ left: hover.x + 14, top: hover.y + 14 }}>
          <strong>{hoverProps.name}</strong>
          {hoverProps.subtitle && <span>{hoverProps.subtitle}</span>}
        </div>
      )}

      {!frozen && (
        <div className="map-controls">
          <button onClick={() => zoomBy(1.6)} aria-label="Phóng to">+</button>
          <button onClick={() => zoomBy(1 / 1.6)} aria-label="Thu nhỏ">−</button>
          <button onClick={() => svgRef.current && zoomRef.current && select(svgRef.current).transition().call(zoomRef.current.transform, zoomIdentity)} aria-label="Xem toàn quốc">⤢</button>
        </div>
      )}
    </div>
  );
}
