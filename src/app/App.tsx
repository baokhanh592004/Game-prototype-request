import { useState } from "react";
import { AnimatePresence } from "motion/react";

import { Phase } from "./types/game";
import { LEVELS } from "./levels";
import { StartScreen } from "./screens/StartScreen";
import { LevelScreen } from "./screens/LevelScreen";
import { GameOverScreen } from "./screens/GameOverScreen";
import { VictoryScreen } from "./screens/VictoryScreen";

const PASS_SCORE = 60; // Ngưỡng điểm để thắng (trên 10 câu, mỗi câu 10đ)

export default function App() {
  const [phase, setPhase] = useState<Phase>("start");
  const [levelIndex, setLevelIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showMarx, setShowMarx] = useState(false);
  const [score, setScore] = useState(0);

  const level = LEVELS[levelIndex];
  const isLastLevel = levelIndex === LEVELS.length - 1;
  const isCorrect = selected !== null && selected === level.correct;

  const handleChoice = (id: string) => {
    if (selected !== null || showMarx) return;
    setSelected(id);
    setTimeout(() => setShowMarx(true), 350);
  };

  const handleContinue = () => {
    // Cộng điểm nếu trả lời đúng
    const newScore = isCorrect ? score + 10 : score;
    if (isCorrect) setScore(newScore);

    setShowMarx(false);

    if (isLastLevel) {
      // Câu cuối cùng: xét thắng hay thua dựa trên điểm
      setTimeout(() => {
        if (newScore >= PASS_SCORE) {
          setPhase("victory");
        } else {
          setPhase("gameover");
        }
      }, 300);
    } else {
      // Luôn qua câu tiếp theo dù đúng hay sai
      setTimeout(() => {
        setLevelIndex((l) => l + 1);
        setSelected(null);
      }, 300);
    }
  };

  const restart = () => {
    setPhase("start");
    setLevelIndex(0);
    setSelected(null);
    setShowMarx(false);
    setScore(0);
  };

  return (
    <div
      className="min-h-screen bg-background text-foreground"
      style={{ fontFamily: "'Lora', serif" }}
    >
      <AnimatePresence mode="wait">
        {phase === "start" && <StartScreen key="start" onStart={() => setPhase("playing")} />}

        {phase === "playing" && (
          <LevelScreen
            key={`level-${levelIndex}`}
            level={level}
            levelIndex={levelIndex}
            totalLevels={LEVELS.length}
            selected={selected}
            onChoice={handleChoice}
            showMarx={showMarx}
            isCorrect={isCorrect}
            onContinue={handleContinue}
            score={score}
          />
        )}

        {phase === "gameover" && (
          <GameOverScreen key="gameover" onRestart={restart} score={score} maxScore={LEVELS.length * 10} />
        )}

        {phase === "victory" && (
          <VictoryScreen key="victory" onRestart={restart} score={score} maxScore={LEVELS.length * 10} />
        )}
      </AnimatePresence>
    </div>
  );
}
