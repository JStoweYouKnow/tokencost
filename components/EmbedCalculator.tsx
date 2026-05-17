"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import { ResultsPanel } from "@/components/ResultsPanel";
import { Input } from "@/components/ui/input";
import { usePricing } from "@/hooks/use-pricing";
import { calcLlm, formatUsd } from "@/lib/calc";
import { parseCalculatorSearchParams } from "@/lib/share-url";
import { DEFAULT_LLM_ID } from "@/lib/pricing/llm";

function EmbedLlmInner() {
  const { llm: llmModels } = usePricing();
  const searchParams = useSearchParams();
  const parsed = useMemo(
    () => parseCalculatorSearchParams(searchParams),
    [searchParams],
  );

  const [selectedId, setSelectedId] = useState(DEFAULT_LLM_ID);
  const [inputTokens, setInputTokens] = useState(10_000);
  const [outputTokens, setOutputTokens] = useState(1_000);

  useEffect(() => {
    if (parsed.tab === "llm" || parsed.tab === undefined) {
      if ("model" in parsed && parsed.model) setSelectedId(parsed.model);
      if ("in" in parsed && parsed.in) setInputTokens(parsed.in);
      if ("out" in parsed && parsed.out) setOutputTokens(parsed.out);
    }
  }, [parsed]);

  const model = useMemo(
    () => llmModels.find((m) => m.id === selectedId) ?? llmModels[0],
    [llmModels, selectedId],
  );

  const result = useMemo(
    () =>
      calcLlm(model, {
        inputTokens: Math.max(0, inputTokens),
        outputTokens: Math.max(0, outputTokens),
      }),
    [model, inputTokens, outputTokens],
  );

  return (
    <div className="space-y-4">
      <p className="font-[family-name:var(--font-bebas)] text-2xl leading-none">
        TOKEN<span className="text-[#e63c2f]">COST</span>
      </p>
      <select
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
        className="w-full rounded border border-[#d4cfc6] bg-[#ede9e1] px-3 py-2 font-mono text-[12px]"
      >
        {llmModels.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 font-mono text-[9px] text-[#888] uppercase">
          In tokens
          <Input
            type="number"
            min={0}
            value={inputTokens}
            onChange={(e) => setInputTokens(Number(e.target.value) || 0)}
            className="h-8 bg-[#ede9e1] font-mono text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1 font-mono text-[9px] text-[#888] uppercase">
          Out tokens
          <Input
            type="number"
            min={0}
            value={outputTokens}
            onChange={(e) => setOutputTokens(Number(e.target.value) || 0)}
            className="h-8 bg-[#ede9e1] font-mono text-[13px]"
          />
        </label>
      </div>
      <ResultsPanel
        modelName={model.name}
        cells={[
          {
            label: "Input",
            value: formatUsd(result.inputCost),
            sub: `$${model.in}/M`,
            tone: "blue",
          },
          {
            label: "Output",
            value: formatUsd(result.outputCost),
            sub: `$${model.out}/M`,
            tone: "green",
          },
          {
            label: "Total",
            value: formatUsd(result.totalCost),
            sub: formatUsd(result.costPer1kTokens) + "/1K",
            tone: "red",
          },
        ]}
      />
      <p className="text-center font-mono text-[9px] text-[#888]">
        Powered by{" "}
        <a href="/" target="_blank" rel="noopener" className="underline">
          TokenCost
        </a>
      </p>
    </div>
  );
}

export function EmbedCalculator() {
  return (
    <Suspense fallback={<p className="font-mono text-[10px]">Loading…</p>}>
      <EmbedLlmInner />
    </Suspense>
  );
}
