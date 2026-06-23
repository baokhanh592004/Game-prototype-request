export type GamePhase = "start" | "playing" | "result";

export interface GameStats {
  month: number;               // 1 to 6
  progress: number;            // 0 to 100 (in %)
  dissatisfaction: number;     // 0 to 100 (in %)
  c_capital: number;           // Constant Capital fund (machinery, servers, AI)
  v_capital: number;           // Variable Capital fund (wages, payroll)
  c_spent: number;             // Accumulated Constant Capital spent
  v_spent: number;             // Accumulated Variable Capital spent
  surplus: number;             // Accumulated Surplus Value (t)
  ai_level: number;            // AI Upgrade Level
  initial_t: number;           // Initial Total Capital (T)
  initial_c: number;           // Initial Constant Capital (c)
  initial_v: number;           // Initial Variable Capital (v)
  m_prime: number;             // Current month's Rate of Surplus Value (m') in %
  mass_surplus: number;        // Current month's Mass of Surplus Value (M)
}

export interface LogEntry {
  id: string;
  month: number;
  message: string;
  type: "system" | "action" | "event" | "strike" | "success" | "warning";
}

export type EventType = "inflation" | "server_fire" | "strike";

export interface GameEvent {
  id: EventType;
  title: string;
  description: string;
  choices: {
    id: string;
    text: string;
    description: string;
  }[];
}
