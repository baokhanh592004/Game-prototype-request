import React from "react";
import { GameStats, LogEntry } from "../types/game";
import { RotateCcw, Award, AlertTriangle, CheckCircle, TrendingUp, Users, Cpu, ShieldAlert } from "lucide-react";

interface ResultScreenProps {
  companyName: string;
  stats: GameStats;
  logs: LogEntry[];
  history: { month: number; progress: number; dissatisfaction: number; surplus: number }[];
  onRestart: () => void;
}

export function ResultScreen({ companyName, stats, logs, history, onRestart }: ResultScreenProps) {
  const isCompleted = stats.progress >= 99.5; // Account for float rounding
  const isBankrupt = (stats.c_capital <= 0 || stats.v_capital <= 0) && !isCompleted;
  
  // Calculate final value
  // Under Marxian economics: H = c_spent + v_spent + surplus.
  // Cash remaining = c_capital + v_capital.
  // If completed, product H is sold and realized. Total cash = remaining cash + H.
  // Since c_spent = initial_c - c_capital and v_spent = initial_v - v_capital,
  // Total cash realized = c_capital + v_capital + (initial_c - c_capital + initial_v - v_capital + surplus)
  // = initial_c + initial_v + surplus = initial_T + surplus.
  // If failed (not completed or bankrupt), H is worth $0. Total cash realized = c_capital + v_capital.
  const finalCommodityValue = isCompleted ? (stats.c_spent + stats.v_spent + stats.surplus) : 0;
  const finalTotalCapital = isCompleted 
    ? (stats.c_capital + stats.v_capital + finalCommodityValue)
    : (stats.c_capital + stats.v_capital);
  
  const profitOrLoss = isCompleted ? stats.surplus : -(stats.c_spent + stats.v_spent);

  // Calculate average rate of surplus value m' from months 1 to max (excluding month 0)
  const activeHistory = history.filter(h => h.month > 0);
  const avgMPrime = activeHistory.length > 0
    ? Math.round(activeHistory.reduce((sum, h) => sum + (h.m_prime || 0), 0) / activeHistory.length)
    : 100;
  const totalMassM = Math.round(stats.surplus);

  // Determine Rank
  let rankTitle = "";
  let rankDesc = "";
  let rankColor = "";
  let rankIcon = <Award size={48} />;

  if (isBankrupt) {
    rankTitle = "TƯ BẢN PHÁ SẢN / NỢ NẦN";
    rankDesc = "Bạn đã đốt sạch ngân sách (quỹ lương hoặc máy móc) trước khi kịp hoàn thành dự án. Nhân viên rời đi, doanh nghiệp sụp đổ. Game Over!";
    rankColor = "text-red-500 border-red-500 bg-red-950/20";
    rankIcon = <ShieldAlert size={48} className="text-red-500" />;
  } else if (!isCompleted) {
    rankTitle = "KẺ KHỞI NGHIỆP TRỄ HẠN";
    rankDesc = "Đến tháng thứ 6 mà tiến độ vẫn chưa đạt 100%. Phần mềm chưa hoàn thành, đối tác hủy hợp đồng. Bạn mất trắng toàn bộ chi phí đầu tư!";
    rankColor = "text-orange-500 border-orange-500 bg-orange-950/20";
    rankIcon = <AlertTriangle size={48} className="text-orange-500" />;
  } else {
    // Completed successfully!
    const otMonths = activeHistory.filter(h => h.m_prime >= 200).length;
    const aiUpgrades = stats.ai_level;

    if (otMonths >= 3 && aiUpgrades < 2) {
      rankTitle = "NHÀ TƯ BẢN BÓC LỘT TUYỆT ĐỐI";
      rankDesc = "Bạn hoàn thành dự án bằng cách vắt kiệt sức lao động qua tăng ca dã man (OT 12h/ngày). Bạn kéo dài thời gian lao động thặng dư (t') một cách cơ học. Tỷ suất bóc lột m' rất cao, nhưng đi kèm sự giận dữ tột cùng và nguy cơ đình công thường trực!";
      rankColor = "text-purple-400 border-purple-500 bg-purple-950/20 animate-pulse";
      rankIcon = <Award size={48} className="text-purple-400" />;
    } else if (aiUpgrades >= 2 && otMonths <= 1) {
      rankTitle = "NHÀ TƯ BẢN BÓC LỘT TƯƠNG ĐỐI & SIÊU NGẠCH";
      rankDesc = "Tuyệt vời! Bạn là nhà tư bản thông thái. Nhờ liên tục đầu tư máy móc và nâng cấp AI (c), bạn tăng năng suất, rút ngắn thời gian tất yếu (t) xuống mức tối thiểu và mở rộng thời gian thặng dư (t') trong ngày 8h. Tỷ suất bóc lột m' cực lớn nhưng nhân viên vẫn vui vẻ làm việc!";
      rankColor = "text-emerald-400 border-emerald-500 bg-emerald-950/20";
      rankIcon = <TrendingUp size={48} className="text-emerald-400" />;
    } else if (aiUpgrades >= 2 && otMonths >= 2) {
      rankTitle = "TƯ BẢN THỜI ĐẠI MỚI (TỔNG HỢP)";
      rankDesc = "Bạn kết hợp cả hai phương thức: kéo dài ngày làm việc (bóc lột tuyệt đối) và áp dụng công nghệ AI để tăng năng suất (bóc lột tương đối). Doanh nghiệp tăng trưởng thần tốc nhưng nhân viên chịu áp lực cực lớn.";
      rankColor = "text-yellow-400 border-yellow-500 bg-yellow-950/20";
      rankIcon = <Award size={48} className="text-yellow-400" />;
    } else {
      rankTitle = "NHÀ TƯ BẢN PHỔ THÔNG";
      rankDesc = "Bạn hoàn thành dự án ở mức trung bình. Có ép OT một chút, nâng cấp AI một chút. Lợi nhuận vừa đủ tích lũy tư bản nhỏ, chưa tối ưu hóa hiệu suất bóc lột thặng dư.";
      rankColor = "text-blue-400 border-blue-500 bg-blue-950/20";
      rankIcon = <Award size={48} className="text-blue-400" />;
    }
  }

  return (
    <div className="h-screen bg-[#120c08] text-[#f4edd2] font-mono flex flex-col items-center justify-center p-3 relative overflow-hidden">
      {/* Scanline CRT overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none z-10"></div>

      <div className="w-full max-w-3xl bg-[#1e140d] border-4 border-[#c8881a] shadow-[0_0_40px_rgba(200,136,26,0.3)] rounded-lg p-4 z-20 relative flex flex-col max-h-full overflow-hidden">
        {/* Pixel corners */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-yellow-500"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-yellow-500"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-yellow-500"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-yellow-500"></div>

        {/* Title */}
        <div className="text-center mb-3 flex-shrink-0">
          <h1 className="text-2xl font-black uppercase text-[#c8881a]">
            BÁO CÁO KẾT QUẢ KHỚI NGHIỆP
          </h1>
          <p className="text-xs text-[#9a7a4a] uppercase tracking-wider mt-0.5">
            DOANH NGHIỆP: {companyName}
          </p>
        </div>

        {/* Victory/Defeat Indicator Banner */}
        <div className={`p-3 border-2 rounded mb-3 flex flex-col md:flex-row items-center gap-3 flex-shrink-0 ${rankColor}`}>
          <div className="flex-shrink-0 bg-[#120c08] p-2 border border-current rounded">
            {rankIcon}
          </div>
          <div>
            <div className="text-base font-black tracking-wider uppercase mb-0.5">{rankTitle}</div>
            <p className="text-xs text-[#c4a870] leading-relaxed">{rankDesc}</p>
          </div>
        </div>

        {/* Marxist Flow Diagram: T -> H -> T' */}
        <div className="bg-[#170f0a] border border-[#c8881a]/20 rounded-lg p-3 mb-3 flex-shrink-0">
          <div className="text-center text-xs font-bold text-[#9a7a4a] uppercase mb-2 tracking-wider">
            Sơ đồ tuần hoàn tư bản (Marxian Capital Cycle): T - H - T'
          </div>
          <div className="flex flex-row items-center justify-between gap-2 text-center">
            <div className="flex-1 p-2 bg-[#22170e] border border-[#c8881a]/20 rounded">
              <span className="text-[10px] text-[#9a7a4a] uppercase font-bold">Vốn ban đầu (T)</span>
              <div className="text-base font-bold text-yellow-400">${stats.initial_t.toLocaleString()}</div>
              <div className="text-[9px] text-[#c4a870] mt-0.5">
                c: ${stats.initial_c.toLocaleString()} | v: ${stats.initial_v.toLocaleString()}
              </div>
            </div>
            
            <div className="text-[#c8881a] font-black text-lg">➔</div>
            
            <div className="flex-1 p-2 bg-[#22170e] border border-red-500/20 rounded relative group">
              <span className="text-[10px] text-red-400 uppercase font-bold">Hàng hóa (H)</span>
              <div className="text-base font-bold text-red-400">${finalCommodityValue.toLocaleString()}</div>
              <div className="text-[9px] text-[#c4a870] mt-0.5">
                {isCompleted ? "Đã bán thành công!" : "Hàng lỗi - Vô giá trị!"}
              </div>
            </div>

            <div className="text-[#c8881a] font-black text-lg">➔</div>

            <div className="flex-1 p-2 bg-[#22170e] border border-green-500/20 rounded">
              <span className="text-[10px] text-green-400 uppercase font-bold">Vốn thu về (T')</span>
              <div className="text-base font-bold text-green-400">${finalTotalCapital.toLocaleString()}</div>
              <div className="text-[9px] text-[#c4a870] mt-0.5">
                Hiệu số: {profitOrLoss >= 0 ? "+" : ""}${profitOrLoss.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar pr-1 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Financial Breakdown */}
          <div className="bg-[#1a110a] border border-[#c8881a]/20 p-4 rounded">
            <h3 className="text-xs font-bold text-[#c8881a] uppercase border-b border-[#c8881a]/20 pb-2 mb-3">
              Chi Tiết Kế Toán Tư Bản
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Quỹ Máy móc còn lại (c):</span>
                <span className="font-bold text-blue-400">${stats.c_capital.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Quỹ Lương còn lại (v):</span>
                <span className="font-bold text-red-400">${stats.v_capital.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-[#c8881a]/10 pt-2">
                <span className="text-[#9a7a4a]">Khấu hao Máy móc (c_spent):</span>
                <span>-${stats.c_spent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Tổng lương đã trả (v_spent):</span>
                <span>-${stats.v_spent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-[#c8881a]/10 pt-2">
                <span className="text-[#9a7a4a] font-bold text-purple-400">Giá trị thặng dư bóc lột (t):</span>
                <span className="font-bold text-purple-400">${stats.surplus.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t-2 border-[#c8881a]/20 pt-2 font-bold text-sm">
                <span className="text-yellow-400">Lợi nhuận thực tế:</span>
                <span className={profitOrLoss >= 0 ? "text-green-400" : "text-red-400"}>
                  {profitOrLoss >= 0 ? "+" : ""}${profitOrLoss.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* AI and Progress Stats */}
          <div className="bg-[#1a110a] border border-[#c8881a]/20 p-4 rounded">
            <h3 className="text-xs font-bold text-[#c8881a] uppercase border-b border-[#c8881a]/20 pb-2 mb-3">
              Chỉ Số Khai Thác Thặng Dư
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Trạng thái dự án:</span>
                <span className={`font-bold ${isCompleted ? "text-green-400" : "text-red-400"}`}>
                  {isCompleted ? "HOÀN THÀNH / BÀN GIAO" : "THẤT BẠI / TRỄ HẠN"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a] font-bold text-emerald-400">Tỷ suất thặng dư TB (m'):</span>
                <span className="font-bold text-emerald-400">{avgMPrime}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a] font-bold text-pink-400">Khối lượng thặng dư (M):</span>
                <span className="font-bold text-pink-400">${totalMassM.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-[#c8881a]/10 pt-2">
                <span className="text-[#9a7a4a]">Cấp độ AI gánh t' (c):</span>
                <span className="font-bold text-blue-400">Level {stats.ai_level}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Lao động tất yếu tối thiểu (t):</span>
                <span className="font-bold text-cyan-400">{(4 / (1 + stats.ai_level * 0.4)).toFixed(2)} giờ</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Lao động thặng dư tối đa (t'):</span>
                <span className="font-bold text-purple-400">{(8 - (4 / (1 + stats.ai_level * 0.4))).toFixed(2)} giờ</span>
              </div>
            </div>
          </div>
        </div>

        {/* History Graph (Custom CSS Bar Chart) */}
        <div className="bg-[#170f0a] border border-[#c8881a]/20 rounded-lg p-4 mb-4">
          <div className="text-xs font-bold text-[#9a7a4a] uppercase mb-4 tracking-wider text-center">
            Biến động chỉ số chi tiết theo tháng
          </div>
          <div className="space-y-4">
            {activeHistory.map((h, i) => (
              <div key={i} className="flex flex-col md:flex-row md:items-center gap-2 text-xs border-b border-[#c8881a]/10 pb-2.5">
                <span className="w-16 font-bold text-[#c8881a] shrink-0">Tháng {h.month}</span>
                <div className="flex-1 flex flex-col gap-1.5">
                  {/* Progress Bar (Yellow) */}
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-[9px] text-[#9a7a4a] font-bold">Tiến độ:</span>
                    <div className="flex-1 bg-[#22170e] h-1.5 border border-[#c8881a]/10 rounded-sm overflow-hidden">
                      <div 
                        className="bg-yellow-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, h.progress)}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-[9px] font-bold text-yellow-400 text-right">{h.progress.toFixed(1)}%</span>
                  </div>
                  {/* Dissatisfaction Bar (Red) */}
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-[9px] text-[#9a7a4a] font-bold">Bất mãn:</span>
                    <div className="flex-1 bg-[#22170e] h-1.5 border border-[#c8881a]/10 rounded-sm overflow-hidden">
                      <div 
                        className="bg-red-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, h.dissatisfaction)}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-[9px] font-bold text-red-400 text-right">{h.dissatisfaction}%</span>
                  </div>
                  {/* m' (Rate of surplus value) (Emerald) */}
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-[9px] text-[#9a7a4a] font-bold">Tỷ suất m':</span>
                    <div className="flex-1 bg-[#22170e] h-1.5 border border-[#c8881a]/10 rounded-sm overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, (h.m_prime || 100) / 4.4)}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-[9px] font-bold text-emerald-400 text-right">{(h.m_prime || 100)}%</span>
                  </div>
                  {/* M (Mass of surplus value) (Pink) */}
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-[9px] text-[#9a7a4a] font-bold">Khối lượng M:</span>
                    <div className="flex-1 bg-[#22170e] h-1.5 border border-[#c8881a]/10 rounded-sm overflow-hidden">
                      <div 
                        className="bg-pink-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, (h.mass_surplus || 0) / 450)}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-[9px] font-bold text-pink-400 text-right">${Math.round(h.mass_surplus || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Marxist Theory Section */}
        <div className="bg-[#1e140d] border-2 border-[#c8881a] p-4 rounded-lg space-y-3 shadow-lg">
          <h3 className="text-xs font-bold text-[#c8881a] uppercase border-b border-[#c8881a]/20 pb-2 tracking-wider text-center">
            📚 BÀI HỌC HỌC THUYẾT MÁC: BẢN CHẤT GIÁ TRỊ THẶNG DƯ
          </h3>
          <div className="text-xs space-y-3 leading-relaxed text-[#c4a870]">
            <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
              <span className="text-[#c8881a] font-bold uppercase block mb-1 text-[11px] hover:text-yellow-300">1. Nguồn gốc kinh tế</span>
              <p className="text-[10px] text-yellow-100/90 text-justify leading-tight">
                Giá trị thặng dư là kết quả của sự hao phí sức lao động trong quá trình vừa tạo ra giá trị, vừa làm tăng thêm giá trị. Nó được tạo ra bởi <strong>lao động sống</strong> của người công nhân làm thuê, chứ <strong>không phải do máy móc (AI, server) sinh ra</strong>. Máy móc (c) chỉ dịch chuyển phần giá trị hao mòn hiện có vào sản phẩm.
              </p>
            </div>
            <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
              <span className="text-[#c8881a] font-bold uppercase block mb-1 text-[11px] hover:text-yellow-300">2. Quan hệ giai cấp</span>
              <p className="text-[10px] text-yellow-100/90 text-justify leading-tight">
                Bản chất thực sự của giá trị thặng dư là <strong>quan hệ giai cấp</strong> trong xã hội tư bản. Trong đó, nhà tư bản làm giàu dựa trên việc thuê mướn và sử dụng sức lao động của công nhân làm thuê để thu hồi giá trị thặng dư.
              </p>
            </div>
            <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
              <span className="text-[#c8881a] font-bold uppercase block mb-1 text-[11px] hover:text-yellow-300">3. Tính chất bóc lột</span>
              <p className="text-[10px] text-yellow-100/90 text-justify leading-tight">
                C. Mác chỉ rõ đây là một <strong>quan hệ bóc lột</strong>. Dù về mặt kinh tế, nhà tư bản mua sức lao động đúng giá (trao đổi ngang giá qua tiền lương), nhưng về mặt xã hội, đó là sự bất công khi nhà tư bản chiếm đoạt phần giá trị dôi ra và không ngừng giàu lên từ mồ hôi sức lao động của người làm thuê.
              </p>
            </div>
            <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
              <span className="text-[#c8881a] font-bold uppercase block mb-1 text-[11px] hover:text-yellow-300">4. Bối cảnh hiện đại</span>
              <p className="text-[10px] text-yellow-100/90 text-justify leading-tight">
                Trong điều kiện ngày nay, quan hệ này vẫn tồn tại nhưng được thực hiện dưới những <strong>hình thức tinh vi và "văn minh" hơn</strong> so với thế kỷ XIX (như văn hóa làm việc ngoài giờ tự nguyện, hustle culture, áp lực KPI dồn dập, hay dùng AI và thuật toán để giám sát, tối đa hóa năng suất lao động).
              </p>
            </div>
          </div>
        </div>
        {/* End scrollable area */}
        </div>
        {/* Restart Button */}
        <div className="flex justify-center mt-3 flex-shrink-0">
          <button
            onClick={onRestart}
            className="py-2.5 px-8 bg-gradient-to-r from-[#c8881a] to-[#b07310] hover:from-[#e8d5a8] hover:to-[#c8881a] text-[#120c08] hover:text-[#120c08] transition-all font-black text-sm uppercase flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(200,136,26,0.4)]"
          >
            <RotateCcw size={16} /> Chơi Lại / Khởi Nghiệp Lại
          </button>
        </div>
      </div>
    </div>
  );
}
