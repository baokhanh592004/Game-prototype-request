import { motion } from "motion/react";
import { Ornament } from "./Ornament";

interface MarxPopupProps {
  quote: string;
  isCorrect: boolean;
  isLastLevel: boolean;
  onContinue: () => void;
  currentScore: number;
}

export function MarxPopup({
  quote,
  isCorrect,
  isLastLevel,
  onContinue,
  currentScore,
}: MarxPopupProps) {
  const headerText = "Cố Vấn Karl Marx";
  const headerAccent = isCorrect ? "text-emerald-400" : "text-red-400";
  const borderAccent = isCorrect ? "border-emerald-500/40" : "border-red-600/40";
  const bgAccent = isCorrect ? "bg-emerald-950/20" : "bg-red-950/20";
  const avatarBg = isCorrect
    ? "bg-emerald-900/60 border-emerald-500/40"
    : "bg-red-900/60 border-red-600/40";

  // Luôn cho qua câu tiếp theo, chỉ "Xem kết quả" ở câu cuối
  const btnText = isLastLevel ? "🏆 Xem kết quả" : "Tiếp tục →";

  const verdict = isCorrect ? "✦ Chính xác! +10đ ✦" : "✗ Sai rồi! +0đ";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
      onClick={(e) => e.target === e.currentTarget && onContinue()}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 22, stiffness: 260 }}
        className={`w-full max-w-lg rounded border ${borderAccent} ${bgAccent} bg-card shadow-2xl overflow-hidden`}
      >
        {/* Header */}
        <div className={`border-b ${borderAccent} px-5 py-3 flex items-center gap-3`}>
          <div
            className={`w-10 h-10 rounded-full border-2 ${avatarBg} flex items-center justify-center shrink-0`}
          >
            <span
              className={`font-bold text-sm ${headerAccent}`}
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              KM
            </span>
          </div>
          <div>
            <p
              className={`font-semibold text-sm ${headerAccent}`}
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {headerText}
            </p>
            <p
              className={`text-xs ${headerAccent} opacity-80`}
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {verdict}
            </p>
          </div>
        </div>

        {/* Quote */}
        <div className="px-5 py-5">
          <p
            className="text-foreground leading-relaxed text-sm"
            style={{ fontFamily: "'Lora', serif", fontStyle: "italic" }}
          >
            "{quote}"
          </p>
        </div>

        <Ornament className="px-5" />

        {/* Action */}
        <div className="px-5 py-4 flex items-center justify-between">
          <span
            className="text-muted-foreground text-xs"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            Điểm tích lũy:{" "}
            <span className="text-primary font-bold">
              {isCorrect ? currentScore + 10 : currentScore}đ
            </span>
          </span>
          <button
            onClick={onContinue}
            className="flex items-center gap-2 px-5 py-2.5 rounded border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-semibold"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {btnText}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
