import type { AlertRule } from "@/src/types/finance";

type CheckDrawdownAlertsParams = {
  ticker: string;
  athDrawdownPercent: number;
  rule: AlertRule;
};

export function checkDrawdownAlerts({ ticker, athDrawdownPercent, rule }: CheckDrawdownAlertsParams): {
  rule: AlertRule;
  triggered?: {
    level: number;
    message: string;
  };
} {
  if (!rule.enabled) return { rule };
  if (!Array.isArray(rule.levels)) return { rule };
  if (!Number.isFinite(athDrawdownPercent)) return { rule };

  const today = new Date().toISOString().slice(0, 10);
  const lastTriggered = rule.lastTriggered ?? {};
  const matchedLevels = rule.levels.filter((level) => athDrawdownPercent <= level);

  for (const level of matchedLevels) {
    const key = `drawdown:${level}`;
    if (lastTriggered[key] === today) continue;

    const message = `${ticker}이 전고점 대비 ${athDrawdownPercent.toFixed(
      2
    )}% 하락했습니다. 설정한 ${level}% 알림 기준에 도달했습니다.`;

    return {
      rule: {
        ...rule,
        lastTriggered: {
          ...lastTriggered,
          [key]: today,
        },
      },
      triggered: {
        level,
        message,
      },
    };
  }

  return { rule };
}
