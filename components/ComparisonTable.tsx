import { cn } from "@/lib/utils";
import { formatUsd } from "@/lib/calc";
import type { LlmCalcResult } from "@/lib/calc";
import type { LlmModel } from "@/types";

export type ComparisonRow = {
  model: LlmModel;
  result: LlmCalcResult;
};

type ComparisonTableProps = {
  rows: ComparisonRow[];
  highlightLowestTotal?: boolean;
};

export function ComparisonTable({
  rows,
  highlightLowestTotal = true,
}: ComparisonTableProps) {
  if (rows.length === 0) return null;

  const lowestTotal = highlightLowestTotal
    ? Math.min(...rows.map((r) => r.result.totalCost))
    : null;

  return (
    <div className="mb-4 overflow-x-auto rounded-lg border-2 border-[#1a1a1a]">
      <table className="w-full min-w-[520px] border-collapse bg-white text-left">
        <thead>
          <tr className="bg-[#1a1a1a] font-mono text-[10px] tracking-[0.15em] text-white uppercase">
            <th className="px-4 py-2.5 font-medium">Model</th>
            <th className="px-4 py-2.5 font-medium">Input</th>
            <th className="px-4 py-2.5 font-medium">Output</th>
            <th className="px-4 py-2.5 font-medium">Total</th>
            <th className="px-4 py-2.5 font-medium">Context</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ model, result }) => {
            const isBest =
              lowestTotal !== null && result.totalCost === lowestTotal;
            return (
              <tr
                key={model.id}
                className={cn(
                  "border-t border-[#d4cfc6] font-mono text-[11px]",
                  isBest && "bg-[#fff8f7]",
                )}
              >
                <td className="px-4 py-3">
                  <div className="text-[9px] tracking-wide text-[#888] uppercase">
                    {model.provider}
                  </div>
                  <div className="font-medium text-[#1a1a1a]">
                    {model.name}
                    {isBest ? (
                      <span className="ml-2 text-[#16a34a]">lowest</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 text-[#2563eb]">
                  {formatUsd(result.inputCost)}
                </td>
                <td className="px-4 py-3 text-[#16a34a]">
                  {formatUsd(result.outputCost)}
                </td>
                <td className="px-4 py-3 font-medium text-[#e63c2f]">
                  {formatUsd(result.totalCost)}
                </td>
                <td className="px-4 py-3 text-[#888]">
                  {result.contextUsedPct.toFixed(1)}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
