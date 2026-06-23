import { Calculator } from "lucide-react";
import { Level } from "../../types/game";

export const level6: Level = {
  id: 6,
  title: "Level VI",
  subtitle: "Phân Tách Tư Bản — Đâu Là Nguồn Gốc?",
  story:
    "Để mở rộng quy mô xưởng lên gấp nhiều lần, bạn quyết định đầu tư gói tài chính lớn. Hãy xác định tổng số Tư bản bất biến (c) trong gói đầu tư này.",
  infoBox: [
    { label: "Đầu tư nhà xưởng & máy móc", value: "300 triệu" },
    { label: "Nguyên liệu vải vóc", value: "100 triệu" },
    { label: "Tiền thuê công nhân (v)", value: "200 triệu" },
  ],
  question: "Tổng Tư bản bất biến (c) là bao nhiêu?",
  choices: [
    {
      id: "A",
      label: "200 triệu",
      text: "Chỉ tính tiền thuê công nhân",
      Icon: Calculator,
    },
    {
      id: "B",
      label: "400 triệu",
      text: "c = Nhà xưởng + Nguyên liệu = 300 + 100",
      Icon: Calculator,
    },
    {
      id: "C",
      label: "600 triệu",
      text: "Tổng toàn bộ chi phí đầu tư",
      Icon: Calculator,
    },
  ],
  correct: "B",
  marxQuote:
    "Hãy nhớ kỹ: Nhà xưởng, máy móc (c) chỉ chuyển nguyên vẹn giá trị cũ của chúng vào sản phẩm mới chứ không tự lớn lên. Chỉ có tiền thuê lao động (v) mới biến đổi về lượng, sinh ra giá trị thặng dư thông qua lao động của công nhân!",
  failQuote:
    "Sai rồi! Bạn đã nhầm lẫn giữa tư bản bất biến (c) và tư bản khả biến (v). Tư bản bất biến gồm: nhà xưởng + nguyên liệu = 300 + 100 = 400 triệu. Tiền thuê công nhân 200 triệu là tư bản khả biến (v) — thứ duy nhất tự tạo ra giá trị mới!",
};
