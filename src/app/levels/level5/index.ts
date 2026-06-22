import { Calculator } from "lucide-react";
import { Level } from "../../types/game";

export const level5: Level = {
  id: 5,
  title: "Level V",
  subtitle: "Ngày Đầu Vận Hành — Sổ Sách Kế Toán",
  story:
    "Xưởng may chính thức hoạt động! Tháng đầu tiên, công nhân sản xuất được 100 bộ quần áo. Kiểm tra sổ sách và tính toán giá trị thặng dư bạn thu được.",
  infoBox: [
    { label: "Hao mòn máy móc & vải vóc (c)", value: "50 triệu" },
    { label: "Tiền lương công nhân (v)", value: "20 triệu" },
    { label: "Doanh thu bán 100 bộ đồ (G)", value: "100 triệu" },
  ],
  question: "Giá trị thặng dư (m) của xưởng trong tháng này là bao nhiêu?",
  choices: [
    {
      id: "A",
      label: "30 triệu",
      text: "G = c + v + m  →  100 = 50 + 20 + m  →  m = 30 triệu",
      Icon: Calculator,
    },
    {
      id: "B",
      label: "50 triệu",
      text: "Lấy doanh thu trừ chi phí máy móc: 100 – 50 = 50 triệu",
      Icon: Calculator,
    },
    {
      id: "C",
      label: "80 triệu",
      text: "Lấy doanh thu trừ tiền lương: 100 – 20 = 80 triệu",
      Icon: Calculator,
    },
  ],
  correct: "A",
  marxQuote:
    "Nhìn thấy 30 triệu dôi ra đó chứ? Đó chính là phần lao động không công của công nhân bị bạn chiếm giữ. Giá trị thặng dư xuất hiện rồi! Công thức: G = c + v + m → 100 = 50 + 20 + 30.",
};
