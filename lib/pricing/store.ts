import { getPricingFromKv, isKvConfigured, setPricingInKv } from "@/lib/kv";
import { buildSeedSnapshot } from "@/lib/pricing/seed";
import { syncPricingToKv } from "@/lib/pricing/sync";
import type { PricingApiResponse, PricingSnapshot } from "@/types/pricing-snapshot";

export async function loadPricingSnapshot(): Promise<PricingApiResponse> {
  const cached = await getPricingFromKv();

  if (cached?.llm?.length) {
    return { ...cached, cache: "hit" };
  }

  return { ...buildSeedSnapshot(), cache: "miss" };
}

export async function runPricingSync(): Promise<{
  snapshot: PricingSnapshot;
  stored: boolean;
  kvConfigured: boolean;
}> {
  return syncPricingToKv({
    store: true,
    setKv: setPricingInKv,
    getKvConfigured: isKvConfigured,
  });
}
