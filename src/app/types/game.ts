import React from "react";

export type Phase = "start" | "playing" | "gameover" | "victory";

export interface Choice {
  id: string;
  label: string;
  text: string;
  Icon: React.FC<{ size?: number; className?: string }>;
}

export interface Level {
  id: number;
  title: string;
  subtitle: string;
  story: string;
  infoBox?: Array<{ label: string; value: string }>;
  question?: string;
  choices: Choice[];
  correct: string;
  marxQuote: string;
}
