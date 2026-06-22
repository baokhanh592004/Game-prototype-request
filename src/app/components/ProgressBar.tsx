import { motion } from "motion/react";

export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-3 w-full">
      <span
        className="text-muted-foreground text-xs tracking-widest shrink-0"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        {current}/{total}
      </span>
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${(current / total) * 100}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      <span
        className="text-muted-foreground text-xs shrink-0"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        HÀNH TRÌNH TƯ BẢN
      </span>
    </div>
  );
}
