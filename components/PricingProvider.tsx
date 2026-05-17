"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { LLM_MODELS } from "@/lib/pricing/llm";
import { IMAGE_TOOLS } from "@/lib/pricing/image";
import { VIDEO_TOOLS } from "@/lib/pricing/video";
import type { ImageTool, LlmModel, VideoTool } from "@/types";
import type { PricingApiResponse } from "@/types/pricing-snapshot";

type PricingContextValue = {
  llm: LlmModel[];
  video: VideoTool[];
  image: ImageTool[];
  updatedAt: string | null;
  sources: string[];
  cache: "hit" | "miss" | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const PricingContext = createContext<PricingContextValue | null>(null);

export function PricingProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PricingApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/pricing", { cache: "no-store" });
      if (!response.ok) throw new Error(`Pricing API ${response.status}`);
      setData((await response.json()) as PricingApiResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pricing");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<PricingContextValue>(
    () => ({
      llm: data?.llm ?? LLM_MODELS,
      video: data?.video ?? VIDEO_TOOLS,
      image: data?.image ?? IMAGE_TOOLS,
      updatedAt: data?.updatedAt ?? null,
      sources: data?.sources ?? ["seed"],
      cache: data?.cache ?? null,
      loading,
      error,
      refresh,
    }),
    [data, loading, error, refresh],
  );

  return (
    <PricingContext.Provider value={value}>{children}</PricingContext.Provider>
  );
}

export function usePricing(): PricingContextValue {
  const ctx = useContext(PricingContext);
  if (!ctx) {
    throw new Error("usePricing must be used within PricingProvider");
  }
  return ctx;
}
