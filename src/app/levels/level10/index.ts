import { TrendingUp, Coins } from "lucide-react";
import { Level } from "../../types/game";

export const level10: Level = {
  id: 10,
  title: "Chung Kết",
  subtitle: "Tổng Kết Tài Khoản — Bước Quyết Định",
  story:
    "Sau chặng đường dài vận hành, xưởng may của bạn đạt được thành tựu lớn. Đây là khoảnh khắc quyết định vận mệnh toàn bộ doanh nghiệp. Bạn sẽ dùng 200 triệu giá trị thặng dư tích lũy để làm gì?",
  infoBox: [
    { label: "Giá trị tổng sản phẩm (G)", value: "500 triệu" },
    { label: "Tư bản bất biến (c)", value: "200 triệu" },
    { label: "Tư bản khả biến (v)", value: "100 triệu" },
    { label: "Giá trị thặng dư tích lũy (m)", value: "200 triệu" },
  ],
  question:
    "Để đưa xưởng vào kỷ nguyên công nghiệp hóa bền vững, bạn chọn:",
  choices: [
    {
      id: "A",
      label: "Thẻ Tái Đầu Tư",
      text: "Trích phần lớn 200 triệu để mua thêm máy móc hiện đại, mở rộng nhà xưởng và thuê thêm nhân công mới.",
      Icon: TrendingUp,
    },
    {
      id: "B",
      label: "Thẻ Ép Lương",
      text: "Giữ tiền để ăn chơi, đồng thời cắt giảm tiền lương (v) của công nhân xuống mức chết đói để tăng lợi nhuận tháng sau.",
      Icon: Coins,
    },
  ],
  correct: "A",
  marxQuote:
    "Chúc mừng Chủ xưởng may tài ba! Bạn đã hiểu trọn vẹn quá trình vận động của tư bản — nguồn gốc của cải thực sự là từ sức lao động, và cách tái đầu tư tích lũy để duy trì nền sản xuất. Xưởng may của bạn sẽ trở thành một tập đoàn dệt may khổng lồ!",
  failQuote:
    "Sai lầm chết người! Ăn chơi và ép lương công nhân đến mức chết đói chỉ phá hủy sức sản xuất của xưởng. Nhà tư bản thực sự phải biết tái đầu tư giá trị thặng dư để tích lũy tư bản, mở rộng sản xuất và tạo ra nhiều giá trị thặng dư hơn trong tương lai!",
};
