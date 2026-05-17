"use client";

import { useState } from "react";

import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";
import { SessionPanel } from "@/components/SessionPanel";
import { Input } from "@/components/ui/input";
import { formatUsd } from "@/lib/calc";
import type { CalculatorState } from "@/types/calculator-state";

type CalculatorToolbarProps = {
  calculatorState: CalculatorState;
  projectedMonthly: number;
};

export function CalculatorToolbar({
  calculatorState,
  projectedMonthly,
}: CalculatorToolbarProps) {
  const { budget, setBudget, copyShareUrl, sessionTotal } =
    useCalculatorFeatures();
  const [copied, setCopied] = useState(false);
  const [showSession, setShowSession] = useState(false);

  async function handleShare() {
    const ok = await copyShareUrl(calculatorState);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#d4cfc6] bg-white p-3">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="rounded border border-[#1a1a1a] bg-[#1a1a1a] px-3 py-1.5 font-mono text-[10px] tracking-wide text-white uppercase transition-opacity hover:opacity-90"
        >
          {copied ? "Copied!" : "Copy share link"}
        </button>
        <button
          type="button"
          onClick={() => setShowSession((v) => !v)}
          className="rounded border border-[#d4cfc6] bg-white px-3 py-1.5 font-mono text-[10px] tracking-wide text-[#1a1a1a] uppercase hover:bg-[#ede9e1]"
        >
          Session {sessionTotal > 0 ? formatUsd(sessionTotal) : "—"}
        </button>
        <label className="ml-auto flex items-center gap-2 font-mono text-[10px] text-[#888]">
          <span className="uppercase">Monthly budget</span>
          <Input
            type="number"
            min={0}
            step={1}
            placeholder="e.g. 200"
            value={budget ?? ""}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBudget(Number.isFinite(v) && v > 0 ? v : null);
            }}
            className="h-7 w-24 rounded border-[#d4cfc6] bg-[#ede9e1] px-2 font-mono text-[11px]"
          />
        </label>
      </div>
      {showSession ? <SessionPanel projectedMonthly={projectedMonthly} /> : null}
    </div>
  );
}
