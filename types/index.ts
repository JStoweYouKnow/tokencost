/** Resolution tiers used by video and image calculators */
export type VideoResolution = "720" | "1080" | "4k";

export type UpscaleFactor = 2 | 4 | 8 | 16;

export type ScaleCostMap = Record<UpscaleFactor, number>;

export type ResolutionCostMap = Record<VideoResolution, number>;

/** LLM pricing: dollars per 1M tokens */
export type LLMModel = {
  id: string;
  provider: string;
  name: string;
  contextK: number;
  in: number;
  out: number;
};

export type LlmModel = LLMModel;

export type VideoPricingMode = "per_sec" | "credits";

export interface VideoToolBase {
  id: string;
  provider: string;
  name: string;
  maxSec: number;
  note: string;
  plans: string;
  pill: string;
}

/** Billed per second at resolution-specific rates */
export interface PerSecondVideoTool extends VideoToolBase {
  mode: "per_sec";
  cps: ResolutionCostMap;
}

/** Billed via subscription credits per video */
export interface CreditVideoTool extends VideoToolBase {
  mode: "credits";
  planCost: number;
  crPerMonth: number;
  costPerCr: number;
  crPerVid: ResolutionCostMap;
}

export type VideoTool = PerSecondVideoTool | CreditVideoTool;

export interface ImageToolBase {
  id: string;
  provider: string;
  name: string;
  note: string;
  plans: string;
  pill: string;
}

/** Subscription plan with credits per upscale factor */
export interface CreditImageTool extends ImageToolBase {
  planCost: number;
  crPerMonth: number;
  costPerCr: number;
  crPerImg: ScaleCostMap;
  directPerImg?: never;
}

/** Pay-as-you-go API with direct per-image pricing */
export interface DirectImageTool extends ImageToolBase {
  planCost: 0;
  crPerMonth: 0;
  costPerCr: 0;
  directPerImg: ScaleCostMap;
  crPerImg?: never;
}

export type ImageTool = CreditImageTool | DirectImageTool;

export function isPerSecondVideoTool(tool: VideoTool): tool is PerSecondVideoTool {
  return tool.mode === "per_sec";
}

export function isCreditVideoTool(tool: VideoTool): tool is CreditVideoTool {
  return tool.mode === "credits";
}

export function hasDirectImagePricing(tool: ImageTool): tool is DirectImageTool {
  return "directPerImg" in tool && tool.directPerImg !== undefined;
}

/** Calculator category for routing and UI theming */
export type CalculatorTab = "llm" | "video" | "image" | "compare";
