import type { AlertLog, AlertRule, DividendHolding, MarketRegion, WatchlistItem } from "@/src/types/finance";

export const STORAGE_KEYS = {
  assetGoalSettings: "asset_goal_settings_v1",
  investmentSettings: "investment_settings_v1",
  taxSettings: "tax_settings_v1",
  dividendSettings: "dividend_settings_v1",
  dividendHoldings: "dividend_holdings_v1",
  dividendTaxSettings: "dividend_tax_settings_v1",
  taxPolicy: "tax_policy_v1",
  brokerTaxProfiles: "broker_tax_profiles_v1",
  taxCalculatorInputs: "tax_settings_v1",
  dividendCalculatorInputs: "dividend_settings_v1",
  watchlist: "watchlist_v1",
  alertRules: "alert_rules_v1",
  alertLogs: "alert_logs_v1",
  marketData: "market_data_v1",
} as const;

export function readStorageValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);

    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }

    if (
      fallback &&
      typeof fallback === "object" &&
      parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed)
    ) {
      return { ...fallback, ...parsed } as T;
    }

    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorageValue<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function safeNumber(value: unknown) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number : 0;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readParsedStorage(key: string): unknown {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const defaultWatchlist: WatchlistItem[] = [
  { ticker: "QQQM", displayName: "Invesco NASDAQ 100 ETF", enabled: true, targetType: "core", market: "US" },
  { ticker: "SCHD", displayName: "Schwab US Dividend Equity ETF", enabled: true, targetType: "core", market: "US" },
];

export const defaultAlertRules: AlertRule[] = [
  {
    ticker: "QQQM",
    enabled: true,
    drawdownLevels: [-5, -10, -12, -15, -20],
    nearHighLevels: [0, 1, 3],
    lastTriggered: { drawdown: {}, nearHigh: {} },
  },
  {
    ticker: "SCHD",
    enabled: true,
    drawdownLevels: [-5, -10, -15, -20],
    nearHighLevels: [0, 1, 3],
    lastTriggered: { drawdown: {}, nearHigh: {} },
  },
];

const MARKET_REGIONS: MarketRegion[] = ["US", "KR", "JP", "CN", "HK", "EU", "CRYPTO"];

export function normalizeWatchlistItem(value: unknown): WatchlistItem | null {
  if (!isPlainObject(value)) return null;

  const ticker = String(value.ticker ?? "").trim().toUpperCase();
  if (!ticker) return null;

  const targetType =
    value.targetType === "leveraged" || value.targetType === "watch" || value.targetType === "core"
      ? value.targetType
      : "watch";
  const market = MARKET_REGIONS.includes(value.market as MarketRegion) ? (value.market as MarketRegion) : "US";

  return {
    ticker,
    displayName: String(value.displayName || ticker),
    enabled: typeof value.enabled === "boolean" ? value.enabled : Boolean(value.enabled ?? true),
    targetType,
    market,
  };
}

function normalizeAlertLevels(value: unknown): number[] {
  const levels = Array.isArray(value) ? value : [];
  return Array.from(
    new Set(
      levels
        .map((level) => safeNumber(level))
        .filter((level) => level < 0 && level >= -100)
        .map((level) => Number(level.toFixed(2)))
    )
  )
    .sort((a, b) => b - a)
    .slice(0, 5);
}

function normalizeHighAlertLevels(value: unknown): number[] {
  const levels = Array.isArray(value) ? value : [];
  return Array.from(
    new Set(
      levels
        .map((level) => safeNumber(level))
        .filter((level) => level >= 0 && level <= 20)
        .map((level) => Number(level.toFixed(2)))
    )
  )
    .sort((a, b) => a - b)
    .slice(0, 5);
}

function normalizeLastTriggered(value: unknown): Record<string, string> {
  if (!isPlainObject(value)) return {};

  return Object.fromEntries(
    Object.entries(value)
      .filter(([, date]) => typeof date === "string")
      .map(([level, date]) => [String(level), String(date)])
  );
}

function normalizeNestedLastTriggered(value: unknown): AlertRule["lastTriggered"] {
  if (!isPlainObject(value)) return { drawdown: {}, nearHigh: {} };

  if ("drawdown" in value || "nearHigh" in value) {
    return {
      drawdown: normalizeLastTriggered(value.drawdown),
      nearHigh: normalizeLastTriggered(value.nearHigh),
    };
  }

  return {
    drawdown: normalizeLastTriggered(value),
    nearHigh: {},
  };
}

export function normalizeAlertRule(value: unknown): AlertRule | null {
  if (!isPlainObject(value)) return null;

  const ticker = String(value.ticker ?? "").trim().toUpperCase();
  if (!ticker) return null;

  return {
    ticker,
    enabled: typeof value.enabled === "boolean" ? value.enabled : Boolean(value.enabled ?? true),
    drawdownLevels: normalizeAlertLevels(value.drawdownLevels ?? value.levels),
    nearHighLevels: normalizeHighAlertLevels(value.nearHighLevels ?? value.highLevels),
    lastTriggered: normalizeNestedLastTriggered(value.lastTriggered),
  };
}

export function loadWatchlist(): WatchlistItem[] {
  const parsed = readParsedStorage(STORAGE_KEYS.watchlist);
  if (!Array.isArray(parsed)) return defaultWatchlist;

  const items = parsed
    .map((item) => normalizeWatchlistItem(item))
    .filter((item): item is WatchlistItem => Boolean(item));

  const deduped = items.filter((item, index, array) => array.findIndex((candidate) => candidate.ticker === item.ticker) === index);

  return deduped.length > 0 ? deduped : defaultWatchlist;
}

export function saveWatchlist(items: WatchlistItem[]) {
  if (typeof window === "undefined") return;
  const normalizedItems = Array.isArray(items)
    ? items.map((item) => normalizeWatchlistItem(item)).filter((item): item is WatchlistItem => Boolean(item))
    : defaultWatchlist;
  const safeItems = normalizedItems.filter(
    (item, index, array) => array.findIndex((candidate) => candidate.ticker === item.ticker) === index
  );
  window.localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(safeItems.length > 0 ? safeItems : defaultWatchlist));
}

