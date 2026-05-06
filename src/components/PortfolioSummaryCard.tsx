"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { AssetGoalSettings } from "@/src/types/finance";
import { calculateAssetGoal } from "@/src/lib/goalCalculator";
import { formatKRW } from "@/src/components/formatters";

export function PortfolioSummaryCard({ settings }: { settings: AssetGoalSettings }) {
  const result = calculateAssetGoal(settings);
  const rows = [
    ["현금", settings.currentCashKRW],
    ["해외주식", settings.overseasStockValueKRW],
    ["ISA", settings.isaValueKRW],
    ["연금", settings.pensionValueKRW],
    ["기타자산", settings.otherAssetKRW],
    ["부채", -settings.debtKRW],
  ] as const;

  return (
    <Card className="rounded-2xl border-white/10 bg-white/5 shadow-none">
      <CardContent className="p-4">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <div className="text-xs text-slate-400">자산 구성</div>
            <div className="mt-1 text-2xl font-black text-white">{formatKRW(result.currentNetWorthKRW)}</div>
          </div>
          <div className="text-right text-xs text-slate-500">순자산 기준</div>
        </div>
        <div className="grid gap-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between rounded-xl border border-white/8 bg-slate-950/30 px-3 py-2">
              <span className="text-sm text-slate-400">{label}</span>
              <span className={`text-sm font-bold ${value < 0 ? "text-red-300" : "text-white"}`}>{formatKRW(value)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
