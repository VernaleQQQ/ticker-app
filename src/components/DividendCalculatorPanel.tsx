"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/src/components/SectionCard";
import {
  calculateDividendFromYield,
  calculateDividendPortfolio,
  DEFAULT_DIVIDEND_TAX_SETTINGS,
} from "@/src/lib/dividendCalculator";
import { getDividendProfile } from "@/src/lib/dividendDataProvider";
import { formatKRW, formatPercent, formatUSD } from "@/src/lib/formatters";
import {
  defaultDividendHoldings,
  loadDividendHoldings,
  readStorageValue,
  saveDividendHoldings,
  STORAGE_KEYS,
  writeStorageValue,
} from "@/src/lib/storage";
import type { DividendHolding, DividendProfile, DividendTaxSettings } from "@/src/types/finance";

type DividendCalculatorPanelProps = {
  onSaved?: () => void;
};

function NumericInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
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

function ResultTile({ label, value, tone = "text-white" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl bg-[#0f172a] p-3">
      <div className="text-xs text-slate-400">{label}</div>
      <div className={`mt-1 text-xl font-black ${tone}`}>{value}</div>
    </div>
  );
}

export function DividendCalculatorPanel({ onSaved }: DividendCalculatorPanelProps) {
  const [holdings, setHoldings] = useState<DividendHolding[]>(defaultDividendHoldings);
  const [taxSettings, setTaxSettings] = useState<DividendTaxSettings>(DEFAULT_DIVIDEND_TAX_SETTINGS);
  const [profiles, setProfiles] = useState<Record<string, DividendProfile>>({});
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setHoldings(loadDividendHoldings());
      setTaxSettings(readStorageValue(STORAGE_KEYS.dividendTaxSettings, DEFAULT_DIVIDEND_TAX_SETTINGS));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const safeHoldings = Array.isArray(holdings) ? holdings : defaultDividendHoldings;

  useEffect(() => {
    let alive = true;
    async function loadProfiles() {
      const tickers = Array.from(new Set(safeHoldings.map((holding) => holding.ticker.trim().toUpperCase()).filter(Boolean)));
      const entries = await Promise.all(tickers.map(async (ticker) => [ticker, await getDividendProfile(ticker)] as const));
      if (alive) setProfiles(Object.fromEntries(entries));
    }
    void loadProfiles();
    return () => {
      alive = false;
    };
  }, [safeHoldings]);

  const holdingResults = useMemo(
    () =>
      safeHoldings
        .filter((holding) => holding.enabled)
        .map((holding) => {
          const profile = profiles[holding.ticker.toUpperCase()];
          return calculateDividendFromYield({
            holding,
            profile: profile ?? {
              ticker: holding.ticker.toUpperCase(),
              companyName: holding.ticker.toUpperCase(),
              currentPriceUSD: 0,
              preTaxDividendYieldPercent: 0,
              afterTaxDividendYieldPercent: 0,
              lastDividendPerShareUSD: 0,
              annualDividendPerShareUSD: 0,
              dividendFrequency: "quarterly",
              dividendYieldPercent: 0,
              source: "manual",
              updatedAt: new Date().toISOString(),
            },
            exchangeRate: taxSettings.exchangeRate,
          });
        }),
    [safeHoldings, profiles, taxSettings]
  );

  const total = useMemo(() => calculateDividendPortfolio(holdingResults), [holdingResults]);

  const updateHolding = (id: string, patch: Partial<DividendHolding>) => {
    setHoldings((prev) => {
      const current = Array.isArray(prev) ? prev : defaultDividendHoldings;
      return current.map((holding) => (holding.id === id ? { ...holding, ...patch } : holding));
    });
    setSavedMessage("");
  };

  const addHolding = () => {
    setHoldings((prev) => [
      ...(Array.isArray(prev) ? prev : defaultDividendHoldings),
      { id: `${Date.now()}`, ticker: "SCHD", shares: 0, calculationMode: "shares", enabled: true },
    ]);
    setSavedMessage("");
  };

  const save = () => {
    saveDividendHoldings(safeHoldings);
    writeStorageValue(STORAGE_KEYS.dividendTaxSettings, taxSettings);
    setSavedMessage("저장되었습니다");
    onSaved?.();
  };

  return (
    <SectionCard title="배당 계산기">
      <div className="grid gap-3">
        <div className="grid grid-cols-3 gap-2">
          <ResultTile label="월평균 세후" value={formatKRW(total.monthlyNetDividendKRW)} tone="text-emerald-300" />
          <ResultTile label="분기 세후" value={formatKRW(total.quarterNetDividendKRW)} tone="text-blue-200" />
          <ResultTile label="연 세후" value={formatKRW(total.annualNetDividendKRW)} tone="text-white" />
        </div>
        <div className="rounded-xl bg-[#0f172a] p-3 text-xs leading-6 text-slate-400">
          연 세전 {formatKRW(total.annualGrossDividendKRW)} · 예상 세금 {formatKRW(total.totalEstimatedTaxKRW)} · 세후 수익률 {formatPercent(total.afterTaxDividendYieldPercent)} · 환율 {taxSettings.exchangeRate}
        </div>

        {safeHoldings.map((holding) => {
          const profile = profiles[holding.ticker.toUpperCase()];
          const result = holdingResults.find((item) => item.ticker === holding.ticker.toUpperCase());
          return (
            <div key={holding.id} className="rounded-2xl border border-slate-700 bg-[#111827] p-3">
              <div className="mb-3 flex items-center justify-between gap-2">
                <Input
                  value={holding.ticker}
                  onChange={(event) => updateHolding(holding.id, { ticker: event.target.value.toUpperCase() })}
                  className="h-11 rounded-xl border-slate-600 bg-[#0f172a] text-base font-bold text-white"
                />
                <Button
                  type="button"
                  onClick={() =>
                    setHoldings((prev) => {
                      const current = Array.isArray(prev) ? prev : defaultDividendHoldings;
                      return current.filter((item) => item.id !== holding.id);
                    })
                  }
                  className="h-11 rounded-xl bg-slate-700 px-3 text-slate-200"
                >
                  삭제
                </Button>
              </div>
              <NumericInput label="보유 주식 수" value={holding.shares} onChange={(value) => updateHolding(holding.id, { shares: value })} />
              <div className="mt-3 rounded-xl bg-[#0f172a] p-3 text-xs leading-6 text-slate-400">
                <div className="flex items-center justify-between">
                  <span>{profile?.companyName ?? holding.ticker}</span>
                  <span>{profile?.source === "mock" ? "임시 배당 데이터" : profile?.source ?? "manual"}</span>
                </div>
                <div>기준일 {profile?.updatedAt ? new Date(profile.updatedAt).toLocaleDateString("ko-KR") : "-"}</div>
                <div>평가금액 {formatUSD(result?.marketValueUSD ?? 0)} / {formatKRW(result?.marketValueKRW ?? 0)}</div>
                <div>연 세후 {formatUSD(result?.annualNetDividendUSD ?? 0)} / {formatKRW(result?.annualNetDividendKRW ?? 0)}</div>
              </div>
              {advancedOpen && (
                <div className="mt-3 grid gap-3">
                  <NumericInput
                    label="수동 연 배당 USD"
                    value={holding.manualAnnualDividendPerShareUSD ?? profile?.annualDividendPerShareUSD ?? 0}
                    onChange={(value) => updateHolding(holding.id, { manualAnnualDividendPerShareUSD: value })}
                  />
                  <NumericInput
                    label="수동 현재가 USD"
                    value={holding.manualCurrentPriceUSD ?? profile?.currentPriceUSD ?? 0}
                    onChange={(value) => updateHolding(holding.id, { manualCurrentPriceUSD: value })}
                  />
                </div>
              )}
            </div>
          );
        })}

        <div className="grid grid-cols-2 gap-2">
          <Button onClick={addHolding} className="h-11 rounded-xl bg-slate-700 text-white">종목 추가</Button>
          <Button onClick={() => setAdvancedOpen((prev) => !prev)} className="h-11 rounded-xl bg-slate-700 text-white">
            {advancedOpen ? "고급 닫기" : "고급 설정"}
          </Button>
        </div>

        {advancedOpen && (
          <div className="grid gap-3 rounded-2xl border border-slate-700 bg-[#111827] p-3">
            <NumericInput label="환율" value={taxSettings.exchangeRate} onChange={(value) => setTaxSettings((prev) => ({ ...prev, exchangeRate: value }))} />
            <NumericInput label="해외 원천징수율" value={taxSettings.foreignDividendTaxRate} onChange={(value) => setTaxSettings((prev) => ({ ...prev, foreignDividendTaxRate: value }))} />
            <NumericInput label="국내 추가 배당세율" value={taxSettings.koreanDividendTaxRate} onChange={(value) => setTaxSettings((prev) => ({ ...prev, koreanDividendTaxRate: value }))} />
          </div>
        )}

        <Button onClick={save} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
          배당 설정 저장
        </Button>
        {savedMessage && <div className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-200">{savedMessage}</div>}
      </div>
    </SectionCard>
  );
}
