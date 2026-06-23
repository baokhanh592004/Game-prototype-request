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
  type: "bug" | "coffee" | "cash";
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
      cSpent = Math.min(nextStats.c_capital, upgradeCost);
      nextStats.c_capital -= cSpent;
      nextStats.c_spent += cSpent;
      newAiLevel += 1;
      nextStats.ai_level = newAiLevel;
    }

    // Pay wages for the month (both normal, OT, and AI modes pay salary v)
    vSpent = Math.min(nextStats.v_capital, monthlySalaryCost);
    nextStats.v_capital -= vSpent;
    nextStats.v_spent += vSpent;

    setStats(nextStats);

    // Speed modifiers
    const finalEfficiency = strikePenalty ? 0.5 : 1.0;
    if (strikePenalty) setStrikePenalty(false); // Reset penalty for next turn

    // Calculate goals to accumulate over 50 ticks (100ms each)
    let totalProgressGain = 16.6;
    let totalDissatisfactionChange = 0;
    let totalSurplusGenerated = 0;

    const aiSurplusMultiplier = 1 + newAiLevel * 0.4;
    const aiProgressBonus = newAiLevel * 8;

    if (selectedMode === "normal") {
      totalProgressGain = (16.6 + aiProgressBonus) * finalEfficiency;
      totalDissatisfactionChange = -8; // Difficulty increase: less satisfaction recovery
      totalSurplusGenerated = Math.round(vSpent * 1.0 * aiSurplusMultiplier);
    } else if (selectedMode === "ot") {
      totalProgressGain = (30 + aiProgressBonus) * finalEfficiency;
      totalDissatisfactionChange = 35; // Difficulty increase: more dissatisfaction
      totalSurplusGenerated = Math.round(vSpent * 2.5 * aiSurplusMultiplier);
    } else if (selectedMode === "ai") {
      // Workers do basic labor, AI boosts progress and surplus relative
      totalProgressGain = (16.6 + aiProgressBonus) * finalEfficiency;
      totalDissatisfactionChange = -3; // Difficulty increase: less recovery
      totalSurplusGenerated = Math.round(vSpent * 1.0 * aiSurplusMultiplier);
    }

    const tickIntervalMs = 100;
    const totalTicks = 100; // 100 ticks = 10 seconds (100 * 100ms)
    let currentTick = 0;

    let accumulatedDissatisfaction = stats.dissatisfaction;

    // Timer Loop
    timerRef.current = setInterval(() => {
      currentTick += 1;
      const timeLeft = Math.max(0, 10.0 - (currentTick * 0.1));
      setWorkTimeLeft(Number(timeLeft.toFixed(1)));

      const tickProgress = totalProgressGain / totalTicks;
      const tickDissatisfaction = totalDissatisfactionChange / totalTicks;
      const tickSurplus = totalSurplusGenerated / totalTicks;

      accumulatedDissatisfaction = Math.max(0, Math.min(100, accumulatedDissatisfaction + tickDissatisfaction));

      if (accumulatedDissatisfaction >= 100) {
        stopWorkSession();
        
        // Reset progress of this month immediately to 0 due to Strike
        const prevMonthProgress = history[history.length - 1]?.progress || 0;
        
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
        progress: Math.min(100, prev.progress + tickProgress),
        dissatisfaction: accumulatedDissatisfaction,
        surplus: prev.surplus + tickSurplus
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
      const devCodeText = ["{...}", "</>", "node", "react", "bug++", "OT", "git push"][Math.floor(Math.random() * 7)];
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
            text: ["💦", "🥵", "😭", "💤"][Math.floor(Math.random() * 4)],
            color: "",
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
            text: isOt ? "+$$$" : "+$",
            color: "text-yellow-400 font-black",
            type: "money"
          }
        ]);
        setTimeout(() => {
          setParticles(prev => prev.filter(p => p.id !== bossPartId));
        }, 1200);
      }
    }, 200);

    // Spawning interactive Clickables (spawn rate 800ms)
    itemSpawnerRef.current = setInterval(() => {
      const typeRand = Math.random();
      let type: "bug" | "coffee" | "cash" = "bug";
      let emoji = "🐞";
      let x = 0;
      let y = 0;

      if (typeRand < 0.5) {
        // 50% chance for Bug (in Worker Room - y is 55 to 80)
        type = "bug";
        emoji = "🐞";
        x = 15 + Math.random() * 70;
        y = 55 + Math.random() * 25;
      } else if (typeRand < 0.8) {
        // 30% chance for Coffee (in Worker Room)
        type = "coffee";
        emoji = "☕";
        x = 15 + Math.random() * 70;
        y = 55 + Math.random() * 25;
      } else {
        // 20% chance for Cash Bag (in Boss Room - y is 15 to 40)
        type = "cash";
        emoji = "💰";
        x = 30 + Math.random() * 40;
        y = 15 + Math.random() * 25;
      }

      const itemId = Math.random().toString(36).substring(2, 9);
      setClickables(prev => [...prev, { id: itemId, x, y, type, emoji, size: 28 + Math.random() * 10 }]);

      // Fade out after 1.6s if not clicked
      setTimeout(() => {
        setClickables(prev => prev.filter(item => item.id !== itemId));
      }, 1600);

    }, 400); // More items spawning (spawn rate 400ms instead of 850ms)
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
      setStats(prev => ({
        ...prev,
        progress: Math.min(100, prev.progress + 0.5)
      }));
      spawnFeedbackParticle(clickX, clickY - 5, "ĐẬP BUG! +0.5% Code", "text-green-300 font-bold");
    } else if (item.type === "coffee") {
      // Coffee boost: dissatisfaction -1% (reduced from -3% for balance)
      setStats(prev => ({
        ...prev,
        dissatisfaction: Math.max(0, prev.dissatisfaction - 1.0)
      }));
      spawnFeedbackParticle(clickX, clickY - 5, "☕ CAFE! Bất mãn -1%", "text-blue-300 font-bold");
    } else if (item.type === "cash") {
      // Extra surplus grab: surplus +$300 (reduced from +$1,000 for balance)
      setStats(prev => ({
        ...prev,
        surplus: prev.surplus + 300
      }));
      spawnFeedbackParticle(clickX, clickY - 5, "💰 GIẬT THẶNG DƯ! +$300", "text-yellow-300 font-extrabold animate-pulse");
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

    if (selectedMode === "normal") {
      workLog = `[HÀNH ĐỘNG] Tháng ${stats.month}: Chế độ Làm Bình Thường. Tiến độ tăng +${progressGain.toFixed(1)}%. Trả lương nhân viên -$${vSpent.toLocaleString()} (v). Thu về thặng dư cơ bản: +$${surplusGenerated.toLocaleString()} (t).`;
      logType = "action";
    } else if (selectedMode === "ot") {
      workLog = `[HÀNH ĐỘNG] Tháng ${stats.month}: Chế độ ÉP TĂNG CA DÃ MAN. Tiến độ tăng vọt +${progressGain.toFixed(1)}%. Trả lương -$${vSpent.toLocaleString()} (v). Bóc lột thặng dư tuyệt đối: +$${surplusGenerated.toLocaleString()} (t) nhưng Bất mãn tăng thêm.`;
      logType = "warning";
    } else if (selectedMode === "ai") {
      workLog = `[HÀNH ĐỘNG] Tháng ${stats.month}: Đầu tư Nâng cấp AI (AI Level ${baseStats.ai_level}). Khấu hao máy móc -$${cSpent.toLocaleString()} (c) và trả lương -$${vSpent.toLocaleString()} (v). Tạo thặng dư siêu ngạch: +$${surplusGenerated.toLocaleString()} (t).`;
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
        const bonus = Math.min(updatedStats.v_capital, 15000);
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
        const cost = Math.min(updatedStats.v_capital, 15000);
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
        const cost = Math.min(updatedStats.c_capital, 15000);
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
      surplus: nextStats.surplus
    };
    
    const updatedHistory = [...history, newSnapshot];
    setHistory(updatedHistory);

    if (latestLog) {
      addLog(latestLog, logType);
    }

    const isBankrupt = nextStats.v_capital <= 0 || nextStats.c_capital <= 0;
    const isCompleted = nextStats.progress >= 99.5;

    if (currentMonth >= 6 || isBankrupt || isCompleted) {
      // Terminate game
      let endMsg = "";
      if (isBankrupt) {
        endMsg = `[GAME OVER] Doanh nghiệp phá sản do cạn kiệt ngân sách ở tháng ${currentMonth}!`;
      } else if (isCompleted) {
        endMsg = `[VÀ NÓ ĐÃ BẮT ĐẦU] Sản phẩm đạt 100% tiến độ và bàn giao thành công ở tháng ${currentMonth}!`;
      } else {
        endMsg = `[HẾT LƯỢT] Kết thúc 6 tháng làm việc. Tiến độ đạt ${nextStats.progress.toFixed(1)}%.`;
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
      setStats(prev => ({
        ...prev,
        month: currentMonth + 1
      }));
      setGamePhase("plan");
    }
  };

  // Tooltip lists
  const MARX_TOOLTIPS: { [key: string]: { term: string; formula: string; explanation: string } } = {
    T: {
      term: "Tổng Vốn Tư Bản (T)",
      formula: "T = c + v",
      explanation: "Lượng vốn ban đầu nhà tư bản đem đầu tư mua TLSX (c) và Sức lao động (v) nhằm mục đích thu về thặng dư."
    },
    c: {
      term: "Tư Bản Bất Biến (c)",
      formula: "Chỉ dịch chuyển giá trị có sẵn vào hàng hóa",
      explanation: "Tiền mua máy móc, server, AI. Giá trị này chỉ chuyển nguyên vẹn vào phần mềm qua khấu hao, không tự đẻ ra đồng tiền mới."
    },
    v: {
      term: "Tư Bản Khả Biến (v)",
      formula: "Nguồn gốc duy nhất sinh ra giá trị thặng dư (t)",
      explanation: "Tiền trả lương cho nhân viên. Sức lao động tạo ra giá trị lớn hơn giá trị bản thân tiền lương của nó, sinh ra thặng dư cho sếp."
    },
    t: {
      term: "Giá Trị Thặng Dư (t)",
      formula: "t = m' * v (Với m' là tỷ suất bóc lột)",
      explanation: "Lượng giá trị thặng dư tích lũy bóc lột được từ mồ hôi nước mắt nhân sự. Trực tiếp làm tăng giá trị T' cuối game."
    },
    H: {
      term: "Giá Trị Hàng Hóa (H)",
      formula: "H = c_spent + v_spent + t",
      explanation: "Giá trị thực của phần mềm. Được hiện thực hóa thành tiền mặt nếu bàn giao dự án thành công (Tiến độ >= 100%)."
    },
    T_prime: {
      term: "Vốn Thu Về (T')",
      formula: "T' = T + t (Vốn còn lại + Tiền bán hàng hóa)",
      explanation: "Tất cả tư bản thực thu về. Trò chơi kết thúc thành công nếu đạt được T' > T tức là đã tích lũy tư bản thành công!"
    }
  };

  return (
    <div className="min-h-screen bg-[#120c08] text-[#f4edd2] font-mono flex flex-col p-4 relative overflow-hidden">
      {/* SCANLINE CRT EFFECT */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none z-10"></div>

      {/* Visual Workspace Wrapper (No Shake) */}
      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col gap-4 z-20">
        
        {/* Top Header stats */}
        <div className="bg-[#1e140d] border-2 border-[#c8881a] p-3 rounded flex flex-wrap items-center justify-between gap-4 shadow-md relative">
          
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          
          {/* LEFT PANEL: The graphics visual workspace */}
          <div className="flex flex-col gap-4">
            
            {/* Real-time Workspace Visualizer */}
            <div className="flex-1 bg-[#1a110a] border-2 border-[#c8881a] rounded flex flex-col overflow-hidden relative min-h-[380px] shadow-lg">
              
              {/* Overlay for work session styles */}
              {activeEffectOverlay === "ot" && (
                <div className="absolute inset-0 bg-red-600/10 pointer-events-none z-30 border-4 border-red-600 animate-pulse"></div>
              )}
              {activeEffectOverlay === "ai" && (
                <div className="absolute inset-0 bg-blue-600/10 pointer-events-none z-30 border-4 border-blue-500 animate-pulse"></div>
              )}

              {/* Spawn Interactive Clickable Items (Bugs, Coffee, Cash) */}
              {gamePhase === "working" && clickables.map(item => (
                <button
                  key={item.id}
                  onClick={(e) => handleItemClick(e, item)}
                  style={{ left: `${item.x}%`, top: `${item.y}%`, fontSize: `${item.size}px` }}
                  className="absolute z-40 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none active:scale-95 transition-transform animate-float-item drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] filter hover:brightness-125"
                >
                  {item.emoji}
                </button>
              ))}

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
              </div>

            </div>
          </div>

          {/* RIGHT PANEL: Mechanical Control Lever & Dashboard */}
          <div className="flex flex-col gap-4">
            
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
                        {selectedMode === "normal" && '"Tạo Giá trị thặng dư cơ bản: Tiến độ tăng ổn định, nhân viên hạ nhiệt bất mãn."'}
                        {selectedMode === "ot" && '"Bóc lột thặng dư tuyệt đối: Tiến độ tăng cực nhanh nhưng vấp phải sự giận dữ của Dev."'}
                        {selectedMode === "ai" && '"Bóc lột thặng dư tương đối / Siêu ngạch: Trích máy móc nâng AI, tăng hiệu suất lâu dài không gây bất mãn."'}
                      </p>

                      <div className="bg-[#22170e] p-2 border border-[#c8881a]/10 rounded text-[9px] text-[#c4a870] grid grid-cols-2 gap-x-2 gap-y-1">
                        <div>Tiến độ: <span className="font-bold text-yellow-400">{
                          selectedMode === "normal" ? `+${(16.6 + stats.ai_level * 8).toFixed(1)}%` :
                          selectedMode === "ot" ? `+${(30 + stats.ai_level * 8).toFixed(1)}%` : `+${(16.6 + (stats.ai_level + 1) * 8).toFixed(1)}%`
                        }</span></div>
                        <div>Bất mãn: <span className={`font-bold ${selectedMode === "ot" ? "text-red-400" : "text-green-400"}`}>{
                          selectedMode === "normal" ? "-12%" :
                          selectedMode === "ot" ? "+25%" : "-5%"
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
                    🐞 (Đập Bug +Progress) | ☕ (Cafe -Bất mãn) | 💰 (Giật Thặng dư)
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
            <div className="bg-[#1e140d] border-2 border-[#c8881a] rounded p-4 shadow-lg relative flex flex-col">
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
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                
                {/* T */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-2 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[#9a7a4a] font-bold">VỐN TƯ BẢN (T)</span>
                    <button onClick={() => setActiveTooltip("T")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-yellow-400">${stats.initial_t.toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] mt-0.5">T = c + v</div>
                </div>

                {/* t */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-2 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[#9a7a4a] font-bold text-purple-400">THẶNG DƯ (t)</span>
                    <button onClick={() => setActiveTooltip("t")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-purple-400">${Math.round(stats.surplus).toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] mt-0.5">Giá trị bóc lột thặng dư</div>
                </div>

                {/* c */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-2 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-blue-400 font-bold">MÁY MÓC (c)</span>
                    <button onClick={() => setActiveTooltip("c")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-blue-400">${stats.c_capital.toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] mt-0.5">Khấu hao: ${stats.c_spent.toLocaleString()}</div>
                </div>

                {/* v */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-2 rounded relative flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-red-400 font-bold">QUỸ LƯƠNG (v)</span>
                    <button onClick={() => setActiveTooltip("v")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-red-400">${stats.v_capital.toLocaleString()}</div>
                  <div className="text-[8px] text-[#9a7a4a] mt-0.5">Đã trả: ${stats.v_spent.toLocaleString()}</div>
                </div>

                {/* H */}
                <div className="bg-[#22170e] border border-[#c8881a]/15 p-2 rounded relative flex flex-col justify-between col-span-2">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-orange-400 font-bold">GIÁ TRỊ HÀNG HÓA (H) = {stats.c_spent.toLocaleString()}c + {stats.v_spent.toLocaleString()}v + {Math.round(stats.surplus).toLocaleString()}t</span>
                    <button onClick={() => setActiveTooltip("H")} className="text-[#c8881a] hover:text-yellow-300">💡</button>
                  </div>
                  <div className="text-xs font-black text-orange-400">
                    ${Math.round(stats.c_spent + stats.v_spent + stats.surplus).toLocaleString()}
                  </div>
                </div>

              </div>
            </div>

            {/* Active Logs Panel */}
            <div className="bg-[#1e140d] border-2 border-[#c8881a] rounded p-3 flex-1 flex flex-col shadow-lg max-h-[160px]">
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
