# 🧭 Đi Đâu Đây – Bản đồ du lịch Việt Nam

> Bấm vào một tỉnh trên bản đồ → mở ngay review **địa điểm chụp ảnh, quán ăn, khách sạn, homestay** trên TikTok, Facebook, YouTube, Google Maps, Instagram, blog du lịch – từ **một chỗ**, đúng từ khoá.

![Ảnh chụp màn hình](docs/screenshot.png)

**Demo:** https://raineagle96.github.io/vietnam-travel-map/

**Bản demo 100% tĩnh:** không có server, không dùng API trả phí, không cần API key hay thẻ thanh toán. Web chạy miễn phí trên GitHub Pages.

## Vấn đề

Khi đi du lịch tới một nơi lạ, người dùng phải tự mở TikTok, Facebook, YouTube, Google Maps… và gõ đi gõ lại cùng một từ khoá. Thông tin **rời rạc, mất thời gian**. Nhiều người còn chưa quen tên tỉnh mới sau sáp nhập (vd Đà Lạt, Mũi Né nay đều thuộc **Lâm Đồng**).

## Tính năng

| Tính năng | Mô tả |
|---|---|
| 🗺️ Bản đồ 34 tỉnh, thành | Địa giới mới theo Nghị quyết 202/2025/QH15 (từ 01/07/2025), có Hoàng Sa, Trường Sa. Rê chuột xem tỉnh gồm những tỉnh cũ nào; bấm để phóng tới tỉnh đó. |
| 🔁 Chuyển 34 ↔ 63 tỉnh | Nút radio chuyển giữa bản đồ **34 tỉnh, thành mới** và **63 tỉnh, thành cũ** (trước 07/2025), có hiệu ứng trượt ngang. Ở bản đồ cũ, mỗi tỉnh ghi rõ “nay thuộc” tỉnh nào và bấm được để sang tỉnh mới. |
| 🧊 Tỉnh nổi 3D | Tỉnh được chọn nổi lên thành khối 3D, có bóng đổ và bập bềnh nhẹ. |
| 🔎 Tìm thông minh | Gõ tên tỉnh mới, **tên tỉnh cũ** (“Bình Thuận” → Lâm Đồng) hoặc **địa danh** (“Phú Quốc” → An Giang), không cần dấu. |
| 📍 Chọn nơi trong tỉnh | Mỗi tỉnh có các điểm đến quen thuộc (Đà Lạt, Mũi Né, Tà Đùng…) để từ khoá sát nhu cầu. |
| 🗂️ 4 danh mục | 📸 Địa điểm chụp ảnh · 🍜 Quán ăn · 🏨 Khách sạn · 🏡 Homestay |
| 💡 Ý tưởng tìm kiếm | Thu hẹp từ khoá theo nhu cầu: “ăn vặt”, “săn mây”, “view biển”, “cho nhóm đông”… |
| ⚡ Mở review 1 chạm | TikTok, Facebook, YouTube, Google Maps, Instagram, Blog; thêm Booking, Airbnb cho chỗ ở. |
| ✨ Gợi ý biên tập | Điểm check-in nổi tiếng, đặc sản, khu vực nên tìm chỗ ở – mỗi mục có link TikTok / Facebook / Bản đồ. |
| 🔗 Link chia sẻ | URL lưu trạng thái: `?tinh=lam-dong&noi=Đà Lạt&muc=food`, bản đồ cũ: `?bando=63&tinh=binh-thuan` |
| 📱 Responsive | Dùng tốt trên điện thoại. |

## Cách hoạt động

```mermaid
flowchart LR
  U[Người dùng] --> M[Bản đồ 34 tỉnh]
  M --> P[Chọn tỉnh → nơi → danh mục → ý tưởng]
  P --> Q["Ghép từ khoá<br/>vd: quán ăn ngon ăn vặt Đà Lạt"]
  Q --> L[Link tìm kiếm của TikTok, Facebook,<br/>YouTube, Google Maps, Instagram, Blog]
  P --> E[Gợi ý biên tập trong data/provinces.ts]
```

Thay vì gọi API (phải trả phí và liên kết thẻ), web **tạo sẵn link tìm kiếm** đúng từ khoá cho từng nền tảng. Bấm vào là người dùng thấy kết quả mới nhất ngay trên TikTok, Facebook…

## Cấu trúc

```
vietnam-travel-map/
├── public/data/vn-34.topo.json    # Ranh giới 34 tỉnh mới (TopoJSON, ~120KB)
├── public/data/vn-63.topo.json    # Ranh giới 63 tỉnh cũ (TopoJSON, ~60KB, tải khi cần)
├── src/
│   ├── components/
│   │   ├── VietnamMap.tsx         # Bản đồ SVG (d3-geo), zoom, hover, chọn tỉnh
│   │   └── ProvincePanel.tsx      # Thông tin tỉnh, danh mục, link review, gợi ý
│   ├── data/
│   │   ├── provinces.ts           # Địa danh, điểm check-in, đặc sản 34 tỉnh  ← sửa nội dung ở đây
│   │   ├── oldProvinces.ts        # Địa danh theo 63 tỉnh cũ
│   │   ├── geo.ts                 # Kiểu dữ liệu bản đồ
│   │   └── categories.ts          # 4 danh mục + từ khoá + ý tưởng tìm kiếm
│   ├── lib/deeplinks.ts           # Tạo link tìm kiếm cho từng nền tảng
│   └── App.tsx                    # Thanh tìm kiếm, trạng thái URL, bố cục
└── .github/workflows/             # CI + tự deploy GitHub Pages
```

## Chạy trên máy

Yêu cầu Node.js ≥ 20.

```bash
git clone https://github.com/raineagle96/vietnam-travel-map.git
cd vietnam-travel-map
npm install
npm run dev        # mở http://localhost:5173
```

## Deploy (miễn phí)

1. Repo → **Settings → Pages → Source: GitHub Actions**
2. Mỗi lần push lên `main` sẽ tự build và cập nhật trang demo.

## Cập nhật nội dung

- **Thêm điểm check-in / đặc sản / địa danh:** sửa `src/data/provinces.ts`, tìm theo `slug` của tỉnh (vd `lam-dong`).
- **Thêm ý tưởng tìm kiếm:** sửa mảng `ideas` trong `src/data/categories.ts`.
- **Thêm nền tảng mới:** thêm 1 dòng trong `src/lib/deeplinks.ts`.

## Phiên bản có API (lưu để dùng sau)

Bản tự gom review qua Google Places, YouTube Data API và Brave Search (có server Node, cache) được lưu ở nhánh [`archive/v0.1-api`](https://github.com/raineagle96/vietnam-travel-map/tree/archive/v0.1-api). Khi nào sẵn sàng trả phí thì lấy lại từ nhánh này – xem [docs/ROADMAP.md](docs/ROADMAP.md).

## Nguồn dữ liệu & ghi công

- Ranh giới 34 tỉnh mới và 63 tỉnh cũ (kèm Hoàng Sa, Trường Sa): [nguyenduy1133/Free-GIS-Data](https://github.com/nguyenduy1133/Free-GIS-Data) (rút gọn bằng mapshaper; đã sửa 1 bản ghi bị gán nhầm tên – Đồng Tháp; gộp Hoàng Sa vào Đà Nẵng, Trường Sa vào Khánh Hòa ở bản đồ cũ).
- Gợi ý điểm check-in, đặc sản: biên tập thủ công, nên rà soát và bổ sung định kỳ.
- Nội dung review thuộc về tác giả trên từng nền tảng; web chỉ dẫn link tới trang tìm kiếm của nền tảng đó.
