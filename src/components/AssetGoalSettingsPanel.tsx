"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AssetGoalSettings } from "@/src/types/finance";
import { DEFAULT_ASSET_GOAL_SETTINGS } from "@/src/lib/goalCalculator";
import { readStorageValue, STORAGE_KEYS, writeStorageValue } from "@/src/lib/storage";
import { GoalProgressCard } from "@/src/components/GoalProgressCard";
import { PortfolioSummaryCard } from "@/src/components/PortfolioSummaryCard";
import { inputMoneyValue, parseMoneyInput } from "@/src/components/formatters";

type AssetGoalSettingsPanelProps = {
  compact?: boolean;
  onSettingsChange?: (settings: AssetGoalSettings) => void;
};

const FIELDS: Array<{ key: keyof AssetGoalSettings; label: string; helper: string }> = [
  { key: "targetNetWorthKRW", label: "목표자산", helper: "예: 5,200,000,000원" },
  { key: "currentCashKRW", label: "현금", helper: "즉시 투입 가능한 금액" },
  { key: "overseasStockValueKRW", label: "해외주식 평가금액", helper: "미국 ETF/주식 평가액" },
  { key: "isaValueKRW", label: "ISA 평가금액", helper: "절세계좌 평가액" },
  { key: "pensionValueKRW", label: "연금 평가금액", helper: "연금저축/IRP 등" },
  { key: "otherAssetKRW", label: "기타자산", helper: "예금, 국내주식, 기타" },
  { key: "debtKRW", label: "부채", helper: "차감할 대출/마이너스" },
];

export function AssetGoalSettingsPanel({ compact = false, onSettingsChange }: AssetGoalSettingsPanelProps) {
  const [settings, setSettings] = useState(DEFAULT_ASSET_GOAL_SETTINGS);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSettings(readStorageValue(STORAGE_KEYS.assetGoalSettings, DEFAULT_ASSET_GOAL_SETTINGS));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    writeStorageValue(STORAGE_KEYS.assetGoalSettings, settings);
    onSettingsChange?.(settings);
  }, [onSettingsChange, settings]);

  const updateField = (key: keyof AssetGoalSettings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: parseMoneyInput(value),
    }));
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-4">
        <GoalProgressCard settings={settings} compact={compact} />
        <PortfolioSummaryCard settings={settings} />
      </div>
      <Card className="rounded-[24px] border-white/10 bg-[#0b1523]/90 shadow-xl shadow-black/20">
        <CardHeader>
          <CardTitle className="text-white">목표자산 / 자산 입력</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <label key={field.key} className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-200">{field.label}</span>
              <Input
                inputMode="numeric"
                value={inputMoneyValue(settings[field.key])}
                onChange={(event) => updateField(field.key, event.target.value)}
                className="h-11 rounded-xl border-white/10 bg-white/5 text-white"
              />
              <span className="text-[11px] text-slate-500">{field.helper}</span>
            </label>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
