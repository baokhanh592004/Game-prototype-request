import { motion, AnimatePresence } from "motion/react";
import { Factory } from "lucide-react";
import { Level } from "../types/game";
import { ProgressBar } from "../components/ProgressBar";
import { Ornament } from "../components/Ornament";
import { InfoBox } from "../components/InfoBox";
import { ChoiceCard } from "../components/ChoiceCard";
import { MarxPopup } from "../components/MarxPopup";

interface LevelScreenProps {
  level: Level;
  levelIndex: number;
  totalLevels: number;
  selected: string | null;
  onChoice: (id: string) => void;
  showMarx: boolean;
  isCorrect: boolean;
  onContinue: () => void;
  score: number;
}

export function LevelScreen({
  level,
  levelIndex,
  totalLevels,
  selected,
  onChoice,
  showMarx,
  isCorrect,
  onContinue,
  score,
}: LevelScreenProps) {
  const storyLines = level.story.split("\n\n");
  const correctChoice = level.choices.find((c) => c.id === level.correct)!;

  return (
    <motion.div
      key={`level-${level.id}`}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen flex flex-col"
    >
      {/* Top bar */}
      <div className="border-b border-border px-5 py-3 flex items-center gap-4">
        <Factory size={16} className="text-primary shrink-0" />
        <ProgressBar current={levelIndex + 1} total={totalLevels} />
        <span
          className="text-primary font-bold text-xs shrink-0 border border-primary/40 rounded px-2 py-0.5 bg-primary/10"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {score}đ
        </span>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 max-w-2xl mx-auto w-full">
        {/* Level header */}
        <div className="mb-5">
          <p
            className="text-primary text-xs tracking-widest uppercase mb-1"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {level.title}
          </p>
          <h2
            className="text-foreground text-xl sm:text-2xl font-bold leading-tight"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {level.subtitle}
          </h2>
        </div>

        <Ornament className="mb-5" />

        {/* Story */}
        <div className="mb-5">
          {storyLines.map((line, i) => (
            <p
              key={i}
              className="text-foreground/90 text-sm leading-relaxed mb-3"
              style={{ fontFamily: "'Lora', serif" }}
            >
              {line}
            </p>
          ))}
        </div>

        {/* Info box */}
        {level.infoBox && <InfoBox items={level.infoBox} />}

        {/* Question */}
        {level.question && (
          <div className="mb-4 border-l-2 border-primary/50 pl-4">
            <p
              className="text-foreground font-semibold text-sm"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              {level.question}
            </p>
          </div>
        )}

        {/* Choices */}
        <div className="flex flex-col gap-3">
          {level.choices.map((choice) => (
            <ChoiceCard
              key={choice.id}
              choice={choice}
              selected={selected}
              correct={level.correct}
              revealed={selected !== null}
              onClick={() => onChoice(choice.id)}
            />
          ))}
        </div>

        {!selected && (
          <p
            className="text-center text-muted-foreground/50 text-xs mt-6"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            ↑ Chọn một thẻ bài để tiếp tục
          </p>
        )}

        <div className="h-8" />
      </div>

      {/* Marx popup */}
      <AnimatePresence>
        {showMarx && (
          <MarxPopup
            quote={
              isCorrect
                ? level.marxQuote
                : (level.failQuote ?? level.marxQuote)
            }
            isCorrect={isCorrect}
            isLastLevel={levelIndex === totalLevels - 1}
            onContinue={onContinue}
            currentScore={score}
            correctChoice={correctChoice}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
