import { Users, Hammer } from "lucide-react";
import { Level } from "../../types/game";

export const level3: Level = {
  id: 3,
  title: "Level III",
  subtitle: "Thị Trường Lao Động — Chiêu Mộ Thợ May",
  story:
    "Bạn đến quảng trường trung tâm thị trấn để tuyển người. Hàng trăm công nhân đang đứng chờ việc. Bạn cần hiểu rõ tại sao họ chấp nhận bán sức lao động cho bạn.",
  choices: [
    {
      id: "A",
      label: "Thẻ Chiêu Mộ",
      text: "Họ là những người thợ độc lập, có sẵn máy may ở nhà nhưng muốn vào xưởng của bạn làm cho vui.",
      Icon: Users,
    },
    {
      id: "B",
      label: "Thẻ Tuyển Dụng",
      text: "Họ tự do về thân thể nhưng hoàn toàn trắng tay — không có nhà xưởng, vải vóc, máy móc. Buộc phải bán sức lao động để nuôi thân.",
      Icon: Hammer,
    },
  ],
  correct: "B",
  marxQuote:
    "Đúng vậy! Sức lao động chỉ trở thành hàng hóa khi người lao động đáp ứng đủ 2 điều kiện: Tự do thân thể để có quyền bán nó, và hoàn toàn trắng tay về tư liệu sản xuất để buộc phải đi làm thuê.",
  failQuote:
    "Nhầm to! Những người thợ độc lập có tư liệu sản xuất sẽ tự làm và bán sản phẩm của họ chứ không rảnh rỗi bán sức lao động cho bạn! Sức lao động chỉ thành hàng hóa khi người ta không còn gì để tự sản xuất.",
};
