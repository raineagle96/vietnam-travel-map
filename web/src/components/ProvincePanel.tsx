import { useEffect, useMemo, useState } from 'react';
import { buildQuery, CATEGORIES, getCategory, SOURCES } from '../../../shared/categories';
import type { CategoryId, SearchResponse, SourceId } from '../../../shared/types';
import { REGION_LABEL, type ProvinceInfo } from '../data/provinces';
import { searchTravel } from '../lib/api';
import { buildDeepLinks } from '../lib/deeplinks';
import { ResultCard } from './ResultCard';
import type { ProvinceProps } from './VietnamMap';

interface Props {
  props: ProvinceProps;
  info: ProvinceInfo;
  liveSources: SourceId[];
  category: CategoryId;
  place: string | null;
  onCategory: (c: CategoryId) => void;
  onPlace: (p: string | null) => void;
  onClose: () => void;
}

const fmt = new Intl.NumberFormat('vi-VN');

export function ProvincePanel({ props, info, liveSources, category, place, onCategory, onPlace, onClose }: Props) {
  const placeName = place ?? props.name.replace('TP. ', 'Thành phố ');
  const cat = getCategory(category);
  const query = buildQuery(cat.searchTemplate, placeName);
  const live = liveSources.length > 0;

  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<SourceId | 'all'>('all');
  const [sortByRating, setSortByRating] = useState(false);

  useEffect(() => {
    if (!live) return;
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    setSourceFilter('all');
    searchTravel(props.name, placeName, category, ctrl.signal)
      .then(setData)
      .catch((e) => e.name !== 'AbortError' && setError(e.message))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [live, props.name, placeName, category]);

  const items = useMemo(() => {
    let list = data?.items ?? [];
    if (sourceFilter !== 'all') list = list.filter((i) => i.source === sourceFilter);
    if (sortByRating) list = [...list].sort((a, b) => (b.rating ?? 0) * Math.log10((b.ratingCount ?? 0) + 10) - (a.rating ?? 0) * Math.log10((a.ratingCount ?? 0) + 10));
    return list;
  }, [data, sourceFilter, sortByRating]);

  const counts = useMemo(() => {
    const c = new Map<SourceId, number>();
    for (const i of data?.items ?? []) c.set(i.source, (c.get(i.source) ?? 0) + 1);
    return c;
  }, [data]);

  const merged = props.merged.split(',').map((s) => s.trim());
  const editorial = category === 'photo' ? info.photoSpots : category === 'food' ? info.specialties : [];

  return (
    <aside className="panel">
      <header className="panel-head">
        <button className="close" onClick={onClose} aria-label="Đóng">
          ✕
        </button>
        <p className="eyebrow">
          {props.type} · {REGION_LABEL[info.region]}
        </p>
        <h2>{props.name}</h2>
        {merged.length > 1 && <p className="merged">Hợp nhất từ: {merged.join(' + ')}</p>}
        <p className="stats">
          {fmt.format(Math.round(props.area))} km² · {fmt.format(Math.round(props.pop / 1000) * 1000)} dân
        </p>
      </header>

      <section>
        <p className="label">Bạn định đi đâu trong {props.name.replace('TP. ', '')}?</p>
        <div className="chips">
          <button className={`chip ${place === null ? 'on' : ''}`} onClick={() => onPlace(null)}>
            Toàn tỉnh
          </button>
          {info.destinations.map((d) => (
            <button key={d} className={`chip ${place === d ? 'on' : ''}`} onClick={() => onPlace(d)}>
              {d}
            </button>
          ))}
        </div>
      </section>

      <nav className="tabs" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={c.id === category} className={c.id === category ? 'on' : ''} onClick={() => onCategory(c.id)}>
            <span>{c.emoji}</span> {c.label}
          </button>
        ))}
      </nav>

      <section className="quick">
        <p className="label">
          Tìm nhanh “<b>{query}</b>” trên
        </p>
        <div className="deeplinks">
          {buildDeepLinks(query, placeName, category).map((l) => (
            <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" style={{ ['--c' as string]: l.color }}>
              {l.label} ↗
            </a>
          ))}
        </div>
      </section>

      {editorial.length > 0 && (
        <section>
          <p className="label">{category === 'photo' ? '✨ Điểm check-in nổi tiếng' : '😋 Đặc sản nên thử'}</p>
          <div className="editorial">
            {editorial.map((name) => {
              const q = category === 'photo' ? `${name} ${placeName === props.name ? props.name : ''}`.trim() : `${name} ngon ${placeName}`;
              return (
                <div key={name} className="ed-item">
                  <span>{name}</span>
                  <span className="ed-links">
                    <a href={`https://www.tiktok.com/search?q=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer" title="Xem trên TikTok">
                      TikTok
                    </a>
                    <a href={`https://www.google.com/maps/search/${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer" title="Xem trên Google Maps">
                      Bản đồ
                    </a>
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="results">
        <div className="results-head">
          <p className="label">📰 Review & địa điểm từ mạng xã hội</p>
          {live && data && (
            <label className="sort">
              <input type="checkbox" checked={sortByRating} onChange={(e) => setSortByRating(e.target.checked)} /> Ưu tiên điểm cao
            </label>
          )}
        </div>

        {!live && (
          <div className="notice">
            <b>Chế độ demo.</b> Chưa kết nối máy chủ API nên chưa tự gom được bài review. Dùng các nút “Tìm nhanh” ở trên để mở
            kết quả mới nhất. Xem <code>README.md</code> để bật Google Maps, YouTube, TikTok/Facebook (qua Brave Search).
          </div>
        )}

        {live && data && (
          <div className="chips sources">
            <button className={`chip ${sourceFilter === 'all' ? 'on' : ''}`} onClick={() => setSourceFilter('all')}>
              Tất cả ({data.items.length})
            </button>
            {[...counts.entries()].map(([s, n]) => (
              <button key={s} className={`chip ${sourceFilter === s ? 'on' : ''}`} onClick={() => setSourceFilter(s)}>
                {SOURCES[s].label} ({n})
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="grid">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="card skeleton" />
            ))}
          </div>
        )}
        {error && <div className="notice error">Không tải được dữ liệu: {error}</div>}
        {live && !loading && data && items.length === 0 && <div className="notice">Chưa tìm thấy kết quả – thử chọn địa danh cụ thể hơn ở trên.</div>}
        {!loading && items.length > 0 && (
          <div className="grid">
            {items.map((it) => (
              <ResultCard key={it.id} item={it} />
            ))}
          </div>
        )}
        {live && data?.providers.some((p) => !p.ok) && (
          <p className="muted small">Một số nguồn tạm thời không phản hồi: {data.providers.filter((p) => !p.ok).map((p) => SOURCES[p.source].label).join(', ')}.</p>
        )}
      </section>
    </aside>
  );
}
