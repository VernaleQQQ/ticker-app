"use client";

import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/src/components/SectionCard";
import { checkDrawdownAlerts } from "@/src/lib/alertEngine";
import { formatPercent, formatUSD } from "@/src/lib/formatters";
import {
  addAlertLevel,
  addAlertLog,
  addHighAlertLevel,
  loadAlertRules,
  loadWatchlist,
  saveAlertRules,
  upsertAlertRule,
} from "@/src/lib/storage";
import type { AlertRule, WatchlistItem } from "@/src/types/finance";

type AlertMarketSummary = {
  ticker: string;
  current: number;
  ath?: number;
  drawdown: number;
};

type AlertsScreenProps = {
  summaries: Record<string, AlertMarketSummary>;
};

function getPermissionLabel() {
  if (typeof window === "undefined" || !("Notification" in window)) return "미지원";
  if (Notification.permission === "granted") return "허용됨";
  if (Notification.permission === "denied") return "차단됨";
  return "대기 중";
}

function getDefaultRule(ticker: string): AlertRule {
  return {
    ticker,
    enabled: true,
    levels: [],
    highLevels: [],
    lastTriggered: {},
  };
}

export function AlertsScreen({ summaries }: AlertsScreenProps) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [selectedTicker, setSelectedTicker] = useState("QQQM");
  const [drawdownInput, setDrawdownInput] = useState("");
  const [highInput, setHighInput] = useState("");
  const [message, setMessage] = useState("");
  const [permissionLabel, setPermissionLabel] = useState("대기 중");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const loadedWatchlist = loadWatchlist();
      const loadedRules = loadAlertRules();
      const safeWatchlist = Array.isArray(loadedWatchlist) ? loadedWatchlist : [];
      const enabledItems = safeWatchlist.filter((item) => item.enabled);

      setWatchlist(enabledItems);
      setAlertRules(Array.isArray(loadedRules) ? loadedRules : []);
      setSelectedTicker(enabledItems.some((item) => item.ticker === "QQQM") ? "QQQM" : enabledItems[0]?.ticker ?? "QQQM");
      setPermissionLabel(getPermissionLabel());
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const enabledWatchlist = useMemo(
    () => (Array.isArray(watchlist) ? watchlist.filter((item) => item.enabled) : []),
    [watchlist]
  );

  const selectedRule = useMemo<AlertRule>(() => {
    const safeRules = Array.isArray(alertRules) ? alertRules : [];
    return safeRules.find((rule) => rule.ticker === selectedTicker) ?? getDefaultRule(selectedTicker);
  }, [alertRules, selectedTicker]);

  const selectedItem = useMemo(
    () => enabledWatchlist.find((item) => item.ticker === selectedTicker),
    [enabledWatchlist, selectedTicker]
  );
  const summary = summaries[selectedTicker];
  const drawdownLevels = useMemo(
    () => (Array.isArray(selectedRule.levels) ? selectedRule.levels : []),
    [selectedRule.levels]
  );
  const highLevels = useMemo(
    () => (Array.isArray(selectedRule.highLevels) ? selectedRule.highLevels : []),
    [selectedRule.highLevels]
  );
  const highDistancePercent =
    summary?.ath && summary.ath > 0 && Number.isFinite(summary.current)
      ? Math.max(((summary.ath - summary.current) / summary.ath) * 100, 0)
      : Math.max(Math.abs(summary?.drawdown ?? 0), 0);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    if (!summary) return;

    const result = checkDrawdownAlerts({
      ticker: selectedTicker,
      athDrawdownPercent: Number(summary.drawdown || 0),
      rule: selectedRule,
    });

    if (!result.triggered) return;

    new Notification(`${selectedTicker} 하락률 알림`, { body: result.triggered.message });
    upsertAlertRule(result.rule);
    addAlertLog({
      id: `${selectedTicker}-${result.triggered.level}-${Date.now()}`,
      ticker: selectedTicker,
      level: result.triggered.level,
      drawdownPercent: Number(summary.drawdown || 0),
      message: result.triggered.message,
      createdAt: new Date().toISOString(),
    });

    const timeout = window.setTimeout(() => setAlertRules(loadAlertRules()), 0);
    return () => window.clearTimeout(timeout);
  }, [selectedRule, selectedTicker, summary]);

  function persistRules(nextRules: AlertRule[]) {
    const safeRules = Array.isArray(nextRules) ? nextRules : [];
    setAlertRules(safeRules);
    saveAlertRules(safeRules);
  }

  function updateSelectedRule(nextRule: AlertRule) {
    const safeRules = Array.isArray(alertRules) ? alertRules : [];
    const exists = safeRules.some((rule) => rule.ticker === nextRule.ticker);
    const nextRules = exists
      ? safeRules.map((rule) => (rule.ticker === nextRule.ticker ? nextRule : rule))
      : [...safeRules, nextRule];

    persistRules(nextRules);
  }

  async function requestPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setMessage("이 브라우저는 알림을 지원하지 않습니다.");
      return;
    }

    const result = await Notification.requestPermission();
    setPermissionLabel(getPermissionLabel());
    setMessage(result === "granted" ? "알림 권한이 허용되었습니다." : "알림 권한이 허용되지 않았습니다.");
  }

  function handleAddDrawdownLevel() {
    const result = addAlertLevel(drawdownLevels, drawdownInput);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    updateSelectedRule({ ...selectedRule, levels: result.levels });
    setDrawdownInput("");
    setMessage("하락 알림 기준이 추가되었습니다.");
  }

  function handleAddHighLevel() {
    const result = addHighAlertLevel(highLevels, highInput);

    if (result.error) {
      setMessage(result.error);
      return;
    }

    updateSelectedRule({ ...selectedRule, highLevels: result.levels });
    setHighInput("");
    setMessage("고점 알림 기준이 추가되었습니다.");
  }

  function handleRemoveDrawdownLevel(level: number) {
    updateSelectedRule({ ...selectedRule, levels: drawdownLevels.filter((item) => item !== level) });
    setMessage("하락 알림 기준이 삭제되었습니다.");
  }

  function handleRemoveHighLevel(level: number) {
    updateSelectedRule({ ...selectedRule, highLevels: highLevels.filter((item) => item !== level) });
    setMessage("고점 알림 기준이 삭제되었습니다.");
  }

  function handleToggleEnabled() {
    updateSelectedRule({ ...selectedRule, enabled: !selectedRule.enabled });
    setMessage(selectedRule.enabled ? "알림이 꺼졌습니다." : "알림이 켜졌습니다.");
  }

  function handleSave() {
    saveAlertRules(Array.isArray(alertRules) ? alertRules : []);
    setAlertRules(loadAlertRules());
    setMessage("저장되었습니다.");
  }

  return (
    <div className="space-y-3 pb-4">
      {message && <div className="rounded-2xl bg-blue-500/10 px-4 py-3 text-sm font-semibold text-blue-100">{message}</div>}

      <SectionCard title="알림 설정">
        <div className="grid gap-3">
          <div className="flex items-center justify-between rounded-2xl bg-[#0f172a] p-3">
            <div>
              <div className="text-sm text-slate-400">알림 권한</div>
              <div className="mt-1 text-lg font-black text-white">{permissionLabel}</div>
            </div>
            <Button type="button" onClick={requestPermission} className="h-11 min-h-11 rounded-xl bg-blue-500 px-4 font-bold text-white">
              권한 요청
            </Button>
          </div>

          <label className="grid gap-2">
            <span className="text-sm font-semibold text-slate-200">관심종목</span>
            <select
              value={selectedTicker}
              onChange={(event) => {
                setSelectedTicker(event.target.value);
                setDrawdownInput("");
                setHighInput("");
                setMessage("");
              }}
              className="h-12 min-h-12 w-full rounded-xl border border-slate-600 bg-[#0f172a] px-3 text-base font-bold text-white outline-none"
            >
              {enabledWatchlist.map((item) => (
                <option key={item.ticker} value={item.ticker}>
                  {item.ticker} - {item.displayName}
                </option>
              ))}
            </select>
          </label>
        </div>
      </SectionCard>

      <SectionCard title={selectedTicker || "선택 종목"}>
        <div className="grid gap-3">
          <div className="rounded-2xl border border-slate-700 bg-[#0f172a] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm text-slate-400">{selectedItem?.displayName ?? "관심종목"}</div>
                <div className="mt-1 text-2xl font-black text-white">{selectedRule.ticker}</div>
              </div>
              <Button
                type="button"
                onClick={handleToggleEnabled}
                className={`h-11 min-h-11 rounded-xl px-4 font-bold ${selectedRule.enabled ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300"}`}
              >
                {selectedRule.enabled ? "ON" : "OFF"}
              </Button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="min-w-0 rounded-xl bg-[#111827] p-3">
                <div className="text-xs text-slate-500">현재가</div>
                <div className="mt-1 break-words text-sm font-black text-white">{formatUSD(summary?.current ?? 0)}</div>
              </div>
              <div className="min-w-0 rounded-xl bg-[#111827] p-3">
                <div className="text-xs text-slate-500">전고점</div>
                <div className="mt-1 break-words text-sm font-black text-white">{formatUSD(summary?.ath ?? 0)}</div>
              </div>
              <div className="min-w-0 rounded-xl bg-red-500/10 p-3">
                <div className="text-xs text-red-200/80">남은 거리</div>
                <div className="mt-1 text-sm font-black text-red-200">{formatPercent(highDistancePercent)}</div>
              </div>
            </div>
          </div>

          <AlertLevelEditor
            title="하락 알림"
            description="전고점 대비 하락률 기준, 음수만 입력"
            levels={drawdownLevels}
            inputValue={drawdownInput}
            placeholder="-12"
            disabled={drawdownLevels.length >= 5}
            onInputChange={setDrawdownInput}
            onAdd={handleAddDrawdownLevel}
            onRemove={handleRemoveDrawdownLevel}
            renderLevel={(level) => `전고점 대비 ${level}%`}
          />

          <AlertLevelEditor
            title="고점 알림"
            description="전고점까지 남은 거리 기준, 0 이상 20 이하"
            levels={highLevels}
            inputValue={highInput}
            placeholder="3"
            disabled={highLevels.length >= 5}
            onInputChange={setHighInput}
            onAdd={handleAddHighLevel}
            onRemove={handleRemoveHighLevel}
            renderLevel={(level) => `전고점까지 ${level}% 남음`}
          />

          <Button type="button" onClick={handleSave} className="h-12 min-h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
            저장
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

function AlertLevelEditor({
  title,
  description,
  levels,
  inputValue,
  placeholder,
  disabled,
  onInputChange,
  onAdd,
  onRemove,
  renderLevel,
}: {
  title: string;
  description: string;
  levels: number[];
  inputValue: string;
  placeholder: string;
  disabled: boolean;
  onInputChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (level: number) => void;
  renderLevel: (level: number) => string;
}) {
  const safeLevels = Array.isArray(levels) ? levels : [];

  return (
    <div className="rounded-2xl border border-slate-700 bg-[#111827] p-3">
      <div className="mb-3">
        <div className="text-base font-black text-white">{title}</div>
        <div className="mt-1 text-xs text-slate-400">{description}</div>
      </div>

      <div className="grid gap-2">
        {safeLevels.length === 0 ? (
          <div className="rounded-xl bg-[#0f172a] px-3 py-4 text-sm text-slate-400">설정된 알림 기준이 없습니다.</div>
        ) : (
          safeLevels.map((level) => (
            <div key={level} className="flex items-center justify-between rounded-xl bg-[#0f172a] px-3 py-3">
              <div className="min-w-0 break-words font-bold text-white">{renderLevel(level)}</div>
              <Button type="button" onClick={() => onRemove(level)} className="h-10 min-h-10 rounded-xl bg-slate-700 px-3 text-slate-100">
                <Trash2 className="mr-1 h-4 w-4" />
                삭제
              </Button>
            </div>
          ))
        )}
      </div>

      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <Input
          type="tel"
          inputMode="decimal"
          value={inputValue}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder={placeholder}
          className="h-12 min-h-12 rounded-xl border-slate-600 bg-[#0f172a] text-base font-bold text-white"
        />
        <Button type="button" onClick={onAdd} disabled={disabled} className="h-12 min-h-12 rounded-xl bg-blue-500 px-4 font-bold text-white disabled:bg-slate-700">
          추가
        </Button>
      </div>

      <p className="mt-2 text-xs text-slate-500">종목당 최대 5개까지 설정할 수 있습니다.</p>
    </div>
  );
}
