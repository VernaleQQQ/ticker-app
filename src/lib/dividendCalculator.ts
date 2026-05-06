import type {
  DividendCalculationResult,
  DividendCalculatorInputs,
  DividendHolding,
  DividendHoldingInput,
  DividendHoldingResult,
  DividendProfile,
  DividendPortfolioResult,
  DividendTaxSettings,
} from "@/src/types/finance";
import { toSafeNumber } from "@/src/lib/goalCalculator";

export const DEFAULT_DIVIDEND_TAX_SETTINGS: DividendTaxSettings = {
  exchangeRate: 1350,
  foreignDividendTaxRate: 0.15,
  koreanDividendTaxRate: 0,
};

export const DEFAULT_DIVIDEND_INPUTS: DividendCalculatorInputs = {
  ticker: "SCHD",
  shares: 0,
  dividendPerShareUSD: 0,
  currentPriceUSD: 0,
  exchangeRate: 1350,
  foreignDividendTaxRate: 0.15,
  koreanAdditionalTaxRate: 0,
  accountType: "US_STOCK",
  dividendFrequency: "quarterly",
};

export function calculateDividendFromYield(params: {
  holding: DividendHolding;
  profile: DividendProfile;
  exchangeRate: number;
}): DividendHoldingResult {
  const { holding, profile } = params;
  const exchangeRate = Math.max(toSafeNumber(params.exchangeRate), 0);
  const shares = Math.max(toSafeNumber(holding.shares), 0);
  const currentPriceUSD = Math.max(toSafeNumber(holding.manualCurrentPriceUSD ?? profile.currentPriceUSD), 0);
  const preTaxYield = Math.max(
    toSafeNumber(holding.manualPreTaxYieldPercent ?? profile.preTaxDividendYieldPercent),
    0
  );
  const afterTaxYield = Math.max(
    toSafeNumber(holding.manualAfterTaxYieldPercent ?? profile.afterTaxDividendYieldPercent ?? preTaxYield),
    0
  );
  const marketValueKRW =
    holding.calculationMode === "marketValue"
      ? Math.max(toSafeNumber(holding.manualMarketValueKRW), 0)
      : shares * currentPriceUSD * exchangeRate;
  const marketValueUSD = exchangeRate > 0 ? marketValueKRW / exchangeRate : 0;
  const annualGrossDividendKRW = marketValueKRW * (preTaxYield / 100);
  const annualNetDividendKRW = marketValueKRW * (afterTaxYield / 100);
  const quarterNetDividendKRW = annualNetDividendKRW / 4;
  const monthlyNetDividendKRW = annualNetDividendKRW / 12;
  const annualGrossDividendUSD = exchangeRate > 0 ? annualGrossDividendKRW / exchangeRate : 0;
  const annualNetDividendUSD = exchangeRate > 0 ? annualNetDividendKRW / exchangeRate : 0;
  const quarterNetDividendUSD = annualNetDividendUSD / 4;
  const monthlyNetDividendUSD = annualNetDividendUSD / 12;
  const totalEstimatedTaxKRW = Math.max(annualGrossDividendKRW - annualNetDividendKRW, 0);
  const totalEstimatedTaxUSD = exchangeRate > 0 ? totalEstimatedTaxKRW / exchangeRate : 0;

  return {
    ticker: holding.ticker.toUpperCase(),
    shares,
    marketValueUSD,
    marketValueKRW,
    annualGrossDividendUSD,
    annualNetDividendUSD,
    quarterGrossDividendUSD: annualGrossDividendUSD / 4,
    quarterNetDividendUSD,
    monthlyGrossDividendUSD: annualGrossDividendUSD / 12,
    monthlyNetDividendUSD,
    annualGrossDividendKRW,
    annualNetDividendKRW,
    quarterNetDividendKRW,
    monthlyNetDividendKRW,
    totalEstimatedTaxUSD,
    totalEstimatedTaxKRW,
    preTaxDividendYieldPercent: preTaxYield,
    afterTaxDividendYieldPercent: afterTaxYield,
  };
}

export function calculateDividendHolding(input: DividendHoldingInput): DividendHoldingResult {
  const shares = Math.max(toSafeNumber(input.shares), 0);
  const currentPriceUSD = Math.max(toSafeNumber(input.currentPriceUSD), 0);
  const annualDividendPerShareUSD = Math.max(toSafeNumber(input.annualDividendPerShareUSD), 0);
  const exchangeRate = Math.max(toSafeNumber(input.exchangeRate), 0);
  const foreignDividendTaxRate = Math.max(toSafeNumber(input.foreignDividendTaxRate), 0);
  const koreanDividendTaxRate = Math.max(toSafeNumber(input.koreanDividendTaxRate), 0);

  const marketValueUSD = shares * currentPriceUSD;
  const marketValueKRW = marketValueUSD * exchangeRate;
  const annualGrossDividendUSD = shares * annualDividendPerShareUSD;
  const quarterGrossDividendUSD = annualGrossDividendUSD / 4;
  const monthlyGrossDividendUSD = annualGrossDividendUSD / 12;
  const totalEstimatedTaxUSD = annualGrossDividendUSD * (foreignDividendTaxRate + koreanDividendTaxRate);
  const annualNetDividendUSD = Math.max(annualGrossDividendUSD - totalEstimatedTaxUSD, 0);
  const quarterNetDividendUSD = annualNetDividendUSD / 4;
  const monthlyNetDividendUSD = annualNetDividendUSD / 12;
  const annualGrossDividendKRW = annualGrossDividendUSD * exchangeRate;
  const annualNetDividendKRW = annualNetDividendUSD * exchangeRate;
  const quarterNetDividendKRW = quarterNetDividendUSD * exchangeRate;
  const monthlyNetDividendKRW = monthlyNetDividendUSD * exchangeRate;
  const totalEstimatedTaxKRW = totalEstimatedTaxUSD * exchangeRate;
  const preTaxDividendYieldPercent = marketValueUSD > 0 ? (annualGrossDividendUSD / marketValueUSD) * 100 : 0;
  const afterTaxDividendYieldPercent = marketValueUSD > 0 ? (annualNetDividendUSD / marketValueUSD) * 100 : 0;

  return {
    ticker: input.ticker,
    shares,
    marketValueUSD,
    marketValueKRW,
    annualGrossDividendUSD,
    annualNetDividendUSD,
    quarterGrossDividendUSD,
    quarterNetDividendUSD,
    monthlyGrossDividendUSD,
    monthlyNetDividendUSD,
    annualGrossDividendKRW,
    annualNetDividendKRW,
    quarterNetDividendKRW,
    monthlyNetDividendKRW,
    totalEstimatedTaxUSD,
    totalEstimatedTaxKRW,
    preTaxDividendYieldPercent,
    afterTaxDividendYieldPercent,
  };
}

