import type { ImageTool, LlmModel, VideoTool } from "@/types";

export type PricingSource = "openrouter" | "seed" | "cache";

export type PricingSnapshot = {
  version: 1;
  updatedAt: string;
  sources: PricingSource[];
  llm: LlmModel[];
  video: VideoTool[];
  image: ImageTool[];
  meta: {
    llmMatched: number;
    llmTotal: number;
    openrouterModelCount?: number;
    errors?: string[];
  };
};

export type PricingApiResponse = PricingSnapshot & {
  cache: "hit" | "miss";
};
