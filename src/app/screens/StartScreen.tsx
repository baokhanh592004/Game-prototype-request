import { motion } from "motion/react";
import { Factory, ChevronRight } from "lucide-react";
import { Ornament } from "../components/Ornament";

interface StartScreenProps {
  onStart: () => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <motion.div
      key="start"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-center relative"
    >
      {/* Decorative background gears text */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
        aria-hidden
      >
        <span className="text-primary/[0.03] text-[28rem] font-black leading-none">⚙</span>
      </div>

      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="relative z-10 max-w-xl"
      >
        <p
          className="text-primary text-xs tracking-[0.35em] uppercase mb-6"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          ◆ Trò chơi giáo dục kinh tế ◆
        </p>

        <h1
          className="text-foreground text-4xl sm:text-5xl font-bold leading-tight mb-3"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Vận Hành Nhà Máy
        </h1>

        <Ornament className="my-4" />

        <p
          className="text-primary text-xl font-medium mb-2"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Hành Trình Tạo Ra Giá Trị Thặng Dư
        </p>

        <p
          className="text-muted-foreground text-sm leading-relaxed mb-8"
          style={{ fontFamily: "'Lora', serif", fontStyle: "italic" }}
        >
          Thế kỷ XIX, làn sóng công nghiệp bùng nổ. Bạn tích lũy được một số
          tiền lớn và quyết định mở xưởng may mặc để dấn thân vào con đường
          làm giàu. Cùng cố vấn Karl Marx, hãy khám phá bí mật của tư bản.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-8">
          <div
            className="text-xs text-muted-foreground"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            10 levels · Lựa chọn thẻ bài · Giáo dục kinh tế
          </div>
        </div>

        <motion.button
          onClick={onStart}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-3 px-8 py-4 border border-primary/60 bg-primary/15 hover:bg-primary/25 text-primary rounded transition-all text-base font-bold tracking-widest cursor-pointer"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <Factory size={20} />
          BẮT ĐẦU HÀNH TRÌNH
          <ChevronRight size={18} />
        </motion.button>

        <Ornament className="mt-8" />

        <p
          className="text-muted-foreground/50 text-xs mt-4"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          Dựa trên lý luận kinh tế chính trị Marx-Lenin
        </p>
      </motion.div>
    </motion.div>
  );
}
