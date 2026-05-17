import { cn } from "@/lib/utils";
import type { CalculatorTab } from "@/types";

type InfoBoxProps = {
  provider: string;
  name: string;
  note: string;
  plans: string;
  variant?: Extract<CalculatorTab, "video" | "image">;
};

const borderStyles = {
  video: "border-l-[#7c3aed]",
  image: "border-l-[#d97706]",
};

const plansStyles = {
  video: "text-[#7c3aed]",
  image: "text-[#d97706]",
};

export function InfoBox({
  provider,
  name,
  note,
  plans,
  variant = "video",
}: InfoBoxProps) {
  return (
    <aside
      className={cn(
        "mb-4 rounded-md border border-[#d4cfc6] border-l-[3px] bg-white px-4 py-3 font-mono text-[10px] leading-relaxed text-[#888]",
        borderStyles[variant],
      )}
    >
      <p className="text-[#1a1a1a]">
        <strong>
          {provider} — {name}
        </strong>
      </p>
      <p className="mt-1">{note}</p>
      <p className={cn("mt-1", plansStyles[variant])}>Plans: {plans}</p>
    </aside>
  );
}
