import type { AssetGoalResult, AssetGoalSettings } from "@/src/types/finance";

export const DEFAULT_ASSET_GOAL_SETTINGS: AssetGoalSettings = {
  targetNetWorthKRW: 5_200_000_000,
  currentCashKRW: 0,
  overseasStockValueKRW: 0,
  isaValueKRW: 0,
  pensionValueKRW: 0,
  otherAssetKRW: 0,
  debtKRW: 0,
};

export function toSafeNumber(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function calculateAssetGoal(settings: AssetGoalSettings): AssetGoalResult {
  const targetNetWorthKRW = Math.max(toSafeNumber(settings.targetNetWorthKRW), 0);
  const currentNetWorthKRW =
    toSafeNumber(settings.currentCashKRW) +
    toSafeNumber(settings.overseasStockValueKRW) +
    toSafeNumber(settings.isaValueKRW) +
    toSafeNumber(settings.pensionValueKRW) +
    toSafeNumber(settings.otherAssetKRW) -
    toSafeNumber(settings.debtKRW);

  const goalProgressPercent = targetNetWorthKRW > 0 ? (currentNetWorthKRW / targetNetWorthKRW) * 100 : 0;
  const remainingToGoalKRW = Math.max(targetNetWorthKRW - currentNetWorthKRW, 0);

  return {
    currentNetWorthKRW,
    goalProgressPercent,
    remainingToGoalKRW,
  };
}
