import { buildSeedSnapshot } from "@/lib/pricing/seed";
import {
  contextKFromLength,
  fetchOpenRouterModels,
  perMillionFromPerToken,
  type OpenRouterModel,
} from "@/lib/pricing/sync/openrouter";
import { resolveOpenRouterSlug } from "@/lib/pricing/sync/mappings";
import type { LlmModel } from "@/types";
import type { PricingSnapshot } from "@/types/pricing-snapshot";

function mergeLlmFromOpenRouter(
  seedModels: LlmModel[],
  openRouterModels: OpenRouterModel[],
): { models: LlmModel[]; matched: number; errors: string[] } {
  const byId = new Map(openRouterModels.map((m) => [m.id, m]));
  const errors: string[] = [];
  let matched = 0;

  const models = seedModels.map((seed) => {
    const slug = resolveOpenRouterSlug(seed, byId);
    if (!slug) {
      errors.push(`No OpenRouter match for ${seed.id}`);
      return seed;
    }

    const remote = byId.get(slug);
    if (!remote?.pricing) {
      errors.push(`Missing pricing for ${slug}`);
      return seed;
    }

    matched += 1;
    return {
      ...seed,
      in: perMillionFromPerToken(remote.pricing.prompt) || seed.in,
      out: perMillionFromPerToken(remote.pricing.completion) || seed.out,
      contextK: contextKFromLength(remote.context_length) || seed.contextK,
    };
  });

  return { models, matched, errors };
}

export type SyncPricingResult = {
  snapshot: PricingSnapshot;
  stored: boolean;
  kvConfigured: boolean;
};

export async function syncPricingToKv(options?: {
  store?: boolean;
  setKv?: (snapshot: PricingSnapshot) => Promise<boolean>;
  getKvConfigured?: () => boolean;
}): Promise<SyncPricingResult> {
  const seed = buildSeedSnapshot();
  const errors: string[] = [];

  let llm = seed.llm;
  let llmMatched = 0;
  let openrouterModelCount: number | undefined;
  const sources: PricingSnapshot["sources"] = ["seed"];

  try {
    const openRouterModels = await fetchOpenRouterModels();
    openrouterModelCount = openRouterModels.length;
    const merged = mergeLlmFromOpenRouter(seed.llm, openRouterModels);
    llm = merged.models;
    llmMatched = merged.matched;
    errors.push(...merged.errors);
    if (llmMatched > 0) sources.unshift("openrouter");
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "OpenRouter fetch failed";
    errors.push(message);
  }

  const snapshot: PricingSnapshot = {
    version: 1,
    updatedAt: new Date().toISOString(),
    sources,
    llm,
    video: seed.video,
    image: seed.image,
    meta: {
      llmMatched,
      llmTotal: seed.llm.length,
      openrouterModelCount,
      errors: errors.length > 0 ? errors : undefined,
    },
  };

  const kvConfigured = options?.getKvConfigured?.() ?? false;
  let stored = false;

  if (options?.store !== false && options?.setKv) {
    stored = await options.setKv(snapshot);
  }

  return { snapshot, stored, kvConfigured };
}
