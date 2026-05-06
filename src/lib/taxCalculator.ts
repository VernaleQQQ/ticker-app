import type {
  DomesticNormalTaxInputs,
  IsaTaxInputs,
  TaxCalculationResult,
  UsStockTaxInputs,
} from "@/src/types/finance";
import { toSafeNumber } from "@/src/lib/goalCalculator";

const US_STOCK_DEDUCTION_KRW = 2_500_000;

export const DEFAULT_TAX_INPUTS = {
  accountType: "US_STOCK" as const,
  usStock: {
    sellAmountKRW: 10_000_000,
    costBasisKRW: 8_000_000,
    yearlyUsedDeductionKRW: 0,
    feesKRW: 0,
  },
  domesticIsa: {
    sellAmountKRW: 10_000_000,
    costBasisKRW: 8_000_000,
    isaTaxFreeLimitKRW: 2_000_000,
    isaSeparateTaxRate: 0.099,
    feesKRW: 0,
  },
  domesticNormal: {
    sellAmountKRW: 10_000_000,
    costBasisKRW: 8_000_000,
    estimatedTaxRate: 0.154,
  },
};

export function calculateUsStockTax(inputs: UsStockTaxInputs): TaxCalculationResult {
  const grossProfit =
    toSafeNumber(inputs.sellAmountKRW) - toSafeNumber(inputs.costBasisKRW) - toSafeNumber(inputs.feesKRW);
  const remainingDeduction = Math.max(US_STOCK_DEDUCTION_KRW - toSafeNumber(inputs.yearlyUsedDeductionKRW), 0);
  const taxableProfit = Math.max(grossProfit - remainingDeduction, 0);
  const estimatedTax = taxableProfit * 0.22;
  const afterTaxProfit = grossProfit - estimatedTax;
  const afterTaxSellAmount = toSafeNumber(inputs.sellAmountKRW) - estimatedTax;

  return {
    grossProfit,
    remainingDeduction,
    taxableProfit,
    estimatedTax,
    afterTaxProfit,
    afterTaxSellAmount,
  };
}

export function calculateIsaTax(inputs: IsaTaxInputs): TaxCalculationResult {
  const grossProfit =
    toSafeNumber(inputs.sellAmountKRW) - toSafeNumber(inputs.costBasisKRW) - toSafeNumber(inputs.feesKRW);
  const taxFreeProfit = Math.min(Math.max(grossProfit, 0), toSafeNumber(inputs.isaTaxFreeLimitKRW));
  const taxableProfit = Math.max(grossProfit - toSafeNumber(inputs.isaTaxFreeLimitKRW), 0);
  const estimatedTax = taxableProfit * Math.max(toSafeNumber(inputs.isaSeparateTaxRate), 0);
  const afterTaxProfit = grossProfit - estimatedTax;
  const afterTaxSellAmount = toSafeNumber(inputs.sellAmountKRW) - estimatedTax;

  return {
    grossProfit,
    taxFreeProfit,
    taxableProfit,
    estimatedTax,
    afterTaxProfit,
    afterTaxSellAmount,
  };
}

export function calculateDomesticNormalTax(inputs: DomesticNormalTaxInputs): TaxCalculationResult {
  const grossProfit = toSafeNumber(inputs.sellAmountKRW) - toSafeNumber(inputs.costBasisKRW);
  const taxableProfit = Math.max(grossProfit, 0);
  const estimatedTax = taxableProfit * Math.max(toSafeNumber(inputs.estimatedTaxRate), 0);
  const afterTaxProfit = grossProfit - estimatedTax;
  const afterTaxSellAmount = toSafeNumber(inputs.sellAmountKRW) - estimatedTax;

  return {
    grossProfit,
    taxableProfit,
    estimatedTax,
    afterTaxProfit,
    afterTaxSellAmount,
  };
}
