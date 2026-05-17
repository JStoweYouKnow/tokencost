"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import {
  buildSearchParams,
  parseCalculatorSearchParams,
  pathnameForTab,
} from "@/lib/share-url";
import type { CalculatorState } from "@/types/calculator-state";

export function useParsedUrlParams() {
  const searchParams = useSearchParams();
  return useMemo(
    () => parseCalculatorSearchParams(searchParams),
    [searchParams],
  );
}

export function useSyncCalculatorUrl(
  state: CalculatorState,
  budget: number | null,
): void {
  useEffect(() => {
    const params = buildSearchParams(state, {
      budget: budget ?? undefined,
    });
    const path = pathnameForTab(state.tab);
    const qs = params.toString();
    const next = qs ? `${path}?${qs}` : path;
    if (typeof window !== "undefined" && window.location.pathname + window.location.search !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [state, budget]);
}
