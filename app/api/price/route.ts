import { NextResponse } from "next/server";

type YahooChartResult = {
  timestamp?: number[];
  indicators?: {
    quote?: Array<{
      close?: Array<number | null>;
    }>;
  };
};

type AssetSummary = {
  ticker: string;
  sourceTicker: string;
  current: number;
  ath: number;
  week52High: number;
  drawdown: number;
  drawdown52w: number;
  cached: boolean;
  fallback: boolean;
  updatedAt: string;
  series: {
    date: string;
    close: number;
  }[];
};

type CacheEntry = {
  expiresAt: number;
  data: AssetSummary;
};

const CACHE_TTL_MS = 1000 * 60 * 5;
const STALE_CACHE_TTL_MS = 1000 * 60 * 60;
const PRICE_RANGE = "max";

const memoryCache = new Map<string, CacheEntry>();

const FALLBACK_TICKERS: Record<string, string[]> = {
  "^GSPC": ["SPY", "VOO"],
  "^IXIC": ["QQQ", "QQQM"],
  "^DJI": ["DIA"],
  "^N225": ["EWJ"],
  "^KS11": ["EWY"],
  "^KQ11": ["091160.KS"],
  "^STOXX50E": ["FEZ"],
  "000001.SS": ["ASHR"],
  "399001.SZ": ["ASHR"],
  "USDKRW=X": ["KRW=X"],
  "USDJPY=X": ["JPY=X"],
  "USDCNY=X": ["CNY=X"],
  "EURUSD=X": ["EUR=X"],
  "GBPUSD=X": ["GBP=X"],
  "BTC-USD": ["BTC"],
  "ETH-USD": ["ETH"],
};

function jsonError(ticker: string, message: string, status = 500, details?: unknown) {
  console.error(`[price-api] ${ticker}: ${message}`, details ?? "");
  return NextResponse.json({ ticker, error: message }, { status });
}

function getCandidateTickers(ticker: string) {
  const normalized = ticker.trim().toUpperCase();
  return [normalized, ...(FALLBACK_TICKERS[normalized] ?? [])];
}

function getCached(ticker: string, allowStale = false) {
  const cached = memoryCache.get(ticker);
  if (!cached) return null;

  const maxAge = allowStale ? STALE_CACHE_TTL_MS : CACHE_TTL_MS;
  const isFreshEnough = cached.expiresAt + maxAge - CACHE_TTL_MS > Date.now();
  if (!isFreshEnough) return null;

  return {
    ...cached.data,
    cached: true,
  };
}

function setCached(ticker: string, data: AssetSummary) {
  memoryCache.set(ticker, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data,
  });
}

async function fetchYahooChart(ticker: string) {
  const endpoints = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=${PRICE_RANGE}&interval=1d`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=${PRICE_RANGE}&interval=1d`,
  ];

  let lastError: unknown;

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        cache: "no-store",
        headers: {
          "User-Agent": "Mozilla/5.0",
          Accept: "application/json",
        },
      });

      const text = await res.text();
      if (!res.ok) {
        lastError = new Error(`Yahoo returned ${res.status}`);
        continue;
      }
      if (!text) {
        lastError = new Error("Yahoo returned an empty response");
        continue;
      }

      const json = JSON.parse(text);
      const result = json?.chart?.result?.[0] as YahooChartResult | undefined;
      const yahooError = json?.chart?.error;
      if (!result || yahooError) {
        lastError = yahooError ?? new Error("Yahoo result is missing");
        continue;
      }

      return result;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Yahoo request failed");
}

function buildSummary(originalTicker: string, sourceTicker: string, result: YahooChartResult): AssetSummary {
  const timestamps = result.timestamp ?? [];
  const prices = result.indicators?.quote?.[0]?.close ?? [];

  const allSeries = timestamps
    .map((ts, index) => ({
      date: new Date(ts * 1000).toISOString().slice(0, 10),
      close: prices[index],
    }))
    .filter((item): item is { date: string; close: number } => typeof item.close === "number" && Number.isFinite(item.close));

  if (!allSeries.length) {
    throw new Error("No valid price data");
  }

  const validPrices = allSeries.map((item) => item.close);
  const series = allSeries.slice(-2600);
  const week52Prices = allSeries.slice(-252).map((item) => item.close);
  const ath = Math.max(...validPrices);
  const week52High = Math.max(...week52Prices);
  const current = validPrices[validPrices.length - 1];
  const drawdown = (current / ath - 1) * 100;
  const drawdown52w = (current / week52High - 1) * 100;

  return {
    ticker: originalTicker,
    sourceTicker,
    current,
    ath,
    week52High,
    drawdown,
    drawdown52w,
    cached: false,
    fallback: sourceTicker !== originalTicker,
    updatedAt: new Date().toISOString(),
    series,
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawTicker = searchParams.get("ticker");
  const ticker = rawTicker?.trim().toUpperCase();

  if (!ticker) {
    return NextResponse.json({ error: "ticker is required" }, { status: 400 });
  }

  const cached = getCached(ticker);
  if (cached) {
    return NextResponse.json(cached);
  }

  const candidates = getCandidateTickers(ticker);
  const errors: string[] = [];

  for (const sourceTicker of candidates) {
    try {
      const result = await fetchYahooChart(sourceTicker);
      const summary = buildSummary(ticker, sourceTicker, result);
      setCached(ticker, summary);
      return NextResponse.json(summary);
    } catch (error) {
      errors.push(`${sourceTicker}: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  }

  const stale = getCached(ticker, true);
  if (stale) {
    return NextResponse.json({
      ...stale,
      cached: true,
      stale: true,
      warning: "Live data failed, showing the last cached result.",
    });
  }

  return jsonError(ticker, "Price data is temporarily unavailable.", 502, errors);
}
