export type InvestmentSettings = {
  qqqmTargetWeight: number;
  schdTargetWeight: number;
  firstBuyDrawdown: number;
  secondBuyDrawdown: number;
  thirdBuyDrawdown: number;
  emergencyCashKRW: number;
};

export const DEFAULT_INVESTMENT_SETTINGS: InvestmentSettings = {
  qqqmTargetWeight: 50,
  schdTargetWeight: 50,
  firstBuyDrawdown: -5,
  secondBuyDrawdown: -10,
  thirdBuyDrawdown: -15,
  emergencyCashKRW: 0,
};
