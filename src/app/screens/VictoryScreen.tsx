import { motion } from "motion/react";
import { Trophy, RotateCcw } from "lucide-react";
import { Ornament } from "../components/Ornament";

interface VictoryScreenProps {
  onRestart: () => void;
  score: number;
  maxScore: number;
}

export function VictoryScreen({ onRestart, score, maxScore }: VictoryScreenProps) {
  const correctCount = score / 10;
  const totalLevels = maxScore / 10;
  return (
    <motion.div
      key="victory"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
    >
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden
      >
        <span className="text-primary/[0.04] text-[28rem] font-black leading-none">★</span>
      </div>

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 20 }}
        className="relative z-10 max-w-md"
      >
        <motion.div
          animate={{ rotate: [0, 5, -5, 5, 0] }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-20 h-20 rounded-full border-2 border-primary/80 bg-primary/20 flex items-center justify-center mx-auto mb-6"
        >
          <Trophy size={36} className="text-primary" />
        </motion.div>

        <h2
          className="text-primary text-4xl font-bold mb-2"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Chiến Thắng!
        </h2>

        <Ornament className="my-4" />

        <p
          className="text-foreground/80 leading-relaxed text-sm mb-4"
          style={{ fontFamily: "'Lora', serif", fontStyle: "italic" }}
        >
          "Chúc mừng Chủ xưởng may tài ba! Bạn đã hiểu trọn vẹn quá trình vận
          động của tư bản — nguồn gốc của cải thực sự là từ sức lao động, và
          cách tái đầu tư tích lũy để duy trì nền sản xuất."
        </p>

        <p
          className="text-muted-foreground text-xs mb-2"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          — Karl Marx
        </p>

        <p
          className="text-primary/70 text-xs mb-8"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          Xưởng may của bạn sẽ trở thành một tập đoàn dệt may khổng lồ!
        </p>

        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: "Đúng", value: `${correctCount}/${totalLevels}`, desc: "Câu trả lời đúng" },
            { label: "Điểm", value: `${score}`, desc: "Điểm đạt được" },
            { label: "Max", value: `${maxScore}`, desc: "Điểm tối đa" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="border border-primary/30 rounded p-3 bg-secondary/60"
            >
              <p
                className="text-primary font-bold text-lg"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {stat.value}
              </p>
              <p
                className="text-muted-foreground text-xs"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {stat.label}
              </p>
              <p
                className="text-foreground/60 text-xs mt-0.5"
                style={{ fontFamily: "'Lora', serif" }}
              >
                {stat.desc}
              </p>
            </div>
          ))}
        </div>

        <motion.button
          onClick={onRestart}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2 px-6 py-3 border border-primary/60 bg-primary/15 hover:bg-primary/25 text-primary rounded transition-all font-bold text-sm tracking-widest cursor-pointer"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <RotateCcw size={16} />
          CHƠI LẠI
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
