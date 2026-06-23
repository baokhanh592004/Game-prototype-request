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
    };

    onStart(companyName, initialStats);
  };

  return (
    <div className="min-h-screen bg-[#120c08] text-[#f4edd2] font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Scanline overlay for retro CRT effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none z-10"></div>

      {/* Decorative ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#c8881a]/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-950/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-2xl bg-[#1e140d] border-4 border-[#c8881a] shadow-[0_0_30px_rgba(200,136,26,0.3)] rounded-lg p-6 md:p-8 z-20 relative">
        {/* Pixel Art Styled Border Corner Details */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-yellow-500"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-yellow-500"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-yellow-500"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-yellow-500"></div>

        {/* Title Section */}
        <div className="text-center mb-8">
          <div className="inline-block px-3 py-1 bg-red-950 border-2 border-red-600 text-red-500 text-xs font-bold uppercase tracking-widest mb-3 animate-pulse">
            Simulateur de Capitalisme
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#e8d5a8] via-[#c8881a] to-[#e8d5a8] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-wider mb-2">
            Khởi Nghiệp Bóc Lột
          </h1>
          <p className="text-xs md:text-sm text-[#9a7a4a] italic">
            "Vốn không sinh ra từ hư vô, nó sinh ra từ mồ hôi của người khác."
          </p>
        </div>

        {showRules ? (
          <div className="space-y-4 animate-fadeIn">
            <h2 className="text-xl font-bold text-[#c8881a] border-b-2 border-[#c8881a]/30 pb-1 flex items-center gap-2">
              <BookOpen size={20} /> QUY LUẬT KINH TẾ (LÝ THUYẾT MARX)
            </h2>
            <div className="text-sm space-y-3 leading-relaxed text-[#c4a870] max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              <p>
                Chào mừng bạn đến với mô phỏng khởi nghiệp thực tế. Trong 6 tháng, bạn phải hoàn thành dự án phần mềm đạt <strong>100% tiến độ</strong> để thương mại hóa sản phẩm.
              </p>
              <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
                <span className="text-[#c8881a] font-bold">1. Công thức lưu thông: T – H – T'</span>
                <p className="text-xs mt-1">
                  Bạn bắt đầu với Vốn ban đầu ($T$). Bạn dùng số tiền này để mua máy móc ($c$) và thuê công nhân ($v$).
                  Khi dự án hoàn thành, bạn bán hàng hóa ($H$) để thu về số tiền lớn hơn ($T' = T + t$), trong đó $t$ là giá trị thặng dư bóc lột được.
                </p>
              </div>

              <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
                <span className="text-[#c8881a] font-bold">2. Tư bản bất biến (Constant Capital - c)</span>
                <p className="text-xs mt-1">
                  Là tiền mua máy móc, thuê server, văn phòng. Giá trị của máy móc chỉ hao mòn và chuyển dịch nguyên vẹn vào sản phẩm, <strong>không đẻ ra giá trị mới</strong>. Dùng quỹ này để **Nâng cấp AI** tăng hiệu suất.
                </p>
              </div>

              <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded">
                <span className="text-[#c8881a] font-bold">3. Tư bản khả biến (Variable Capital - v)</span>
                <p className="text-xs mt-1">
                  Là tiền trả lương cho nhân viên. Sức lao động của con người có khả năng tạo ra một lượng giá trị <strong>lớn hơn giá trị của chính nó</strong>. Đây là nguồn duy nhất sinh ra **Giá trị thặng dư (t)**.
                </p>
              </div>

              <div className="p-3 bg-[#2a1e10] border border-[#c8881a]/20 rounded text-red-400">
                <span className="font-bold">⚠️ RỦI RO ĐÌNH CÔNG & PHÁ SẢN</span>
                <p className="text-xs mt-1">
                  Nếu bạn ép OT quá đà, thanh **Bất mãn** đạt 100%, nhân viên sẽ **Đình công**. Tiến độ tháng đó sẽ về 0% nhưng bạn vẫn phải trả chi phí duy trì. Nếu hết quỹ lương ($v$) hoặc quỹ máy móc ($c$), bạn sẽ phá sản!
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowRules(false)}
              className="w-full mt-4 py-2 border-2 border-[#c8881a] hover:bg-[#c8881a]/10 active:bg-[#c8881a]/20 transition-all font-bold text-xs uppercase"
            >
              Quay lại thiết lập vốn
            </button>
          </div>
        ) : (
          <div className="space-y-6">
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
        <div className="mt-8 text-center text-[10px] text-[#9a7a4a] border-t border-[#c8881a]/10 pt-4">
          Học viện Kinh tế học Antigravity - Thiết kế mô phỏng năm 2026
        </div>
      </div>
    </div>
  );
}
