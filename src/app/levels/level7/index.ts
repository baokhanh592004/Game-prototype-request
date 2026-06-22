import { Clock } from "lucide-react";
import { Level } from "../../types/game";

export const level7: Level = {
  id: 7,
  title: "Level VII",
  subtitle: "Bóc Tách Ca Làm Việc — Thời Gian Biến Hình",
  story:
    "Đồng hồ điểm ca làm việc: 8 giờ/ngày. Trong 4 giờ đầu, công nhân đã tạo ra giá trị ngang bằng tiền lương 20 triệu (thời gian lao động tất yếu). Nhưng họ vẫn phải làm tiếp 4 giờ còn lại.",
  infoBox: [
    { label: "Tổng ca làm việc", value: "8 giờ/ngày" },
    { label: "Thời gian lao động tất yếu", value: "4 giờ" },
    { label: "Thời gian lao động thặng dư", value: "4 giờ" },
  ],
  question: "Tỷ suất giá trị thặng dư (m') — mức độ bóc lột — là bao nhiêu?",
  choices: [
    {
      id: "A",
      label: "50%",
      text: "m' = 4/8 × 100% = 50%  (chia cho tổng thời gian — sai công thức)",
      Icon: Clock,
    },
    {
      id: "B",
      label: "100%",
      text: "m' = TG thặng dư / TG tất yếu × 100% = 4/4 × 100% = 100%",
      Icon: Clock,
    },
    {
      id: "C",
      label: "200%",
      text: "m' = 8/4 × 100% = 200%  (chia ngược — sai công thức)",
      Icon: Clock,
    },
  ],
  correct: "B",
  marxQuote:
    "Mức bóc lột là 100%! Nghĩa là cứ 1 giờ công nhân làm cho bản thân họ thì họ phải làm không công 1 giờ cho bạn. Công thức đúng: m' = Thời gian LĐ thặng dư ÷ Thời gian LĐ tất yếu × 100%.",
};
