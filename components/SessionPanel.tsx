"use client";

import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";
import { formatUsd } from "@/lib/calc";

type SessionPanelProps = {
  projectedMonthly?: number;
};

export function SessionPanel({ projectedMonthly }: SessionPanelProps) {
  const { session, sessionTotal, clearSession } = useCalculatorFeatures();

  return (
    <section className="rounded-lg border border-[#d4cfc6] bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
          Session accumulator
        </p>
        <button
          type="button"
          onClick={clearSession}
          className="font-mono text-[9px] text-[#888] uppercase hover:text-[#1a1a1a]"
        >
          Clear
        </button>
      </div>
      <p className="mb-3 font-[family-name:var(--font-bebas)] text-3xl text-[#e63c2f]">
        {formatUsd(sessionTotal)}
      </p>
      {projectedMonthly !== undefined ? (
        <p className="mb-3 font-mono text-[10px] text-[#888]">
          + projected this calc: {formatUsd(projectedMonthly)}/mo
        </p>
      ) : null}
      {session.entries.length === 0 ? (
        <p className="font-mono text-[10px] text-[#888]">
          Use &quot;Add to session&quot; on a calculation to track spend across
          requests.
        </p>
      ) : (
        <ul className="max-h-40 space-y-1 overflow-y-auto">
          {session.entries.map((entry) => (
            <li
              key={entry.id}
              className="flex justify-between gap-2 border-b border-[#ede9e1] py-1 font-mono text-[10px]"
            >
              <span className="truncate text-[#1a1a1a]">{entry.label}</span>
              <span className="shrink-0 text-[#888]">{formatUsd(entry.cost)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
