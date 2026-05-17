import { verifyCronRequest } from "@/lib/auth/cron";
import { isKvConfigured } from "@/lib/kv";
import { runPricingSync } from "@/lib/pricing/store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!verifyCronRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isKvConfigured()) {
    return Response.json(
      {
        error: "KV not configured",
        hint: "Add Upstash Redis via Vercel Marketplace (vercel integration add upstash) and set UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN",
      },
      { status: 503 },
    );
  }

  const result = await runPricingSync();

  return Response.json({
    ok: true,
    stored: result.stored,
    updatedAt: result.snapshot.updatedAt,
    sources: result.snapshot.sources,
    meta: result.snapshot.meta,
  });
}

export async function POST(request: Request) {
  return GET(request);
}
