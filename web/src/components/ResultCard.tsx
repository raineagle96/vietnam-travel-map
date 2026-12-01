import { SOURCES } from '../../../shared/categories';
import type { TravelItem } from '../../../shared/types';
import { resolveThumb } from '../lib/api';

const fmt = new Intl.NumberFormat('vi-VN');

function timeAgo(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days < 1) return 'hôm nay';
  if (days < 30) return `${days} ngày trước`;
  if (days < 365) return `${Math.floor(days / 30)} tháng trước`;
  return `${Math.floor(days / 365)} năm trước`;
}

export function ResultCard({ item }: { item: TravelItem }) {
  const src = SOURCES[item.source];
  const thumb = resolveThumb(item.thumbnail);
  const ago = timeAgo(item.publishedAt);
  return (
    <a className="card" href={item.url} target="_blank" rel="noopener noreferrer">
      <div className="card-thumb">
        {thumb ? <img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="card-thumb-ph">{src.label[0]}</span>}
        <span className="source-badge" style={{ background: src.color }}>
          {src.label}
        </span>
      </div>
      <div className="card-body">
        <h4>{item.title}</h4>
        {item.rating != null && (
          <div className="rating">
            ★ {item.rating.toFixed(1)}
            {item.ratingCount != null && <span> ({fmt.format(item.ratingCount)} đánh giá)</span>}
            {item.priceLevel && <span className="price"> · {item.priceLevel}</span>}
          </div>
        )}
        {item.address && <p className="muted small">{item.address}</p>}
        {item.description && !item.address && <p className="desc">{item.description}</p>}
        {(item.author || ago) && (
          <p className="muted small">
            {item.author}
            {item.author && ago && ' · '}
            {ago}
          </p>
        )}
      </div>
    </a>
  );
}
