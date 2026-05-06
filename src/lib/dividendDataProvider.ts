import type { DividendProfile } from "@/src/types/finance";

const now = () => new Date().toISOString();

const mockDividendProfiles: Record<string, DividendProfile> = {
  SCHD: {
    ticker: "SCHD",
    companyName: "Schwab US Dividend Equity ETF",
    currentPriceUSD: 78,
    preTaxDividendYieldPercent: 3.7,
    afterTaxDividendYieldPercent: 3.15,
    lastDividendPerShareUSD: 0.75,
    annualDividendPerShareUSD: 3.0,
    dividendFrequency: "quarterly",
    dividendYieldPercent: 3.85,
    source: "mock",
    updatedAt: now(),
  },
  QQQM: {
    ticker: "QQQM",
    companyName: "Invesco NASDAQ 100 ETF",
    currentPriceUSD: 185,
    preTaxDividendYieldPercent: 0.81,
    afterTaxDividendYieldPercent: 0.69,
    lastDividendPerShareUSD: 0.32,
    annualDividendPerShareUSD: 1.28,
    dividendFrequency: "quarterly",
    dividendYieldPercent: 0.69,
    source: "mock",
    updatedAt: now(),
  },
};

export async function getDividendProfile(ticker: string): Promise<DividendProfile> {
  const normalizedTicker = ticker.trim().toUpperCase();

  // TODO: Replace mock data with financial API provider such as Polygon,
  // Twelve Data, Alpha Vantage, Financial Modeling Prep, Nasdaq Data Link,
  // broker API, or your own server endpoint.

  return (
    mockDividendProfiles[normalizedTicker] ?? {
      ticker: normalizedTicker,
      companyName: normalizedTicker,
      currentPriceUSD: 0,
      preTaxDividendYieldPercent: 0,
      afterTaxDividendYieldPercent: 0,
      lastDividendPerShareUSD: 0,
      annualDividendPerShareUSD: 0,
      dividendFrequency: "quarterly",
      dividendYieldPercent: 0,
      source: "manual",
      updatedAt: now(),
    }
  );
}
