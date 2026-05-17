"use client";

import { useEffect, useMemo, useState } from "react";

import { AddToSessionButton } from "@/components/AddToSessionButton";
import { BudgetAlert } from "@/components/BudgetAlert";
import { CalculatorToolbar } from "@/components/CalculatorToolbar";
import { NumberField, SelectField } from "@/components/calculator-fields";
import { CostBar } from "@/components/CostBar";
import { InfoBox } from "@/components/InfoBox";
import { ModelCard } from "@/components/ModelCard";
import { PresetRow } from "@/components/PresetRow";
import { ResultsPanel } from "@/components/ResultsPanel";
import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";
import { useParsedUrlParams, useSyncCalculatorUrl } from "@/hooks/use-calculator-url";
import { usePricing } from "@/hooks/use-pricing";
import { calcVideo, formatUsd, getVideoRateMeta } from "@/lib/calc";
import { DEFAULT_VIDEO_ID } from "@/lib/pricing/video";
import type { VideoCalculatorState } from "@/types/calculator-state";
import type { VideoResolution } from "@/types";

const DURATION_PRESETS = [5, 8, 10, 15, 30, 60];

const RESOLUTION_OPTIONS: { value: VideoResolution; label: string }[] = [
  { value: "720", label: "720p" },
  { value: "1080", label: "1080p" },
  { value: "4k", label: "4K / 2K" },
];

export function VideoCalculator() {
  const { video: videoTools } = usePricing();
  const { budget } = useCalculatorFeatures();
  const urlParams = useParsedUrlParams();
  const [selectedId, setSelectedId] = useState(DEFAULT_VIDEO_ID);
  const [seconds, setSeconds] = useState(5);
  const [resolution, setResolution] = useState<VideoResolution>("1080");
  const [videosPerDay, setVideosPerDay] = useState(10);

  useEffect(() => {
    if (urlParams.tab !== "video") return;
    if ("model" in urlParams && urlParams.model) setSelectedId(urlParams.model);
    if ("sec" in urlParams && urlParams.sec) setSeconds(urlParams.sec);
    if ("res" in urlParams && urlParams.res) setResolution(urlParams.res);
    if ("perDay" in urlParams && urlParams.perDay) setVideosPerDay(urlParams.perDay);
  }, [urlParams]);

  const tool = useMemo(
    () => videoTools.find((t) => t.id === selectedId) ?? videoTools[0],
    [videoTools, selectedId],
  );

  const costs = useMemo(
    () => calcVideo(tool, seconds, resolution, videosPerDay),
    [tool, seconds, resolution, videosPerDay],
  );

  const meta = useMemo(
    () => getVideoRateMeta(tool, seconds, resolution, costs),
    [tool, seconds, resolution, costs],
  );

  const calculatorState: VideoCalculatorState = useMemo(
    () => ({
      tab: "video",
      model: selectedId,
      sec: seconds,
      res: resolution,
      perDay: videosPerDay,
    }),
    [selectedId, seconds, resolution, videosPerDay],
  );

  useSyncCalculatorUrl(calculatorState, budget);

  const resolutionLabel =
    resolution === "4k" ? "4K" : `${resolution}p`;

  return (
    <div>
      <CalculatorToolbar
        calculatorState={calculatorState}
        projectedMonthly={costs.monthly}
      />
      <BudgetAlert projectedMonthly={costs.monthly} budget={budget} />

      <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
        Select Video Tool
      </p>
      <div className="mb-6 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2">
        {videoTools.map((t) => (
          <ModelCard
            key={t.id}
            provider={t.provider}
            name={t.name}
            active={t.id === selectedId}
            variant="video"
            onSelect={() => setSelectedId(t.id)}
            pills={[{ label: t.pill, tone: "video" }]}
          />
        ))}
      </div>

      <InfoBox
        variant="video"
        provider={tool.provider}
        name={tool.name}
        note={tool.note}
        plans={tool.plans}
      />

      <section className="mb-4 rounded-lg border-[1.5px] border-[#d4cfc6] bg-white p-5">
        <p className="mb-3.5 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
          Video Parameters
        </p>
        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <NumberField
            label="Duration (seconds)"
            hint="length of generated clip"
            value={seconds}
            min={1}
            max={120}
            onChange={setSeconds}
          />
          <SelectField
            label="Resolution"
            hint="output quality tier"
            value={resolution}
            options={RESOLUTION_OPTIONS}
            onChange={(v) => setResolution(v as VideoResolution)}
          />
          <NumberField
            label="Videos per Day"
            hint="daily generation volume"
            value={videosPerDay}
            min={1}
            onChange={setVideosPerDay}
          />
        </div>
        <PresetRow
          title="Duration Presets"
          presets={DURATION_PRESETS.map((s) => ({
            label: `${s}s`,
            onSelect: () => setSeconds(s),
          }))}
        />
      </section>

      <CostBar
        label="Monthly Spend vs $200 Reference Budget"
        percent={meta.budgetPctOf200}
        percentLabel={`${meta.budgetPctOf200.toFixed(0)}% of $200`}
        note={`${formatUsd(costs.monthly)}/mo · ${videosPerDay} vids/day · ${seconds}s · ${resolutionLabel}`}
        variant="video"
        warnAbove={100}
      />

      <ResultsPanel
        title="Video Cost Breakdown"
        modelName={tool.name}
        cells={[
          {
            label: "Per Video",
            value: formatUsd(costs.perVideo),
            sub: meta.rateLabel + meta.capNote,
            tone: "purple",
          },
          {
            label: "Daily Total",
            value: formatUsd(costs.daily),
            sub: `${videosPerDay} video${videosPerDay > 1 ? "s" : ""} · ${resolutionLabel}`,
            tone: "red",
          },
          {
            label: "Monthly (30 days)",
            value: formatUsd(costs.monthly),
            sub: "30 days at this daily rate",
            tone: "green",
          },
        ]}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <AddToSessionButton
          tab="video"
          label={`${tool.name} · 1 video`}
          cost={costs.perVideo}
        />
        <AddToSessionButton
          tab="video"
          label={`${tool.name} · daily`}
          cost={costs.daily}
        />
      </div>

      <p className="mt-4 px-1 font-mono text-[11px] text-[#888]">
        Per-second rate: {formatUsd(meta.perSecondRate)}/sec · 100 videos ={" "}
        {formatUsd(costs.perVideo * 100)} · 1,000 videos ={" "}
        {formatUsd(costs.perVideo * 1000)}
      </p>
    </div>
  );
}
