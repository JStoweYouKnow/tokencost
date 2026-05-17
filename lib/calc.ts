import {
  hasDirectImagePricing,
  isCreditVideoTool,
  isPerSecondVideoTool,
  type ImageTool,
  type LlmModel,
  type UpscaleFactor,
  type VideoResolution,
  type VideoTool,
} from "@/types";

/** Format USD amounts for display (matches prototype behavior) */
export function formatUsd(n: number): string {
  if (Number.isNaN(n) || n === 0) return "$0.00";
  if (n < 0.001) return `$${n.toExponential(2)}`;
  if (n < 0.01) return `$${n.toFixed(5)}`;
  if (n < 1) return `$${n.toFixed(4)}`;
  if (n < 10) return `$${n.toFixed(3)}`;
  if (n < 1000) return `$${n.toFixed(2)}`;
  return `$${Math.round(n).toLocaleString()}`;
}

export interface LlmCalcInput {
  inputTokens: number;
  outputTokens: number;
}

export interface LlmCalcResult {
  inputCost: number;
  outputCost: number;
  totalCost: number;
  totalTokens: number;
  contextLimit: number;
  contextUsedPct: number;
  contextRemaining: number;
  costPer1kTokens: number;
}

export function calcLlm(model: LlmModel, input: LlmCalcInput): LlmCalcResult {
  const { inputTokens, outputTokens } = input;
  const inputCost = (inputTokens / 1_000_000) * model.in;
  const outputCost = (outputTokens / 1_000_000) * model.out;
  const totalCost = inputCost + outputCost;
  const totalTokens = inputTokens + outputTokens;
  const contextLimit = model.contextK * 1000;
  const contextUsedPct = Math.min((totalTokens / contextLimit) * 100, 100);
  const contextRemaining = Math.max(0, contextLimit - totalTokens);
  const costPer1kTokens = totalCost / Math.max(totalTokens, 1) * 1000;

  return {
    inputCost,
    outputCost,
    totalCost,
    totalTokens,
    contextLimit,
    contextUsedPct,
    contextRemaining,
    costPer1kTokens,
  };
}

/** Core video cost breakdown (USD) */
export type VideoCosts = {
  perVideo: number;
  daily: number;
  monthly: number;
};

export type VideoRateMeta = {
  rateLabel: string;
  capNote: string;
  effectiveSeconds: number;
  perSecondRate: number;
  budgetPctOf200: number;
};

const DAYS_PER_MONTH = 30;
const REFERENCE_BUDGET_USD = 200;

function normalizeVideoResolution(resolution: VideoResolution): VideoResolution {
  if (resolution === "4k") return "4k";
  if (resolution === "720") return "720";
  return "1080";
}

function perVideoCost(
  tool: VideoTool,
  seconds: number,
  resolution: VideoResolution,
): { perVideo: number; effectiveSeconds: number; capNote: string } {
  const res = normalizeVideoResolution(resolution);

  if (isPerSecondVideoTool(tool)) {
    const costPerSec = tool.cps[res] ?? tool.cps["1080"];
    const effectiveSeconds =
      tool.maxSec > 0 ? Math.min(seconds, tool.maxSec) : seconds;
    const capNote =
      tool.maxSec > 0 && seconds > tool.maxSec
        ? ` (capped at ${tool.maxSec}s max)`
        : "";

    return {
      perVideo: costPerSec * effectiveSeconds,
      effectiveSeconds,
      capNote,
    };
  }

  if (isCreditVideoTool(tool)) {
    const credits = tool.crPerVid[res] ?? tool.crPerVid["1080"];
    return {
      perVideo: credits * tool.costPerCr,
      effectiveSeconds: seconds,
      capNote: "",
    };
  }

  return { perVideo: 0, effectiveSeconds: seconds, capNote: "" };
}

/**
 * Pure video cost calculator ported from the HTML prototype.
 *
 * @param tool - Video tool definition (`per_sec` or `credits` mode)
 * @param seconds - Clip duration in seconds (min 1)
 * @param resolution - Output resolution tier
 * @param perDay - Videos generated per day (min 1)
 */
