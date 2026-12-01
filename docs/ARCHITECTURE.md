# Kiến trúc kỹ thuật

## 1. Luồng xử lý một lượt tìm

```mermaid
sequenceDiagram
  participant U as Người dùng
  participant W as Web
  participant S as Server
  participant C as Cache
  participant P as Providers (Google, YouTube, Brave)
  U->>W: Bấm tỉnh Lâm Đồng → chọn "Đà Lạt" → tab "Quán ăn"
  W->>S: GET /api/search?province=Lâm Đồng&place=Đà Lạt&category=food
  S->>C: Có kết quả trong 6h qua?
  alt có cache
    C-->>S: kết quả
  else chưa có
    S->>P: Gọi song song, mỗi nguồn timeout 8s
    P-->>S: Dữ liệu thô từng nguồn
    S->>S: Chuẩn hoá → bỏ trùng URL → xen kẽ nguồn
    S->>C: Lưu (chỉ khi ≥1 nguồn thành công)
  end
  S-->>W: { items[], providers[] (trạng thái từng nguồn) }
  W-->>U: Lưới thẻ kết quả + lọc theo nguồn + sắp theo điểm
```

## 2. Mô hình dữ liệu chuẩn hoá (`shared/types.ts`)

Mọi nguồn đều được chuyển về `TravelItem`:

| Trường | Ý nghĩa | Nguồn có |
|---|---|---|
| `source` | google_maps / youtube / tiktok / facebook / web | tất cả |
| `category` | photo / food / hotel / homestay | tất cả |
| `title`, `url`, `description`, `thumbnail` | nội dung hiển thị, link bài gốc | tất cả |
| `rating`, `ratingCount`, `priceLevel`, `address`, `location` | điểm & vị trí | Google Maps |
| `author`, `publishedAt` | kênh / tác giả, ngày đăng | YouTube, TikTok, Facebook, Web |

## 3. Thêm một nguồn mới

1. Tạo `server/src/providers/<ten>.ts` trả về object `Provider` (`sources`, `enabled`, `search()`).
2. Thêm vào mảng `providers` trong `server/src/index.ts`.
3. Nếu là nguồn mới hoàn toàn → thêm vào `SourceId` + `SOURCES` (màu, nhãn) trong `shared/`.

Ứng viên: SerpAPI (Google Search/Images), Foursquare Places, Tripadvisor Content API, Agoda/Booking affiliate API, Foody/ShopeeFood (nếu có hợp tác).

## 4. Quyết định thiết kế

| Quyết định | Lý do |
|---|---|
| Bản đồ SVG (d3-geo) thay vì Leaflet/Google Maps | Mục tiêu là chọn **ranh giới tỉnh**, không cần nền bản đồ; nhẹ, không tốn phí tile, hiển thị đúng chủ quyền Hoàng Sa – Trường Sa. |
| TopoJSON rút gọn 4% | 16MB GeoJSON gốc → ~120KB, tải nhanh trên di động. |
| Gom dữ liệu ở server | Giấu API key, cache dùng chung giữa người dùng → giảm mạnh chi phí API. |
| Một nguồn lỗi không làm hỏng cả trang | `Promise.allSettled` + báo trạng thái từng nguồn. |
| Tìm theo **địa danh** thay vì chỉ tên tỉnh | Sau sáp nhập, tỉnh rất rộng (Lâm Đồng gồm cả Đà Lạt lẫn Mũi Né) – người dùng tìm theo địa danh. |
| Chế độ demo + link tìm nhanh | Web vẫn hữu ích khi chưa có backend/API key; deploy tĩnh lên GitHub Pages miễn phí. |

## 5. Giới hạn hiện tại

- Cache trong bộ nhớ: mất khi restart, không chia sẻ giữa nhiều instance → dùng Redis khi scale.
- Kết quả TikTok/Facebook phụ thuộc mức độ index của công cụ tìm kiếm, có thể ít hoặc cũ.
- Chưa có tài khoản người dùng, lưu địa điểm, đánh giá nội bộ.
