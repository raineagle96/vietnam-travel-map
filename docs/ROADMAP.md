# Lộ trình phát triển

## Giai đoạn 1 – Demo tĩnh ✅ (v0.2, hiện tại)
- Bản đồ 34 tỉnh; tìm theo tỉnh mới / tỉnh cũ / địa danh
- 4 danh mục + ý tưởng tìm kiếm; mở review 1 chạm trên TikTok, Facebook, YouTube, Google Maps, Instagram, Blog, Booking, Airbnb
- Gợi ý biên tập (check-in, đặc sản, khu vực ở)
- Chi phí vận hành: **0đ** (GitHub Pages)

## Giai đoạn 2 – Làm giàu nội dung, vẫn miễn phí
- [ ] Bổ sung gợi ý biên tập: mỗi tỉnh 10+ điểm check-in, kèm mùa đẹp nhất, giờ nên đi
- [ ] Thêm danh mục: Cà phê, Vui chơi, Lễ hội theo mùa
- [ ] Lưu địa điểm yêu thích ngay trên trình duyệt (localStorage, không cần đăng nhập)
- [ ] Gợi ý lịch trình mẫu 2N1Đ / 3N2Đ cho các điểm đến hot

## Giai đoạn 3 – Tự gom review (cần trả phí API)
Lấy lại code từ nhánh `archive/v0.1-api` (đã có sẵn server Node, cache 6 giờ, unit test):

| Nguồn | API | Ghi chú |
|---|---|---|
| Google Maps | Places API (New) | Cần liên kết thẻ; có hạn mức miễn phí hàng tháng |
| YouTube | YouTube Data API v3 | 10.000 đơn vị/ngày miễn phí, cần project Google Cloud |
| TikTok, Facebook, Blog | Brave Search API (`site:tiktok.com ...`) | TikTok/Facebook không có API công khai cho tìm bài theo từ khoá |

Việc cần làm khi bật lại: deploy server (Render/Docker), điền API key, đặt biến `VITE_API_BASE` cho web, giới hạn quota/ngân sách để không bị tính phí ngoài ý muốn.

## Giai đoạn 4 – App di động
- [ ] React Native (Expo) – tái sử dụng `src/data/` (tỉnh, danh mục) và logic tạo link
- [ ] Bản đồ native bằng react-native-svg
- [ ] “Gần tôi”: dùng GPS gợi ý điểm đến xung quanh
- [ ] Mở thẳng app TikTok/Facebook đã cài trên máy thay vì trình duyệt

## Mô hình doanh thu (tham khảo)
- Affiliate đặt phòng (Booking, Agoda, Traveloka)
- Vị trí nổi bật có nhãn “Tài trợ” cho quán/homestay
- Gói Premium: lịch trình cá nhân hoá, không quảng cáo