export function loadAlertRules(): AlertRule[] {
  const parsed = readParsedStorage(STORAGE_KEYS.alertRules);
  if (!Array.isArray(parsed)) return defaultAlertRules;

  const rules = parsed
    .map((rule) => normalizeAlertRule(rule))
    .filter((rule): rule is AlertRule => Boolean(rule));

  return rules.length > 0 ? rules : defaultAlertRules;
}

export function saveAlertRules(rules: AlertRule[]) {
  if (typeof window === "undefined") return;
  const safeRules = Array.isArray(rules)
    ? rules.map((rule) => normalizeAlertRule(rule)).filter((rule): rule is AlertRule => Boolean(rule))
    : defaultAlertRules;
  window.localStorage.setItem(STORAGE_KEYS.alertRules, JSON.stringify(safeRules.length > 0 ? safeRules : defaultAlertRules));
}

export function getAlertRuleForTicker(ticker: string): AlertRule {
  const normalizedTicker = ticker.trim().toUpperCase();
  return (
    loadAlertRules().find((rule) => rule.ticker === normalizedTicker) ?? {
      ticker: normalizedTicker,
      enabled: true,
      drawdownLevels: [],
      nearHighLevels: [],
      lastTriggered: { drawdown: {}, nearHigh: {} },
    }
  );
}

export function upsertAlertRule(rule: AlertRule) {
  const normalized = normalizeAlertRule(rule);
  if (!normalized) return;

  const rules = loadAlertRules();
  const nextRules = rules.some((item) => item.ticker === normalized.ticker)
    ? rules.map((item) => (item.ticker === normalized.ticker ? normalized : item))
    : [...rules, normalized];

  saveAlertRules(nextRules);
}

export function addDrawdownLevelFromPositiveInput(
  currentLevels: number[],
  inputValue: string
): {
  levels: number[];
  error: string | null;
} {
  const safeLevels = Array.isArray(currentLevels) ? currentLevels : [];
  const rawLevel = Number(inputValue);
  const level = Math.abs(rawLevel);
  const storedLevel = -Number(level.toFixed(2));

  if (!Number.isFinite(rawLevel)) {
    return { levels: safeLevels, error: "숫자만 입력할 수 있습니다." };
  }

  if (level <= 0) {
    return { levels: safeLevels, error: "하락 알림은 0보다 큰 숫자를 입력해주세요. 예: 10" };
  }

  if (level > 100) {
    return { levels: safeLevels, error: "100%를 초과한 값은 입력할 수 없습니다." };
  }

  if (safeLevels.includes(storedLevel)) {
    return { levels: safeLevels, error: "이미 추가된 알림 기준입니다." };
  }

  if (safeLevels.length >= 5) {
    return { levels: safeLevels, error: "종목당 알림은 최대 5개까지 설정할 수 있습니다." };
  }

  return {
    levels: [...safeLevels, storedLevel].sort((a, b) => b - a),
    error: null,
  };
}

export function addNearHighLevelFromInput(
  currentLevels: number[],
  inputValue: string
): {
  levels: number[];
  error: string | null;
} {
  const safeLevels = Array.isArray(currentLevels) ? currentLevels : [];
  const level = Number(inputValue);

  if (!Number.isFinite(level)) {
    return { levels: safeLevels, error: "숫자만 입력할 수 있습니다." };
  }

  if (level < 0) {
    return { levels: safeLevels, error: "고점 알림은 0 이상 숫자로 입력해주세요. 예: 3" };
  }

  if (level > 20) {
    return { levels: safeLevels, error: "고점 알림은 20% 이하만 입력할 수 있습니다." };
  }

  if (safeLevels.includes(level)) {
    return { levels: safeLevels, error: "이미 추가된 알림 기준입니다." };
  }

  if (safeLevels.length >= 5) {
    return { levels: safeLevels, error: "종목당 알림은 최대 5개까지 설정할 수 있습니다." };
  }

  return {
    levels: [...safeLevels, Number(level.toFixed(2))].sort((a, b) => b - a),
    error: null,
  };
}

