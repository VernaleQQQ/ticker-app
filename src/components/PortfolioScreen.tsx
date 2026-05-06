"use client";

import { Button } from "@/components/ui/button";
import { DividendCalculatorPanel } from "@/src/components/DividendCalculatorPanel";
import { SectionCard } from "@/src/components/SectionCard";
import { calculateAssetGoal } from "@/src/lib/goalCalculator";
import { formatKRW, formatPercent } from "@/src/lib/formatters";
import type { AssetGoalSettings } from "@/src/types/finance";

type PortfolioScreenProps = {
  goalSettings: AssetGoalSettings;
  onEditGoal: () => void;
  onDividendSaved?: () => void;
};

export function PortfolioScreen({ goalSettings, onEditGoal, onDividendSaved }: PortfolioScreenProps) {
  const goal = calculateAssetGoal(goalSettings);
  const assets = [
    ["현금", goalSettings.currentCashKRW],
    ["해외주식", goalSettings.overseasStockValueKRW],
    ["ISA", goalSettings.isaValueKRW],
    ["연금", goalSettings.pensionValueKRW],
    ["기타자산", goalSettings.otherAssetKRW],
    ["부채", -goalSettings.debtKRW],
  ] as const;

  return (
    <div className="space-y-3">
      <SectionCard title="자산 구성" action={<Button onClick={onEditGoal} className="h-11 rounded-xl bg-blue-500 px-4 text-white">수정</Button>}>
        <div className="mb-3 text-3xl font-black text-white">{formatKRW(goal.currentNetWorthKRW)}</div>
        <div className="grid gap-2">
          {assets.map(([label, value]) => {
            const weight = goal.currentNetWorthKRW > 0 && value > 0 ? (value / goal.currentNetWorthKRW) * 100 : 0;
            return (
              <div key={label} className="rounded-xl border border-slate-700 bg-[#0f172a] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">{label}</span>
                  <span className={value < 0 ? "font-bold text-red-300" : "font-bold text-white"}>{formatKRW(value)}</span>
                </div>
                <div className="mt-1 text-xs text-slate-500">비중 {formatPercent(weight)}</div>
              </div>
            );
          })}
        </div>
      </SectionCard>
      <DividendCalculatorPanel onSaved={onDividendSaved} />
    </div>
  );
}
