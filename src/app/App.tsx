import { useState } from "react";
import { GamePhase, GameStats, LogEntry } from "./types/game";
import { StartScreen } from "./screens/StartScreen";
import { GameScreen } from "./screens/GameScreen";
import { ResultScreen } from "./screens/ResultScreen";

export default function App() {
  const [phase, setPhase] = useState<GamePhase>("start");
  const [companyName, setCompanyName] = useState("VinaBócLột JSC");
  const [stats, setStats] = useState<GameStats>({
    month: 1,
    progress: 0,
    dissatisfaction: 10,
    c_capital: 40000,
    v_capital: 60000,
    c_spent: 0,
    v_spent: 0,
    surplus: 0,
    ai_level: 0,
    initial_t: 100000,
    initial_c: 40000,
    initial_v: 60000,
    m_prime: 0,
    mass_surplus: 0,
  });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  const handleStartGame = (name: string, initialStats: GameStats) => {
    setCompanyName(name);
    setStats(initialStats);
    setLogs([]);
    setHistory([]);
    setPhase("playing");
  };

  const handleFinishGame = (finalStats: GameStats, finalLogs: LogEntry[], finalHistory: any[]) => {
    setStats(finalStats);
    setLogs(finalLogs);
    setHistory(finalHistory);
    setPhase("result");
  };

  const handleRestart = () => {
    setPhase("start");
  };

  return (
    <div
      className="h-screen overflow-hidden bg-background text-foreground"
      style={{ fontFamily: "monospace" }}
    >
      {phase === "start" && (
        <StartScreen onStart={handleStartGame} />
      )}

      {phase === "playing" && (
        <GameScreen
          companyName={companyName}
          initialStats={stats}
          onFinish={handleFinishGame}
        />
      )}

      {phase === "result" && (
        <ResultScreen
          companyName={companyName}
          stats={stats}
          logs={logs}
          history={history}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}

