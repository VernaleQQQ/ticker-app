"use client";

import { Input } from "@/components/ui/input";
import { formatInputNumber, parseNumberInput } from "@/src/lib/formatters";

type NumberInputFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  helper?: string;
};

export function NumberInputField({ label, value, onChange, suffix = "원", helper }: NumberInputFieldProps) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <div className="relative">
        <Input
          type="tel"
          inputMode="numeric"
          value={formatInputNumber(value)}
          onChange={(event) => onChange(parseNumberInput(event.target.value))}
          className="h-12 rounded-xl border-slate-600 bg-[#0f172a] pr-10 text-base font-semibold text-white placeholder:text-slate-500"
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">{suffix}</span>}
      </div>
      {helper && <span className="text-xs text-slate-500">{helper}</span>}
    </label>
  );
}
