import { ShoppingBag, Factory, Vault } from "lucide-react";
import { Level } from "../../types/game";

export const level1: Level = {
  id: 1,
  title: "Level I",
  subtitle: "Khởi Nghiệp — Tiền Biến Thành Tư Bản",
  story:
    "Thế kỷ XIX. Làn sóng công nghiệp đang bùng nổ khắp châu Âu. Bạn tích lũy được 1 tỷ đồng và đứng trước ngã rẽ lớn nhất trong cuộc đời. Đây là bước đầu tiên trong hành trình làm giàu — bạn sẽ làm gì với số tiền này?",
  choices: [
    {
      id: "A",
      label: "Thẻ Tiêu Dùng",
      text: "Mua một căn biệt thự hạng sang và xe ngựa đắt tiền để tận hưởng thành quả tích lũy.",
      Icon: ShoppingBag,
    },
    {
      id: "B",
      label: "Thẻ Sản Xuất",
      text: "Thuê mặt bằng, mua máy may, vải vóc và thuê thợ may để mở xưởng sản xuất.",
      Icon: Factory,
    },
    {
      id: "C",
      label: "Thẻ Tích Trữ",
      text: "Đem toàn bộ 1 tỷ đồng cất vào két sắt an toàn ở tầng hầm, chờ thời cơ.",
      Icon: Vault,
    },
  ],
  correct: "B",
  marxQuote:
    "Chính xác! Nếu chọn A, tiền sẽ biến mất vào tiêu dùng. Nếu chọn C, tiền chỉ nằm chết một chỗ. Tiền chỉ thực sự biến thành Tư bản khi nó được ném vào quá trình sản xuất với mục đích mang về một lượng tiền lớn hơn. Chúng ta bắt đầu vòng quay: T — H — T'!",
  failQuote:
    "Sai lầm! Hành động này không tạo ra lợi nhuận — tiền của bạn sẽ sớm cạn kiệt hoặc đóng băng. Tiền chỉ biến thành Tư bản khi được đầu tư vào sản xuất để sinh lợi. Bạn chưa thể trở thành nhà tư bản!",
};
