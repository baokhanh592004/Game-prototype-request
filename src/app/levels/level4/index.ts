import { ShoppingBag, Scale } from "lucide-react";
import { Level } from "../../types/game";

export const level4: Level = {
  id: 4,
  title: "Level IV",
  subtitle: "Ký Kết Hợp Đồng — Định Giá Tiền Lương",
  story:
    "Bạn chuẩn bị ký hợp đồng lao động. Mức lương tối thiểu phải trả hàng tháng cho một người thợ may là bao nhiêu? Quy luật kinh tế nào quyết định điều này?",
  choices: [
    {
      id: "A",
      label: "Thẻ Tùy Ý",
      text: "Trả dựa trên sự hào phóng ngẫu hứng, thích bao nhiêu trả bấy nhiêu — không có quy tắc cố định.",
      Icon: ShoppingBag,
    },
    {
      id: "B",
      label: "Thẻ Quy Luật Giá Trị",
      text: "Tính toán tổng chi phí tư liệu sinh hoạt (thức ăn, quần áo, tiền nhà) để nuôi sống công nhân, chi phí đào tạo nghề và nuôi sống gia đình họ.",
      Icon: Scale,
    },
  ],
  correct: "B",
  marxQuote:
    "Rất khoa học! Giá trị của hàng hóa sức lao động cũng giống như mọi hàng hóa khác — được đo bằng thời gian lao động xã hội cần thiết để sản xuất và tái sản xuất ra nó. Tức là chi phí nuôi sống bản thân và gia đình người công nhân.",
  failQuote:
    "Kinh doanh không phải là làm từ thiện hay ngẫu hứng! Trả lương quá cao bạn sẽ lỗ, trả quá thấp họ sẽ chết đói và không ai làm cho bạn. Giá trị sức lao động có quy luật riêng của nó — không thể tùy tiện!",
};