export function calculateDividendPortfolio(holdings: DividendHoldingResult[]): DividendPortfolioResult {
  const total = holdings.reduce(
    (acc, item) => ({
      ticker: "TOTAL",
      shares: acc.shares + item.shares,
      marketValueUSD: acc.marketValueUSD + item.marketValueUSD,
      marketValueKRW: acc.marketValueKRW + item.marketValueKRW,
      annualGrossDividendUSD: acc.annualGrossDividendUSD + item.annualGrossDividendUSD,
      annualNetDividendUSD: acc.annualNetDividendUSD + item.annualNetDividendUSD,
      quarterGrossDividendUSD: acc.quarterGrossDividendUSD + item.quarterGrossDividendUSD,
      quarterNetDividendUSD: acc.quarterNetDividendUSD + item.quarterNetDividendUSD,
      monthlyGrossDividendUSD: acc.monthlyGrossDividendUSD + item.monthlyGrossDividendUSD,
      monthlyNetDividendUSD: acc.monthlyNetDividendUSD + item.monthlyNetDividendUSD,
      annualGrossDividendKRW: acc.annualGrossDividendKRW + item.annualGrossDividendKRW,
      annualNetDividendKRW: acc.annualNetDividendKRW + item.annualNetDividendKRW,
      quarterNetDividendKRW: acc.quarterNetDividendKRW + item.quarterNetDividendKRW,
      monthlyNetDividendKRW: acc.monthlyNetDividendKRW + item.monthlyNetDividendKRW,
      totalEstimatedTaxUSD: acc.totalEstimatedTaxUSD + item.totalEstimatedTaxUSD,
      totalEstimatedTaxKRW: acc.totalEstimatedTaxKRW + item.totalEstimatedTaxKRW,
      preTaxDividendYieldPercent: 0,
      afterTaxDividendYieldPercent: 0,
    }),
    calculateDividendHolding({
      ticker: "TOTAL",
      shares: 0,
      currentPriceUSD: 0,
      annualDividendPerShareUSD: 0,
      exchangeRate: 0,
      foreignDividendTaxRate: 0,
      koreanDividendTaxRate: 0,
    })
  );

  return {
    ...total,
    preTaxDividendYieldPercent:
      total.marketValueUSD > 0 ? (total.annualGrossDividendUSD / total.marketValueUSD) * 100 : 0,
    afterTaxDividendYieldPercent:
      total.marketValueUSD > 0 ? (total.annualNetDividendUSD / total.marketValueUSD) * 100 : 0,
    holdings,
  };
}

export function calculateDividend(inputs: DividendCalculatorInputs): DividendCalculationResult {
  const annualDividendPerShareUSD =
    inputs.dividendFrequency === "quarterly"
      ? Math.max(toSafeNumber(inputs.dividendPerShareUSD), 0) * 4
      : Math.max(toSafeNumber(inputs.dividendPerShareUSD), 0);
  const result = calculateDividendHolding({
    ticker: inputs.ticker,
    shares: inputs.shares,
    currentPriceUSD: inputs.currentPriceUSD,
    annualDividendPerShareUSD,
    exchangeRate: inputs.exchangeRate,
    foreignDividendTaxRate: inputs.foreignDividendTaxRate,
    koreanDividendTaxRate: inputs.koreanAdditionalTaxRate,
  });

  return {
    annualDividendPerShareUSD,
    grossDividendUSD: result.annualGrossDividendUSD,
    foreignTaxUSD: result.annualGrossDividendUSD * inputs.foreignDividendTaxRate,
    netDividendUSD: result.annualNetDividendUSD,
    grossDividendKRW: result.annualGrossDividendKRW,
    foreignTaxKRW: result.annualGrossDividendUSD * inputs.foreignDividendTaxRate * inputs.exchangeRate,
    netDividendKRW: result.annualNetDividendKRW,
    monthlyNetDividendKRW: result.monthlyNetDividendKRW,
    dividendYieldPercent: result.preTaxDividendYieldPercent,
    afterTaxDividendYieldPercent: result.afterTaxDividendYieldPercent,
  };
}
