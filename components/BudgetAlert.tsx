"use client";

import { formatUsd } from "@/lib/calc";

type BudgetAlertProps = {
  projectedMonthly: number;
  budget: number | null;
};

export function BudgetAlert({ projectedMonthly, budget }: BudgetAlertProps) {
  if (!budget || budget <= 0) return null;
  if (projectedMonthly < budget) return null;

  const overBy = projectedMonthly - budget;
  const pct = Math.min((projectedMonthly / budget) * 100, 999);

  return (
    <div
      role="alert"
      className="mb-4 rounded-lg border-2 border-[#e63c2f] bg-[#fff8f7] px-4 py-3"
    >
      <p className="font-mono text-[10px] tracking-[0.15em] text-[#e63c2f] uppercase">
        Budget alert
      </p>
      <p className="mt-1 text-sm text-[#1a1a1a]">
        Projected monthly spend ({formatUsd(projectedMonthly)}) exceeds your{" "}
        {formatUsd(budget)} budget by {formatUsd(overBy)} ({pct.toFixed(0)}%).
      </p>
    </div>
  );
}
