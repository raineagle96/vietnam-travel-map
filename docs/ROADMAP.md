# Lộ trình phát triển

## Giai đoạn 1 – MVP web ✅ (v0.1)
- Bản đồ 34 tỉnh, tìm theo tỉnh mới / tỉnh cũ / địa danh
- 4 danh mục, gom dữ liệu Google Maps + YouTube + TikTok/Facebook/blog (qua Brave Search)
- Chế độ demo, deploy GitHub Pages + Render

## Giai đoạn 2 – Làm giàu dữ liệu
- [ ] Bản đồ chi tiết trong tỉnh (Leaflet/MapLibre) hiển thị marker các địa điểm Google Maps
- [ ] Lọc nâng cao: giá, điểm đánh giá ≥ 4.0, đang mở cửa, khoảng cách
- [ ] Thêm danh mục: Cà phê, Vui chơi, Lịch trình gợi ý
- [ ] Gom các bài nhắc đến **cùng một địa điểm** (Google Maps + TikTok + blog) thành 1 thẻ
- [ ] Dùng AI tóm tắt nhanh “ưu/nhược điểm” từ nhiều review (có trích nguồn)
- [ ] Cache Redis, job làm mới dữ liệu định kỳ cho các địa danh hot

## Giai đoạn 3 – Cộng đồng
- [ ] Đăng nhập (Google/Zalo), lưu địa điểm yêu thích, tạo lịch trình
- [ ] Người dùng đóng góp review, ảnh; kiểm duyệt nội dung
- [ ] Trang quản trị cập nhật dữ liệu biên tập (điểm check-in, đặc sản)

## Giai đoạn 4 – App di động
- [ ] React Native (Expo) – tái sử dụng `shared/` (types, danh mục) và toàn bộ API server
- [ ] Bản đồ native (react-native-svg cho bản đồ tỉnh, MapLibre cho bản đồ chi tiết)
- [ ] “Gần tôi”: dùng GPS gợi ý quán ăn/điểm chụp ảnh xung quanh
- [ ] Lưu offline lịch trình, thông báo sự kiện/lễ hội theo mùa

## Mô hình doanh thu (tham khảo)
- Affiliate đặt phòng (Booking, Agoda, Traveloka)
- Vị trí nổi bật có gắn nhãn “Tài trợ” cho quán/homestay
- Gói Premium: lịch trình AI cá nhân hoá, không quảng cáo
