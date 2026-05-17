"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

import { useMonthlyBudget } from "@/hooks/use-monthly-budget";
import { useSession } from "@/hooks/use-session";
import { buildShareUrl, pathnameForTab } from "@/lib/share-url";
import type {
  CalculatorState,
  SessionEntry,
} from "@/types/calculator-state";

type CalculatorFeaturesContextValue = {
  session: ReturnType<typeof useSession>["session"];
  sessionTotal: number;
  addSessionEntry: (entry: Omit<SessionEntry, "id" | "createdAt">) => void;
  clearSession: () => void;
  budget: number | null;
  setBudget: (value: number | null) => void;
  copyShareUrl: (state: CalculatorState) => Promise<boolean>;
};

const CalculatorFeaturesContext =
  createContext<CalculatorFeaturesContextValue | null>(null);

export function CalculatorFeaturesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { session, total, addEntry, reset } = useSession();
  const { budget, setBudget } = useMonthlyBudget();

  const copyShareUrl = useCallback(
    async (state: CalculatorState) => {
      const url = buildShareUrl(
        window.location.origin,
        pathnameForTab(state.tab),
        state,
        { budget: budget ?? undefined },
      );
      try {
        await navigator.clipboard.writeText(url);
        return true;
      } catch {
        return false;
      }
    },
    [budget],
  );

  const value = useMemo(
    () => ({
      session,
      sessionTotal: total,
      addSessionEntry: addEntry,
      clearSession: reset,
      budget,
      setBudget,
      copyShareUrl,
    }),
    [session, total, addEntry, reset, budget, setBudget, copyShareUrl],
  );

  return (
    <CalculatorFeaturesContext.Provider value={value}>
      {children}
    </CalculatorFeaturesContext.Provider>
  );
}

export function useCalculatorFeatures(): CalculatorFeaturesContextValue {
  const ctx = useContext(CalculatorFeaturesContext);
  if (!ctx) {
    throw new Error(
      "useCalculatorFeatures must be used within CalculatorFeaturesProvider",
    );
  }
  return ctx;
}
