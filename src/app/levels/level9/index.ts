import { Building2, TrendingUp, Star } from "lucide-react";
import { Level } from "../../types/game";

export const level9: Level = {
  id: 9,
  title: "Level IX",
  subtitle: "Đột Phá Độc Quyền — Giá Trị Siêu Ngạch",
  story:
    "Bạn âm thầm chi tiền mua một loại máy cắt vải tự động tiên tiến nhất châu Âu mà chưa xưởng nào có. Trước đây 1 chiếc áo mất 2 giờ sản xuất — nay xưởng bạn chỉ mất 1 giờ. Toàn thị trường vẫn mất 2 giờ. Bạn bán theo giá thị trường nhưng chi phí thấp hơn hẳn.",
  question:
    "Phần lợi nhuận vượt trội đặc biệt mà xưởng thu về trước khi đối thủ kịp bắt chước gọi là gì?",
  choices: [
    {
      id: "A",
      label: "GTTD Tuyệt đối",
      text: "Giá trị thặng dư Tuyệt đối — kéo dài ngày lao động",
      Icon: Building2,
    },
    {
      id: "B",
      label: "GTTD Tương đối",
      text: "Giá trị thặng dư Tương đối — tăng năng suất toàn ngành",
      Icon: TrendingUp,
    },
    {
      id: "C",
      label: "GTTD Siêu ngạch",
      text: "Giá trị thặng dư Siêu ngạch — lợi thế công nghệ riêng biệt trước khi đối thủ bắt kịp",
      Icon: Star,
    },
  ],
  correct: "C",
  marxQuote:
    "Tuyệt vời! Giá trị thặng dư siêu ngạch là hình thái biến tướng của giá trị thặng dư tương đối. Nó là động lực mạnh mẽ nhất thúc đẩy các nhà tư bản không ngừng cải tiến kỹ thuật, làm cho lực lượng sản xuất xã hội phát triển vượt bậc!",
  failQuote:
    "Phần lợi nhuận trội hơn do năng suất cá biệt của xưởng cao hơn năng suất xã hội bình quân — trước khi đối thủ kịp bắt chước — không được gọi đơn thuần là tuyệt đối hay tương đối. Đây là Giá trị thặng dư SIÊU NGẠCH, hình thái cao nhất của tương đối!",
};
