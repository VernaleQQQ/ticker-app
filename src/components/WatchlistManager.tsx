"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/src/components/SectionCard";
import { loadAlertRules, loadWatchlist, saveAlertRules, saveWatchlist } from "@/src/lib/storage";
import type { MarketRegion, TargetType, WatchlistItem } from "@/src/types/finance";

const MARKET_OPTIONS: MarketRegion[] = ["US", "KR", "JP", "CN", "HK", "EU", "CRYPTO"];
const TARGET_TYPE_OPTIONS: TargetType[] = ["core", "watch", "leveraged"];

const DEFAULT_DRAFT: WatchlistDraft = {
  market: "US",
  ticker: "",
  displayName: "",
  targetType: "watch",
};

type WatchlistDraft = {
  market: MarketRegion;
  ticker: string;
  displayName: string;
  targetType: TargetType;
};

export function WatchlistManager() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [draft, setDraft] = useState<WatchlistDraft>(DEFAULT_DRAFT);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setItems(loadWatchlist());
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const safeItems = useMemo(() => (Array.isArray(items) ? items : []), [items]);

  function persist(nextItems: WatchlistItem[]) {
    const safeNextItems = Array.isArray(nextItems) ? nextItems : [];
    setItems(safeNextItems);
    saveWatchlist(safeNextItems);
  }

  function addItem() {
    const ticker = draft.ticker.trim().toUpperCase();

    if (!ticker) {
      setMessage("티커를 입력해주세요.");
      return;
    }

    if (safeItems.some((item) => item.ticker === ticker)) {
      setMessage("이미 추가된 티커입니다.");
      return;
    }

    const nextItem: WatchlistItem = {
      ticker,
      displayName: draft.displayName.trim() || ticker,
      enabled: true,
      targetType: draft.targetType,
      market: draft.market,
    };

    persist([...safeItems, nextItem]);
    setDraft(DEFAULT_DRAFT);
    setMessage(`${ticker} 관심종목이 추가되었습니다.`);
  }

  function toggleEnabled(ticker: string) {
    persist(safeItems.map((item) => (item.ticker === ticker ? { ...item, enabled: !item.enabled } : item)));
    setMessage("관심종목 상태가 저장되었습니다.");
  }

  function removeItem(ticker: string) {
    persist(safeItems.filter((item) => item.ticker !== ticker));
    saveAlertRules(loadAlertRules().filter((rule) => rule.ticker !== ticker));
    setMessage(`${ticker} 관심종목이 삭제되었습니다.`);
  }

  return (
    <SectionCard title="관심종목 관리">
      <div className="grid gap-3">
        {message && <div className="rounded-xl bg-blue-500/10 px-3 py-2 text-sm font-semibold text-blue-100">{message}</div>}

        <div className="grid gap-2 rounded-2xl border border-slate-700 bg-[#111827] p-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold text-slate-400">시장</span>
              <select
                value={draft.market}
                onChange={(event) => setDraft((prev) => ({ ...prev, market: event.target.value as MarketRegion }))}
                className="h-12 rounded-xl border border-slate-600 bg-[#0f172a] px-3 text-sm font-bold text-white outline-none"
              >
                {MARKET_OPTIONS.map((market) => (
                  <option key={market} value={market}>
                    {market}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-semibold text-slate-400">종목 유형</span>
              <select
                value={draft.targetType}
                onChange={(event) => setDraft((prev) => ({ ...prev, targetType: event.target.value as TargetType }))}
                className="h-12 rounded-xl border border-slate-600 bg-[#0f172a] px-3 text-sm font-bold text-white outline-none"
              >
                {TARGET_TYPE_OPTIONS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-slate-400">티커</span>
            <Input
              value={draft.ticker}
              onChange={(event) => setDraft((prev) => ({ ...prev, ticker: event.target.value.toUpperCase() }))}
              placeholder="005930.KS"
              className="h-12 rounded-xl border-slate-600 bg-[#0f172a] text-base font-bold text-white"
            />
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-slate-400">표시명</span>
            <Input
              value={draft.displayName}
              onChange={(event) => setDraft((prev) => ({ ...prev, displayName: event.target.value }))}
              placeholder="삼성전자"
              className="h-12 rounded-xl border-slate-600 bg-[#0f172a] text-base text-white"
            />
          </label>

          <Button type="button" onClick={addItem} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
            종목 추가
          </Button>
        </div>

        <div className="grid gap-2">
          {safeItems.map((item) => (
            <div key={item.ticker} className="rounded-2xl border border-slate-700 bg-[#0f172a] p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-black text-white">{item.ticker}</span>
                    <span className="rounded-full bg-slate-700 px-2 py-1 text-xs font-bold text-slate-200">{item.market}</span>
                    <span className="rounded-full bg-blue-500/15 px-2 py-1 text-xs font-bold text-blue-100">{item.targetType}</span>
                  </div>
                  <div className="mt-1 truncate text-sm text-slate-400">{item.displayName}</div>
                </div>
                <Button
                  type="button"
                  onClick={() => toggleEnabled(item.ticker)}
                  className={`h-10 rounded-xl px-3 font-bold ${item.enabled ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-300"}`}
                >
                  {item.enabled ? "ON" : "OFF"}
                </Button>
              </div>
              <Button type="button" onClick={() => removeItem(item.ticker)} className="mt-3 h-11 w-full rounded-xl bg-slate-700 font-bold text-slate-100">
                삭제
              </Button>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
