import type { CalculatorTab, UpscaleFactor, VideoResolution } from "@/types";

export type LlmCalculatorState = {
  tab: "llm";
  model: string;
  in: number;
  out: number;
  rpd?: number;
};

export type CompareCalculatorState = {
  tab: "compare";
  models: string[];
  in: number;
  out: number;
  rpd?: number;
};

export type VideoCalculatorState = {
  tab: "video";
  model: string;
  sec: number;
  res: VideoResolution;
  perDay: number;
};

export type ImageCalculatorState = {
  tab: "image";
  model: string;
  scale: UpscaleFactor;
  count: number;
  runs: number;
};

export type CalculatorState =
  | LlmCalculatorState
  | CompareCalculatorState
  | VideoCalculatorState
  | ImageCalculatorState;

export type SessionEntry = {
  id: string;
  tab: CalculatorTab | "compare";
  label: string;
  cost: number;
  createdAt: string;
};

export type SessionData = {
  entries: SessionEntry[];
};
