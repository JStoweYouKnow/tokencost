import { cn } from "@/lib/utils";

export type ResultCell = {
  label: string;
  value: string;
  sub: string;
  tone?: "blue" | "green" | "red" | "purple" | "amber";
};

type ResultsPanelProps = {
  title?: string;
  modelName: string;
  cells: ResultCell[];
};

const toneStyles: Record<NonNullable<ResultCell["tone"]>, string> = {
  blue: "text-[#2563eb]",
  green: "text-[#16a34a]",
  red: "text-[#e63c2f]",
  purple: "text-[#7c3aed]",
  amber: "text-[#d97706]",
};

export function ResultsPanel({
  title = "Cost Breakdown",
  modelName,
  cells,
}: ResultsPanelProps) {
  return (
    <section className="mb-4 overflow-hidden rounded-lg border-2 border-[#1a1a1a]">
      <header className="flex items-center justify-between bg-[#1a1a1a] px-5 py-2.5 text-white">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase">
          {title}
        </span>
        <span className="font-mono text-[10px] opacity-50">{modelName}</span>
      </header>
      <div className="grid grid-cols-1 divide-y border-[#d4cfc6] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {cells.map((cell) => (
          <div key={cell.label} className="border-[#d4cfc6] p-5 sm:border-r-0">
            <p className="mb-1.5 font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
              {cell.label}
            </p>
            <p
              className={cn(
                "font-[family-name:var(--font-bebas)] text-4xl leading-none",
                cell.tone ? toneStyles[cell.tone] : "text-[#1a1a1a]",
              )}
            >
              {cell.value}
            </p>
            <p className="mt-1 font-mono text-[9px] text-[#888]">{cell.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
