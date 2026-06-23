import React, { useState, useEffect, useRef } from "react";
import { GameStats, LogEntry, GameEvent, EventType } from "../types/game";
import { 
  Clock, TrendingUp, AlertTriangle, Cpu, Users, Wallet, Info, 
  HelpCircle, Check, Flame, MessageSquare, ChevronRight, Play, Award
} from "lucide-react";

interface GameScreenProps {
  companyName: string;
  initialStats: GameStats;
  onFinish: (finalStats: GameStats, logs: LogEntry[], history: any[]) => void;
}

interface GameParticle {
  id: string;
  x: number; // percentage
  y: number; // percentage
  text: string;
  color: string;
  type: "code" | "money" | "sweat" | "click-feedback";
}

interface ClickableItem {
  id: string;
  x: number; // percentage
  y: number; // percentage
  type: "bug" | "coffee";
  emoji: string;
  size: number;
}

export function GameScreen({ companyName, initialStats, onFinish }: GameScreenProps) {
  // Core stats state
  const [stats, setStats] = useState<GameStats>({ ...initialStats });
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "init",
      month: 0,
      message: `[KHỞI ĐỘNG] ${companyName} bắt đầu dự án. Tổng vốn T = $${initialStats.initial_t.toLocaleString()}. Hãy chọn chế độ làm việc cho Tháng 1 để sản sinh thặng dư!`,
      type: "system"
    }
  ]);
  const [history, setHistory] = useState<any[]>([
    { month: 0, progress: 0, dissatisfaction: initialStats.dissatisfaction, surplus: 0 }
  ]);

  // Phase control: 'plan' (setting lever) | 'working' (countdown phase) | 'event' (showing popup)
  const [gamePhase, setGamePhase] = useState<"plan" | "working" | "event">("plan");
  
  // Selected Mode from the lever
  const [selectedMode, setSelectedMode] = useState<"normal" | "ot" | "ai">("normal");
  
  // Real-time work session states
  const [workTimeLeft, setWorkTimeLeft] = useState<number>(10.0); // 10 seconds
  const [particles, setParticles] = useState<GameParticle[]>([]);
  const [clickables, setClickables] = useState<ClickableItem[]>([]);
  
  // Modals & overlay control
  const [activeEvent, setActiveEvent] = useState<GameEvent | null>(null);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  
  // Buffs and penalties
  const [isStriking, setIsStriking] = useState(false);
  const [strikePenalty, setStrikePenalty] = useState(false); // 50% speed penalty next turn if cracked down
  const [activeEffectOverlay, setActiveEffectOverlay] = useState<string | null>(null);

  // References for positioning and intervals
  const workerRoomRef = useRef<HTMLDivElement>(null);
  const bossRoomRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const itemSpawnerRef = useRef<NodeJS.Timeout | null>(null);
  const particleSpawnerRef = useRef<NodeJS.Timeout | null>(null);

  // Refs to track dissatisfaction and progress in real-time to avoid stale closure updates in timer loops
  const activeDissatisfactionRef = useRef<number>(initialStats.dissatisfaction);
  const activeProgressRef = useRef<number>(initialStats.progress);

  // Dynamic surplus value calculations based on Karl Marx's theory
  const getWorkdayDetails = (mode: "normal" | "ot" | "ai", aiLevel: number) => {
    const effectiveAiLevel = mode === "ai" ? aiLevel + 1 : aiLevel;
    const t = 4 / (1 + effectiveAiLevel * 0.4);
    const totalHours = mode === "ot" ? 12.0 : 8.0;
    const tPrime = totalHours - t;
    const mPrime = (tPrime / t) * 100;
    return {
      t: Number(t.toFixed(2)),
      tPrime: Number(tPrime.toFixed(2)),
      totalHours,
      mPrime: Math.round(mPrime)
    };
  };

  const monthlySalaryCost = Math.round(initialStats.initial_v / 6);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      stopWorkSession();
    };
  }, []);

  // Log helper
  const addLog = (message: string, type: LogEntry["type"]) => {
    setLogs(prev => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        month: stats.month,
        message,
        type
      }
    ]);
  };

  // Sound/VFX feedback mock via particles
  const spawnFeedbackParticle = (x: number, y: number, text: string, color: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setParticles(prev => [
      ...prev,
      { id, x, y, text, color, type: "click-feedback" }
    ]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 1200);
  };

  // 1. COMMENCE MONTHLY WORK SESSION (THE 5S COUNTDOWN)
  const startWorkSession = () => {
    if (gamePhase !== "plan") return;

    // Check budget before starting
    const currentWages = stats.v_capital;
    const upgradeCost = Math.round(stats.initial_c * 0.30); // Difficulty increase: AI upgrade costs 30% c
    
    if (selectedMode === "ai" && stats.c_capital < upgradeCost) {
      addLog("[CẢNH BÁO] Không đủ Tư bản bất biến (c) để nâng cấp AI!", "warning");
      return;
    }
    
    if (currentWages < monthlySalaryCost) {
      addLog("[CẢNH BÁO] Quỹ lương (v) cạn kiệt, không đủ trả lương công nhân!", "warning");
    }

    setGamePhase("working");
    setWorkTimeLeft(10.0);
    setParticles([]);
    setClickables([]);
    setActiveEffectOverlay(selectedMode);

    let nextStats = { ...stats };
    let cSpent = 0;
    let vSpent = 0;
    let newAiLevel = nextStats.ai_level;

    // Apply immediate financial cost at start of month
    if (selectedMode === "ai") {
      cSpent = upgradeCost;
      nextStats.c_capital -= cSpent;
      nextStats.c_spent += cSpent;
      newAiLevel += 1;
      nextStats.ai_level = newAiLevel;
    }

    // Pay wages for the month (both normal, OT, and AI modes pay salary v)
    vSpent = monthlySalaryCost;
    nextStats.v_capital -= vSpent;
    nextStats.v_spent += vSpent;

    // Speed modifiers
    const finalEfficiency = strikePenalty ? 0.5 : 1.0;
    if (strikePenalty) setStrikePenalty(false); // Reset penalty for next turn

    // Calculate necessary & surplus labor hours based on C. Marx's theory
    const necessaryTime = 4 / (1 + newAiLevel * 0.4);
    const totalWorkHours = selectedMode === "ot" ? 12.0 : 8.0;
    const surplusTime = totalWorkHours - necessaryTime;
    const mPrime = (surplusTime / necessaryTime) * 100;
    const totalSurplusGenerated = Math.round((mPrime / 100) * vSpent);

    nextStats.m_prime = Math.round(mPrime);
    nextStats.mass_surplus = 0; // Reset monthly surplus mass at start of month
    
    // Initialize refs with stats before work session starts
    activeDissatisfactionRef.current = nextStats.dissatisfaction;
    activeProgressRef.current = nextStats.progress;
    
    setStats(nextStats);

    // Calculate goals to accumulate over 100 ticks (100ms each)
    let totalProgressGain = 16.6;
    let totalDissatisfactionChange = 0;

    const aiProgressBonus = newAiLevel * 8;

    if (selectedMode === "normal") {
      totalProgressGain = (16.6 + aiProgressBonus) * finalEfficiency;
      totalDissatisfactionChange = -8; // less satisfaction recovery
    } else if (selectedMode === "ot") {
      totalProgressGain = (30 + aiProgressBonus) * finalEfficiency;
      totalDissatisfactionChange = 35; // more dissatisfaction
    } else if (selectedMode === "ai") {
      totalProgressGain = (16.6 + aiProgressBonus) * finalEfficiency;
      totalDissatisfactionChange = -3;
    }

    const tickIntervalMs = 100;
    const totalTicks = 100; // 100 ticks = 10 seconds (100 * 100ms)
    let currentTick = 0;

    // Timer Loop
    timerRef.current = setInterval(() => {
      currentTick += 1;
      const timeLeft = Math.max(0, 10.0 - (currentTick * 0.1));
      setWorkTimeLeft(Number(timeLeft.toFixed(1)));

      const tickProgress = totalProgressGain / totalTicks;
      const tickDissatisfaction = totalDissatisfactionChange / totalTicks;
      const tickSurplus = totalSurplusGenerated / totalTicks;

      activeDissatisfactionRef.current = Math.max(0, Math.min(100, activeDissatisfactionRef.current + tickDissatisfaction));
      activeProgressRef.current = Math.min(100, activeProgressRef.current + tickProgress);

      if (activeDissatisfactionRef.current >= 100) {
        stopWorkSession();
        
        // Reset progress of this month immediately to 0 due to Strike
        const prevMonthProgress = history[history.length - 1]?.progress || 0;
        
        activeProgressRef.current = prevMonthProgress;
        activeDissatisfactionRef.current = 100;

        setStats(prev => ({
          ...prev,
          progress: prevMonthProgress,
          dissatisfaction: 100,
          surplus: prev.surplus + tickSurplus
        }));

        setIsStriking(true);
        setGamePhase("event");
        
        const strikeEvent: GameEvent = {
          id: "strike",
          title: "🔥 LÀN SÓNG ĐÌNH CÔNG BÙNG NỔ!",
          description: `Nhân viên của ${companyName} đình công vì bị bóc lột quá đà! Mức bất mãn đạt 100%. Tiến độ dự án tháng này đã bị đóng băng và bằng 0%, bạn vẫn bị trừ tiền lương duy trì. Hãy đưa ra quyết định xử lý!`,
          choices: [
            {
              id: "negotiate",
              text: "Thỏa hiệp, ký cam kết & thưởng nóng",
              description: "Chi thêm $15,000 từ quỹ lương (v) để thưởng nóng. Bất mãn lập tức giảm về 30%."
            },
            {
              id: "crackdown",
              text: "Trấn áp, đe dọa đuổi việc lập tức",
              description: "Không tốn đồng nào. Bất mãn giảm về 70%, nhưng tháng sau hiệu suất gõ code giảm 50% vì làm việc đối phó."
            }
          ]
        };
        setActiveEvent(strikeEvent);
        return;
      }

      setStats(prev => ({
        ...prev,
        progress: activeProgressRef.current,
        dissatisfaction: activeDissatisfactionRef.current,
        surplus: prev.surplus + tickSurplus,
        m_prime: Math.round(mPrime),
        mass_surplus: prev.mass_surplus + tickSurplus
      }));

      if (currentTick >= totalTicks) {
        stopWorkSession();
        finishMonthlyWork(nextStats, totalProgressGain, vSpent, cSpent, totalSurplusGenerated);
      }
    }, tickIntervalMs);

    // Spawning particles automatically during work
    particleSpawnerRef.current = setInterval(() => {
      // Code particle from worker
      const isOt = selectedMode === "ot";
      const isAi = selectedMode === "ai";
      
      // Developer particles
      const devCodeText = ["{...}", "Lao động sống", "t (Lao động tất yếu)", "t' (Lao động thặng dư)", "Hao phí sức lao động", "Tạo giá trị mới", "Sức lao động v"][Math.floor(Math.random() * 7)];
      const devPartId = Math.random().toString(36).substring(2, 9);
      setParticles(prev => [
        ...prev,
        {
          id: devPartId,
          x: 20 + Math.random() * 50,
          y: 65 + Math.random() * 20,
          text: isOt ? "🔥 " + devCodeText : isAi ? "🤖 " + devCodeText : devCodeText,
          color: isOt ? "text-red-400 font-bold" : isAi ? "text-blue-400" : "text-green-400",
          type: "code"
        }
      ]);
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== devPartId));
      }, 1200);

      // Sweat particle if OT
      if (isOt && Math.random() < 0.6) {
        const sweatId = Math.random().toString(36).substring(2, 9);
        setParticles(prev => [
          ...prev,
          {
            id: sweatId,
            x: 20 + Math.random() * 50,
            y: 60 + Math.random() * 15,
            text: ["💦 Bóc lột tuyệt đối", "🥵 OT", "😭 Kiệt sức", "💤 Buồn ngủ"][Math.floor(Math.random() * 4)],
            color: "text-red-300 font-bold text-[9px]",
            type: "sweat"
          }
        ]);
        setTimeout(() => {
          setParticles(prev => prev.filter(p => p.id !== sweatId));
        }, 1200);
      }

      // Money particle from boss
      if (Math.random() < 0.5) {
        const bossPartId = Math.random().toString(36).substring(2, 9);
        setParticles(prev => [
          ...prev,
          {
            id: bossPartId,
            x: 35 + Math.random() * 30,
            y: 15 + Math.random() * 20,
            text: isOt ? "+M (Tích lũy tuyệt đối)" : isAi ? "+M (Thặng dư siêu ngạch)" : "+M (Thặng dư)",
            color: "text-yellow-400 font-black",
            type: "money"
          }
        ]);
        setTimeout(() => {
          setParticles(prev => prev.filter(p => p.id !== bossPartId));
        }, 1200);
      }
    }, 200);

    // Spawning interactive Clickables (spawn rate 400ms)
    itemSpawnerRef.current = setInterval(() => {
      const typeRand = Math.random();
      let type: "bug" | "coffee" = "bug";
      let emoji = "🐞";
      const x = 15 + Math.random() * 70;
      const y = 55 + Math.random() * 25;

      if (typeRand < 0.6) {
        // 60% chance for Bug (in Worker Room)
        type = "bug";
        emoji = "🐞";
      } else {
        // 40% chance for Coffee (in Worker Room)
        type = "coffee";
        emoji = "☕";
      }

      const itemId = Math.random().toString(36).substring(2, 9);
      setClickables(prev => [...prev, { id: itemId, x, y, type, emoji, size: 28 + Math.random() * 10 }]);

      // Fade out after 1.6s if not clicked
      setTimeout(() => {
        setClickables(prev => prev.filter(item => item.id !== itemId));
      }, 1600);

    }, 400);
  };

  const stopWorkSession = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (itemSpawnerRef.current) clearInterval(itemSpawnerRef.current);
    if (particleSpawnerRef.current) clearInterval(particleSpawnerRef.current);
    setActiveEffectOverlay(null);
  };

  // Clickable Item Interactions
  const handleItemClick = (e: React.MouseEvent, item: ClickableItem) => {
    e.stopPropagation();
    
    // Remove clicked item
    setClickables(prev => prev.filter(i => i.id !== item.id));

    // Get position relative to the main panel
    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
    const clickX = item.x;
    const clickY = item.y;

    if (item.type === "bug") {
      // Bug smash: progress +0.5% (reduced from +1.5% for balance)
      activeProgressRef.current = Math.min(100, activeProgressRef.current + 0.5);
      setStats(prev => ({
        ...prev,
        progress: activeProgressRef.current
      }));
      spawnFeedbackParticle(clickX, clickY - 5, "ĐẬP BUG! +0.5% Code", "text-green-300 font-bold");
    } else if (item.type === "coffee") {
      // Coffee boost: dissatisfaction -1% (reduced from -3% for balance)
      activeDissatisfactionRef.current = Math.max(0, activeDissatisfactionRef.current - 1.0);
      setStats(prev => ({
        ...prev,
        dissatisfaction: activeDissatisfactionRef.current
      }));
      spawnFeedbackParticle(clickX, clickY - 5, "☕ CAFE! Bất mãn -1%", "text-blue-300 font-bold");
    }
  };

  // 2. FINISH MONTHLY WORK (TRANSITION TO EVENT PHASE)
  const finishMonthlyWork = (
    baseStats: GameStats, 
    progressGain: number, 
    vSpent: number, 
    cSpent: number, 
    surplusGenerated: number
  ) => {
    // Determine the log entry for the monthly work
    let workLog = "";
    let logType: LogEntry["type"] = "action";

    // Calculate details for logs
    const currentAiLevel = selectedMode === "ai" ? baseStats.ai_level : baseStats.ai_level;
    const details = getWorkdayDetails(selectedMode, currentAiLevel);

    if (selectedMode === "normal") {
      workLog = `[HÀNH ĐỘNG] Tháng ${stats.month}: Làm 8h (tất yếu ${details.t}h, thặng dư ${details.tPrime}h). Tỷ suất bóc lột m' = ${details.mPrime}%. Tạo khối lượng thặng dư M = $${surplusGenerated.toLocaleString()} từ lương (v).`;
      logType = "action";
    } else if (selectedMode === "ot") {
      workLog = `[HÀNH ĐỘNG] Tháng ${stats.month}: ÉP TĂNG CA 12h (tất yếu ${details.t}h, thặng dư ${details.tPrime}h). Bóc lột thặng dư tuyệt đối m' = ${details.mPrime}%. Thu khối lượng thặng dư M = $${surplusGenerated.toLocaleString()}.`;
      logType = "warning";
    } else if (selectedMode === "ai") {
      workLog = `[HÀNH ĐỘNG] Tháng ${stats.month}: Nâng cấp AI (AI Lvl ${baseStats.ai_level}). Rút ngắn giờ tất yếu còn ${details.t}h. Bóc lột thặng dư tương đối m' = ${details.mPrime}%, thu khối lượng thặng dư M = $${surplusGenerated.toLocaleString()}.`;
      logType = "success";
    }

    addLog(workLog, logType);

    // Check if dissatisfaction hit 100% (STRIKE triggers)
    // We fetch the latest values calculated in the interval
    setStats(latestStats => {
      const strikeHappening = latestStats.dissatisfaction >= 100;
      
      if (strikeHappening) {
        setIsStriking(true);
        setGamePhase("event");
        
        const strikeEvent: GameEvent = {
          id: "strike",
          title: "🔥 LÀN SÓNG ĐÌNH CÔNG BÙNG NỔ!",
          description: `Nhân viên của ${companyName} đình công vì bị bóc lột quá đà! Mức bất mãn đạt 100%. Tiến độ dự án tháng này đã bị phong tỏa (0%), bạn vẫn bị trừ tiền lương duy trì. Hãy đưa ra quyết định xử lý!`,
          choices: [
            {
              id: "negotiate",
              text: "Thỏa hiệp, ký cam kết & thưởng nóng",
              description: "Chi thêm $15,000 từ quỹ lương (v) để thưởng nóng. Bất mãn lập tức giảm về 30%."
            },
            {
              id: "crackdown",
              text: "Trấn áp, đe dọa đuổi việc lập tức",
              description: "Không tốn đồng nào. Bất mãn giảm về 70%, nhưng tháng sau hiệu suất gõ code giảm 50% vì làm việc đối phó."
            }
          ]
        };
        
        // Progress generated this month is revoked because they went on strike
        const prevMonthProgress = history[history.length - 1]?.progress || 0;
        const adjustedStats = {
          ...latestStats,
          progress: prevMonthProgress, // Reset progress back to start of month
        };
        
        setActiveEvent(strikeEvent);
        return adjustedStats;
      } else {
        // Roll for regular random events
        const eventTriggered = rollRandomEvent(latestStats);
        if (eventTriggered) {
          setGamePhase("event");
        } else {
          advanceMonth(latestStats, "", "system");
        }
        return latestStats;
      }
    });
  };

  // Roll Mid-month random events
  const rollRandomEvent = (currentStats: GameStats): boolean => {
    // Only roll from Month 2 onwards
    if (currentStats.month <= 1 || currentStats.month > 6) return false;
    
    const rand = Math.random();
    if (rand < 0.60) { // Difficulty increase: 60% event probability
      const isInflation = Math.random() < 0.5;
      if (isInflation) {
        const inflationEvent: GameEvent = {
          id: "inflation",
          title: "📈 BÃO LẠM PHÁT HOÀNH HÀNH",
          description: "Chi phí sinh hoạt leo thang! Tập thể nhân viên đòi tăng lương. Bạn phải chọn chi thêm quỹ lương hoặc làm tăng thanh Bất mãn.",
          choices: [
            {
              id: "agree_inflation",
              text: "Duyệt tăng lương (Chi quỹ lương v)",
              description: "Trừ thêm $15,000 từ quỹ lương (v). Bất mãn giảm 10%."
            },
            {
              id: "refuse_inflation",
              text: "Từ chối yêu sách",
              description: "Không tốn tiền. Bất mãn tăng ngay 25%."
            }
          ]
        };
        setActiveEvent(inflationEvent);
      } else {
        const serverFireEvent: GameEvent = {
          id: "server_fire",
          title: "⚡ CHÁY SERVER PHÒNG MÁY!",
          description: "Hệ thống server bị chập cháy nghiêm trọng do hoạt động quá công suất! Bạn buộc phải trừ tiền bảo trì máy móc (c) để khắc phục sự cố, và tiến độ tháng này sẽ hoàn toàn không tăng (0%).",
          choices: [
            {
              id: "pay_repair",
              text: "Trừ tiền bảo trì máy móc (c) để sửa chữa",
              description: "Trừ $15,000 từ quỹ máy móc (c). Tiến độ công việc tháng này bằng 0%."
            }
          ]
        };
        setActiveEvent(serverFireEvent);
      }
      return true;
    }
    return false;
  };

  // Handle Event Choices
  const handleEventChoice = (choiceId: string) => {
    if (!activeEvent) return;

    let updatedStats = { ...stats };
    let logMsg = "";
    let logType: LogEntry["type"] = "event";

    if (activeEvent.id === "strike") {
      setIsStriking(false);

      if (choiceId === "negotiate") {
        const bonus = 15000;
        updatedStats.v_capital -= bonus;
        updatedStats.v_spent += bonus;
        updatedStats.dissatisfaction = 30;
        logMsg = `[ĐÌNH CÔNG] Sếp nhượng bộ, trích $${bonus.toLocaleString()} quỹ lương để thưởng nóng. Bất mãn hạ về 30%. Tiến độ tháng này tăng 0%.`;
        logType = "success";
      } else {
        updatedStats.dissatisfaction = 70;
        setStrikePenalty(true);
        logMsg = `[ĐÌNH CÔNG] Sếp đe dọa đuổi việc. Nhân viên bị trấn áp quay lại làm (Bất mãn giảm còn 70%). Tiến độ tháng này tăng 0%, tháng sau giảm 50% hiệu suất.`;
        logType = "warning";
      }
      setActiveEvent(null);
      advanceMonth(updatedStats, logMsg, logType);
    } else if (activeEvent.id === "inflation") {
      if (choiceId === "agree_inflation") {
        const cost = 15000;
        updatedStats.v_capital -= cost;
        updatedStats.v_spent += cost;
        updatedStats.dissatisfaction = Math.max(0, updatedStats.dissatisfaction - 10);
        logMsg = `[BIẾN CỐ] Lạm phát: Sếp đồng ý hỗ trợ $${cost.toLocaleString()} quỹ lương (v). Bất mãn giảm 10%.`;
        logType = "success";
      } else {
        updatedStats.dissatisfaction = Math.min(100, updatedStats.dissatisfaction + 25);
        logMsg = `[BIẾN CỐ] Lạm phát: Sếp từ chối hỗ trợ. Bất mãn nhân sự tăng +25%.`;
        logType = "warning";
      }
      setActiveEvent(null);
      advanceMonth(updatedStats, logMsg, logType);
    } else if (activeEvent.id === "server_fire") {
      if (choiceId === "pay_repair") {
        const cost = 15000;
        updatedStats.c_capital -= cost;
        updatedStats.c_spent += cost;
        
        // Force progress to 0
        const prevMonthProgress = history[history.length - 1]?.progress || 0;
        updatedStats.progress = prevMonthProgress;

        logMsg = `[BIẾN CỐ] Cháy Server: Trừ $${cost.toLocaleString()} quỹ c bảo trì. Tiến độ tháng ${stats.month} hoàn toàn bằng 0%.`;
        logType = "warning";
      }
      setActiveEvent(null);
      advanceMonth(updatedStats, logMsg, logType);
    }
  };

  // 3. ADVANCE TO NEXT MONTH OR END GAME
  const advanceMonth = (nextStats: GameStats, latestLog: string, logType: LogEntry["type"]) => {
    const currentMonth = nextStats.month;
    
    // Add history snapshot
    const newSnapshot = {
      month: currentMonth,
      progress: nextStats.progress,
      dissatisfaction: nextStats.dissatisfaction,
      surplus: nextStats.surplus,
      m_prime: nextStats.m_prime,
      mass_surplus: nextStats.mass_surplus
    };
    
    const updatedHistory = [...history, newSnapshot];
    setHistory(updatedHistory);

    if (latestLog) {
      addLog(latestLog, logType);
    }

    const isCompleted = nextStats.progress >= 99.5;
    const isBankrupt = (nextStats.v_capital < 0 || nextStats.c_capital < 0) && !isCompleted;
    const wasAlreadyCompleted = history[history.length - 1]?.progress >= 99.5;

    // Log achievement when hitting 100% for the first time
    if (isCompleted && !wasAlreadyCompleted) {
      setTimeout(() => {
        addLog(`[THÀNH TỰU] Dự án đạt 100% tiến độ! Nhưng với tư thế của một nhà tư bản, bạn tiếp tục bóc lột sức lao động đến hết tháng thứ 6 để tối đa hóa tích lũy thặng dư!`, "success");
      }, 50);
    }

    if (currentMonth >= 6 || isBankrupt) {
      // Terminate game
      let endMsg = "";
      if (isBankrupt) {
        endMsg = `[GAME OVER] Doanh nghiệp phá sản do cạn kiệt ngân sách ở tháng ${currentMonth}!`;
      } else if (isCompleted) {
        endMsg = `[THÀNH CÔNG] Bàn giao dự án xuất sắc sau 6 tháng! Tổng thặng dư tích lũy: $${Math.round(nextStats.surplus).toLocaleString()}.`;
      } else {
        endMsg = `[HẾT LƯỢT] Kết thúc 6 tháng làm việc. Dự án thất bại do chỉ đạt ${nextStats.progress.toFixed(1)}% tiến độ (cần >= 100%).`;
      }

      const finalLogs = [
        ...logs,
        ...(latestLog ? [{ id: "l-last", month: currentMonth, message: latestLog, type: logType }] : []),
        { id: "game-end", month: currentMonth, message: endMsg, type: isCompleted ? "success" : "warning" }
      ];

      setTimeout(() => {
        onFinish(nextStats, finalLogs, updatedHistory);
      }, 1000);
    } else {
      // Go back to planning mode for the next month
      setStats({
        ...nextStats,
        month: currentMonth + 1
      });
      setGamePhase("plan");
    }
  };

  // Tooltip lists
  const MARX_TOOLTIPS: { [key: string]: { term: string; formula: string; explanation: string } } = {
    T: {
      term: "Tổng Vốn Tư Bản (T)",
      formula: "T = c + v",
      explanation: "Lượng vốn ban đầu dùng để mua tư liệu sản xuất (c) và sức lao động (v) nhằm thiết lập quan hệ giai cấp và bóc lột sức lao động của công nhân làm thuê."
    },
    c: {
      term: "Tư Bản Bất Biến (c) - Máy Móc",
      formula: "Giá trị chuyển dịch nguyên vẹn, không tự tăng thêm",
      explanation: "Tiền mua máy móc, server, AI. Theo C. Mác, máy móc KHÔNG tạo ra giá trị mới hay thặng dư, chúng chỉ dịch chuyển hao mòn của mình vào sản phẩm."
    },
    v: {
      term: "Tư Bản Khả Biến (v) - Quỹ Lương",
      formula: "Nguồn gốc duy nhất tạo ra giá trị mới và thặng dư",
      explanation: "Tiền thuê sức lao động. Sức lao động của con người là nguồn duy nhất tạo ra một lượng giá trị mới lớn hơn giá trị của bản thân nó, sinh ra thặng dư cho nhà tư bản."
    },
    t: {
      term: "Giá Trị Thặng Dư Tích Lũy (t)",
      formula: "t = Tổng số khối lượng thặng dư M tích lũy",
      explanation: "Toàn bộ lượng giá trị dôi ra ngoài giá trị sức lao động do công nhân tạo ra cho nhà tư bản và bị nhà tư bản chiếm đoạt."
    },
    m_prime: {
      term: "Tỷ suất giá trị thặng dư (m')",
      formula: "m' = (m / v) * 100% = (t' / t) * 100%",
      explanation: "Phản ánh trình độ bóc lột (khai thác) sức lao động làm thuê. Tính bằng tỷ lệ % giữa thặng dư (m) và lương (v), hoặc thời gian thặng dư (t') và thời gian tất yếu (t)."
    },
    M: {
      term: "Khối lượng giá trị thặng dư (M)",
      formula: "M = m' * V (V là tổng tư bản khả biến)",
      explanation: "Phản ánh quy mô thặng dư mà sếp thu được. Phụ thuộc vào trình độ bóc lột (m') và tổng số công nhân/quỹ lương được sử dụng (V)."
    },
    H: {
      term: "Giá Trị Hàng Hóa (H)",
      formula: "H = c_spent + v_spent + t",
      explanation: "Giá trị của phần mềm sản xuất ra. Nó chỉ được thực hiện hóa thành tiền mặt nếu bàn giao dự án thành công (Tiến độ >= 100%)."
    }
  };

  return (
    <div className="h-screen bg-[#120c08] text-[#f4edd2] font-mono flex flex-col p-2 relative overflow-hidden">
      {/* SCANLINE CRT EFFECT */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none z-10"></div>

      {/* Visual Workspace Wrapper (No Shake) */}
      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col gap-2 z-20 min-h-0">
        
        {/* Top Header stats */}
        <div className="bg-[#1e140d] border-2 border-[#c8881a] px-3 py-2 rounded flex flex-wrap items-center justify-between gap-2 shadow-md relative flex-shrink-0">
          
          {/* Neon warning lamp if dissatisfaction is high */}
          {stats.dissatisfaction >= 75 && (
            <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full border-2 border-red-500 animate-pulse-warning z-30 flex items-center justify-center text-[10px] font-black text-white">
              🚨
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="text-[#c8881a] font-bold uppercase tracking-wider flex items-center gap-1">
              <Clock size={16} /> Tháng:
              <span className="text-xl text-yellow-300 font-black ml-1">{stats.month} / 6</span>
            </div>
            
            {/* Progress */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9a7a4a] uppercase font-bold flex items-center gap-1">
                <TrendingUp size={14} /> Tiến độ:
              </span>
              <div className="w-32 md:w-48 bg-[#2a1e10] h-4 border border-[#c8881a]/30 rounded overflow-hidden relative">
                <div 
                  className="bg-gradient-to-r from-yellow-600 to-yellow-400 h-full transition-all duration-500"
                  style={{ width: `${Math.min(100, stats.progress)}%` }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white mix-blend-difference">
                  {stats.progress.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          {/* Working countdown indicator */}
          {gamePhase === "working" && (
            <div className="bg-red-950 border border-red-500 px-3 py-1 text-xs font-bold text-red-400 animate-pulse rounded uppercase tracking-wider">
              ⚡ Đang làm việc: {workTimeLeft} giây còn lại
            </div>
          )}

          {/* Dissatisfaction */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-red-400 uppercase font-bold flex items-center gap-1">
              <AlertTriangle size={14} /> Bất Mãn:
            </span>
            <div className="w-24 md:w-36 bg-[#2a1e10] h-4 border border-red-800/30 rounded overflow-hidden relative">
              <div 
                className="bg-red-600 h-full transition-all duration-300"
                style={{ width: `${stats.dissatisfaction}%` }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white mix-blend-difference">
                {stats.dissatisfaction.toFixed(0)}%
              </div>
            </div>
          </div>
        </div>

        {/* Mid grid content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 flex-1 min-h-0">
          
          {/* LEFT PANEL: The graphics visual workspace */}
          <div className="flex flex-col gap-2 min-h-0">
            
            {/* Real-time Workspace Visualizer */}
            <div className="flex-1 bg-[#1a110a] border-2 border-[#c8881a] rounded flex flex-col overflow-hidden relative min-h-0 shadow-lg">
              
              {/* Overlay for work session styles */}
              {activeEffectOverlay === "ot" && (
                <div className="absolute inset-0 bg-red-600/10 pointer-events-none z-30 border-4 border-red-600 animate-pulse"></div>
              )}
              {activeEffectOverlay === "ai" && (
                <div className="absolute inset-0 bg-blue-600/10 pointer-events-none z-30 border-4 border-blue-500 animate-pulse"></div>
              )}



              {/* Upper Portion: Boss Room */}
              <div className="flex-1 border-b border-[#c8881a]/20 relative overflow-hidden bg-[#22170e] flex items-center justify-center" ref={bossRoomRef}>
                <img 
                  src="/boss.png" 
                  alt="Boss office" 
                  className={`w-full h-full object-cover opacity-80 ${stats.surplus > 40000 ? 'brightness-110' : 'brightness-90'}`}
                />
                
                {/* Boss thoughts/chat bubble */}
                <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none">
                  <div className="bg-[#120c08]/85 border border-[#c8881a]/30 px-2 py-0.5 rounded text-[9px] font-bold text-[#c8881a] self-start uppercase tracking-wider">
                    Phòng Tổng Giám Đốc (Boss Office)
                  </div>
                  
                  <div className="bg-[#120c08]/90 border border-yellow-600 px-3 py-1.5 rounded text-[11px] text-yellow-300 font-bold self-end animate-bounce max-w-[200px]">
                    {isStriking ? (
                      <span className="text-red-500 font-black">"Lũ lười biếng này! Giải quyết đình công mau!"</span>
                    ) : gamePhase === "working" ? (
                      selectedMode === "ot" ? (
                        <span className="text-red-400 animate-pulse">"Nhanh lên! Viết code xuyên đêm cho tôi! Hahaha 💸"</span>
                      ) : selectedMode === "ai" ? (
                        <span className="text-blue-400">"Hệ thống AI đang gánh doanh nghiệp! Quá tuyệt!"</span>
                      ) : (
                        <span>"Làm việc có kế hoạch. Sinh lời thặng dư bền vững."</span>
                      )
                    ) : stats.surplus > 45000 ? (
                      <span className="text-green-400">"Quá nhiều thặng dư (t). Sắp đổi xe hơi mới rồi!"</span>
                    ) : (
                      <span>"Kéo cần gạt bên phải để chọn chế độ bóc lột tháng này."</span>
                    )}
                  </div>
                </div>

              </div>

              {/* Lower Portion: Workers Room */}
              <div className="flex-1 relative overflow-hidden bg-[#18110b] flex items-center justify-center" ref={workerRoomRef}>
                <img 
                  src="/workers.png" 
                  alt="Developer space" 
                  className={`w-full h-full object-cover transition-all duration-300 ${
                    isStriking ? "grayscale brightness-40" : 
                    stats.dissatisfaction > 85 ? "sepia hue-rotate-320 brightness-60" : 
                    stats.dissatisfaction > 50 ? "brightness-75" : "opacity-85"
                  }`}
                />

                {/* Workers overlays */}
                <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none">
                  <div className="bg-[#120c08]/85 border border-[#c8881a]/30 px-2 py-0.5 rounded text-[9px] font-bold text-[#c4a870] self-start uppercase tracking-wider">
                    Phòng Dev (Developer Cubicles)
                  </div>

                  {/* Strike Block */}
                  {isStriking && (
                    <div className="absolute inset-0 bg-red-950/85 flex flex-col items-center justify-center z-10 border-t border-b border-red-600 animate-pulse">
                      <Flame className="text-red-500 animate-bounce mb-1" size={24} />
                      <div className="text-red-500 font-black text-base tracking-widest uppercase">ĐÌNH CÔNG PHẢN KHÁNG!</div>
                      <div className="text-red-300 text-[10px] text-center px-4 mt-0.5">Mọi máy tính bị khóa. Yêu cầu sếp thỏa hiệp tiền thưởng!</div>
                    </div>
                  )}

                  {/* Dev thoughts */}
                  {!isStriking && (
                    <div className="bg-[#120c08]/90 border border-[#c8881a]/25 px-2.5 py-1.5 rounded text-[10px] text-yellow-100 font-bold self-start animate-pulse max-w-[220px]">
                      {gamePhase === "working" ? (
                        selectedMode === "ot" ? (
                          <span className="text-red-400 font-extrabold animate-pulse">"OT điên cuồng... Tôi kiệt quệ mất... 😭"</span>
                        ) : selectedMode === "ai" ? (
                          <span className="text-blue-300">"Học cách viết prompt để AI code hộ... Nhàn hẳn."</span>
                        ) : (
                          <span className="text-green-300">"Gõ code bình thường. Uống trà đá xả stress."</span>
                        )
                      ) : stats.dissatisfaction > 80 ? (
                        <span className="text-red-500 font-black">"Sếp bóc lột quá đáng! Hãy chuẩn bị đình công đi anh em!"</span>
                      ) : stats.dissatisfaction > 50 ? (
                        <span className="text-orange-400">"Lại OT... Lương còi cọc mà làm như trâu."</span>
                      ) : (
                        <span>"Sếp cứ đối xử nhân đạo là anh em cống hiến hết mình."</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Spawn Workers Room Clickable Items (Bugs 🐞 & Coffee ☕) */}
                {gamePhase === "working" && clickables.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => handleItemClick(e, item)}
                    style={{ 
                      left: `${item.x}%`, 
                      top: `${((item.y - 55) / 25) * 100}%`,
                      fontSize: `${item.size}px` 
                    }}
                    className="absolute z-50 pointer-events-auto cursor-pointer select-none active:scale-95 transition-transform animate-float-item drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] filter hover:brightness-125"
                  >
                    {item.emoji}
                  </button>
                ))}

              </div>



              {/* Spawn Particles (Floating logs / feedback numbers) */}
              {particles.map(p => (
                <div
                  key={p.id}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  className={`absolute z-50 pointer-events-none font-bold text-xs select-none animate-float-particle drop-shadow-[0_2px_4px_rgba(0,0,0,1)] ${p.color}`}
                >
                  {p.text}
                </div>
              ))}

            </div>
          </div>

          {/* RIGHT PANEL: Mechanical Control Lever & Dashboard */}
          <div className="flex flex-col gap-2 min-h-0">
            
            {/* THE MECHANICAL CONTROL LEVER CONSOLE */}
            <div className="bg-[#22170f] border-4 border-[#c8881a] shadow-[0_0_20px_rgba(200,136,26,0.2)] rounded p-4 relative">
              <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-yellow-500"></div>
              <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-yellow-500"></div>
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-yellow-500"></div>
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-yellow-500"></div>

              <h3 className="text-xs font-black text-[#c8881a] uppercase border-b border-[#c8881a]/20 pb-2 mb-4 text-center tracking-widest flex items-center justify-center gap-1.5">
                <span>🎛️ BẢNG ĐIỀU KHIỂN CƠ HỌC TƯ BẢN</span>
              </h3>

              {gamePhase === "plan" ? (
                <div className="space-y-4">
                  {/* Lever Control Display */}
                  <div className="bg-[#120c08] border-2 border-[#c8881a]/30 rounded p-3 flex items-center justify-between">
                    
                    {/* Metal Lever slots */}
                    <div className="flex flex-col gap-4 justify-between h-32 w-16 bg-[#1a110a] border border-[#c8881a]/20 rounded relative py-2 items-center">
                      {/* Lever line */}
                      <div className="absolute top-0 bottom-0 w-1 bg-yellow-950/60 left-1/2 transform -translate-x-1/2"></div>
                      
                      {/* Lever slots labels */}
                      <button 
                        onClick={() => setSelectedMode("ai")} 
                        className={`w-6 h-6 rounded-full border text-[9px] font-black z-20 flex items-center justify-center ${selectedMode === "ai" ? "bg-blue-600 text-white border-blue-400" : "bg-neutral-800 text-neutral-400 border-neutral-600"}`}
                      >
                        AI
                      </button>
                      <button 
                        onClick={() => setSelectedMode("normal")} 
                        className={`w-6 h-6 rounded-full border text-[9px] font-black z-20 flex items-center justify-center ${selectedMode === "normal" ? "bg-green-600 text-white border-green-400" : "bg-neutral-800 text-neutral-400 border-neutral-600"}`}
                      >
                        NOR
                      </button>
                      <button 
                        onClick={() => setSelectedMode("ot")} 
                        className={`w-6 h-6 rounded-full border text-[9px] font-black z-20 flex items-center justify-center ${selectedMode === "ot" ? "bg-red-600 text-white border-red-400" : "bg-neutral-800 text-neutral-400 border-neutral-600"}`}
                      >
                        OT
                      </button>

                      {/* Lever Physical Handle Knob */}
                      <div 
                        className={`absolute w-8 h-8 rounded-full bg-gradient-to-r from-yellow-300 to-[#c8881a] border-2 border-white shadow-lg cursor-pointer transform -translate-x-1/2 left-1/2 transition-all duration-300 z-30 flex items-center justify-center font-bold text-[10px] text-black ${
                          selectedMode === "ai" ? "top-1" :
                          selectedMode === "normal" ? "top-12" : "top-23"
                        }`}
                      >
                        |||
                      </div>
                    </div>

                    {/* Active Mode details panel */}
                    <div className="flex-1 pl-4 space-y-2">
                      <div className="text-xs font-black uppercase flex items-center gap-1.5">
                        <span className={`w-3.5 h-3.5 rounded-full ${
                          selectedMode === "normal" ? "bg-green-500 shadow-[0_0_6px_#22c55e]" :
                          selectedMode === "ot" ? "bg-red-500 shadow-[0_0_6px_#ef4444]" : "bg-blue-500 shadow-[0_0_6px_#3b82f6]"
                        }`}></span>
                        <span>CHẾ ĐỘ: {
                          selectedMode === "normal" ? "LÀM BÌNH THƯỜNG" :
                          selectedMode === "ot" ? "ÉP OT TĂNG CA" : "NÂNG CẤP AI"
                        }</span>
                      </div>
                      
                      <p className="text-[10px] text-[#9a7a4a] italic leading-tight">
                        {selectedMode === "normal" && '"Bóc lột thặng dư cơ bản: Thời gian lao động tất yếu và thặng dư cân bằng."'}
                        {selectedMode === "ot" && '"Bóc lột thặng dư tuyệt đối: Kéo dài ngày lao động (12h) để cưỡng đoạt thêm thặng dư."'}
                        {selectedMode === "ai" && '"Bóc lột thặng dư tương đối: Rút ngắn thời gian lao động tất yếu nhờ tăng năng suất AI."'}
                      </p>

                      {/* Stacked Workday Hour Bar */}
                      {(() => {
                        const details = getWorkdayDetails(selectedMode, stats.ai_level);
                        return (
                          <div className="space-y-1 my-1.5 bg-[#170f0a] p-2 border border-[#c8881a]/20 rounded">
                            <div className="flex justify-between text-[9px] font-bold">
                              <span className="text-cyan-400">Tất yếu (t): {details.t}h</span>
                              <span className="text-purple-400">Thặng dư (t'): {details.tPrime}h</span>
                            </div>
                            <div className="w-full bg-[#2a1e10] h-2 rounded overflow-hidden flex border border-[#c8881a]/10">
                              <div 
                                className="bg-cyan-500 h-full transition-all duration-300"
                                style={{ width: `${(details.t / details.totalHours) * 100}%` }}
                              ></div>
                              <div 
                                className="bg-purple-500 h-full transition-all duration-300"
                                style={{ width: `${(details.tPrime / details.totalHours) * 100}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-[8px] text-[#9a7a4a] leading-none pt-0.5">
                              <span>Tổng ngày: {details.totalHours}h</span>
                              <span className="font-bold text-yellow-400">m' = {details.mPrime}%</span>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="bg-[#22170e] p-2 border border-[#c8881a]/10 rounded text-[9px] text-[#c4a870] grid grid-cols-2 gap-x-2 gap-y-1">
                        <div>Tiến độ: <span className="font-bold text-yellow-400">{
                          selectedMode === "normal" ? `+${(16.6 + stats.ai_level * 8).toFixed(1)}%` :
                          selectedMode === "ot" ? `+${(30 + stats.ai_level * 8).toFixed(1)}%` : `+${(16.6 + (stats.ai_level + 1) * 8).toFixed(1)}%`
                        }</span></div>
                        <div>Bất mãn: <span className={`font-bold ${selectedMode === "ot" ? "text-red-400" : "text-green-400"}`}>{
                          selectedMode === "normal" ? "-8%" :
                          selectedMode === "ot" ? "+35%" : "-3%"
                        }</span></div>
                        <div>Vốn c: <span className="font-bold text-blue-400">{
                          selectedMode === "ai" ? `-$${Math.round(stats.initial_c * 0.30).toLocaleString()}` : "$0"
                        }</span></div>
                        <div>Lương v: <span className="font-bold text-red-400">-${monthlySalaryCost.toLocaleString()}</span></div>
                      </div>
                    </div>

                  </div>

                  {/* Pull Lever Start Button */}
                  <button
                    onClick={startWorkSession}
                    className="w-full py-3 bg-gradient-to-r from-[#c8881a] to-[#b07310] hover:from-[#e8d5a8] hover:to-[#c8881a] text-[#120c08] transition-all font-black text-sm uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(200,136,26,0.3)] rounded active:scale-[0.99]"
                  >
                    <Play size={16} fill="currentColor" /> Kéo cần gạt: Chạy tháng {stats.month}
                  </button>
                </div>
              ) : (
                // Month running UI
                <div className="h-44 flex flex-col justify-center items-center text-center space-y-4 bg-[#120c08] border border-[#c8881a]/20 rounded p-4 animate-fadeIn">
                  <div className="text-yellow-400 text-sm font-black animate-pulse flex items-center gap-2">
                    {selectedMode === "ot" && "⚠️ ĐANG VẮT KIỆT SỨC LAO ĐỘNG..."}
                    {selectedMode === "normal" && "💻 ĐANG GÕ CODE TẠO GIÁ TRỊ..."}
                    {selectedMode === "ai" && "🤖 HỆ THỐNG AI ĐANG VẬN HÀNH..."}
                  </div>
                  
                  {/* Realtime Click hint */}
                  <div className="text-[10px] text-[#c4a870] border border-dashed border-[#c8881a]/30 p-2 rounded animate-bounce">
                    🎯 NHANH TAY NHẤP CHUỘT: <br/>
                    🐞 (Đập Bug +Progress) | ☕ (Cafe -Bất mãn)
                  </div>

                  <div className="w-full bg-neutral-900 h-2 border border-neutral-700 rounded-full overflow-hidden">
                    <div 
                      className="bg-yellow-500 h-full transition-all duration-100" 
                      style={{ width: `${(workTimeLeft / 10.0) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] text-[#9a7a4a]">Hết lượt sau {workTimeLeft}s</span>
                </div>
              )}
            </div>

            {/* MARXIAN VARIABLES DASHBOARD */}
            <div className="bg-[#1e140d] border-2 border-[#c8881a] rounded p-3 shadow-lg relative flex flex-col flex-shrink-0">
              <h3 className="text-xs font-black text-[#c8881a] uppercase border-b border-[#c8881a]/20 pb-2 mb-3 flex items-center justify-between">
                <span>BIỂU THỨC KINH TẾ CHÍNH TRỊ MARX</span>
                <span className="text-[9px] text-[#9a7a4a] flex items-center gap-0.5 cursor-pointer" onClick={() => setActiveTooltip("T")}>
                  <Info size={11} /> Nhấp để học lý thuyết
                </span>
              </h3>

              {/* Interactive Tooltip Overlay */}
              {activeTooltip && MARX_TOOLTIPS[activeTooltip] && (
                <div className="absolute inset-x-4 top-12 bg-[#26180f] border-2 border-[#c8881a] rounded p-3 text-xs z-30 shadow-2xl animate-scaleIn">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-black text-yellow-400 uppercase text-[10px]">{MARX_TOOLTIPS[activeTooltip].term}</span>
                    <button onClick={() => setActiveTooltip(null)} className="text-red-400 font-bold hover:text-red-300">[X]</button>
                  </div>
                  <div className="text-[9px] text-blue-300 font-bold mb-1 border-b border-blue-900 pb-1">{MARX_TOOLTIPS[activeTooltip].formula}</div>
                  <p className="text-yellow-100 text-[10px] leading-tight pr-2 max-h-24 overflow-y-auto custom-scrollbar">{MARX_TOOLTIPS[activeTooltip].explanation}</p>
                </div>
              )}

              {/* Economic stats grid */}
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                
                {/* T */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-1.5 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[#9a7a4a] font-bold">VỐN ĐẦU TƯ (T)</span>
                    <button onClick={() => setActiveTooltip("T")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-yellow-400">${stats.initial_t.toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] leading-none">T = c + v</div>
                </div>

                {/* H */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-1.5 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[#9a7a4a] font-bold text-orange-400">GIÁ TRỊ HÀNG HÓA (H)</span>
                    <button onClick={() => setActiveTooltip("H")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-orange-400">${Math.round(stats.c_spent + stats.v_spent + stats.surplus).toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] leading-none">H = c_spent + v_spent + t</div>
                </div>

                {/* c */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-1.5 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-blue-400 font-bold">MÁY MÓC (c)</span>
                    <button onClick={() => setActiveTooltip("c")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-blue-400">${stats.c_capital.toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] leading-none">Khấu hao: ${stats.c_spent.toLocaleString()}</div>
                </div>

                {/* v */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-1.5 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-red-400 font-bold">QUỸ LƯƠNG (v)</span>
                    <button onClick={() => setActiveTooltip("v")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-red-400">${stats.v_capital.toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] leading-none">Đã trả: ${stats.v_spent.toLocaleString()}</div>
                </div>

                {/* m' */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-1.5 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-emerald-400 font-bold">TỶ SUẤT THẶNG DƯ (m')</span>
                    <button onClick={() => setActiveTooltip("m_prime")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-emerald-400">{stats.m_prime > 0 ? stats.m_prime : 100}%</div>
                  <div className="text-[8px] text-[#9a7a4a] leading-none">Trình độ bóc lột (t'/t)</div>
                </div>

                {/* M */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-1.5 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-pink-400 font-bold">KHỐI LƯỢNG M HÀNG THÁNG</span>
                    <button onClick={() => setActiveTooltip("M")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-pink-400">${Math.round(stats.mass_surplus).toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] leading-none">M = m' * v_tháng</div>
                </div>

                {/* t */}
                <div className="bg-[#2a1725] border border-purple-500/30 p-2 rounded relative flex flex-col justify-between col-span-2 shadow-inner">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-purple-300 font-bold text-xs uppercase">Tổng giá trị thặng dư tích lũy (t)</span>
                    <button onClick={() => setActiveTooltip("t")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-base font-black text-purple-300">${Math.round(stats.surplus).toLocaleString()}</div>
                  <p className="text-[8px] text-purple-400 italic leading-none mt-0.5">Nguồn gốc duy nhất: Từ hao phí lao động sống của công nhân</p>
                </div>

              </div>

            </div>

            {/* Active Logs Panel */}
            <div className="bg-[#1e140d] border-2 border-[#c8881a] rounded p-2 flex-1 flex flex-col shadow-lg min-h-0">
              <h3 className="text-[10px] font-bold text-[#9a7a4a] uppercase border-b border-[#c8881a]/20 pb-1 mb-1.5 flex items-center gap-1">
                <MessageSquare size={12} /> Báo cáo lưu chuyển tư bản:
              </h3>
              <div className="flex-1 overflow-y-auto pr-1 text-[10px] space-y-1.5 custom-scrollbar">
                {logs.map((log) => (
                  <div key={log.id} className="border-b border-[#c8881a]/5 pb-1 leading-normal font-mono">
                    <span className="text-[#c8881a] font-bold">
                      {log.month > 0 ? `[Tháng ${log.month}]` : "[Bắt đầu]"}
                    </span>{" "}
                    <span className={
                      log.type === "strike" || log.type === "warning" ? "text-red-400" :
                      log.type === "success" ? "text-green-400" :
                      log.type === "action" ? "text-yellow-100" :
                      "text-[#c4a870]"
                    }>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* RANDOM EVENT / STRIKE MODALS */}
      {gamePhase === "event" && activeEvent && (
        <div className="fixed inset-0 bg-[#000]/85 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#221008] border-4 border-red-600 rounded-lg p-5 shadow-[0_0_40px_rgba(239,68,68,0.4)] animate-scaleIn relative">
            
            {/* Modal Physical corners */}
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-red-500"></div>
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-red-500"></div>
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-red-500"></div>
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-red-500"></div>

            <div className="text-center mb-3">
              <span className="text-red-500 animate-pulse font-black text-sm flex justify-center items-center gap-1 uppercase">
                <AlertTriangle size={18} /> {activeEvent.title}
              </span>
            </div>

            <p className="text-[11px] text-[#c4a870] leading-relaxed mb-4 bg-[#120502] p-3 border border-red-900 rounded custom-scrollbar max-h-32 overflow-y-auto font-mono">
              {activeEvent.description}
            </p>

            <div className="space-y-2">
              {activeEvent.choices.map((choice) => (
                <button
                  key={choice.id}
                  onClick={() => handleEventChoice(choice.id)}
                  className="w-full text-left p-3 bg-[#2a1308] hover:bg-[#3d1a0b] border border-red-900 hover:border-red-500 rounded transition-all text-xs"
                >
                  <div className="font-bold text-yellow-400 mb-0.5 uppercase tracking-wide">{choice.text}</div>
                  <div className="text-[9px] text-[#9a7a4a] font-mono leading-tight">{choice.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
