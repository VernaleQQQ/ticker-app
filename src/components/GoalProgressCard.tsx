"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { AssetGoalSettings } from "@/src/types/finance";
import { calculateAssetGoal } from "@/src/lib/goalCalculator";
import { formatKRW, formatPercent } from "@/src/components/formatters";

type GoalProgressCardProps = {
  settings: AssetGoalSettings;
  compact?: boolean;
};

export function GoalProgressCard({ settings, compact = false }: GoalProgressCardProps) {
  const result = calculateAssetGoal(settings);
  const progress = Math.min(Math.max(result.goalProgressPercent, 0), 100);

  return (
    <Card className="rounded-2xl border-white/10 bg-white/5 shadow-none">
      <CardContent className={compact ? "p-4" : "p-5"}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-400">목표자산 달성률</div>
            <div className="mt-2 text-3xl font-black text-white">{formatPercent(result.goalProgressPercent)}</div>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/40 px-3 py-2 text-right">
            <div className="text-[11px] text-slate-500">목표</div>
            <div className="text-sm font-bold text-slate-100">{formatKRW(settings.targetNetWorthKRW)}</div>
          </div>
        </div>
        <Progress value={progress} className="mt-4 h-2 bg-slate-700" />
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-white/8 bg-slate-950/30 p-3">
            <div className="text-[11px] text-slate-500">현재 순자산</div>
            <div className="mt-1 text-sm font-bold text-white">{formatKRW(result.currentNetWorthKRW)}</div>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/30 p-3">
            <div className="text-[11px] text-slate-500">남은 금액</div>
            <div className="mt-1 text-sm font-bold text-blue-200">{formatKRW(result.remainingToGoalKRW)}</div>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/30 p-3">
            <div className="text-[11px] text-slate-500">부족률</div>
            <div className="mt-1 text-sm font-bold text-amber-200">{formatPercent(Math.max(100 - progress, 0))}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