export function calcVideo(
  tool: VideoTool,
  seconds: number,
  resolution: VideoResolution,
  perDay: number,
): VideoCosts {
  const secs = Math.max(1, seconds);
  const videosPerDay = Math.max(1, perDay);

  const { perVideo } = perVideoCost(tool, secs, resolution);
  const daily = perVideo * videosPerDay;
  const monthly = daily * DAYS_PER_MONTH;

  return { perVideo, daily, monthly };
}

/** Display metadata derived from the same inputs as {@link calcVideo} */
export function getVideoRateMeta(
  tool: VideoTool,
  seconds: number,
  resolution: VideoResolution,
  costs: VideoCosts,
): VideoRateMeta {
  const secs = Math.max(1, seconds);
  const res = normalizeVideoResolution(resolution);
  const { effectiveSeconds, capNote } = perVideoCost(tool, secs, res);

  let rateLabel = "";
  let perSecondRate = 0;

  if (isPerSecondVideoTool(tool)) {
    const costPerSec = tool.cps[res] ?? tool.cps["1080"];
    perSecondRate = costPerSec;
    rateLabel = `${formatUsd(costPerSec)}/sec · ${effectiveSeconds}s`;
  } else if (isCreditVideoTool(tool)) {
    const credits = tool.crPerVid[res] ?? tool.crPerVid["1080"];
    perSecondRate = costs.perVideo / secs;
    rateLabel = `${credits} credits @ ${formatUsd(tool.costPerCr)}/cr`;
  }

  const budgetPctOf200 = Math.min(
    (costs.monthly / REFERENCE_BUDGET_USD) * 100,
    100,
  );

  return {
    rateLabel,
    capNote,
    effectiveSeconds,
    perSecondRate,
    budgetPctOf200,
  };
}

export interface ImageCalcInput {
  scale: UpscaleFactor;
  imageCount: number;
  batchesPerMonth: number;
}

export interface ImageCalcResult {
  costPerImage: number;
  batchCost: number;
  monthlyCost: number;
  rateLabel: string;
  planImagesPerMonth: number | null;
  withinPlan: boolean | null;
  footnote: string;
}

export function calcImage(tool: ImageTool, input: ImageCalcInput): ImageCalcResult {
  const scale = input.scale;
  const imageCount = Math.max(1, input.imageCount);
  const batchesPerMonth = Math.max(1, input.batchesPerMonth);

  let costPerImage = 0;
  let rateLabel = "";

  if (hasDirectImagePricing(tool)) {
    costPerImage = tool.directPerImg[scale] ?? tool.directPerImg[4];
    rateLabel = `API pay-as-go · ${scale}× upscale`;
  } else {
    const credits = tool.crPerImg[scale] ?? tool.crPerImg[4];
    costPerImage = credits * tool.costPerCr;
    rateLabel = `${credits} credits @ ${formatUsd(tool.costPerCr)}/cr`;
  }

  const batchCost = costPerImage * imageCount;
  const monthlyCost = batchCost * batchesPerMonth;

  let planImagesPerMonth: number | null = null;
  let withinPlan: boolean | null = null;
  let footnote: string;

  if (tool.planCost > 0 && !hasDirectImagePricing(tool)) {
    const creditsPerImg = tool.crPerImg[scale] ?? 10;
    planImagesPerMonth = Math.floor(tool.crPerMonth / creditsPerImg);
    withinPlan = monthlyCost <= tool.planCost;
    footnote = `$${tool.planCost}/mo plan covers ~${planImagesPerMonth} ${scale}× upscales/mo. ${
      withinPlan ? "✓ Within plan allocation." : "⚠ May exceed plan limits."
    }`;
  } else {
    footnote = `Effective rate: ${formatUsd(costPerImage)}/image · 500 images = ${formatUsd(costPerImage * 500)} · 1,000 images = ${formatUsd(costPerImage * 1000)}`;
  }

  return {
    costPerImage,
    batchCost,
    monthlyCost,
    rateLabel,
    planImagesPerMonth,
    withinPlan,
    footnote,
  };
}
