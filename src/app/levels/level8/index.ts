import { Zap } from "lucide-react";
import { Level } from "../../types/game";

export const level8: Level = {
  id: 8,
  title: "Level VIII",
  subtitle: "Cuộc Đua Sống Còn — Chọn Phương Pháp Tăng Tốc",
  story:
    "Các xưởng đối thủ cạnh tranh khéo liệt. Trên bàn làm việc xuất hiện 2 phương án:\n\nPhương án 1: Giữ công nghệ cũ, ép công nhân tăng từ 8 lên 10 giờ/ngày.\n\nPhương án 2: Đầu tư máy may điện, rút ngắn thời gian lao động tất yếu từ 4 giờ xuống 3 giờ (ca vẫn giữ 8 giờ).",
  question: "Hãy xác định bản chất kinh tế của 2 phương án này:",
  choices: [
    {
      id: "A",
      label: "PA1 = Tương đối / PA2 = Tuyệt đối",
      text: "Phương án 1 tạo ra Giá trị thặng dư Tương đối; Phương án 2 tạo ra Giá trị thặng dư Tuyệt đối.",
      Icon: Zap,
    },
    {
      id: "B",
      label: "PA1 = Tuyệt đối / PA2 = Tương đối",
      text: "Phương án 1 tạo ra Giá trị thặng dư Tuyệt đối; Phương án 2 tạo ra Giá trị thặng dư Tương đối.",
      Icon: Zap,
    },
  ],
  correct: "B",
  marxQuote:
    "Chính xác! Ép giờ làm là phương pháp cổ điển — Giá trị thặng dư Tuyệt đối (kéo dài ngày lao động). Dùng công nghệ rút ngắn thời gian tất yếu là phương pháp hiện đại — Giá trị thặng dư Tương đối. Hãy cẩn thận, ép giờ quá mức công nhân sẽ đình công đấy!",
  failQuote:
    "Bạn đã nhầm lẫn các khái niệm cơ bản nhất! Phương án ép thêm giờ làm vật lý (PA1) gọi là Tuyệt đối — tăng tổng thời gian lao động. Phương án dùng công nghệ rút ngắn thời gian tất yếu (PA2) gọi là Tương đối — không cần thêm giờ mà vẫn tăng thặng dư!",
};
