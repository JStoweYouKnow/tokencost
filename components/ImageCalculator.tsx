"use client";

import { useEffect, useMemo, useState } from "react";

import { AddToSessionButton } from "@/components/AddToSessionButton";
import { BudgetAlert } from "@/components/BudgetAlert";
import { CalculatorToolbar } from "@/components/CalculatorToolbar";
import { NumberField, SelectField } from "@/components/calculator-fields";
import { InfoBox } from "@/components/InfoBox";
import { ModelCard } from "@/components/ModelCard";
import { PresetRow } from "@/components/PresetRow";
import { ResultsPanel } from "@/components/ResultsPanel";
import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";
import { useParsedUrlParams, useSyncCalculatorUrl } from "@/hooks/use-calculator-url";
import { usePricing } from "@/hooks/use-pricing";
import { calcImage, formatUsd } from "@/lib/calc";
import { DEFAULT_IMAGE_ID } from "@/lib/pricing/image";
import type { ImageCalculatorState } from "@/types/calculator-state";
import type { UpscaleFactor } from "@/types";

const BATCH_PRESETS = [5, 20, 50, 100, 200, 500];

const SCALE_OPTIONS: { value: string; label: string }[] = [
  { value: "2", label: "2× upscale" },
  { value: "4", label: "4× upscale" },
  { value: "8", label: "8× upscale" },
  { value: "16", label: "16× upscale" },
];

export function ImageCalculator() {
  const { image: imageTools } = usePricing();
  const { budget } = useCalculatorFeatures();
  const urlParams = useParsedUrlParams();
  const [selectedId, setSelectedId] = useState(DEFAULT_IMAGE_ID);
  const [scale, setScale] = useState<UpscaleFactor>(4);
  const [imageCount, setImageCount] = useState(20);
  const [batchesPerMonth, setBatchesPerMonth] = useState(5);

  useEffect(() => {
    if (urlParams.tab !== "image") return;
    if (urlParams.model) setSelectedId(urlParams.model);
    if (urlParams.scale) setScale(urlParams.scale);
    if (urlParams.count) setImageCount(urlParams.count);
    if (urlParams.runs) setBatchesPerMonth(urlParams.runs);
  }, [urlParams]);

  const tool = useMemo(
    () => imageTools.find((t) => t.id === selectedId) ?? imageTools[0],
    [imageTools, selectedId],
  );

  const result = useMemo(
    () =>
      calcImage(tool, {
        scale,
        imageCount: Math.max(1, imageCount),
        batchesPerMonth: Math.max(1, batchesPerMonth),
      }),
    [tool, scale, imageCount, batchesPerMonth],
  );

  const calculatorState: ImageCalculatorState = useMemo(
    () => ({
      tab: "image",
      model: selectedId,
      scale,
      count: imageCount,
      runs: batchesPerMonth,
    }),
    [selectedId, scale, imageCount, batchesPerMonth],
  );

  useSyncCalculatorUrl(calculatorState, budget);

  return (
    <div>
      <CalculatorToolbar
        calculatorState={calculatorState}
        projectedMonthly={result.monthlyCost}
      />
      <BudgetAlert projectedMonthly={result.monthlyCost} budget={budget} />

      <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
        Select Image / Upscale Tool
      </p>
      <div className="mb-6 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2">
        {imageTools.map((t) => (
          <ModelCard
            key={t.id}
            provider={t.provider}
            name={t.name}
            active={t.id === selectedId}
            variant="image"
            onSelect={() => setSelectedId(t.id)}
            pills={[{ label: t.pill, tone: "image" }]}
          />
        ))}
      </div>

      <InfoBox
        variant="image"
        provider={tool.provider}
        name={tool.name}
        note={tool.note}
        plans={tool.plans}
      />

      <section className="mb-4 rounded-lg border-[1.5px] border-[#d4cfc6] bg-white p-5">
        <p className="mb-3.5 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
          Image Parameters
        </p>
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SelectField
            label="Upscale Factor"
            hint="output magnification"
            value={String(scale)}
            options={SCALE_OPTIONS}
            onChange={(v) => setScale(Number(v) as UpscaleFactor)}
          />
          <NumberField
            label="Images per Batch"
            hint="images processed per run"
            value={imageCount}
            min={1}
            onChange={setImageCount}
          />
          <NumberField
            label="Batches per Month"
            hint="runs per billing cycle"
            value={batchesPerMonth}
            min={1}
            onChange={setBatchesPerMonth}
          />
        </div>
        <PresetRow
          title="Batch Size Presets"
          presets={BATCH_PRESETS.map((n) => ({
            label: `${n} images`,
            onSelect: () => setImageCount(n),
          }))}
        />
      </section>

      <ResultsPanel
        title="Image Cost Breakdown"
        modelName={tool.name}
        cells={[
          {
            label: "Per Image",
            value: formatUsd(result.costPerImage),
            sub: result.rateLabel,
            tone: "amber",
          },
          {
            label: "Per Batch",
            value: formatUsd(result.batchCost),
            sub: `${imageCount} images · ${scale}× scale`,
            tone: "red",
          },
          {
            label: "Monthly Total",
            value: formatUsd(result.monthlyCost),
            sub: `${batchesPerMonth} run${batchesPerMonth > 1 ? "s" : ""}/mo · ${imageCount} images each`,
            tone: "green",
          },
        ]}
      />

      <div className="mt-4">
        <AddToSessionButton
          tab="image"
          label={`${tool.name} · batch`}
          cost={result.batchCost}
        />
      </div>

      <p className="mt-4 px-1 font-mono text-[11px] text-[#888]">{result.footnote}</p>
    </div>
  );
}
