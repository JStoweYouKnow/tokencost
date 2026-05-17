"use client";

import { useCallback, useEffect, useState } from "react";

import { loadMonthlyBudget, saveMonthlyBudget } from "@/lib/session-storage";

export function useMonthlyBudget() {
  const [budget, setBudgetState] = useState<number | null>(null);

  useEffect(() => {
    setBudgetState(loadMonthlyBudget());
  }, []);

  const setBudget = useCallback((value: number | null) => {
    saveMonthlyBudget(value);
    setBudgetState(value);
  }, []);

  return { budget, setBudget };
}
