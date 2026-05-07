import type { AlertRule } from "@/src/types/finance";

type AlertCheckResult = {
  rule: AlertRule;
  triggered?: {
    level: number;
    message: string;
    type: "drawdown" | "nearHigh";
  };
};

export function checkDrawdownAlerts(params: {
  ticker: string;
  athDrawdownPercent: number;
  rule: AlertRule;
}): AlertCheckResult {
  const { ticker, athDrawdownPercent, rule } = params;
  if (!rule.enabled) return { rule };
  if (!Array.isArray(rule.drawdownLevels)) return { rule };
  if (!Number.isFinite(athDrawdownPercent)) return { rule };

  const today = new Date().toISOString().slice(0, 10);
  const lastTriggered = rule.lastTriggered?.drawdown ?? {};
  const matchedLevels = rule.drawdownLevels.filter((level) => athDrawdownPercent <= level);

  for (const level of matchedLevels) {
    const key = String(level);
    if (lastTriggered[key] === today) continue;

    const message = `${ticker}이 전고점 대비 ${athDrawdownPercent.toFixed(
      2
    )}% 하락했습니다. 설정한 ${level}% 하락 알림 기준에 도달했습니다.`;

    return {
      rule: {
        ...rule,
        lastTriggered: {
          ...rule.lastTriggered,
          drawdown: {
            ...lastTriggered,
            [key]: today,
          },
        },
      },
      triggered: { level, message, type: "drawdown" },
    };
  }

  return { rule };
}

export function checkNearHighAlerts(params: {
  ticker: string;
  nearHighPercent: number;
  rule: AlertRule;
}): AlertCheckResult {
  const { ticker, nearHighPercent, rule } = params;
  if (!rule.enabled) return { rule };
  if (!Array.isArray(rule.nearHighLevels)) return { rule };
  if (!Number.isFinite(nearHighPercent)) return { rule };

  const today = new Date().toISOString().slice(0, 10);
  const lastTriggered = rule.lastTriggered?.nearHigh ?? {};
  const matchedLevels = rule.nearHighLevels.filter((level) => nearHighPercent <= level);

  for (const level of matchedLevels) {
    const key = String(level);
    if (lastTriggered[key] === today) continue;

    const message =
      level === 0
        ? `${ticker}이 전고점에 도달했거나 돌파했습니다.`
        : `${ticker}이 전고점 ${level}% 이내로 접근했습니다. 현재 남은 거리는 ${nearHighPercent.toFixed(2)}%입니다.`;

    return {
      rule: {
        ...rule,
        lastTriggered: {
          ...rule.lastTriggered,
          nearHigh: {
            ...lastTriggered,
            [key]: today,
          },
        },
      },
      triggered: { level, message, type: "nearHigh" },
    };
  }

  return { rule };
}
