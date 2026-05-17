import { Redis } from "@upstash/redis";

import type { PricingSnapshot } from "@/types/pricing-snapshot";

export const PRICING_KV_KEY = "tokencost:pricing:v1";

let redisClient: Redis | null | undefined;

export function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient;

  const url =
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    redisClient = null;
    return null;
  }

  redisClient = new Redis({ url, token });
  return redisClient;
}

export function isKvConfigured(): boolean {
  return getRedis() !== null;
}

export async function getPricingFromKv(): Promise<PricingSnapshot | null> {
  const redis = getRedis();
  if (!redis) return null;

  try {
    return await redis.get<PricingSnapshot>(PRICING_KV_KEY);
  } catch (error) {
    console.error("[kv] get pricing failed", error);
    return null;
  }
}

export async function setPricingInKv(
  snapshot: PricingSnapshot,
): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return false;

  try {
    await redis.set(PRICING_KV_KEY, snapshot);
    return true;
  } catch (error) {
    console.error("[kv] set pricing failed", error);
    return false;
  }
}
