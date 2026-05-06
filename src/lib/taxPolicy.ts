import type { BrokerTaxProfile, TaxPolicy } from "@/src/types/finance";

export const defaultTaxPolicy: TaxPolicy = {
  usStockBasicDeductionKRW: 2_500_000,
  usStockCapitalGainsTaxRate: 0.22,
  usDividendWithholdingTaxRate: 0.15,
  domesticDividendTaxRate: 0.154,
  isaGeneralTaxFreeLimitKRW: 2_000_000,
  isaLowIncomeTaxFreeLimitKRW: 4_000_000,
  isaSeparateTaxRate: 0.099,
  financialIncomeComprehensiveThresholdKRW: 20_000_000,
  updatedAt: new Date().toISOString(),
  sourceNote: "기본 세율은 앱 내장값이며 실제 세금은 증권사/국세청/세무사 확인 필요",
};

export const defaultBrokerTaxProfiles: BrokerTaxProfile[] = [
  "NH투자증권",
  "키움증권",
  "미래에셋증권",
  "삼성증권",
  "한국투자증권",
].map((brokerName) => ({
  brokerName,
  usStockCapitalGainsTaxRate: defaultTaxPolicy.usStockCapitalGainsTaxRate,
  usDividendTaxRate: defaultTaxPolicy.usDividendWithholdingTaxRate,
  domesticDividendTaxRate: defaultTaxPolicy.domesticDividendTaxRate,
  isaSeparateTaxRate: defaultTaxPolicy.isaSeparateTaxRate,
  note: "기본 세율 사용. 증권사 HTS 세금내역에 맞게 직접 수정하세요.",
}));
