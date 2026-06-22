import { motion } from "motion/react";
import { Choice } from "../types/game";

interface ChoiceCardProps {
  choice: Choice;
  selected: string | null;
  correct: string;
  revealed: boolean;
  onClick: () => void;
}

export function ChoiceCard({
  choice,
  selected,
  correct,
  revealed,
  onClick,
}: ChoiceCardProps) {
  const isSelected = selected === choice.id;
  const isCorrect = choice.id === correct;

  let borderColor = "border-primary/20 hover:border-primary/60";
  let bgColor = "bg-card hover:bg-secondary/80";
  let labelColor = "text-primary";

  if (revealed) {
    if (isCorrect) {
      borderColor = "border-emerald-500/70";
      bgColor = "bg-emerald-950/40";
      labelColor = "text-emerald-400";
    } else if (isSelected && !isCorrect) {
      borderColor = "border-red-700/70";
      bgColor = "bg-red-950/40";
      labelColor = "text-red-400";
    } else {
      borderColor = "border-primary/10";
      bgColor = "bg-card/40";
      labelColor = "text-muted-foreground";
    }
  } else if (isSelected) {
    borderColor = "border-primary/80";
    bgColor = "bg-secondary";
    labelColor = "text-primary";
  }

  return (
    <motion.button
      onClick={onClick}
      disabled={revealed}
      whileHover={!revealed ? { scale: 1.02, y: -2 } : {}}
      whileTap={!revealed ? { scale: 0.98 } : {}}
      className={`relative w-full text-left border rounded p-4 transition-all duration-300 cursor-pointer disabled:cursor-default ${borderColor} ${bgColor}`}
    >
      {/* Corner ornament */}
      <span
        className={`absolute top-2 right-3 text-xs tracking-widest font-mono ${labelColor}`}
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        [{choice.id}]
      </span>

      <div className="flex gap-3 items-start pr-8">
        <div
          className={`mt-0.5 shrink-0 ${
            revealed && isCorrect
              ? "text-emerald-400"
              : revealed && isSelected
              ? "text-red-400"
              : "text-primary/70"
          }`}
        >
          <choice.Icon size={18} />
        </div>
        <div>
          <p
            className={`font-semibold text-sm mb-1 ${labelColor}`}
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {choice.label}
          </p>
          <p
            className="text-foreground/80 text-sm leading-relaxed"
            style={{ fontFamily: "'Lora', serif" }}
          >
            {choice.text}
          </p>
        </div>
      </div>

      {revealed && isCorrect && (
        <div className="mt-2 flex items-center gap-1.5 text-emerald-400">
          <span className="text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            ✓ ĐÁP ÁN ĐÚNG
          </span>
        </div>
      )}
      {revealed && isSelected && !isCorrect && (
        <div className="mt-2 flex items-center gap-1.5 text-red-400">
          <span className="text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            ✗ SAI RỒI
          </span>
        </div>
      )}
    </motion.button>
  );
}
