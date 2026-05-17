import { cn } from "@/lib/utils";
import type { CalculatorTab } from "@/types";

type ModelCardVariant = Exclude<CalculatorTab, "compare">;

export type PricePill = {
  label: string;
  tone?: "in" | "out" | "video" | "image";
};

type ModelCardProps = {
  provider: string;
  name: string;
  pills: PricePill[];
  active?: boolean;
  variant?: ModelCardVariant;
  onSelect: () => void;
};

const variantStyles: Record<ModelCardVariant, { active: string; bar: string }> = {
  llm: {
    active: "border-[#e63c2f] bg-[#fff8f7]",
    bar: "bg-[#e63c2f]",
  },
  video: {
    active: "border-[#7c3aed] bg-[#faf5ff]",
    bar: "bg-[#7c3aed]",
  },
  image: {
    active: "border-[#d97706] bg-[#fffbeb]",
    bar: "bg-[#d97706]",
  },
};

const pillStyles: Record<NonNullable<PricePill["tone"]>, string> = {
  in: "text-[#2563eb]",
  out: "text-[#16a34a]",
  video: "text-[#7c3aed]",
  image: "text-[#d97706]",
};

export function ModelCard({
  provider,
  name,
  pills,
  active = false,
  variant = "llm",
  onSelect,
}: ModelCardProps) {
  const styles = variantStyles[variant];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative cursor-pointer overflow-hidden rounded-md border-[1.5px] border-[#d4cfc6] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#1a1a1a]",
        active && styles.active,
      )}
    >
      {active ? (
        <span
          className={cn("absolute inset-x-0 top-0 h-[3px]", styles.bar)}
          aria-hidden
        />
      ) : null}
      <p className="mb-0.5 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
        {provider}
      </p>
      <p className="mb-1.5 text-[13px] leading-tight font-medium text-[#1a1a1a]">
        {name}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {pills.map((pill) => (
          <span
            key={pill.label}
            className={cn(
              "rounded-sm bg-[#ede9e1] px-1.5 py-0.5 font-mono text-[10px]",
              pill.tone ? pillStyles[pill.tone] : "text-[#1a1a1a]",
            )}
          >
            {pill.label}
          </span>
        ))}
      </div>
    </button>
  );
}
