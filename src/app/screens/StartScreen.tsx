import React, { useState } from "react";
import { GameStats } from "../types/game";
import { Wallet, Cpu, Users, Play, BookOpen, Settings } from "lucide-react";

interface StartScreenProps {
  onStart: (companyName: string, initialStats: GameStats) => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  const [companyName, setCompanyName] = useState("VinaBócLột JSC");
  const [totalCapital, setTotalCapital] = useState(100000);
  const [cRatio, setCRatio] = useState(40); // 40% Constant Capital, 60% Variable Capital
  const [showRules, setShowRules] = useState(false);

  const c_capital = Math.round((totalCapital * cRatio) / 100);
  const v_capital = totalCapital - c_capital;

  const handleStart = () => {
    if (!companyName.trim()) return;

    const initialStats: GameStats = {
      month: 1,
      progress: 0,
      dissatisfaction: 20, // Starts with a higher dissatisfaction for difficulty
      c_capital,
      v_capital,
      c_spent: 0,
      v_spent: 0,
      surplus: 0,
      ai_level: 0,
      initial_t: totalCapital,
      initial_c: c_capital,
      initial_v: v_capital,
      m_prime: 0,
      mass_surplus: 0,
    };

    onStart(companyName, initialStats);
  };

  return (
    <div className="h-screen bg-[#120c08] text-[#f4edd2] font-mono flex flex-col items-center justify-center p-3 relative overflow-hidden">
      {/* Scanline overlay for retro CRT effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none z-10"></div>

      {/* Decorative ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#c8881a]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-950/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-2xl bg-[#1e140d] border-4 border-[#c8881a] shadow-[0_0_30px_rgba(200,136,26,0.3)] rounded-lg p-4 z-20 relative">
        {/* Pixel Art Styled Border Corner Details */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-yellow-500"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-yellow-500"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-yellow-500"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-yellow-500"></div>

        {/* Title Section */}
        <div className="text-center mb-4">
          <div className="inline-block px-3 py-0.5 bg-red-950 border-2 border-red-600 text-red-500 text-xs font-bold uppercase tracking-widest mb-2 animate-pulse">
            Simulateur de Capitalisme
          </div>
          <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#e8d5a8] via-[#c8881a] to-[#e8d5a8] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-wider mb-1">
            Khởi Nghiệp Bóc Lột
          </h1>
          <p className="text-xs text-[#9a7a4a] italic">
            "Vốn không sinh ra từ hư vô, nó sinh ra từ mồ hôi của người khác."
          </p>
        </div>

        {showRules ? (
          <div className="space-y-3 animate-fadeIn">
            <h2 className="text-base font-bold text-[#c8881a] border-b-2 border-[#c8881a]/30 pb-1 flex items-center gap-2">
              <BookOpen size={16} /> BẢN CHẤT GIÁ TRỊ THẶNG DƯ (C. MÁC)
            </h2>
            <div className="text-xs space-y-3 leading-relaxed text-[#c4a870] max-h-[45vh] overflow-y-auto pr-2 custom-scrollbar">
              <p className="text-justify">
                Chào mừng bạn đến với mô phỏng khởi nghiệp thực tế. Ở đây, bạn đóng vai nhà tư bản quản lý doanh nghiệp trong 6 tháng. Mục tiêu là hoàn thành dự án phần mềm đạt <strong>100% tiến độ</strong> bằng cách bóc lột giá trị thặng dư hiệu quả.
              </p>
              
              <div className="p-2.5 bg-[#2a1e10] border border-[#c8881a]/25 rounded">
                <span className="text-[#c8881a] font-bold block mb-1">1. BẢN CHẤT KINH TẾ - XÃ HỘI</span>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-yellow-100/90">
                  <li><strong className="text-yellow-400">Nguồn gốc:</strong> Giá trị thặng dư là kết quả hao phí sức lao động sống của công nhân. Nó được tạo ra bởi <strong>lao động sống của con người (v)</strong> chứ không phải do máy móc (c) sinh ra.</li>
                  <li><strong className="text-yellow-400">Quan hệ giai cấp:</strong> Nhà tư bản làm giàu nhờ thuê mướn và sử dụng sức lao động của công nhân làm thuê để tích lũy tư bản.</li>
                  <li><strong className="text-yellow-400">Tính chất bóc lột:</strong> Dù về mặt kinh tế, nhà tư bản không vi phạm luật trao đổi ngang giá (trả đúng giá trị hàng hóa sức lao động qua lương), nhưng về mặt xã hội, đó là sự bất công khi nhà tư bản không ngừng giàu lên từ sức lao động của người làm thuê.</li>
                  <li><strong className="text-yellow-400">Bối cảnh hiện đại:</strong> Quan hệ bóc lột này vẫn tồn tại dưới những hình thức tinh vi và "văn minh" hơn (áp lực làm việc ngoài giờ, tối ưu hóa năng suất bằng công nghệ/AI...).</li>
                </ul>
              </div>

              <div className="p-2.5 bg-[#2a1e10] border border-[#c8881a]/25 rounded">
                <span className="text-[#c8881a] font-bold block mb-1">2. THƯỚC ĐO LƯỢNG GIÁ TRỊ THẶNG DƯ</span>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-yellow-100/90">
                  <li>
                    <strong className="text-yellow-400">Tỷ suất giá trị thặng dư (m'):</strong> Phản ánh trình độ khai thác (bóc lột) sức lao động làm thuê.
                    <div className="my-1 pl-3 font-mono text-cyan-400 text-center">
                      m' = (m / v) x 100% = (t' / t) x 100%
                    </div>
                    (m: giá trị thặng dư, v: tư bản khả biến; t: thời gian lao động tất yếu, t': thời gian lao động thặng dư).
                  </li>
                  <li>
                    <strong className="text-yellow-400">Khối lượng giá trị thặng dư (M):</strong> Phản ánh quy mô giá trị thặng dư thu được.
                    <div className="my-1 pl-3 font-mono text-cyan-400 text-center">
                      M = m' x V
                    </div>
                    (V: tổng tư bản khả biến - tổng quỹ lương).
                  </li>
                </ul>
              </div>

              <div className="p-2.5 bg-[#170f0a] border border-blue-900/30 rounded text-[11px]">
                <span className="text-blue-400 font-bold block mb-0.5">ℹ️ TƯ BẢN BẤT BIẾN (c) VS TƯ BẢN KHẢ BIẾN (v)</span>
                Tư bản bất biến ($c$: máy móc, server, AI) chỉ dịch chuyển giá trị cũ chứ không tự sinh ra thặng dư. Tư bản khả biến ($v$: quỹ lương) dùng thuê sức lao động - nguồn gốc duy nhất tạo ra thặng dư ($t$).
              </div>
            </div>
            <button
              onClick={() => setShowRules(false)}
              className="w-full mt-2 py-2 border-2 border-[#c8881a] hover:bg-[#c8881a]/10 active:bg-[#c8881a]/20 transition-all font-bold text-xs uppercase"
            >
              Quay lại thiết lập vốn
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Input Company Name */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#c8881a] flex items-center gap-1">
                <Settings size={16} /> TÊN DOANH NGHIỆP:
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                maxLength={25}
                className="w-full bg-[#2a1e10] border-2 border-[#c8881a]/30 focus:border-[#c8881a] focus:outline-none p-3 text-lg text-yellow-100 placeholder-yellow-800 transition-all text-center uppercase tracking-widest font-black"
                placeholder="NHẬP TÊN CÔNG TY..."
              />
            </div>

            {/* Slider Total Capital T */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-[#c8881a] flex items-center gap-1">
                  <Wallet size={16} /> TỔNG VỐN KHỞI ĐẦU (T):
                </span>
                <span className="text-yellow-400">${totalCapital.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="60000"
                max="150000"
                step="10000"
                value={totalCapital}
                onChange={(e) => setTotalCapital(Number(e.target.value))}
                className="w-full accent-[#c8881a] bg-[#2a1e10] h-2 rounded cursor-pointer"
              />
              <p className="text-[10px] text-[#9a7a4a]">
                *Số tiền ban đầu bạn huy động được từ gia đình hoặc vay ngân hàng để bắt đầu dự án.
              </p>
            </div>

            {/* Split Capital c & v */}
            <div className="bg-[#170f0a] border border-[#c8881a]/20 rounded-lg p-4 space-y-4">
              <div className="text-center font-bold text-xs border-b border-[#c8881a]/10 pb-2 text-[#9a7a4a] uppercase">
                Phân bổ tư bản (Capital Allocation)
              </div>

              {/* Slider for Split Ratio */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-[#c4a870]">
                  <span>TƯ BẢN BẤT BIẾN (c) - {cRatio}%</span>
                  <span>TƯ BẢN KHẢ BIẾN (v) - {100 - cRatio}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="80"
                  step="5"
                  value={cRatio}
                  onChange={(e) => setCRatio(Number(e.target.value))}
                  className="w-full accent-[#c8881a] bg-[#2a1e10] h-2 rounded cursor-pointer"
                />
              </div>

              {/* Dynamic split details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-[#22170e] border border-[#c8881a]/20 rounded text-center">
                  <div className="text-[10px] text-[#9a7a4a] uppercase font-bold flex items-center justify-center gap-1 mb-1">
                    <Cpu size={12} className="text-blue-400" /> Máy móc (c)
                  </div>
                  <div className="text-base font-bold text-blue-400">${c_capital.toLocaleString()}</div>
                  <div className="text-[9px] text-[#9a7a4a] mt-1">Dùng để nâng cấp AI và bảo trì server.</div>
                </div>
                <div className="p-3 bg-[#22170e] border border-[#c8881a]/20 rounded text-center">
                  <div className="text-[10px] text-[#9a7a4a] uppercase font-bold flex items-center justify-center gap-1 mb-1">
                    <Users size={12} className="text-red-400" /> Quỹ lương (v)
                  </div>
                  <div className="text-base font-bold text-red-400">${v_capital.toLocaleString()}</div>
                  <div className="text-[9px] text-[#9a7a4a] mt-1">Dùng để trả lương. Sinh ra thặng dư (t).</div>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRules(true)}
                className="flex-1 py-3 px-4 bg-[#2a1e10] border-2 border-[#c8881a]/30 hover:border-[#c8881a] hover:bg-[#c8881a]/5 transition-all text-xs font-bold uppercase flex items-center justify-center gap-2"
              >
                <BookOpen size={16} /> Đọc Luật Chơi
              </button>
              <button
                type="button"
                onClick={handleStart}
                disabled={!companyName.trim()}
                className="flex-[2] py-3 px-4 bg-gradient-to-r from-[#c8881a] to-[#b07310] hover:from-[#e8d5a8] hover:to-[#c8881a] text-[#120c08] hover:text-[#120c08] transition-all font-black text-sm uppercase flex items-center justify-center gap-2 shadow-[0_4px_10px_rgba(200,136,26,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play size={16} fill="currentColor" /> Bắt Đầu Khởi Nghiệp
              </button>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="mt-3 text-center text-[10px] text-[#9a7a4a] border-t border-[#c8881a]/10 pt-2">
          NHÓM 1 (Bảo Khánh + Mai Anh + Lưu Kiệt) - Thiết kế mô phỏng năm 2026
        </div>
      </div>
    </div>
  );
}
