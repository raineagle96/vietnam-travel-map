import type { FeatureCollection, MultiPolygon } from 'geojson';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import { ProvincePanel } from './components/ProvincePanel';
import { VietnamMap } from './components/VietnamMap';
import { CATEGORY_IDS, type CategoryId } from './data/categories';
import type { MapFC, MapMode, OldProvinceProps, ProvinceProps } from './data/geo';
import { OLD_DESTINATIONS } from './data/oldProvinces';
import { normalize, PROVINCE_BY_MA, PROVINCE_BY_SLUG, PROVINCES, REGION_LABEL, type Region } from './data/provinces';

const BASE = import.meta.env.BASE_URL;
const MODE_LABEL: Record<MapMode, string> = { new: '34 tỉnh, thành mới', old: '63 tỉnh, thành cũ' };

async function loadTopo<P>(file: string, object: string) {
  const topo: Topology = await fetch(`${BASE}data/${file}`).then((r) => r.json());
  return feature(topo, topo.objects[object]) as unknown as FeatureCollection<MultiPolygon, P>;
}

/** Trạng thái trên URL để chia sẻ link: ?bando=63&tinh=binh-thuan&noi=Mũi Né&muc=food */
function readUrl() {
  const q = new URLSearchParams(location.search);
  const cat = q.get('muc') as CategoryId | null;
  const mode: MapMode = q.get('bando') === '63' ? 'old' : 'new';
  const tinh = q.get('tinh');
  return {
    mode,
    selected: mode === 'new' ? (PROVINCE_BY_SLUG.get(tinh ?? '')?.ma ?? null) : tinh,
    place: q.get('noi'),
    category: cat && CATEGORY_IDS.includes(cat) ? cat : ('photo' as CategoryId),
  };
}

interface SearchHit {
  id: string;
  label: string;
  hint: string;
  place: string | null;
}

/** Lớp bản đồ đang trượt ra khi chuyển chế độ */
interface LeavingLayer {
  mode: MapMode;
  selected: string | null;
  dir: 'left' | 'right';
}

