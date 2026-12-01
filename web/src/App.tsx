import type { FeatureCollection, MultiPolygon } from 'geojson';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import { CATEGORY_IDS } from '../../shared/categories';
import type { CategoryId, SourceId } from '../../shared/types';
import { ProvincePanel } from './components/ProvincePanel';
import { VietnamMap, type ProvinceProps } from './components/VietnamMap';
import { normalize, PROVINCE_BY_MA, PROVINCE_BY_SLUG, PROVINCES, REGION_LABEL } from './data/provinces';
import { getHealth } from './lib/api';

type FC = FeatureCollection<MultiPolygon, ProvinceProps>;

/** Trạng thái được lưu trên URL để chia sẻ link: ?tinh=lam-dong&noi=Đà Lạt&muc=food */
function readUrl() {
  const q = new URLSearchParams(location.search);
  const cat = q.get('muc') as CategoryId | null;
  return {
    ma: PROVINCE_BY_SLUG.get(q.get('tinh') ?? '')?.ma ?? null,
    place: q.get('noi'),
    category: cat && CATEGORY_IDS.includes(cat) ? cat : ('photo' as CategoryId),
  };
}

interface SearchHit {
  ma: string;
  label: string;
  hint: string;
  place: string | null;
}

export default function App() {
  const init = useMemo(readUrl, []);
  const [geo, setGeo] = useState<FC | null>(null);
  const [selected, setSelected] = useState<string | null>(init.ma);
  const [place, setPlace] = useState<string | null>(init.place);
  const [category, setCategory] = useState<CategoryId>(init.category);
  const [liveSources, setLiveSources] = useState<SourceId[]>([]);
  const [term, setTerm] = useState('');

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/vn-34.topo.json`)
      .then((r) => r.json())
      .then((topo: Topology) => setGeo(feature(topo, topo.objects.vn34) as unknown as FC));
    getHealth().then((h) => h && setLiveSources((Object.entries(h.providers) as [SourceId, boolean][]).filter(([, on]) => on).map(([s]) => s)));
  }, []);

  useEffect(() => {
    const q = new URLSearchParams();
    const info = selected ? PROVINCE_BY_MA.get(selected) : null;
    if (info) {
      q.set('tinh', info.slug);
      if (place) q.set('noi', place);
      q.set('muc', category);
    }
    history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  }, [selected, place, category]);

  const propsByMa = useMemo(() => new Map(geo?.features.map((f) => [f.properties.ma, f.properties]) ?? []), [geo]);

  // Tìm theo tên tỉnh mới, tên tỉnh cũ (trước sáp nhập) hoặc địa danh du lịch
  const hits = useMemo<SearchHit[]>(() => {
    const t = normalize(term);
    if (t.length < 2) return [];
    const out: SearchHit[] = [];
    for (const p of PROVINCES) {
      const props = propsByMa.get(p.ma);
      if (!props) continue;
      if (normalize(props.name).includes(t)) out.push({ ma: p.ma, label: props.name, hint: props.type, place: null });
      for (const old of props.merged.split(',').map((s) => s.trim())) {
        if (old !== props.name && normalize(old).includes(t)) out.push({ ma: p.ma, label: old, hint: `nay thuộc ${props.name}`, place: old });
      }
      for (const d of p.destinations) {
        if (normalize(d).includes(t)) out.push({ ma: p.ma, label: d, hint: props.name, place: d });
      }
    }
    return out.slice(0, 8);
  }, [term, propsByMa]);

  const choose = useCallback((ma: string, p: string | null = null) => {
    setSelected(ma);
    setPlace(p);
    setTerm('');
  }, []);

  const selProps = selected ? propsByMa.get(selected) : undefined;
  const selInfo = selected ? PROVINCE_BY_MA.get(selected) : undefined;

  return (
    <div className={`app ${selected ? 'has-panel' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="logo">🧭</span>
          <div>
            <h1>Đi Đâu Đây</h1>
            <p>Bản đồ review du lịch 34 tỉnh, thành Việt Nam</p>
          </div>
        </div>
        <div className="search">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && hits[0] && choose(hits[0].ma, hits[0].place)}
            placeholder="Tìm tỉnh hoặc địa danh: Đà Lạt, Hà Giang, Phú Quốc…"
            aria-label="Tìm tỉnh hoặc địa danh"
          />
          {hits.length > 0 && (
            <ul className="search-hits">
              {hits.map((h, i) => (
                <li key={i}>
                  <button onClick={() => choose(h.ma, h.place)}>
                    <b>{h.label}</b> <span>{h.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className={`status ${liveSources.length ? 'on' : ''}`} title={liveSources.join(', ')}>
          {liveSources.length ? `● ${liveSources.length} nguồn trực tuyến` : '○ Chế độ demo'}
        </span>
      </header>

      <main className="layout">
        <section className="map-area">
          {geo ? <VietnamMap features={geo} selected={selected} onSelect={(ma) => choose(ma)} /> : <div className="loading">Đang tải bản đồ…</div>}
        </section>

        {selProps && selInfo ? (
          <ProvincePanel
            key={selected}
            props={selProps}
            info={selInfo}
            liveSources={liveSources}
            category={category}
            place={place}
            onCategory={setCategory}
            onPlace={setPlace}
            onClose={() => setSelected(null)}
          />
        ) : (
          <aside className="panel intro">
            <h2>Hôm nay đi đâu?</h2>
            <p>
              Bấm vào một tỉnh trên bản đồ để xem <b>địa điểm chụp ảnh, quán ăn, khách sạn, homestay</b> – gom từ Google Maps,
              TikTok, Facebook, YouTube và blog du lịch vào một chỗ.
            </p>
            {(['north', 'central', 'south'] as const).map((r) => (
              <div key={r} className="region-list">
                <p className="label">{REGION_LABEL[r]}</p>
                <div className="chips">
                  {PROVINCES.filter((p) => p.region === r).map((p) => (
                    <button key={p.ma} className="chip" onClick={() => choose(p.ma)}>
                      {propsByMa.get(p.ma)?.name.replace('TP. ', 'TP ') ?? p.slug}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className="muted small footnote">
              Địa giới theo Nghị quyết 202/2025/QH15 (34 tỉnh, thành từ 01/07/2025). Dữ liệu ranh giới:{' '}
              <a href="https://github.com/nguyenduy1133/Free-GIS-Data" target="_blank" rel="noopener noreferrer">
                Free-GIS-Data
              </a>
              .
            </p>
          </aside>
        )}
      </main>
    </div>
  );
}
