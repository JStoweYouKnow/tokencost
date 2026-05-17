"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AddToSessionButton } from "@/components/AddToSessionButton";
import { BudgetAlert } from "@/components/BudgetAlert";
import { CalculatorToolbar } from "@/components/CalculatorToolbar";
import { ComparisonTable } from "@/components/ComparisonTable";
import { ModelCard } from "@/components/ModelCard";
import { PresetRow } from "@/components/PresetRow";
import { Input } from "@/components/ui/input";
import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";
import { useParsedUrlParams, useSyncCalculatorUrl } from "@/hooks/use-calculator-url";
import { usePricing } from "@/hooks/use-pricing";
import { calcLlm, formatUsd } from "@/lib/calc";
import { DEFAULT_LLM_ID } from "@/lib/pricing/llm";
import type { CompareCalculatorState } from "@/types/calculator-state";
import type { LlmModel } from "@/types";

const MAX_COMPARE = 3;
const LLM_PRESETS = [
  { label: "Short chat", input: 500, output: 200 },
  { label: "Code review", input: 4000, output: 800 },
  { label: "Doc summary", input: 10000, output: 2000 },
  { label: "Long context", input: 32000, output: 4000 },
];

const DEFAULT_COMPARE_MODELS = [
  DEFAULT_LLM_ID,
  "gpt-4o-mini",
  "gemini-25-flash",
];

export function CompareCalculator() {
  const { llm: llmModels } = usePricing();
  const { budget } = useCalculatorFeatures();
  const urlParams = useParsedUrlParams();

  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_COMPARE_MODELS);
  const [inputTokens, setInputTokens] = useState(10_000);
  const [outputTokens, setOutputTokens] = useState(1_000);
  const [requestsPerDay, setRequestsPerDay] = useState(100);

  useEffect(() => {
    if (urlParams.tab !== "compare") return;
    if ("models" in urlParams && (urlParams.models?.length ?? 0) > 0) {
      setSelectedIds(urlParams.models ?? []);
    }
    if ("in" in urlParams && urlParams.in) setInputTokens(urlParams.in);
    if ("out" in urlParams && urlParams.out) setOutputTokens(urlParams.out);
    if ("rpd" in urlParams && urlParams.rpd) setRequestsPerDay(urlParams.rpd);
  }, [urlParams]);

  const calculatorState: CompareCalculatorState = useMemo(
    () => ({
      tab: "compare",
      models: selectedIds,
      in: inputTokens,
      out: outputTokens,
      rpd: requestsPerDay,
    }),
    [selectedIds, inputTokens, outputTokens, requestsPerDay],
  );

  useSyncCalculatorUrl(calculatorState, budget);

  const rows = useMemo(() => {
    return selectedIds
      .map((id) => llmModels.find((m) => m.id === id))
      .filter((m): m is LlmModel => !!m)
      .map((model) => ({
        model,
        result: calcLlm(model, {
          inputTokens: Math.max(0, inputTokens),
          outputTokens: Math.max(0, outputTokens),
        }),
      }));
  }, [selectedIds, llmModels, inputTokens, outputTokens]);

  const projectedMonthly = useMemo(() => {
    if (rows.length === 0) return 0;
    const avg =
      rows.reduce((s, r) => s + r.result.totalCost, 0) / rows.length;
    return avg * requestsPerDay * 30;
  }, [rows, requestsPerDay]);

  function toggleModel(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= MAX_COMPARE) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  }

  return (
    <div>
      <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
        Compare up to {MAX_COMPARE} models
      </p>
      <p className="mb-4 font-mono text-[10px] text-[#888]">
        Select 2–3 models, then share the comparison link.{" "}
        <Link href="/llm" className="text-[#2563eb] underline">
          Single model mode
        </Link>
      </p>

      <CalculatorToolbar
        calculatorState={calculatorState}
        projectedMonthly={projectedMonthly}
      />
      <BudgetAlert projectedMonthly={projectedMonthly} budget={budget} />

      <div className="mb-6 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2">
        {llmModels.map((m) => (
          <ModelCard
            key={m.id}
            provider={m.provider}
            name={m.name}
            active={selectedIds.includes(m.id)}
            variant="llm"
            onSelect={() => toggleModel(m.id)}
            pills={[
              { label: `IN $${m.in}/M`, tone: "in" },
              { label: `OUT $${m.out}/M`, tone: "out" },
            ]}
          />
        ))}
      </div>

      {selectedIds.length < 2 ? (
        <p className="mb-4 rounded-md border border-[#d4cfc6] bg-white px-4 py-3 font-mono text-[10px] text-[#888]">
          Pick at least 2 models to compare.
        </p>
      ) : null}

      <section className="mb-4 rounded-lg border-[1.5px] border-[#d4cfc6] bg-white p-5">
        <p className="mb-3.5 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
          Shared token counts
        </p>
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
              Input tokens
            </span>
            <Input
              type="number"
              min={0}
              value={inputTokens}
              onChange={(e) => setInputTokens(Number(e.target.value) || 0)}
              className="h-auto rounded border-[#d4cfc6] bg-[#ede9e1] px-3 py-2.5 font-mono text-[15px]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
              Output tokens
            </span>
            <Input
              type="number"
              min={0}
              value={outputTokens}
              onChange={(e) => setOutputTokens(Number(e.target.value) || 0)}
              className="h-auto rounded border-[#d4cfc6] bg-[#ede9e1] px-3 py-2.5 font-mono text-[15px]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
              Requests / day
            </span>
            <Input
              type="number"
              min={1}
              value={requestsPerDay}
              onChange={(e) => setRequestsPerDay(Number(e.target.value) || 1)}
              className="h-auto rounded border-[#d4cfc6] bg-[#ede9e1] px-3 py-2.5 font-mono text-[15px]"
            />
          </label>
        </div>
        <PresetRow
          presets={LLM_PRESETS.map((p) => ({
            label: p.label,
            onSelect: () => {
              setInputTokens(p.input);
              setOutputTokens(p.output);
            },
          }))}
        />
      </section>

      {rows.length >= 2 ? (
        <>
          <ComparisonTable rows={rows} />
          <div className="mt-4 flex flex-wrap gap-2">
            {rows.map(({ model, result }) => (
              <AddToSessionButton
                key={model.id}
                tab="compare"
                label={model.name}
                cost={result.totalCost}
              />
            ))}
          </div>
          <p className="mt-4 px-1 font-mono text-[11px] text-[#888]">
            Avg per request:{" "}
            {formatUsd(
              rows.reduce((s, r) => s + r.result.totalCost, 0) / rows.length,
            )}{" "}
            · projected monthly (avg × {requestsPerDay}/day):{" "}
            {formatUsd(projectedMonthly)}
          </p>
        </>
      ) : null}
    </div>
  );
}
