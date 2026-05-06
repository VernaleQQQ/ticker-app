"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/src/components/SectionCard";
import { calculateDomesticNormalTax, calculateIsaTax, calculateUsStockTax, DEFAULT_TAX_INPUTS } from "@/src/lib/taxCalculator";
import { formatKRW, formatInputNumber, parseNumberInput } from "@/src/lib/formatters";
import { readStorageValue, STORAGE_KEYS, writeStorageValue } from "@/src/lib/storage";
import type { AccountType, TaxCalculatorInputs } from "@/src/types/finance";

const ACCOUNT_OPTIONS: Array<{ value: AccountType; label: string }> = [
  { value: "US_STOCK", label: "미국주식" },
  { value: "DOMESTIC_ISA", label: "ISA" },
  { value: "DOMESTIC_NORMAL", label: "국내 일반" },
];

function MoneyInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <Input
        type="tel"
        inputMode="numeric"
        value={formatInputNumber(value)}
        onChange={(event) => onChange(parseNumberInput(event.target.value))}
        className="h-12 rounded-xl border-slate-600 bg-[#0f172a] text-base text-white"
      />
    </label>
  );
}

function RateInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-slate-200">{label}</span>
      <Input
        type="tel"
        inputMode="decimal"
        value={String(value)}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        className="h-12 rounded-xl border-slate-600 bg-[#0f172a] text-base text-white"
      />
    </label>
  );
}

function ResultRow({ label, value, tone = "text-white" }: { label: string; value: number; tone?: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-[#0f172a] px-3 py-3">
      <span className="text-sm text-slate-400">{label}</span>
      <span className={`text-sm font-bold ${tone}`}>{formatKRW(value)}</span>
    </div>
  );
}

export function TaxCalculatorPanel() {
  const [inputs, setInputs] = useState<TaxCalculatorInputs>(DEFAULT_TAX_INPUTS);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setInputs(readStorageValue(STORAGE_KEYS.taxSettings, DEFAULT_TAX_INPUTS));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const result = useMemo(() => {
    if (inputs.accountType === "DOMESTIC_ISA") return calculateIsaTax(inputs.domesticIsa);
    if (inputs.accountType === "DOMESTIC_NORMAL") return calculateDomesticNormalTax(inputs.domesticNormal);
    return calculateUsStockTax(inputs.usStock);
  }, [inputs]);

  const updateAccount = (accountType: AccountType) => {
    setInputs((prev) => ({ ...prev, accountType }));
    setSavedMessage("");
  };
  const setUsStock = (key: keyof TaxCalculatorInputs["usStock"], value: number) => {
    setInputs((prev) => ({ ...prev, usStock: { ...prev.usStock, [key]: value } }));
    setSavedMessage("");
  };
  const setIsa = (key: keyof TaxCalculatorInputs["domesticIsa"], value: number) => {
    setInputs((prev) => ({ ...prev, domesticIsa: { ...prev.domesticIsa, [key]: value } }));
    setSavedMessage("");
  };
  const setDomestic = (key: keyof TaxCalculatorInputs["domesticNormal"], value: number) => {
    setInputs((prev) => ({ ...prev, domesticNormal: { ...prev.domesticNormal, [key]: value } }));
    setSavedMessage("");
  };
  const save = () => {
    writeStorageValue(STORAGE_KEYS.taxSettings, inputs);
    setSavedMessage("저장되었습니다");
  };

  return (
    <SectionCard title="매도 세금 계산기">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {ACCOUNT_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              onClick={() => updateAccount(option.value)}
              className={`h-11 rounded-xl ${inputs.accountType === option.value ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-200"}`}
            >
              {option.label}
            </Button>
          ))}
        </div>
        {inputs.accountType === "US_STOCK" && (
          <div className="grid gap-3">
            <MoneyInput label="매도금액" value={inputs.usStock.sellAmountKRW} onChange={(value) => setUsStock("sellAmountKRW", value)} />
            <MoneyInput label="매수원금" value={inputs.usStock.costBasisKRW} onChange={(value) => setUsStock("costBasisKRW", value)} />
            <MoneyInput label="올해 사용한 기본공제" value={inputs.usStock.yearlyUsedDeductionKRW} onChange={(value) => setUsStock("yearlyUsedDeductionKRW", value)} />
            <MoneyInput label="수수료" value={inputs.usStock.feesKRW} onChange={(value) => setUsStock("feesKRW", value)} />
          </div>
        )}
        {inputs.accountType === "DOMESTIC_ISA" && (
          <div className="grid gap-3">
            <MoneyInput label="매도금액" value={inputs.domesticIsa.sellAmountKRW} onChange={(value) => setIsa("sellAmountKRW", value)} />
            <MoneyInput label="매수원금" value={inputs.domesticIsa.costBasisKRW} onChange={(value) => setIsa("costBasisKRW", value)} />
            <MoneyInput label="비과세 한도" value={inputs.domesticIsa.isaTaxFreeLimitKRW} onChange={(value) => setIsa("isaTaxFreeLimitKRW", value)} />
            <RateInput label="분리과세율" value={inputs.domesticIsa.isaSeparateTaxRate} onChange={(value) => setIsa("isaSeparateTaxRate", value)} />
            <MoneyInput label="수수료" value={inputs.domesticIsa.feesKRW} onChange={(value) => setIsa("feesKRW", value)} />
          </div>
        )}
        {inputs.accountType === "DOMESTIC_NORMAL" && (
          <div className="grid gap-3">
            <MoneyInput label="매도금액" value={inputs.domesticNormal.sellAmountKRW} onChange={(value) => setDomestic("sellAmountKRW", value)} />
            <MoneyInput label="매수원금" value={inputs.domesticNormal.costBasisKRW} onChange={(value) => setDomestic("costBasisKRW", value)} />
            <RateInput label="추정 세율" value={inputs.domesticNormal.estimatedTaxRate} onChange={(value) => setDomestic("estimatedTaxRate", value)} />
          </div>
        )}
        <div className="grid gap-2">
          <ResultRow label="양도차익" value={result.grossProfit} tone={result.grossProfit >= 0 ? "text-emerald-300" : "text-red-300"} />
          {typeof result.remainingDeduction === "number" && <ResultRow label="남은 기본공제" value={result.remainingDeduction} tone="text-blue-200" />}
          {typeof result.taxFreeProfit === "number" && <ResultRow label="비과세 적용 금액" value={result.taxFreeProfit} tone="text-blue-200" />}
          <ResultRow label="과세표준" value={result.taxableProfit} />
          <ResultRow label="예상 세액" value={result.estimatedTax} tone="text-red-300" />
          <ResultRow label="세후 이익" value={result.afterTaxProfit} tone="text-emerald-300" />
          <ResultRow label="세후 회수금액" value={result.afterTaxSellAmount} />
        </div>
        <Button onClick={save} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
          세금 계산값 저장
        </Button>
        {savedMessage && <div className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-200">{savedMessage}</div>}
        <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm leading-6 text-amber-100">
          예상 세액이며 실제 세금은 환율, 매매일, 수수료, 손익통산, 계좌유형, 세법 변경에 따라 달라질 수 있습니다.
        </p>
      </div>
    </SectionCard>
  );
}
