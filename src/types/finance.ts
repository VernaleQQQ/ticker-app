export type AccountType = "US_STOCK" | "DOMESTIC_ISA" | "DOMESTIC_NORMAL";

export type DividendFrequency = "monthly" | "quarterly" | "semiannual" | "yearly";

export type AssetGoalSettings = {
  targetNetWorthKRW: number;
  currentCashKRW: number;
  overseasStockValueKRW: number;
  isaValueKRW: number;
  pensionValueKRW: number;
  otherAssetKRW: number;
  debtKRW: number;
};

export type AssetGoalResult = {
  currentNetWorthKRW: number;
  goalProgressPercent: number;
  remainingToGoalKRW: number;
};

export type UsStockTaxInputs = {
  sellAmountKRW: number;
  costBasisKRW: number;
  yearlyUsedDeductionKRW: number;
  feesKRW: number;
};

export type IsaTaxInputs = {
  sellAmountKRW: number;
  costBasisKRW: number;
  isaTaxFreeLimitKRW: number;
  isaSeparateTaxRate: number;
  feesKRW: number;
};

export type DomesticNormalTaxInputs = {
  sellAmountKRW: number;
  costBasisKRW: number;
  estimatedTaxRate: number;
};

export type TaxCalculatorInputs = {
  accountType: AccountType;
  usStock: UsStockTaxInputs;
  domesticIsa: IsaTaxInputs;
  domesticNormal: DomesticNormalTaxInputs;
};

export type TaxCalculationResult = {
  grossProfit: number;
  remainingDeduction?: number;
  taxableProfit: number;
  taxFreeProfit?: number;
  estimatedTax: number;
  afterTaxProfit: number;
  afterTaxSellAmount: number;
};

export interface TaxPolicy {
  usStockBasicDeductionKRW: number;
  usStockCapitalGainsTaxRate: number;
  usDividendWithholdingTaxRate: number;
  domesticDividendTaxRate: number;
  isaGeneralTaxFreeLimitKRW: number;
  isaLowIncomeTaxFreeLimitKRW: number;
  isaSeparateTaxRate: number;
  financialIncomeComprehensiveThresholdKRW: number;
  updatedAt: string;
  sourceNote: string;
}

export type BrokerTaxProfile = {
  brokerName: string;
  usStockCapitalGainsTaxRate: number;
  usDividendTaxRate: number;
  domesticDividendTaxRate: number;
  isaSeparateTaxRate: number;
  note: string;
};

export type TargetType = "core" | "watch" | "leveraged";
export type MarketRegion = "US" | "KR" | "JP" | "CN" | "HK" | "EU" | "CRYPTO";

export type WatchlistItem = {
  ticker: string;
  displayName: string;
  enabled: boolean;
  targetType: TargetType;
  market: MarketRegion;
};

export type AlertRule = {
  ticker: string;
  enabled: boolean;
  drawdownLevels: number[];
  nearHighLevels: number[];
  lastTriggered?: {
    drawdown?: Record<string, string>;
    nearHigh?: Record<string, string>;
  };
};

export type AlertLog = {
  id: string;
  ticker: string;
  level: number;
  drawdownPercent: number;
  message: string;
  createdAt: string;
};

export interface DividendProfile {
  ticker: string;
  companyName: string;
  currentPriceUSD: number;
  preTaxDividendYieldPercent: number;
  afterTaxDividendYieldPercent: number;
  lastDividendPerShareUSD: number;
  annualDividendPerShareUSD: number;
  dividendFrequency: DividendFrequency;
  dividendYieldPercent: number;
  source: "mock" | "api" | "manual";
  updatedAt: string;
}

export type DividendHolding = {
  id: string;
  ticker: string;
  shares: number;
  manualAnnualDividendPerShareUSD?: number;
  manualCurrentPriceUSD?: number;
  calculationMode: "shares" | "marketValue";
  manualMarketValueKRW?: number;
  manualPreTaxYieldPercent?: number;
  manualAfterTaxYieldPercent?: number;
  enabled: boolean;
};

export interface DividendResult {
  ticker: string;
  marketValueKRW: number;
  annualGrossDividendKRW: number;
  annualNetDividendKRW: number;
  quarterNetDividendKRW: number;
  monthlyNetDividendKRW: number;
  preTaxDividendYieldPercent: number;
  afterTaxDividendYieldPercent: number;
}

export interface DividendHoldingInput {
  ticker: string;
  shares: number;
  currentPriceUSD: number;
  annualDividendPerShareUSD: number;
  exchangeRate: number;
  foreignDividendTaxRate: number;
  koreanDividendTaxRate: number;
}

export interface DividendHoldingResult {
  ticker: string;
  shares: number;
  marketValueUSD: number;
  marketValueKRW: number;
  annualGrossDividendUSD: number;
  annualNetDividendUSD: number;
  quarterGrossDividendUSD: number;
  quarterNetDividendUSD: number;
  monthlyGrossDividendUSD: number;
  monthlyNetDividendUSD: number;
  annualGrossDividendKRW: number;
  annualNetDividendKRW: number;
  quarterNetDividendKRW: number;
  monthlyNetDividendKRW: number;
  totalEstimatedTaxUSD: number;
  totalEstimatedTaxKRW: number;
  preTaxDividendYieldPercent: number;
  afterTaxDividendYieldPercent: number;
}

export type DividendPortfolioResult = DividendHoldingResult & {
  holdings: DividendHoldingResult[];
};

export type DividendTaxSettings = {
  exchangeRate: number;
  foreignDividendTaxRate: number;
  koreanDividendTaxRate: number;
};

export type DividendCalculatorInputs = {
  ticker: string;
  shares: number;
  dividendPerShareUSD: number;
  currentPriceUSD: number;
  exchangeRate: number;
  foreignDividendTaxRate: number;
  koreanAdditionalTaxRate: number;
  accountType: AccountType;
  dividendFrequency: DividendFrequency;
};

export type DividendCalculationResult = {
  annualDividendPerShareUSD: number;
  grossDividendUSD: number;
  foreignTaxUSD: number;
  netDividendUSD: number;
  grossDividendKRW: number;
  foreignTaxKRW: number;
  netDividendKRW: number;
  monthlyNetDividendKRW: number;
  dividendYieldPercent: number;
  afterTaxDividendYieldPercent: number;
};
