"use client";

import { useCalculatorFeatures } from "@/components/CalculatorFeaturesProvider";

type AddToSessionButtonProps = {
  label: string;
  cost: number;
  tab: "llm" | "video" | "image" | "compare";
};

export function AddToSessionButton({ label, cost, tab }: AddToSessionButtonProps) {
  const { addSessionEntry } = useCalculatorFeatures();

  return (
    <button
      type="button"
      onClick={() => addSessionEntry({ tab, label, cost })}
      className="rounded border border-[#d4cfc6] bg-white px-3 py-1.5 font-mono text-[10px] tracking-wide text-[#1a1a1a] uppercase hover:border-[#1a1a1a] hover:bg-[#ede9e1]"
    >
      + Add to session ({label})
    </button>
  );
}
