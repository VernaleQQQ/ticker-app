"use client";

import { Progress } from "@/components/ui/progress";
import { SectionCard } from "@/src/components/SectionCard";
import { calculateAssetGoal } from "@/src/lib/goalCalculator";
import { formatKRW, formatPercent } from "@/src/lib/formatters";
import type { AssetGoalSettings, DividendPortfolioResult } from "@/src/types/finance";

type HomeScreenProps = {
  goalSettings: AssetGoalSettings;
  dividendSummary: DividendPortfolioResult;
  qqqmDrawdown?: number;
  schdDrawdown?: number;
  onEditGoal: () => void;
  onEditDividend: () => void;
  onOpenTax: () => void;
};

function zoneLabel(drawdown?: number) {
  if (typeof drawdown !== "number" || Number.isNaN(drawdown)) return "데이터 대기";
  if (drawdown <= -15) return "3차 검토";
  if (drawdown <= -10) return "2차 검토";
  if (drawdown <= -5) return "1차 검토";
  return "대기";
}

export function HomeScreen({
  goalSettings,
  dividendSummary,
  qqqmDrawdown,
  schdDrawdown,
  onEditGoal,
  onEditDividend,
  onOpenTax,
}: HomeScreenProps) {
  const goal = calculateAssetGoal(goalSettings);
  const progress = Math.min(Math.max(goal.goalProgressPercent, 0), 100);

  return (
    <div className="space-y-3">
      <button type="button" onClick={onEditGoal} className="block w-full text-left">
        <SectionCard title="목표자산 달성률" action={<span className="text-sm font-bold text-blue-300">수정</span>}>
          <div className="flex items-end justify-between gap-3">
            <div className="text-4xl font-black text-white">{formatPercent(goal.goalProgressPercent)}</div>
            <div className="text-right">
              <div className="text-xs text-slate-400">목표</div>
              <div className="text-sm font-bold text-slate-100">{formatKRW(goalSettings.targetNetWorthKRW)}</div>
            </div>
          </div>
          <Progress value={progress} className="mt-4 h-2 bg-slate-700" />
        </SectionCard>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <SectionCard title="현재 순자산">
          <div className="text-2xl font-black text-white">{formatKRW(goal.currentNetWorthKRW)}</div>
        </SectionCard>
        <SectionCard title="남은 금액">
          <div className="text-2xl font-black text-blue-200">{formatKRW(goal.remainingToGoalKRW)}</div>
        </SectionCard>
      </div>

      <SectionCard title="QQQM / SCHD 하락률">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#0f172a] p-3">
            <div className="text-sm text-slate-400">QQQM</div>
            <div className="mt-1 text-2xl font-black text-red-300">{formatPercent(qqqmDrawdown ?? 0)}</div>
          </div>
          <div className="rounded-xl bg-[#0f172a] p-3">
            <div className="text-sm text-slate-400">SCHD</div>
            <div className="mt-1 text-2xl font-black text-red-300">{formatPercent(schdDrawdown ?? 0)}</div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="현재 매수 구간">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3">
            <div className="text-slate-400">QQQM</div>
            <div className="mt-1 font-bold text-amber-200">{zoneLabel(qqqmDrawdown)}</div>
          </div>
          <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3">
            <div className="text-slate-400">SCHD</div>
            <div className="mt-1 font-bold text-amber-200">{zoneLabel(schdDrawdown)}</div>
          </div>
        </div>
      </SectionCard>

      <button type="button" onClick={onEditDividend} className="block w-full text-left">
        <SectionCard title="예상 배당" action={<span className="text-sm font-bold text-blue-300">수정</span>}>
          <div className="grid gap-2">
            <div className="flex items-end justify-between">
              <span className="text-sm text-slate-400">월 세후 배당</span>
              <span className="text-2xl font-black text-emerald-300">{formatKRW(dividendSummary.monthlyNetDividendKRW)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">연 세후 배당</span>
              <span className="font-bold text-white">{formatKRW(dividendSummary.annualNetDividendKRW)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">세후 배당수익률</span>
              <span className="font-bold text-blue-200">{formatPercent(dividendSummary.afterTaxDividendYieldPercent)}</span>
            </div>
          </div>
        </SectionCard>
      </button>

      <button type="button" onClick={onOpenTax} className="block w-full text-left">
        <SectionCard title="세금 계산" action={<span className="text-sm font-bold text-blue-300">Tax로 이동</span>}>
          <p className="text-sm leading-6 text-slate-400">매도 전 세후 이익과 실제 회수금액을 참고용으로 계산합니다.</p>
        </SectionCard>
      </button>
    </div>
  );
}
