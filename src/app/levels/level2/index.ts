import { Store, Package } from "lucide-react";
import { Level } from "../../types/game";

export const level2: Level = {
  id: 2,
  title: "Level II",
  subtitle: "Cạm Bẫy Thị Trường — Bí Mật Ngoài Sạp Buôn",
  story:
    "Trước khi mở xưởng, bạn nảy ra ý định: Hay là mang 1 tỷ này ra chợ sỉ quần áo, mua đi bán lại ăn chênh lệch cho nhanh giàu? Đỡ phải quản lý xưởng cho mệt thân.",
  choices: [
    {
      id: "A",
      label: "Thẻ Đầu Cơ Chợ Đen",
      text: "Mua rẻ của người này, bán đắt cho người kia. Lưu thông mua bán chắc chắn sinh ra tiền lời.",
      Icon: Store,
    },
    {
      id: "B",
      label: "Thẻ Tìm Hàng Hóa Đặc Biệt",
      text: "Nhận ra rằng mua bán ngang giá ở chợ không tự đẻ ra giá trị mới. Phải tìm loại hàng hóa có khả năng tự tạo ra giá trị lớn hơn bản thân nó.",
      Icon: Package,
    },
  ],
  correct: "B",
  marxQuote:
    "Tỉnh táo đấy! Rất nhiều người lầm tưởng mua bán ở chợ tạo ra sự giàu có. Nhưng lưu thông thuần túy chỉ chuyển tiền từ túi người này sang túi người khác mà thôi. Bí mật ở đây là bạn phải mua được một loại hàng hóa đặc biệt: Hàng hóa sức lao động!",
  failQuote:
    "Lưu thông không tự sinh ra giá trị! Bạn có thể lừa được một vài người nhưng tổng giá trị xã hội không tăng lên. Cuối cùng bạn vẫn tay trắng. Hãy tìm loại hàng hóa đặc biệt có thể tự tạo ra giá trị mới!",
};
