/**
 * Dữ liệu biên tập cho 34 đơn vị hành chính cấp tỉnh (theo Nghị quyết 202/2025/QH15, hiệu lực 01/07/2025).
 * - `ma`: mã khớp với thuộc tính `ma` trong file bản đồ public/data/vn-34.topo.json
 * - `destinations`: địa danh du lịch quen thuộc trong tỉnh – người dùng thường tìm theo tên này
 *   (vd "Đà Lạt") chứ không theo tên tỉnh, nên dùng để tạo từ khoá tìm kiếm.
 * - `photoSpots` / `specialties`: gợi ý nổi bật do đội ngũ biên tập (không phải review của người dùng).
 * Thông tin "sáp nhập từ", diện tích, dân số lấy trực tiếp từ file bản đồ.
 */

export type Region = 'north' | 'central' | 'south';

export interface ProvinceInfo {
  ma: string;
  slug: string;
  region: Region;
  destinations: string[];
  photoSpots: string[];
  specialties: string[];
}

export const REGION_LABEL: Record<Region, string> = {
  north: 'Miền Bắc',
  central: 'Miền Trung & Tây Nguyên',
  south: 'Miền Nam',
};

export const PROVINCES: ProvinceInfo[] = [
  // ---------------- MIỀN BẮC ----------------
  {
    ma: '01', slug: 'ha-noi', region: 'north',
    destinations: ['Phố cổ Hà Nội', 'Hồ Tây', 'Sóc Sơn', 'Ba Vì'],
    photoSpots: ['Hồ Hoàn Kiếm – cầu Thê Húc', 'Văn Miếu – Quốc Tử Giám', 'Phố đường tàu', 'Cầu Long Biên', 'Chùa Trấn Quốc', 'Hoàng thành Thăng Long'],
    specialties: ['Phở', 'Bún chả', 'Bún đậu mắm tôm', 'Chả cá Lã Vọng', 'Bánh cuốn Thanh Trì', 'Cà phê trứng'],
  },
  {
    ma: '02', slug: 'bac-ninh', region: 'north',
    destinations: ['Bắc Ninh', 'Bắc Giang', 'Lục Ngạn', 'Từ Sơn'],
    photoSpots: ['Chùa Bút Tháp', 'Chùa Dâu', 'Đền Đô', 'Thiền viện Trúc Lâm Phượng Hoàng', 'Chùa Vĩnh Nghiêm', 'Làng tranh Đông Hồ'],
    specialties: ['Bánh phu thê Đình Bảng', 'Nem Bùi', 'Gà đồi Yên Thế', 'Vải thiều Lục Ngạn', 'Bánh đa Kế'],
  },
  {
    ma: '03', slug: 'quang-ninh', region: 'north',
    destinations: ['Hạ Long', 'Cô Tô', 'Quan Lạn', 'Yên Tử', 'Móng Cái', 'Bình Liêu'],
    photoSpots: ['Vịnh Hạ Long', 'Đảo Ti Tốp', 'Chùa Đồng Yên Tử', 'Đảo Cô Tô', 'Sống lưng khủng long Bình Liêu', 'Bãi Trà Cổ'],
    specialties: ['Chả mực Hạ Long', 'Sá sùng', 'Bánh cuốn chả mực', 'Ngán', 'Sam biển'],
  },
  {
    ma: '04', slug: 'hai-phong', region: 'north',
    destinations: ['Hải Phòng', 'Cát Bà', 'Đồ Sơn', 'Hải Dương', 'Côn Sơn – Kiếp Bạc'],
    photoSpots: ['Vịnh Lan Hạ', 'Đảo Cát Bà', 'Nhà hát lớn Hải Phòng', 'Đồi Rồng Đồ Sơn', 'Côn Sơn – Kiếp Bạc', 'Đảo cò Chi Lăng Nam'],
    specialties: ['Bánh đa cua', 'Bánh mì cay', 'Nem cua bể', 'Bánh đậu xanh Hải Dương', 'Bánh gai Ninh Giang'],
  },
  {
    ma: '05', slug: 'hung-yen', region: 'north',
    destinations: ['Phố Hiến', 'Thái Bình', 'Biển Đồng Châu'],
    photoSpots: ['Phố Hiến', 'Văn Miếu Xích Đằng', 'Chùa Keo', 'Biển Đồng Châu', 'Đền Trần Thái Bình'],
    specialties: ['Nhãn lồng Hưng Yên', 'Tương Bần', 'Bánh cáy Thái Bình', 'Canh cá Quỳnh Côi', 'Gà Đông Tảo'],
  },
  {
    ma: '06', slug: 'ninh-binh', region: 'north',
    destinations: ['Tràng An', 'Tam Cốc', 'Bái Đính', 'Nam Định', 'Hà Nam', 'Tam Chúc'],
    photoSpots: ['Tràng An', 'Hang Múa', 'Tam Cốc – Bích Động', 'Chùa Bái Đính', 'Nhà thờ đổ Hải Lý', 'Chùa Tam Chúc'],
    specialties: ['Cơm cháy', 'Dê núi', 'Phở bò Nam Định', 'Bánh cuốn làng Kênh', 'Bánh cuốn chả Phủ Lý'],
  },
  {
    ma: '07', slug: 'cao-bang', region: 'north',
    destinations: ['Thác Bản Giốc', 'Pác Bó', 'Trùng Khánh'],
    photoSpots: ['Thác Bản Giốc', 'Động Ngườm Ngao', 'Pác Bó – suối Lê Nin', 'Hồ Thang Hen', 'Đèo Mã Phục', 'Núi Mắt Thần'],
    specialties: ['Bánh cuốn canh', 'Vịt quay 7 vị', 'Hạt dẻ Trùng Khánh', 'Phở chua', 'Bánh áp chao'],
  },
  {
    ma: '08', slug: 'tuyen-quang', region: 'north',
    destinations: ['Hà Giang', 'Đồng Văn', 'Mèo Vạc', 'Na Hang', 'Tân Trào'],
    photoSpots: ['Đèo Mã Pì Lèng', 'Sông Nho Quế', 'Cột cờ Lũng Cú', 'Dinh thự họ Vương', 'Hồ Na Hang', 'Khu di tích Tân Trào'],
    specialties: ['Thắng cố', 'Cháo ấu tẩu', 'Bánh cuốn trứng Hà Giang', 'Cam sành Hàm Yên', 'Bánh tam giác mạch'],
  },
  {
    ma: '09', slug: 'lao-cai', region: 'north',
    destinations: ['Sa Pa', 'Fansipan', 'Bắc Hà', 'Mù Cang Chải', 'Yên Bái', 'Tú Lệ'],
    photoSpots: ['Đỉnh Fansipan', 'Ruộng bậc thang Mù Cang Chải', 'Bản Cát Cát', 'Nhà thờ đá Sa Pa', 'Đèo Ô Quy Hồ', 'Đèo Khau Phạ'],
    specialties: ['Lẩu cá hồi', 'Thắng cố', 'Xôi ngũ sắc', 'Cốm Tú Lệ', 'Lợn cắp nách'],
  },
  {
    ma: '10', slug: 'thai-nguyen', region: 'north',
    destinations: ['Thái Nguyên', 'Hồ Núi Cốc', 'Hồ Ba Bể', 'Bắc Kạn'],
    photoSpots: ['Hồ Núi Cốc', 'Đồi chè Tân Cương', 'Hồ Ba Bể', 'Thác Đầu Đẳng', 'ATK Định Hóa'],
    specialties: ['Chè Tân Cương', 'Bánh chưng Bờ Đậu', 'Bánh coóc mò', 'Miến dong Na Rì'],
  },
  {
    ma: '11', slug: 'lang-son', region: 'north',
    destinations: ['Lạng Sơn', 'Mẫu Sơn', 'Bắc Sơn', 'Hữu Lũng'],
    photoSpots: ['Núi Mẫu Sơn', 'Thung lũng Bắc Sơn', 'Động Tam Thanh', 'Chợ Đông Kinh', 'Ải Chi Lăng'],
    specialties: ['Vịt quay lá mắc mật', 'Phở chua', 'Khâu nhục', 'Bánh cuốn trứng'],
  },
  {
    ma: '12', slug: 'phu-tho', region: 'north',
    destinations: ['Đền Hùng', 'Tam Đảo', 'Vĩnh Phúc', 'Hòa Bình', 'Mai Châu'],
    photoSpots: ['Đền Hùng', 'Thị trấn Tam Đảo', 'Thung lũng Mai Châu', 'Hồ Đại Lải', 'Đồi chè Long Cốc', 'Hồ Hòa Bình'],
    specialties: ['Bánh tai', 'Thịt chua Thanh Sơn', 'Cá thính Lâm Thao', 'Cơm lam'],
  },
  {
    ma: '13', slug: 'dien-bien', region: 'north',
    destinations: ['Điện Biên Phủ', 'Mường Phăng', 'A Pa Chải'],
    photoSpots: ['Đồi A1', 'Hầm De Castries', 'Tượng đài Chiến thắng Điện Biên Phủ', 'Cánh đồng Mường Thanh', 'Đèo Pha Đin', 'Cột mốc A Pa Chải'],
    specialties: ['Gạo Điện Biên', 'Xôi nếp nương', 'Pa pỉnh tộp', 'Thịt trâu gác bếp', 'Nậm pịa'],
  },
  {
    ma: '14', slug: 'lai-chau', region: 'north',
    destinations: ['Sìn Hồ', 'Tam Đường', 'Tân Uyên'],
    photoSpots: ['Cầu kính Rồng Mây', 'Đỉnh Pu Ta Leng', 'Cao nguyên Sìn Hồ', 'Đồi chè Tân Uyên', 'Động Pusamcap'],
    specialties: ['Cá suối nướng', 'Thịt lợn gác bếp', 'Pa pỉnh tộp', 'Chè Tân Uyên'],
  },
  {
    ma: '15', slug: 'son-la', region: 'north',
    destinations: ['Mộc Châu', 'Tà Xùa', 'Bắc Yên', 'Quỳnh Nhai'],
    photoSpots: ['Đồi chè trái tim Mộc Châu', 'Sống lưng khủng long Tà Xùa', 'Thác Dải Yếm', 'Rừng thông Bản Áng', 'Đồi mận Nà Ka', 'Lòng hồ Quỳnh Nhai'],
    specialties: ['Bê chao Mộc Châu', 'Cá suối nướng', 'Sữa Mộc Châu', 'Nậm pịa', 'Mận hậu'],
  },

  // ---------------- MIỀN TRUNG & TÂY NGUYÊN ----------------
  {
    ma: '16', slug: 'thanh-hoa', region: 'central',
    destinations: ['Sầm Sơn', 'Pù Luông', 'Hải Tiến', 'Thành nhà Hồ'],
    photoSpots: ['Biển Sầm Sơn', 'Ruộng bậc thang Pù Luông', 'Thành nhà Hồ', 'Suối cá thần Cẩm Lương', 'Đảo Hòn Mê', 'Biển Hải Tiến'],
    specialties: ['Nem chua Thanh Hóa', 'Bánh gai Tứ Trụ', 'Chả tôm', 'Bánh răng bừa', 'Gỏi cá nhệch'],
  },
  {
    ma: '17', slug: 'nghe-an', region: 'central',
    destinations: ['Vinh', 'Cửa Lò', 'Kim Liên', 'Pù Mát'],
    photoSpots: ['Biển Cửa Lò', 'Làng Sen – Kim Liên', 'Vườn quốc gia Pù Mát', 'Đảo chè Thanh Chương', 'Đền Cuông'],
    specialties: ['Súp lươn', 'Cháo lươn', 'Cam Vinh', 'Tương Nam Đàn', 'Nhút Thanh Chương'],
  },
  {
    ma: '18', slug: 'ha-tinh', region: 'central',
    destinations: ['Thiên Cầm', 'Hồng Lĩnh', 'Vũng Áng'],
    photoSpots: ['Biển Thiên Cầm', 'Ngã ba Đồng Lộc', 'Chùa Hương Tích', 'Khu lưu niệm Nguyễn Du', 'Hồ Kẻ Gỗ'],
    specialties: ['Kẹo cu đơ', 'Bưởi Phúc Trạch', 'Ram bánh mướt', 'Mực nhảy Vũng Áng'],
  },
  {
    ma: '19', slug: 'quang-tri', region: 'central',
    destinations: ['Phong Nha – Kẻ Bàng', 'Đồng Hới', 'Cửa Tùng', 'Thành cổ Quảng Trị'],
    photoSpots: ['Động Phong Nha', 'Động Thiên Đường', 'Biển Nhật Lệ', 'Thành cổ Quảng Trị', 'Cầu Hiền Lương', 'Địa đạo Vịnh Mốc'],
    specialties: ['Cháo canh', 'Bánh bột lọc', 'Khoai deo', 'Bánh ướt thịt heo', 'Bánh khoái'],
  },
  {
    ma: '20', slug: 'hue', region: 'central',
    destinations: ['Đại Nội Huế', 'Lăng Cô', 'Phá Tam Giang', 'Bạch Mã'],
    photoSpots: ['Đại Nội Huế', 'Lăng Khải Định', 'Chùa Thiên Mụ', 'Cầu Trường Tiền', 'Đầm Lập An', 'Phá Tam Giang'],
    specialties: ['Bún bò Huế', 'Cơm hến', 'Bánh bèo – nậm – lọc', 'Chè Huế', 'Bánh khoái'],
  },
  {
    ma: '21', slug: 'da-nang', region: 'central',
    destinations: ['Đà Nẵng', 'Hội An', 'Bà Nà', 'Sơn Trà', 'Cù Lao Chàm', 'Tam Kỳ'],
    photoSpots: ['Cầu Vàng Bà Nà', 'Cầu Rồng', 'Bán đảo Sơn Trà', 'Phố cổ Hội An', 'Ngũ Hành Sơn', 'Thánh địa Mỹ Sơn'],
    specialties: ['Mì Quảng', 'Bánh tráng cuốn thịt heo', 'Cao lầu', 'Bún chả cá', 'Cơm gà Hội An'],
  },
  {
    ma: '22', slug: 'quang-ngai', region: 'central',
    destinations: ['Lý Sơn', 'Kon Tum', 'Măng Đen', 'Sa Huỳnh'],
    photoSpots: ['Cổng Tò Vò – Lý Sơn', 'Rừng thông Măng Đen', 'Nhà thờ gỗ Kon Tum', 'Biển Sa Huỳnh', 'Thác Pa Sỹ', 'Cầu treo Kon Klor'],
    specialties: ['Cá bống sông Trà', 'Don', 'Tỏi Lý Sơn', 'Gỏi lá Kon Tum', 'Mạch nha'],
  },
  {
    ma: '23', slug: 'khanh-hoa', region: 'central',
    destinations: ['Nha Trang', 'Cam Ranh', 'Bình Ba', 'Phan Rang', 'Vĩnh Hy'],
    photoSpots: ['Tháp Bà Ponagar', 'Hòn Mun', 'Vịnh Vĩnh Hy', 'Đồi cát Nam Cương', 'Tháp Po Klong Garai', 'Đảo Bình Ba'],
    specialties: ['Bún chả cá Nha Trang', 'Nem nướng Ninh Hòa', 'Bánh căn', 'Yến sào', 'Thịt cừu Ninh Thuận'],
  },
  {
    ma: '24', slug: 'gia-lai', region: 'central',
    destinations: ['Pleiku', 'Quy Nhơn', 'Kỳ Co – Eo Gió', 'Biển Hồ'],
    photoSpots: ['Kỳ Co', 'Eo Gió', "Biển Hồ T'Nưng", 'Núi lửa Chư Đăng Ya', 'Tháp Đôi', 'Ghềnh Ráng Tiên Sa'],
    specialties: ['Phở khô Gia Lai', 'Bánh xèo tôm nhảy', 'Bún chả cá Quy Nhơn', 'Bánh hỏi cháo lòng', 'Nem chợ Huyện'],
  },
  {
    ma: '25', slug: 'dak-lak', region: 'central',
    destinations: ['Buôn Ma Thuột', 'Tuy Hòa', 'Hồ Lắk', 'Gành Đá Đĩa'],
    photoSpots: ['Gành Đá Đĩa', 'Mũi Điện', 'Tháp Nhạn', 'Hồ Lắk', 'Thác Dray Nur', 'Bảo tàng Thế giới Cà phê'],
    specialties: ['Cà phê Buôn Ma Thuột', 'Bún đỏ', 'Cơm lam gà nướng', 'Cá ngừ đại dương', 'Mắt cá ngừ'],
  },
  {
    ma: '26', slug: 'lam-dong', region: 'central',
    destinations: ['Đà Lạt', 'Mũi Né', 'Phan Thiết', 'Tà Đùng', 'Đảo Phú Quý', 'Bảo Lộc'],
    photoSpots: ['Hồ Xuân Hương', 'Đồi chè Cầu Đất', 'Đồi cát bay Mũi Né', 'Hồ Tà Đùng', 'Thác Datanla', 'Ga Đà Lạt'],
    specialties: ['Lẩu gà lá é', 'Bánh tráng nướng', 'Bánh căn', 'Nem nướng', 'Sữa đậu nành Đà Lạt'],
  },

  // ---------------- MIỀN NAM ----------------
  {
    ma: '27', slug: 'tay-ninh', region: 'south',
    destinations: ['Núi Bà Đen', 'Tòa Thánh Tây Ninh', 'Long An', 'Tân Lập'],
    photoSpots: ['Núi Bà Đen', 'Tòa Thánh Tây Ninh', 'Hồ Dầu Tiếng', 'Làng nổi Tân Lập', 'Ma Thiên Lãnh'],
    specialties: ['Bánh tráng phơi sương', 'Bánh canh Trảng Bàng', 'Muối tôm Tây Ninh', 'Thanh long Long An'],
  },
  {
    ma: '28', slug: 'dong-nai', region: 'south',
    destinations: ['Biên Hòa', 'Cát Tiên', 'Bình Phước', 'Hồ Trị An'],
    photoSpots: ['Vườn quốc gia Cát Tiên', 'Thác Giang Điền', 'Văn Miếu Trấn Biên', 'Núi Bà Rá', 'Hồ Trị An', 'Trảng cỏ Bù Lạch'],
    specialties: ['Bưởi Tân Triều', 'Hạt điều Bình Phước', 'Chôm chôm Long Khánh'],
  },
  {
    ma: '79', slug: 'tp-ho-chi-minh', region: 'south',
    destinations: ['Sài Gòn', 'Vũng Tàu', 'Côn Đảo', 'Hồ Tràm', 'Cần Giờ', 'Thủ Dầu Một'],
    photoSpots: ['Nhà thờ Đức Bà', 'Bưu điện Thành phố', 'Phố đi bộ Nguyễn Huệ', 'Landmark 81', 'Tượng Chúa Kitô Vũng Tàu', 'Côn Đảo'],
    specialties: ['Cơm tấm', 'Hủ tiếu Nam Vang', 'Bánh mì', 'Bánh khọt Vũng Tàu', 'Bò bía'],
  },
  {
    ma: '30', slug: 'vinh-long', region: 'south',
    destinations: ['Vĩnh Long', 'Bến Tre', 'Trà Vinh', 'Cù lao An Bình'],
    photoSpots: ['Cù lao An Bình', 'Ao Bà Om', 'Cồn Phụng', 'Chùa Âng', 'Lò gạch Mang Thít', 'Văn Thánh Miếu Vĩnh Long'],
    specialties: ['Kẹo dừa Bến Tre', 'Bún nước lèo Trà Vinh', 'Cá tai tượng chiên xù', 'Bánh tét Trà Cuôn', 'Bưởi Năm Roi'],
  },
  {
    ma: '31', slug: 'dong-thap', region: 'south',
    destinations: ['Sa Đéc', 'Tràm Chim', 'Cao Lãnh', 'Mỹ Tho', 'Cái Bè'],
    photoSpots: ['Làng hoa Sa Đéc', 'Nhà cổ Huỳnh Thủy Lê', 'Vườn quốc gia Tràm Chim', 'Khu di tích Gò Tháp', 'Chùa Vĩnh Tràng', 'Cồn Thới Sơn'],
    specialties: ['Hủ tiếu Mỹ Tho', 'Hủ tiếu Sa Đéc', 'Cá lóc nướng trui', 'Sen Đồng Tháp', 'Bánh xèo'],
  },
  {
    ma: '32', slug: 'an-giang', region: 'south',
    destinations: ['Phú Quốc', 'Châu Đốc', 'Hà Tiên', 'Rạch Giá', 'Nam Du'],
    photoSpots: ['Rừng tràm Trà Sư', 'Miếu Bà Chúa Xứ Núi Sam', 'Hồ Tà Pạ', 'Cầu Hôn Phú Quốc', 'Bãi Sao', 'Quần đảo Nam Du'],
    specialties: ['Bún cá Châu Đốc', 'Mắm Châu Đốc', 'Gỏi cá trích Phú Quốc', 'Bún kèn', 'Bánh bò thốt nốt'],
  },
  {
    ma: '33', slug: 'can-tho', region: 'south',
    destinations: ['Cần Thơ', 'Cái Răng', 'Sóc Trăng', 'Hậu Giang'],
    photoSpots: ['Chợ nổi Cái Răng', 'Bến Ninh Kiều', 'Nhà cổ Bình Thủy', 'Chùa Dơi', 'Chùa Chén Kiểu', 'Chợ nổi Ngã Bảy'],
    specialties: ['Bánh cống', 'Bún nước lèo Sóc Trăng', 'Bánh pía', 'Lẩu mắm', 'Hủ tiếu'],
  },
  {
    ma: '34', slug: 'ca-mau', region: 'south',
    destinations: ['Mũi Cà Mau', 'Đất Mũi', 'Bạc Liêu', 'U Minh Hạ'],
    photoSpots: ['Mũi Cà Mau', 'Cột mốc tọa độ GPS 0001', 'Cánh đồng điện gió Bạc Liêu', 'Nhà Công tử Bạc Liêu', 'Vườn quốc gia U Minh Hạ', 'Hòn Đá Bạc'],
    specialties: ['Cua Cà Mau', 'Ba khía', 'Bún bò cay Bạc Liêu', 'Lẩu mắm U Minh', 'Bánh xèo'],
  },
];

export const PROVINCE_BY_MA = new Map(PROVINCES.map((p) => [p.ma, p]));
export const PROVINCE_BY_SLUG = new Map(PROVINCES.map((p) => [p.slug, p]));

/** Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}