export default function App() {
  const init = useMemo(readUrl, []);
  const [mode, setMode] = useState<MapMode>(init.mode);
  const [newRaw, setNewRaw] = useState<FeatureCollection<MultiPolygon, ProvinceProps> | null>(null);
  const [oldRaw, setOldRaw] = useState<FeatureCollection<MultiPolygon, OldProvinceProps> | null>(null);
  const [selected, setSelected] = useState<string | null>(init.selected);
  const [place, setPlace] = useState<string | null>(init.place);
  const [category, setCategory] = useState<CategoryId>(init.category);
  const [term, setTerm] = useState('');
  const [leaving, setLeaving] = useState<LeavingLayer | null>(null);
  const [enterDir, setEnterDir] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    loadTopo<ProvinceProps>('vn-34.topo.json', 'vn34').then(setNewRaw);
    if (init.mode === 'old') loadTopo<OldProvinceProps>('vn-63.topo.json', 'vn63').then(setOldRaw);
  }, [init.mode]);

  const propsByMa = useMemo(() => new Map(newRaw?.features.map((f) => [f.properties.ma, f.properties]) ?? []), [newRaw]);
  const oldById = useMemo(() => new Map(oldRaw?.features.map((f) => [f.properties.id, f.properties]) ?? []), [oldRaw]);
  const regionOf = (ma: string): Region => PROVINCE_BY_MA.get(ma)?.region ?? 'north';
  const oldDestinations = useCallback(
    (p: OldProvinceProps) => OLD_DESTINATIONS[p.id] ?? PROVINCE_BY_MA.get(p.newMa)?.destinations ?? [],
    [],
  );

  // Mô tả tỉnh cũ: "nay thuộc X", hoặc nếu giữ tên thì ghi rõ đã sáp nhập thêm tỉnh nào
  const oldSubtitle = (p: OldProvinceProps) => {
    const np = propsByMa.get(p.newMa);
    if (!np) return undefined;
    const bare = (n: string) => n.replace('TP HCM', 'Hồ Chí Minh').replace('TP. ', '').replace('Thừa Thiên ', '');
    if (bare(np.name) !== bare(p.name)) return `nay thuộc ${np.name}`;
    const others = np.merged.split(',').map((x) => x.trim()).filter((x) => bare(x) !== bare(p.name));
    return others.length ? `nay sáp nhập thêm ${others.join(', ')}` : 'giữ nguyên địa giới';
  };

  // Chuẩn hoá 2 bộ dữ liệu về cùng định dạng cho component bản đồ
  const maps = useMemo(() => {
    const out: Partial<Record<MapMode, MapFC>> = {};
    if (newRaw)
      out.new = {
        ...newRaw,
        features: newRaw.features.map((f) => ({
          ...f,
          properties: {
            id: f.properties.ma,
            name: f.properties.name,
            region: regionOf(f.properties.ma),
            subtitle: f.properties.merged !== f.properties.name ? `gồm: ${f.properties.merged}` : undefined,
          },
        })),
      };
    if (oldRaw)
      out.old = {
        ...oldRaw,
        features: oldRaw.features.map((f) => ({
          ...f,
          properties: {
            id: f.properties.id,
            name: f.properties.name,
            region: regionOf(f.properties.newMa),
            subtitle: oldSubtitle(f.properties),
          },
        })),
      };
    return out;
  }, [newRaw, oldRaw, propsByMa]);

  useEffect(() => {
    const q = new URLSearchParams();
    if (mode === 'old') q.set('bando', '63');
    if (selected) {
      q.set('tinh', mode === 'new' ? (PROVINCE_BY_MA.get(selected)?.slug ?? selected) : selected);
      if (place) q.set('noi', place);
      q.set('muc', category);
    }
    history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`);
  }, [mode, selected, place, category]);

  /** Chuyển chế độ bản đồ: bản đồ hiện tại trượt ra, bản đồ kia trượt vào */
  const switchMode = useCallback(
    async (next: MapMode, nextSelected: string | null = null) => {
      if (next === mode) return;
      if (next === 'old' && !oldRaw) setOldRaw(await loadTopo<OldProvinceProps>('vn-63.topo.json', 'vn63'));
      // Lùi về quá khứ (63 tỉnh) → trượt từ trái sang; tiến tới hiện tại (34 tỉnh) → trượt từ phải sang
      const dir = next === 'old' ? 'right' : 'left';
      setLeaving({ mode, selected, dir });
      setEnterDir(next === 'old' ? 'left' : 'right');
      setMode(next);
      setSelected(nextSelected);
      setPlace(null);
    },
    [mode, oldRaw, selected],
  );

  // Tìm theo tên tỉnh, tên tỉnh cũ hoặc địa danh – kết quả theo chế độ bản đồ đang xem
  const hits = useMemo<SearchHit[]>(() => {
    const t = normalize(term);
    if (t.length < 2) return [];
    const out: SearchHit[] = [];
    if (mode === 'new') {
      for (const p of PROVINCES) {
        const props = propsByMa.get(p.ma);
        if (!props) continue;
        if (normalize(props.name).includes(t)) out.push({ id: p.ma, label: props.name, hint: props.type, place: null });
        for (const old of props.merged.split(',').map((s) => s.trim())) {
          if (old !== props.name && normalize(old).includes(t)) out.push({ id: p.ma, label: old, hint: `nay thuộc ${props.name}`, place: old });
        }
        for (const d of p.destinations) if (normalize(d).includes(t)) out.push({ id: p.ma, label: d, hint: props.name, place: d });
      }
    } else {
      for (const p of oldById.values()) {
        if (normalize(p.name).includes(t)) out.push({ id: p.id, label: p.name, hint: 'tỉnh, thành cũ', place: null });
        for (const d of oldDestinations(p)) if (normalize(d).includes(t)) out.push({ id: p.id, label: d, hint: p.name, place: d });
      }
    }
    return out.slice(0, 8);
  }, [term, mode, propsByMa, oldById, oldDestinations]);

  const choose = useCallback((id: string, p: string | null = null) => {
    setSelected(id);
    setPlace(p);
    setTerm('');
  }, []);

  // Dữ liệu cho panel
  const oldSel = mode === 'old' && selected ? oldById.get(selected) : undefined;
  const newMa = mode === 'new' ? selected : (oldSel?.newMa ?? null);
  const selProps = newMa ? propsByMa.get(newMa) : undefined;
  const selInfo = newMa ? PROVINCE_BY_MA.get(newMa) : undefined;
  const current = maps[mode];
  const leavingMap = leaving ? maps[leaving.mode] : undefined;

  const regionChips = (r: Region) =>
    mode === 'new'
      ? PROVINCES.filter((p) => p.region === r).map((p) => ({ id: p.ma, name: propsByMa.get(p.ma)?.name.replace('TP. ', 'TP ') ?? p.slug }))
      : [...oldById.values()]
          .filter((p) => regionOf(p.newMa) === r)
          .sort((a, b) => a.name.replace('TP. ', '').localeCompare(b.name.replace('TP. ', ''), 'vi'))
          .map((p) => ({ id: p.id, name: p.name.replace('TP. ', 'TP ') }));

  return (
    <div className={`app ${selected ? 'has-panel' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="logo">🧭</span>
          <div>
            <h1>Đi Đâu Đây</h1>
            <p>Bản đồ review du lịch Việt Nam</p>
          </div>
        </div>
        <div className="search">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && hits[0] && choose(hits[0].id, hits[0].place)}
            placeholder="Tìm tỉnh hoặc địa danh: Đà Lạt, Hà Giang, Phú Quốc…"
            aria-label="Tìm tỉnh hoặc địa danh"
          />
          {hits.length > 0 && (
            <ul className="search-hits">
              {hits.map((h, i) => (
                <li key={i}>
                  <button onClick={() => choose(h.id, h.place)}>
                    <b>{h.label}</b> <span>{h.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="status">Bản demo</span>
      </header>

      <main className="layout">
        <section className="map-area">
          <fieldset className="mode-switch" aria-label="Chọn bản đồ">
            {(['new', 'old'] as const).map((m) => (
              <label key={m} className={mode === m ? 'on' : ''}>
                <input type="radio" name="map-mode" value={m} checked={mode === m} onChange={() => switchMode(m)} />
                <span className="dot" />
                {MODE_LABEL[m]}
                <small>{m === 'new' ? 'từ 01/07/2025' : 'trước 07/2025'}</small>
              </label>
            ))}
          </fieldset>

          <div className="map-stage">
            {leaving && leavingMap && (
              <div className={`map-layer leave-to-${leaving.dir}`} onAnimationEnd={() => setLeaving(null)}>
                <VietnamMap features={leavingMap} selected={leaving.selected} onSelect={() => {}} ariaLabel="" frozen />
              </div>
            )}
            {current ? (
              <div key={mode} className={`map-layer ${leaving && enterDir ? `enter-from-${enterDir}` : ''}`}>
                <VietnamMap
                  features={current}
                  selected={selected}
                  onSelect={(id) => choose(id)}
                  ariaLabel={`Bản đồ hành chính Việt Nam ${MODE_LABEL[mode]}`}
                />
              </div>
            ) : (
              <div className="loading">Đang tải bản đồ…</div>
            )}
          </div>

          <div className="map-legend">
            <span><i style={{ background: 'var(--north)' }} />Miền Bắc</span>
            <span><i style={{ background: 'var(--central)' }} />Miền Trung & Tây Nguyên</span>
            <span><i style={{ background: 'var(--south)' }} />Miền Nam</span>
          </div>
        </section>

        {selProps && selInfo ? (
          <ProvincePanel
            key={`${mode}-${selected}`}
            props={selProps}
            info={selInfo}
            old={
              oldSel
                ? { name: oldSel.name, destinations: oldDestinations(oldSel), onGoNew: () => switchMode('new', oldSel.newMa) }
                : undefined
            }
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
              Bấm vào một tỉnh trên bản đồ để xem <b>địa điểm chụp ảnh, quán ăn, khách sạn, homestay</b> – mở nhanh review trên
              TikTok, Facebook, YouTube, Google Maps, Instagram và blog du lịch từ một chỗ, đúng từ khoá.
            </p>
            {(['north', 'central', 'south'] as const).map((r) => (
              <div key={r} className="region-list">
                <p className="label">{REGION_LABEL[r]}</p>
                <div className="chips">
                  {regionChips(r).map((c) => (
                    <button key={c.id} className="chip" onClick={() => choose(c.id)}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <p className="muted small footnote">
              {mode === 'new'
                ? 'Địa giới theo Nghị quyết 202/2025/QH15 (34 tỉnh, thành từ 01/07/2025).'
                : 'Địa giới 63 tỉnh, thành trước ngày 01/07/2025 – để tra cứu theo tên tỉnh quen thuộc.'}{' '}
              Dữ liệu ranh giới:{' '}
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
