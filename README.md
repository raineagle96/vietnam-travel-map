# 🧭 Đi Đâu Đây – Bản đồ review du lịch Việt Nam

> Bấm vào một tỉnh trên bản đồ → xem ngay **địa điểm chụp ảnh, quán ăn, khách sạn, homestay** được review trên Google Maps, TikTok, Facebook, YouTube và blog du lịch – gom vào **một chỗ**.

![Ảnh chụp màn hình](docs/screenshot.png)

**Demo:** https://raineagle96.github.io/vietnam-travel-map/ (sau khi bật GitHub Pages – xem mục Deploy)

## Vấn đề

Khi đi du lịch tới một nơi lạ, người dùng phải tự mở TikTok, Facebook, YouTube, Google Maps, các blog… gõ đi gõ lại cùng một từ khoá. Thông tin **rời rạc, trùng lặp, mất thời gian**, và nhiều người còn chưa quen tên tỉnh mới sau sáp nhập (vd Đà Lạt, Mũi Né nay đều thuộc **Lâm Đồng**).

## Tính năng (MVP v0.1)

| Tính năng | Mô tả |
|---|---|
| 🗺️ Bản đồ 34 tỉnh, thành | Địa giới mới theo Nghị quyết 202/2025/QH15 (từ 01/07/2025), có Hoàng Sa, Trường Sa. Hover xem tỉnh gồm những tỉnh cũ nào, bấm để phóng to. |
| 🔎 Tìm thông minh | Gõ tên tỉnh mới, **tên tỉnh cũ** (“Bình Thuận” → Lâm Đồng) hoặc **địa danh** (“Phú Quốc” → An Giang), không cần dấu. |
| 📍 Chọn địa danh trong tỉnh | Mỗi tỉnh có danh sách điểm đến quen thuộc (Đà Lạt, Mũi Né, Tà Đùng…) để từ khoá tìm kiếm sát nhu cầu hơn. |
| 🗂️ 4 danh mục | 📸 Địa điểm chụp ảnh · 🍜 Quán ăn · 🏨 Khách sạn · 🏡 Homestay |
| 📰 Gom review đa nguồn | Server gọi song song các API, chuẩn hoá về 1 định dạng, bỏ trùng, xen kẽ nguồn, lọc theo nguồn, sắp xếp theo điểm đánh giá. |
| ⚡ Tìm nhanh 1 chạm | Nút mở thẳng kết quả trên TikTok / Facebook / YouTube / Google Maps / Instagram / Booking / Airbnb – **chạy được kể cả khi chưa có API key**. |
| ✨ Gợi ý biên tập | Điểm check-in nổi tiếng & đặc sản của từng tỉnh. |
| 🔗 Link chia sẻ | URL lưu trạng thái: `?tinh=lam-dong&noi=Đà Lạt&muc=food` |
| 📱 Responsive | Dùng tốt trên điện thoại. |

## Kiến trúc

```mermaid
flowchart LR
  U[Người dùng] --> W[Web React + bản đồ SVG d3-geo]
  W -- /api/search --> S[Server Node/Express]
  S --> C[(Cache 6h)]
  S --> G[Google Places API<br/>địa điểm, điểm đánh giá, ảnh]
  S --> Y[YouTube Data API<br/>video review, vlog]
  S --> B[Brave Search API<br/>site:tiktok.com · site:facebook.com · blog]
  W -. không có server .-> D[Chế độ demo:<br/>gợi ý biên tập + link tìm nhanh]
```

```
vietnam-travel-map/
├── shared/            # Kiểu dữ liệu + danh mục dùng chung (web, server, app sau này)
├── web/               # Frontend Vite + React + TypeScript
│   ├── public/data/vn-34.topo.json   # Ranh giới 34 tỉnh (TopoJSON, ~120KB)
│   └── src/
│       ├── components/  VietnamMap, ProvincePanel, ResultCard
│       ├── data/provinces.ts         # Địa danh, điểm check-in, đặc sản 34 tỉnh
│       └── lib/         api.ts, deeplinks.ts
├── server/            # API gom dữ liệu
│   └── src/
│       ├── providers/   googlePlaces, youtube, braveSearch
│       ├── aggregate.ts # gọi song song, timeout, bỏ trùng, xen kẽ, cache
│       └── index.ts     # /api/health, /api/search, /api/photo
└── docs/              # ARCHITECTURE.md, ROADMAP.md
```

