import { useState } from 'react';
import { buildQuery, CATEGORIES, getCategory, type CategoryId } from '../data/categories';
import { REGION_LABEL, type ProvinceInfo } from '../data/provinces';
import { buildDeepLinks, spotLinks } from '../lib/deeplinks';
import type { ProvinceProps } from '../data/geo';

/** Khi đang ở chế độ 63 tỉnh cũ: thông tin tỉnh cũ đang chọn */
export interface OldSelection {
  name: string;
  destinations: string[];
  onGoNew: () => void;
}

interface Props {
  /** Tỉnh MỚI (ở chế độ cũ là tỉnh mới mà tỉnh cũ được sáp nhập vào) */
  props: ProvinceProps;
  old?: OldSelection;
  info: ProvinceInfo;
  category: CategoryId;
  place: string | null;
  onCategory: (c: CategoryId) => void;
  onPlace: (p: string | null) => void;
  onClose: () => void;
}

const fmt = new Intl.NumberFormat('vi-VN');

export function ProvincePanel({ props, old, info, category, place, onCategory, onPlace, onClose }: Props) {
  const [idea, setIdea] = useState<string | null>(null);
  const newShort = props.name.replace('TP. ', '');
  const shortName = old ? old.name.replace('TP. ', '') : newShort;
  const destinations = old ? old.destinations : info.destinations;
  // Ở chế độ cũ, gợi ý check-in/đặc sản lấy theo cả tỉnh mới → ghi rõ phạm vi
  const scope = old && old.name !== props.name ? ` (khu vực ${newShort} mới)` : '';
  const placeName = place ?? shortName;
  const cat = getCategory(category);
  const query = buildQuery(cat, placeName, idea);
  const merged = props.merged.split(',').map((s) => s.trim());

  // Gợi ý biên tập theo danh mục
  const editorial =
    category === 'photo'
      ? { title: `✨ Điểm check-in nổi tiếng${scope}`, items: info.photoSpots.map((s) => ({ name: s, q: `${s} ${newShort}` })) }
      : category === 'food'
        ? { title: `😋 Đặc sản nên thử${scope}`, items: info.specialties.map((s) => ({ name: s, q: `${s} ngon ${placeName}` })) }
        : {
            title: category === 'hotel' ? '🏨 Khu vực nên tìm khách sạn' : '🏡 Khu vực nên tìm homestay',
            items: destinations.map((d) => ({ name: d, q: `${cat.keyword} ${d}` })),
          };

  return (
    <aside className="panel">
      <header className="panel-head">
        <button className="close" onClick={onClose} aria-label="Đóng">
          ✕
        </button>
        {old ? (
          <>
            <p className="eyebrow">Tỉnh, thành cũ (trước 07/2025) · {REGION_LABEL[info.region]}</p>
            <h2>{old.name}</h2>
            <p className="merged">
              Từ 01/07/2025 thuộc:{' '}
              <button className="link-btn" onClick={old.onGoNew}>
                {props.name} →
              </button>
            </p>
          </>
        ) : (
          <>
            <p className="eyebrow">
              {props.type} · {REGION_LABEL[info.region]}
            </p>
            <h2>{props.name}</h2>
            {merged.length > 1 && <p className="merged">Hợp nhất từ: {merged.join(' + ')}</p>}
            <p className="stats">
              {fmt.format(Math.round(props.area))} km² · {fmt.format(Math.round(props.pop / 1000) * 1000)} dân
            </p>
          </>
        )}
      </header>

      <section>
        <p className="label">Bạn định đi đâu trong {shortName}?</p>
        <div className="chips">
          <button className={`chip ${place === null ? 'on' : ''}`} onClick={() => onPlace(null)}>
            Toàn tỉnh
          </button>
          {destinations.map((d) => (
            <button key={d} className={`chip ${place === d ? 'on' : ''}`} onClick={() => onPlace(d)}>
              {d}
            </button>
          ))}
        </div>
      </section>

      <nav className="tabs" role="tablist">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === category}
            className={c.id === category ? 'on' : ''}
            onClick={() => {
              onCategory(c.id);
              setIdea(null);
            }}
          >
            <span>{c.emoji}</span> {c.label}
          </button>
        ))}
      </nav>

      <section>
        <p className="label">Bạn muốn tìm kiểu gì?</p>
        <div className="chips">
          <button className={`chip ${idea === null ? 'on' : ''}`} onClick={() => setIdea(null)}>
            Tất cả
          </button>
          {cat.ideas.map((i) => (
            <button key={i} className={`chip ${idea === i ? 'on' : ''}`} onClick={() => setIdea(i)}>
              {i}
            </button>
          ))}
        </div>
      </section>

      <section className="quick">
        <p className="label">
          📰 Xem review “<b>{query}</b>” trên
        </p>
        <div className="platforms">
          {buildDeepLinks(query, placeName, category).map((l) => (
            <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" style={{ ['--c' as string]: l.color }}>
              <b>{l.label} ↗</b>
              <span>{l.hint}</span>
            </a>
          ))}
        </div>
      </section>

      <section>
        <p className="label">{editorial.title}</p>
        <div className="editorial">
          {editorial.items.map((it) => (
            <div key={it.name} className="ed-item">
              <span>{it.name}</span>
              <span className="ed-links">
                {spotLinks(it.q).map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                ))}
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="muted small footnote">
        Bản demo: mỗi nút mở kết quả mới nhất trên nền tảng tương ứng. Gợi ý điểm check-in, đặc sản do biên tập, không phải
        quảng cáo.
      </p>
    </aside>
  );
}
