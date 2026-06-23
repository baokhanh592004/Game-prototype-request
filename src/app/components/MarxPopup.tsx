import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lightbulb } from "lucide-react";
import { Ornament } from "./Ornament";
import { Choice } from "../types/game";

interface MarxPopupProps {
  quote: string;
  isCorrect: boolean;
  isLastLevel: boolean;
  onContinue: () => void;
  currentScore: number;
  correctChoice: Choice; // đáp án đúng để hiển thị
}

export function MarxPopup({
  quote,
  isCorrect,
  isLastLevel,
  onContinue,
  currentScore,
  correctChoice,
}: MarxPopupProps) {
  const [showAnswer, setShowAnswer] = useState(false);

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

        {/* Answer reveal panel */}
        <AnimatePresence>
          {showAnswer && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="mx-5 mb-4 rounded border border-emerald-500/30 bg-emerald-950/30 p-3">
                <p
                  className="text-emerald-400 text-xs font-bold mb-1.5 flex items-center gap-1.5"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  <Lightbulb size={12} />
                  ĐÁP ÁN ĐÚNG [{correctChoice.id}]
                </p>
                <p
                  className="text-emerald-300 text-sm font-semibold mb-1"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  {correctChoice.label}
                </p>
                <p
                  className="text-foreground/80 text-xs leading-relaxed"
                  style={{ fontFamily: "'Lora', serif" }}
                >
                  {correctChoice.text}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Ornament className="px-5" />

        {/* Action */}
        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="text-muted-foreground text-xs"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              Điểm:{" "}
              <span className="text-primary font-bold">
                {isCorrect ? currentScore + 10 : currentScore}đ
              </span>
            </span>

            {/* Nút xem đáp án - chỉ hiện khi trả lời sai */}
            {!isCorrect && (
              <button
                onClick={() => setShowAnswer((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded border text-xs font-semibold transition-all ${
                  showAnswer
                    ? "border-emerald-500/60 bg-emerald-950/40 text-emerald-400"
                    : "border-muted/40 bg-secondary/60 text-muted-foreground hover:border-emerald-500/40 hover:text-emerald-400"
                }`}
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                <Lightbulb size={12} />
                {showAnswer ? "Ẩn đáp án" : "Xem đáp án"}
              </button>
            )}
          </div>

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