export const addAlertLevel = addDrawdownLevelFromPositiveInput;
export const addHighAlertLevel = addNearHighLevelFromInput;

function normalizeAlertLog(value: unknown): AlertLog | null {
  if (!isPlainObject(value)) return null;

  const ticker = String(value.ticker ?? "").trim().toUpperCase();
  const level = safeNumber(value.level);
  const drawdownPercent = safeNumber(value.drawdownPercent);
  const message = String(value.message ?? "");
  const createdAt = String(value.createdAt ?? "");

  if (!ticker || !message || !createdAt) return null;

  return {
    id: String(value.id || `${ticker}-${level}-${createdAt}`),
    ticker,
    level,
    drawdownPercent,
    message,
    createdAt,
  };
}

export function loadAlertLogs(): AlertLog[] {
  const parsed = readParsedStorage(STORAGE_KEYS.alertLogs);
  if (!Array.isArray(parsed)) return [];

  return parsed.map((log) => normalizeAlertLog(log)).filter((log): log is AlertLog => Boolean(log));
}

export function saveAlertLogs(logs: AlertLog[]) {
  if (typeof window === "undefined") return;
  const safeLogs = Array.isArray(logs)
    ? logs.map((log) => normalizeAlertLog(log)).filter((log): log is AlertLog => Boolean(log))
    : [];
  window.localStorage.setItem(STORAGE_KEYS.alertLogs, JSON.stringify(safeLogs.slice(0, 50)));
}

export function addAlertLog(log: AlertLog) {
  saveAlertLogs([log, ...loadAlertLogs()].slice(0, 50));
}

export const defaultDividendHoldings: DividendHolding[] = [
  { id: "schd", ticker: "SCHD", shares: 0, calculationMode: "shares", enabled: true },
  { id: "qqqm", ticker: "QQQM", shares: 0, calculationMode: "shares", enabled: true },
];

function normalizeDividendHolding(value: unknown, index: number): DividendHolding | null {
  if (!value || typeof value !== "object") return null;

  const raw = value as Partial<DividendHolding>;
  const ticker = String(raw.ticker ?? "").trim().toUpperCase();
  if (!ticker) return null;

  const shares = Number(raw.shares ?? 0);
  const manualAnnualDividendPerShareUSD = Number(raw.manualAnnualDividendPerShareUSD);
  const manualCurrentPriceUSD = Number(raw.manualCurrentPriceUSD);
  const manualMarketValueKRW = Number(raw.manualMarketValueKRW);
  const manualPreTaxYieldPercent = Number(raw.manualPreTaxYieldPercent);
  const manualAfterTaxYieldPercent = Number(raw.manualAfterTaxYieldPercent);
  const calculationMode = raw.calculationMode === "marketValue" ? "marketValue" : "shares";

  return {
    id: String(raw.id || `${ticker.toLowerCase()}-${index}`),
    ticker,
    shares: Number.isFinite(shares) ? shares : 0,
    calculationMode,
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : Boolean(raw.enabled ?? true),
    ...(Number.isFinite(manualAnnualDividendPerShareUSD)
      ? { manualAnnualDividendPerShareUSD }
      : {}),
    ...(Number.isFinite(manualCurrentPriceUSD) ? { manualCurrentPriceUSD } : {}),
    ...(Number.isFinite(manualMarketValueKRW) ? { manualMarketValueKRW } : {}),
    ...(Number.isFinite(manualPreTaxYieldPercent) ? { manualPreTaxYieldPercent } : {}),
    ...(Number.isFinite(manualAfterTaxYieldPercent) ? { manualAfterTaxYieldPercent } : {}),
  };
}

export function loadDividendHoldings(): DividendHolding[] {
  if (typeof window === "undefined") return defaultDividendHoldings;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.dividendHoldings);
    if (!raw) return defaultDividendHoldings;

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultDividendHoldings;

    const normalized = parsed
      .map((holding, index) => normalizeDividendHolding(holding, index))
      .filter((holding): holding is DividendHolding => Boolean(holding));

    return normalized.length > 0 ? normalized : defaultDividendHoldings;
  } catch {
    return defaultDividendHoldings;
  }
}

export function saveDividendHoldings(holdings: unknown) {
  if (typeof window === "undefined") return;

  const safeHoldings = Array.isArray(holdings)
    ? holdings
        .map((holding, index) => normalizeDividendHolding(holding, index))
        .filter((holding): holding is DividendHolding => Boolean(holding))
    : defaultDividendHoldings;

  window.localStorage.setItem(
    STORAGE_KEYS.dividendHoldings,
    JSON.stringify(safeHoldings.length > 0 ? safeHoldings : defaultDividendHoldings)
  );
}
