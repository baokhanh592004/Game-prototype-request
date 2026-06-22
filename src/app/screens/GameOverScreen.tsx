import { motion } from "motion/react";
import { Skull, RotateCcw } from "lucide-react";
import { Ornament } from "../components/Ornament";

interface GameOverScreenProps {
  onRestart: () => void;
}

export function GameOverScreen({ onRestart }: GameOverScreenProps) {
  return (
    <motion.div
      key="gameover"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
    >
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden
      >
        <span className="text-accent/[0.04] text-[28rem] font-black leading-none">✗</span>
      </div>

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 20 }}
        className="relative z-10 max-w-md"
      >
        <div className="w-20 h-20 rounded-full border-2 border-accent/60 bg-accent/10 flex items-center justify-center mx-auto mb-6">
          <Skull size={36} className="text-accent" />
        </div>

        <h2
          className="text-accent text-4xl font-bold mb-2"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Nhà Máy Phá Sản
        </h2>

        <Ornament className="my-4" />

        <p
          className="text-foreground/80 leading-relaxed text-sm mb-8"
          style={{ fontFamily: "'Lora', serif", fontStyle: "italic" }}
        >
          "Bạn thất bại vì chưa hiểu đủ bản chất của hàng hóa sức lao động và
          tư bản khả biến. Không hiểu kinh tế, không thể làm chủ sản xuất."
        </p>

        <p
          className="text-muted-foreground text-xs mb-6"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          — Karl Marx
        </p>

        <motion.button
          onClick={onRestart}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2 px-6 py-3 border border-primary/40 bg-primary/10 hover:bg-primary/20 text-primary rounded transition-all font-bold text-sm tracking-widest cursor-pointer"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <RotateCcw size={16} />
          THỬ LẠI TỪ ĐẦU
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
