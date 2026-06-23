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
  const isBankrupt = stats.c_capital <= 0 || stats.v_capital <= 0;
  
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

  // Determine Rank
  let rankTitle = "";
  let rankDesc = "";
  let rankColor = "";
  let rankIcon = <Award size={48} />;

  if (isBankrupt) {
    rankTitle = "TƯ BẢN NỢ NẦN / PHÁ SẢN";
    rankDesc = "Bạn đã đốt sạch ngân sách (quỹ lương hoặc máy móc) trước khi kịp hoàn thành dự án. Nhân viên rời đi, chủ nợ siết nợ. Game Over!";
    rankColor = "text-red-500 border-red-500 bg-red-950/20";
    rankIcon = <ShieldAlert size={48} className="text-red-500" />;
  } else if (!isCompleted) {
    rankTitle = "KẺ KHỞI NGHIỆP TRỄ HẠN";
    rankDesc = "Đến tháng thứ 6 mà tiến độ vẫn chưa đạt 100%. Phần mềm lỗi đầy rẫy, đối tác hủy hợp đồng, công sức đổ sông đổ bể. Bạn mất trắng chi phí đầu tư!";
    rankColor = "text-orange-500 border-orange-500 bg-orange-950/20";
    rankIcon = <AlertTriangle size={48} className="text-orange-500" />;
  } else {
    // Completed successfully!
    const avgDissatisfaction = history.reduce((sum, h) => sum + h.dissatisfaction, 0) / history.length;
    
    if (stats.surplus >= 65000 && avgDissatisfaction >= 60) {
      rankTitle = "SẾP TỐI THƯỢNG (BẬC THẦY BÓC LỘT)";
      rankDesc = "Xin chúc mừng! Bạn là hiện thân hoàn hảo của nhà tư bản cực đoan. Vắt kiệt sức lao động của công nhân (OT ngập mặt), thu về lượng giá trị thặng dư khổng lồ mà lương vẫn giữ ở mức tối thiểu. Các tập đoàn lớn đang xếp hàng săn đón bạn!";
      rankColor = "text-purple-400 border-purple-500 bg-purple-950/20 animate-pulse";
      rankIcon = <Award size={48} className="text-purple-400" />;
    } else if (stats.surplus >= 45000) {
      rankTitle = "TƯ BẢN BẢN LĨNH";
      rankDesc = "Bạn quản lý dự án rất tốt. Vừa bóc lột tuyệt đối (OT) kết hợp bóc lột tương đối (AI) để tăng tốc độ. Nhân viên tuy mệt mỏi nhưng sản phẩm vẫn ra lò đúng hạn và mang lại lợi nhuận cao.";
      rankColor = "text-yellow-400 border-yellow-500 bg-yellow-950/20";
      rankIcon = <TrendingUp size={48} className="text-yellow-400" />;
    } else if (avgDissatisfaction < 30) {
      rankTitle = "TƯ BẢN NHÂN TỪ (SẾP QUỐC DÂN)";
      rankDesc = "Bạn hoàn thành dự án nhưng không nỡ ép OT quá nhiều. Nhân viên hạnh phúc, công ty ấm cúng. Tuy nhiên dưới góc nhìn Marx, bạn là một nhà tư bản 'mềm yếu' vì chưa tối ưu hóa hiệu suất bóc lột để tích lũy tư bản!";
      rankColor = "text-green-400 border-green-500 bg-green-950/20";
      rankIcon = <CheckCircle size={48} className="text-green-400" />;
    } else {
      rankTitle = "TƯ BẢN PHỔ THÔNG";
      rankDesc = "Bạn hoàn thành dự án ở mức trung bình. Có ép OT một chút, có nâng cấp máy móc một chút. Lợi nhuận vừa đủ sống qua ngày và chuẩn bị cho dự án tiếp theo.";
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
        <div className="bg-[#170f0a] border border-[#c8881a]/20 rounded-lg p-4 mb-6">
          <div className="text-center text-xs font-bold text-[#9a7a4a] uppercase mb-4 tracking-wider">
            Sơ đồ tuần hoàn tư bản (Marxian Capital Cycle): T - H - T'
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center">
            <div className="flex-1 p-2 bg-[#22170e] border border-[#c8881a]/20 rounded w-full">
              <span className="text-xs text-[#9a7a4a] uppercase font-bold">Vốn ban đầu (T)</span>
              <div className="text-lg font-bold text-yellow-400">${stats.initial_t.toLocaleString()}</div>
              <div className="text-[10px] text-[#c4a870] mt-1">
                c: ${stats.initial_c.toLocaleString()} | v: ${stats.initial_v.toLocaleString()}
              </div>
            </div>
            
            <div className="text-[#c8881a] font-black text-xl rotate-90 md:rotate-0">➔</div>
            
            <div className="flex-1 p-2 bg-[#22170e] border border-red-500/20 rounded w-full relative group">
              <span className="text-xs text-red-400 uppercase font-bold">Hàng hóa (H)</span>
              <div className="text-lg font-bold text-red-400">${finalCommodityValue.toLocaleString()}</div>
              <div className="text-[10px] text-[#c4a870] mt-1">
                {isCompleted ? "Đã bán thành công!" : "Hàng lỗi - Vô giá trị!"}
              </div>
            </div>

            <div className="text-[#c8881a] font-black text-xl rotate-90 md:rotate-0">➔</div>

            <div className="flex-1 p-2 bg-[#22170e] border border-green-500/20 rounded w-full">
              <span className="text-xs text-green-400 uppercase font-bold">Vốn thu về (T')</span>
              <div className="text-lg font-bold text-green-400">${finalTotalCapital.toLocaleString()}</div>
              <div className="text-[10px] text-[#c4a870] mt-1">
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
              Hiệu Quả Vận Hành & Năng Suất
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Tiến độ dự án cuối cùng:</span>
                <span className="font-bold text-yellow-400">{stats.progress.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Trạng thái dự án:</span>
                <span className={`font-bold ${isCompleted ? "text-green-400" : "text-red-400"}`}>
                  {isCompleted ? "HOÀN THÀNH / BÀN GIAO" : "THẤT BẠI / TRỄ HẠN"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Cấp độ nâng cấp AI:</span>
                <span className="font-bold text-blue-400">Level {stats.ai_level}</span>
              </div>
              <div className="flex justify-between border-t border-[#c8881a]/10 pt-2">
                <span className="text-[#9a7a4a]">Hệ số thặng dư tương đối:</span>
                <span className="font-bold text-blue-400">x{(1 + stats.ai_level * 0.4).toFixed(1)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9a7a4a]">Tăng tốc độ cơ bản mỗi tháng:</span>
                <span className="font-bold text-blue-400">+{stats.ai_level * 8}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* History Graph (Custom CSS Bar Chart) */}
        <div className="bg-[#170f0a] border border-[#c8881a]/20 rounded-lg p-4 mb-6">
          <div className="text-xs font-bold text-[#9a7a4a] uppercase mb-4 tracking-wider text-center">
            Biến động theo từng tháng (Tiến độ & Bất mãn)
          </div>
          <div className="space-y-3">
            {history.map((h, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-16 font-bold text-[#c8881a] shrink-0">Tháng {h.month}</span>
                <div className="flex-1 flex flex-col gap-1">
                  {/* Progress Bar (Yellow) */}
                  <div className="flex items-center gap-2">
                    <span className="w-8 text-[9px] text-[#9a7a4a]">Code:</span>
                    <div className="flex-1 bg-[#22170e] h-2 border border-[#c8881a]/10 rounded-sm overflow-hidden">
                      <div 
                        className="bg-yellow-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, h.progress)}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-[10px] font-bold text-yellow-400 text-right">{h.progress.toFixed(1)}%</span>
                  </div>
                  {/* Dissatisfaction Bar (Red) */}
                  <div className="flex items-center gap-2">
                    <span className="w-8 text-[9px] text-[#9a7a4a]">Giận:</span>
                    <div className="flex-1 bg-[#22170e] h-2 border border-[#c8881a]/10 rounded-sm overflow-hidden">
                      <div 
                        className="bg-red-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, h.dissatisfaction)}%` }}
                      ></div>
                    </div>
                    <span className="w-10 text-[10px] font-bold text-red-400 text-right">{h.dissatisfaction}%</span>
                  </div>
                </div>
              </div>
            ))}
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
