import { cn } from "@/lib/utils";

type CostBarProps = {
  label: string;
  percent: number;
  percentLabel: string;
  note: string;
  variant?: "llm" | "video" | "image";
  warnAbove?: number;
};

export function CostBar({
  label,
  percent,
  percentLabel,
  note,
  variant = "llm",
  warnAbove = 75,
}: CostBarProps) {
  const width = Math.min(Math.max(percent, 0), 100);
  const isWarn = variant === "llm" && width > warnAbove;

  const fillClass = cn(
    "h-full rounded transition-[width] duration-400 ease-out",
    variant === "llm" &&
      (isWarn
        ? "bg-gradient-to-r from-[#f59e0b] to-[#e63c2f]"
        : "bg-gradient-to-r from-[#2563eb] to-[#e63c2f]"),
    variant === "video" && "bg-gradient-to-r from-[#7c3aed] to-[#a855f7]",
    variant === "image" && "bg-gradient-to-r from-[#d97706] to-[#f59e0b]",
  );

  return (
    <section className="mb-4 rounded-lg border-[1.5px] border-[#d4cfc6] bg-white px-5 py-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.15em] text-[#888] uppercase">
          {label}
        </span>
        <span className="font-mono text-[11px] font-medium text-[#1a1a1a]">
          {percentLabel}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded bg-[#ede9e1]">
        <div className={fillClass} style={{ width: `${width}%` }} />
      </div>
      <p className="mt-1.5 font-mono text-[9px] text-[#888]">{note}</p>
    </section>
  );
}
