"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Briefcase, Home, Settings, Sigma } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertsScreen } from "@/src/components/AlertsScreen";
import { AssetGoalEditModal } from "@/src/components/AssetGoalEditModal";
import { BottomNav, type AppTab } from "@/src/components/BottomNav";
import { HomeScreen } from "@/src/components/HomeScreen";
import { PortfolioScreen } from "@/src/components/PortfolioScreen";
import { SettingsScreen } from "@/src/components/SettingsScreen";
import { TaxScreen } from "@/src/components/TaxScreen";
import {
  calculateDividendFromYield,
  calculateDividendPortfolio,
  DEFAULT_DIVIDEND_TAX_SETTINGS,
} from "@/src/lib/dividendCalculator";
import { getDividendProfile } from "@/src/lib/dividendDataProvider";
import { DEFAULT_ASSET_GOAL_SETTINGS } from "@/src/lib/goalCalculator";
import {
  defaultDividendHoldings,
  loadDividendHoldings,
  loadWatchlist,
  readStorageValue,
  STORAGE_KEYS,
  writeStorageValue,
} from "@/src/lib/storage";
import type { AssetGoalSettings, DividendPortfolioResult } from "@/src/types/finance";

type AssetSummary = {
  ticker: string;
  current: number;
  ath?: number;
  drawdown: number;
  drawdown52w?: number;
  series?: {
    date: string;
    close: number;
  }[];
  error?: string;
};

const NAV_ITEMS = [
  { value: "home" as const, label: "Home", icon: Home },
  { value: "alerts" as const, label: "Alerts", icon: Bell },
  { value: "portfolio" as const, label: "Portfolio", icon: Briefcase },
  { value: "tax" as const, label: "Tax", icon: Sigma },
  { value: "settings" as const, label: "Settings", icon: Settings },
];

const EMPTY_DIVIDEND_SUMMARY = calculateDividendPortfolio([]);

async function fetchTicker(ticker: string): Promise<AssetSummary> {
  try {
    const res = await fetch(`/api/price?ticker=${encodeURIComponent(ticker)}`, { cache: "no-store" });
    return (await res.json()) as AssetSummary;
  } catch (error) {
    return {
      ticker,
      current: Number.NaN,
      drawdown: Number.NaN,
      error: error instanceof Error ? error.message : "가격 조회 실패",
    };
  }
}

export default function InvestmentMobileOS() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [goalSettings, setGoalSettings] = useState<AssetGoalSettings>(DEFAULT_ASSET_GOAL_SETTINGS);
  const [dividendSummary, setDividendSummary] = useState<DividendPortfolioResult>(EMPTY_DIVIDEND_SUMMARY);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [summaries, setSummaries] = useState<Record<string, AssetSummary>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setGoalSettings(readStorageValue(STORAGE_KEYS.assetGoalSettings, DEFAULT_ASSET_GOAL_SETTINGS));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 2200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const refreshPrices = useCallback(async () => {
    const watchlist = loadWatchlist();
    const tickers = Array.from(
      new Set(
        (Array.isArray(watchlist) ? watchlist : [])
          .filter((item) => item.enabled)
          .map((item) => item.ticker.trim().toUpperCase())
          .filter(Boolean)
      )
    );
    const results = await Promise.all((tickers.length ? tickers : ["QQQM", "SCHD"]).map((ticker) => fetchTicker(ticker)));
    setSummaries(Object.fromEntries(results.map((summary) => [summary.ticker, summary])));
  }, []);

  const refreshDividendSummary = useCallback(async () => {
    const holdings = loadDividendHoldings();
    const safeHoldings = Array.isArray(holdings) ? holdings : defaultDividendHoldings;
    const taxSettings = readStorageValue(STORAGE_KEYS.dividendTaxSettings, DEFAULT_DIVIDEND_TAX_SETTINGS);
    const results = await Promise.all(
      safeHoldings
        .filter((holding) => holding.enabled)
        .map(async (holding) => {
          const profile = await getDividendProfile(holding.ticker);
          return calculateDividendFromYield({ holding, profile, exchangeRate: taxSettings.exchangeRate });
        })
    );
    setDividendSummary(calculateDividendPortfolio(results));
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => void refreshPrices(), 0);
    const interval = window.setInterval(() => void refreshPrices(), 60_000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [refreshPrices]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void refreshDividendSummary(), 0);
    return () => window.clearTimeout(timeout);
  }, [refreshDividendSummary]);

  const saveGoalSettings = (next: AssetGoalSettings) => {
    setGoalSettings(next);
    writeStorageValue(STORAGE_KEYS.assetGoalSettings, next);
    setGoalModalOpen(false);
    setNotice("저장되었습니다");
  };

  const headerTitle = useMemo(() => {
    if (activeTab === "home") return "개인 투자 OS";
    if (activeTab === "alerts") return "알림";
    if (activeTab === "portfolio") return "포트폴리오";
    if (activeTab === "tax") return "세금";
    return "설정";
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#0d1422] text-slate-100">
      <main className="mx-auto min-h-screen max-w-[430px] px-4 pb-32 pt-4">
        <header className="mb-4 rounded-3xl border border-slate-700/70 bg-[#162033] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">Investment OS</div>
              <h1 className="mt-1 text-2xl font-black text-white">{headerTitle}</h1>
            </div>
            <Button onClick={refreshPrices} className="h-11 rounded-xl bg-blue-500 px-4 font-bold text-white hover:bg-blue-600">
              새로고침
            </Button>
          </div>
          {notice && <div className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-200">{notice}</div>}
        </header>

        {activeTab === "home" && (
          <HomeScreen
            goalSettings={goalSettings}
            dividendSummary={dividendSummary}
            qqqmDrawdown={summaries.QQQM?.drawdown}
            schdDrawdown={summaries.SCHD?.drawdown}
            onEditGoal={() => setGoalModalOpen(true)}
            onEditDividend={() => setActiveTab("portfolio")}
            onOpenTax={() => setActiveTab("tax")}
          />
        )}

        {activeTab === "alerts" && <AlertsScreen summaries={summaries} />}

        {activeTab === "portfolio" && (
          <PortfolioScreen
            goalSettings={goalSettings}
            onEditGoal={() => setGoalModalOpen(true)}
            onDividendSaved={() => {
              setNotice("저장되었습니다");
              void refreshDividendSummary();
            }}
          />
        )}

        {activeTab === "tax" && <TaxScreen />}

        {activeTab === "settings" && <SettingsScreen goalSettings={goalSettings} onSaveGoal={saveGoalSettings} />}
      </main>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} items={NAV_ITEMS} />
      <AssetGoalEditModal open={goalModalOpen} settings={goalSettings} onClose={() => setGoalModalOpen(false)} onSave={saveGoalSettings} />
    </div>
  );
}
