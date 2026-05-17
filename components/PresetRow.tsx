type Preset = {
  label: string;
  onSelect: () => void;
};

type PresetRowProps = {
  title?: string;
  presets: Preset[];
};

export function PresetRow({ title = "Quick Presets", presets }: PresetRowProps) {
  return (
    <div>
      <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-[#888] uppercase">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={preset.onSelect}
            className="cursor-pointer rounded border border-[#d4cfc6] bg-white px-2.5 py-1 font-mono text-[10px] text-[#1a1a1a] transition-colors hover:border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white"
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
