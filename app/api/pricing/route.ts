import { loadPricingSnapshot } from "@/lib/pricing/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await loadPricingSnapshot();

  return Response.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
