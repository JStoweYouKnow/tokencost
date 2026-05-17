import { IMAGE_TOOLS } from "@/lib/pricing/image";
import { LLM_MODELS } from "@/lib/pricing/llm";
import { VIDEO_TOOLS } from "@/lib/pricing/video";
import type { PricingSnapshot } from "@/types/pricing-snapshot";

/** Static fallback pricing when KV is empty or sync has not run */
export function buildSeedSnapshot(): PricingSnapshot {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    sources: ["seed"],
    llm: LLM_MODELS,
    video: VIDEO_TOOLS,
    image: IMAGE_TOOLS,
    meta: {
      llmMatched: 0,
      llmTotal: LLM_MODELS.length,
    },
  };
}
