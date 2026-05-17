"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AddToSessionButton } from "@/components/AddToSessionButton";
import { BudgetAlert } from "@/components/BudgetAlert";
import { CalculatorToolbar } from "@/components/CalculatorToolbar";
import { CostBar } from "@/components/CostBar";
import { ModelCard } from "@/components/ModelCard";
import { PresetRow } from "@/components/PresetRow";
import { ResultsPanel } from "@/components/ResultsPanel";
import { Input } from "@/components/ui/input";
import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";
import { useParsedUrlParams, useSyncCalculatorUrl } from "@/hooks/use-calculator-url";
import { usePricing } from "@/hooks/use-pricing";
import { calcLlm, formatUsd } from "@/lib/calc";
import { DEFAULT_LLM_ID } from "@/lib/pricing/llm";
import type { LlmCalculatorState } from "@/types/calculator-state";
import type { LlmModel } from "@/types";

const LLM_PRESETS: { label: string; input: number; output: number }[] = [
  { label: "Short chat", input: 500, output: 200 },
  { label: "Code review", input: 4000, output: 800 },
  { label: "Doc summary", input: 10000, output: 2000 },
  { label: "Long context", input: 32000, output: 4000 },
  { label: "100K context", input: 100000, output: 8000 },
  { label: "Full window", input: 200000, output: 16000 },
];

export function LlmCalculator() {
  const { llm: llmModels } = usePricing();
  const { budget } = useCalculatorFeatures();
  const urlParams = useParsedUrlParams();

  const [selectedId, setSelectedId] = useState(DEFAULT_LLM_ID);
  const [inputTokens, setInputTokens] = useState(10_000);
  const [outputTokens, setOutputTokens] = useState(1_000);
  const [requestsPerDay, setRequestsPerDay] = useState(100);

  useEffect(() => {
    const tab = urlParams.tab ?? "llm";
    if (tab !== "llm") return;
    if ("model" in urlParams && urlParams.model) setSelectedId(urlParams.model);
    if ("in" in urlParams && urlParams.in) setInputTokens(urlParams.in);
    if ("out" in urlParams && urlParams.out) setOutputTokens(urlParams.out);
    if ("rpd" in urlParams && urlParams.rpd) setRequestsPerDay(urlParams.rpd);
  }, [urlParams]);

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

  const calculatorState: LlmCalculatorState = useMemo(
    () => ({
      tab: "llm",
      model: selectedId,
      in: inputTokens,
      out: outputTokens,
      rpd: requestsPerDay,
    }),
    [selectedId, inputTokens, outputTokens, requestsPerDay],
  );

  useSyncCalculatorUrl(calculatorState, budget);

  const projectedMonthly = result.totalCost * requestsPerDay * 30;

  return (
    <div>
      <p className="mb-4 font-mono text-[10px] text-[#888]">
        <Link href="/compare" className="text-[#2563eb] underline">
          Compare 2–3 models side by side →
        </Link>
      </p>

      <CalculatorToolbar
        calculatorState={calculatorState}
        projectedMonthly={projectedMonthly}
      />
      <BudgetAlert projectedMonthly={projectedMonthly} budget={budget} />

      <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
        Select Model
      </p>
      <div className="mb-6 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2">
        {llmModels.map((m) => (
          <LlmModelCard
            key={m.id}
            model={m}
            active={m.id === selectedId}
            onSelect={() => setSelectedId(m.id)}
          />
        ))}
      </div>

      <section className="mb-4 rounded-lg border-[1.5px] border-[#d4cfc6] bg-white p-5">
        <p className="mb-3.5 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
          Token Counts
        </p>
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TokenField
            label="Input / Context Tokens"
            hint="prompt + context window"
            value={inputTokens}
            onChange={setInputTokens}
          />
          <TokenField
            label="Output / Completion Tokens"
            hint="generated response tokens"
            value={outputTokens}
            onChange={setOutputTokens}
          />
        </div>
        <div className="mb-4 max-w-xs">
          <TokenField
            label="Requests per day"
            hint="for projected monthly spend"
            value={requestsPerDay}
            onChange={setRequestsPerDay}
          />
        </div>
        <PresetRow
          presets={LLM_PRESETS.map((preset) => ({
            label: preset.label,
            onSelect: () => {
              setInputTokens(preset.input);
              setOutputTokens(preset.output);
            },
          }))}
        />
      </section>

      <CostBar
        label="Context Window Usage"
        percent={result.contextUsedPct}
        percentLabel={`${result.contextUsedPct.toFixed(1)}% of ${model.contextK}K window`}
        note={`${result.totalTokens.toLocaleString()} total tokens · ${result.contextRemaining.toLocaleString()} remaining`}
        variant="llm"
      />

      <ResultsPanel
        modelName={model.name}
        cells={[
          {
            label: "Input Cost",
            value: formatUsd(result.inputCost),
            sub: `$${model.in.toFixed(2)} / 1M tokens`,
            tone: "blue",
          },
          {
            label: "Output Cost",
            value: formatUsd(result.outputCost),
            sub: `$${model.out.toFixed(2)} / 1M tokens`,
            tone: "green",
          },
          {
            label: "Total Cost",
            value: formatUsd(result.totalCost),
            sub: `${formatUsd(result.costPer1kTokens)} per 1K tokens`,
            tone: "red",
          },
        ]}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <AddToSessionButton
          tab="llm"
          label={`${model.name} · 1 req`}
          cost={result.totalCost}
        />
        <AddToSessionButton
          tab="llm"
          label={`${model.name} · ${requestsPerDay} req/day`}
          cost={result.totalCost * requestsPerDay}
        />
      </div>

      <p className="mt-4 px-1 font-mono text-[11px] text-[#888]">
        Projected monthly ({requestsPerDay} req/day):{" "}
        {formatUsd(projectedMonthly)} · At scale → 100 req/day ={" "}
        {formatUsd(result.totalCost * 100)} · 1,000 req/day ={" "}
        {formatUsd(result.totalCost * 1000)}
      </p>
    </div>
  );
}

function LlmModelCard({
  model,
  active,
  onSelect,
}: {
  model: LlmModel;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <ModelCard
      provider={model.provider}
      name={model.name}
      active={active}
      variant="llm"
      onSelect={onSelect}
      pills={[
        { label: `IN $${model.in}/M`, tone: "in" },
        { label: `OUT $${model.out}/M`, tone: "out" },
      ]}
    />
  );
}

function TokenField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
        {label}
      </span>
      <Input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="h-auto rounded border-[#d4cfc6] bg-[#ede9e1] px-3 py-2.5 font-mono text-[15px] font-medium text-[#1a1a1a] focus-visible:border-[#1a1a1a]"
      />
      <span className="font-mono text-[9px] text-[#888]">{hint}</span>
    </label>
  );
}
