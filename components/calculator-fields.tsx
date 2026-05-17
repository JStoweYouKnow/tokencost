import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const fieldInputClassName =
  "h-auto w-full rounded border-[#d4cfc6] bg-[#ede9e1] px-3 py-2.5 font-mono text-[15px] font-medium text-[#1a1a1a] focus-visible:border-[#1a1a1a]";

const fieldSelectTriggerClassName =
  "h-auto w-full rounded border-[#d4cfc6] bg-[#ede9e1] px-3 py-2.5 font-mono text-[15px] font-medium text-[#1a1a1a] focus-visible:border-[#1a1a1a]";

type NumberFieldProps = {
  label: string;
  hint: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

export function NumberField({
  label,
  hint,
  value,
  min = 0,
  max,
  onChange,
}: NumberFieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
        {label}
      </span>
      <Input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className={fieldInputClassName}
      />
      <span className="font-mono text-[9px] text-[#888]">{hint}</span>
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  hint: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

export function SelectField({
  label,
  hint,
  value,
  options,
  onChange,
}: SelectFieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[9px] tracking-[0.15em] text-[#888] uppercase">
        {label}
      </span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={fieldSelectTriggerClassName}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="font-mono text-[9px] text-[#888]">{hint}</span>
    </label>
  );
}
