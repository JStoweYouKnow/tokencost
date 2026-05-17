"use client";

import { usePricing } from "@/hooks/use-pricing";

function formatUpdatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) {
    return "seed data";
  }
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PricingStatus() {
  const { updatedAt, sources, cache, loading, error } = usePricing();

  if (loading) {
    return (
      <p className="mb-4 font-mono text-[9px] tracking-wide text-[#888] uppercase">
        Loading live pricing…
      </p>
    );
  }

  if (error) {
    return (
      <p className="mb-4 font-mono text-[9px] text-[#e63c2f]">
        Pricing API unavailable — using bundled estimates
      </p>
    );
  }

  const sourceLabel = sources.includes("openrouter")
    ? "OpenRouter"
    : sources.join(", ");

  return (
    <p className="mb-4 font-mono text-[9px] tracking-wide text-[#888]">
      <span className="uppercase">Prices</span>
      {updatedAt ? ` · updated ${formatUpdatedAt(updatedAt)}` : null}
      {` · ${sourceLabel}`}
      {cache === "hit" ? " · cached" : " · estimates"}
    </p>
  );
}