Chi tiết: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Lộ trình lên app: [docs/ROADMAP.md](docs/ROADMAP.md)

## Chạy trên máy

Yêu cầu Node.js ≥ 20.12.

```bash
git clone https://github.com/raineagle96/vietnam-travel-map.git
cd vietnam-travel-map
npm install

cp server/.env.example server/.env   # điền API key (không bắt buộc)
npm run dev                          # web: http://localhost:5173 · api: http://localhost:8787
```

Không điền key nào → web chạy **chế độ demo** (bản đồ, gợi ý biên tập, nút tìm nhanh vẫn dùng được).

## Lấy API key

| Nguồn | Biến môi trường | Cách lấy | Chi phí tham khảo |
|---|---|---|---|
| Google Maps | `GOOGLE_PLACES_API_KEY` | [Google Cloud Console](https://console.cloud.google.com/) → bật **Places API (New)** → tạo API key, giới hạn key chỉ cho Places API | Có hạn mức miễn phí hàng tháng, vượt thì tính phí theo lượt |
| YouTube | `YOUTUBE_API_KEY` | Cùng project Google Cloud → bật **YouTube Data API v3** | Miễn phí 10.000 đơn vị/ngày (1 lượt tìm = 100 đơn vị) |
| TikTok · Facebook · Blog | `BRAVE_SEARCH_API_KEY` | [brave.com/search/api](https://brave.com/search/api/) | Có gói miễn phí giới hạn lượt/tháng |

> Giá và hạn mức của các nhà cung cấp có thể thay đổi – kiểm tra trang chính thức trước khi dùng.

### Vì sao TikTok/Facebook đi qua công cụ tìm kiếm?

- **TikTok**: Research API chỉ cấp cho nhà nghiên cứu được duyệt; Display API chỉ đọc video của chính tài khoản đã đăng nhập → không dùng để tìm video theo từ khoá được.
- **Facebook/Instagram**: Graph API không cho tìm bài đăng công khai theo từ khoá.
- **Không scrape trực tiếp** các nền tảng này vì vi phạm điều khoản sử dụng và dễ bị chặn.

Giải pháp hợp lệ: dùng search API (`site:tiktok.com quán ăn ngon Đà Lạt`) để lấy bài/video công khai đã được index → hiển thị tiêu đề, mô tả ngắn và **dẫn link về bài gốc** (không sao chép nội dung). Kèm nút “Tìm nhanh” mở thẳng trang tìm kiếm của từng nền tảng.

## Deploy

**1. Web lên GitHub Pages** (đã có sẵn workflow `.github/workflows/deploy-pages.yml`)
- Repo → **Settings → Pages → Source: GitHub Actions**
- Mỗi lần push lên `main` sẽ tự build & deploy.

**2. Server** (chọn 1)
- **Render**: New → Blueprint → chọn repo (dùng `render.yaml`), điền 3 API key.
- **Docker**: `docker build -f server/Dockerfile -t vtm-api . && docker run -p 8787:8787 --env-file server/.env vtm-api`

**3. Nối web với server**: Settings → Secrets and variables → Actions → **Variables** → thêm `VITE_API_BASE = https://<địa-chỉ-server>` → chạy lại workflow deploy.

## API

| Endpoint | Mô tả |
|---|---|
| `GET /api/health` | Nguồn nào đang bật |
| `GET /api/search?province=Lâm Đồng&place=Đà Lạt&category=food` | `category`: `photo` · `food` · `hotel` · `homestay` |
| `GET /api/photo?name=places/.../photos/...` | Proxy ảnh Google Places (ẩn API key) |

## Nguồn dữ liệu & ghi công

- Ranh giới hành chính 34 tỉnh: [nguyenduy1133/Free-GIS-Data](https://github.com/nguyenduy1133/Free-GIS-Data) (đã rút gọn bằng mapshaper; sửa 1 bản ghi bị gán nhầm tên – Đồng Tháp).
- Gợi ý điểm check-in & đặc sản: biên tập thủ công, nên rà soát và bổ sung định kỳ.
- Nội dung review thuộc về tác giả gốc trên từng nền tảng; ứng dụng chỉ hiển thị trích đoạn ngắn và link về bài gốc.

## Scripts

```bash
npm run dev        # chạy web + server
npm run build      # build cả hai
npm test           # unit test server (vitest)
npm run typecheck  # kiểm tra TypeScript
```
