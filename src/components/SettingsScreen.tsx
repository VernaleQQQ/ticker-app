"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { NumberInputField } from "@/src/components/NumberInputField";
import { SectionCard } from "@/src/components/SectionCard";
import { WatchlistManager } from "@/src/components/WatchlistManager";
import { DEFAULT_ASSET_GOAL_SETTINGS } from "@/src/lib/goalCalculator";
import { defaultBrokerTaxProfiles, defaultTaxPolicy } from "@/src/lib/taxPolicy";
import { readStorageValue, STORAGE_KEYS, writeStorageValue } from "@/src/lib/storage";
import type { AssetGoalSettings, BrokerTaxProfile, TaxPolicy } from "@/src/types/finance";
import type { InvestmentSettings } from "@/src/types/investment";
import { DEFAULT_INVESTMENT_SETTINGS } from "@/src/types/investment";

type SettingsScreenProps = {
  goalSettings: AssetGoalSettings;
  onSaveGoal: (settings: AssetGoalSettings) => void;
};

export function SettingsScreen({ goalSettings, onSaveGoal }: SettingsScreenProps) {
  const [goalDraft, setGoalDraft] = useState(goalSettings);
  const [investment, setInvestment] = useState<InvestmentSettings>(DEFAULT_INVESTMENT_SETTINGS);
  const [taxPolicy, setTaxPolicy] = useState<TaxPolicy>(defaultTaxPolicy);
  const [brokerProfiles, setBrokerProfiles] = useState<BrokerTaxProfile[]>(defaultBrokerTaxProfiles);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setGoalDraft(goalSettings), 0);
    return () => window.clearTimeout(timeout);
  }, [goalSettings]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setInvestment(readStorageValue(STORAGE_KEYS.investmentSettings, DEFAULT_INVESTMENT_SETTINGS));
      setTaxPolicy(readStorageValue(STORAGE_KEYS.taxPolicy, defaultTaxPolicy));
      setBrokerProfiles(readStorageValue(STORAGE_KEYS.brokerTaxProfiles, defaultBrokerTaxProfiles));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const saveGoal = () => {
    onSaveGoal(goalDraft);
    setSavedMessage("목표자산 설정이 저장되었습니다");
  };

  const saveInvestment = () => {
    writeStorageValue(STORAGE_KEYS.investmentSettings, investment);
    setSavedMessage("투자 원칙이 저장되었습니다");
  };

  const saveTaxPolicy = () => {
    const next = { ...taxPolicy, updatedAt: new Date().toISOString() };
    setTaxPolicy(next);
    writeStorageValue(STORAGE_KEYS.taxPolicy, next);
    setSavedMessage("세금 정책 기본값이 저장되었습니다");
  };

  const resetTaxPolicy = () => {
    setTaxPolicy(defaultTaxPolicy);
    writeStorageValue(STORAGE_KEYS.taxPolicy, defaultTaxPolicy);
    setSavedMessage("세금 정책을 기본값으로 복원했습니다");
  };

  const saveBrokerProfiles = () => {
    writeStorageValue(STORAGE_KEYS.brokerTaxProfiles, brokerProfiles);
    setSavedMessage("증권사별 세율 프로필이 저장되었습니다");
  };

  return (
    <div className="space-y-3">
      {savedMessage && <div className="rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200">{savedMessage}</div>}

      <WatchlistManager />

      <SectionCard title="목표자산 설정">
        <div className="grid gap-3">
          {[
            ["targetNetWorthKRW", "목표자산"],
            ["currentCashKRW", "현재 현금"],
            ["overseasStockValueKRW", "해외주식 평가금액"],
            ["isaValueKRW", "ISA 평가금액"],
            ["pensionValueKRW", "연금 평가금액"],
            ["otherAssetKRW", "기타자산"],
            ["debtKRW", "부채"],
          ].map(([key, label]) => (
            <NumberInputField
              key={key}
              label={label}
              value={goalDraft[key as keyof AssetGoalSettings] ?? DEFAULT_ASSET_GOAL_SETTINGS[key as keyof AssetGoalSettings]}
              onChange={(value) => {
                setGoalDraft((prev) => ({ ...prev, [key]: value }));
                setSavedMessage("");
              }}
            />
          ))}
          <Button onClick={saveGoal} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
            목표자산 저장
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="투자 원칙 설정">
        <div className="grid gap-3">
          {[
            ["qqqmTargetWeight", "QQQM 목표 비중", "%"],
            ["schdTargetWeight", "SCHD 목표 비중", "%"],
            ["firstBuyDrawdown", "1차 매수 기준", "%"],
            ["secondBuyDrawdown", "2차 매수 기준", "%"],
            ["thirdBuyDrawdown", "3차 매수 기준", "%"],
            ["emergencyCashKRW", "비상금", "원"],
          ].map(([key, label, suffix]) => (
            <NumberInputField
              key={key}
              label={label}
              suffix={suffix}
              value={investment[key as keyof InvestmentSettings]}
              onChange={(value) => {
                setInvestment((prev) => ({ ...prev, [key]: value }));
                setSavedMessage("");
              }}
            />
          ))}
          <Button onClick={saveInvestment} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
            투자 원칙 저장
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="Tax Policy">
        <div className="grid gap-3">
          <div className="rounded-xl bg-[#0f172a] p-3 text-xs leading-6 text-slate-400">
            마지막 업데이트: {new Date(taxPolicy.updatedAt).toLocaleString("ko-KR")}
            <br />
            {taxPolicy.sourceNote}
          </div>
          <NumberInputField label="미국주식 기본공제" value={taxPolicy.usStockBasicDeductionKRW} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, usStockBasicDeductionKRW: value }))} />
          <NumberInputField label="미국주식 양도세율" suffix="%" value={taxPolicy.usStockCapitalGainsTaxRate * 100} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, usStockCapitalGainsTaxRate: value / 100 }))} />
          <NumberInputField label="미국 배당 원천징수율" suffix="%" value={taxPolicy.usDividendWithholdingTaxRate * 100} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, usDividendWithholdingTaxRate: value / 100 }))} />
          <NumberInputField label="국내 배당세율" suffix="%" value={taxPolicy.domesticDividendTaxRate * 100} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, domesticDividendTaxRate: value / 100 }))} />
          <NumberInputField label="ISA 일반 비과세 한도" value={taxPolicy.isaGeneralTaxFreeLimitKRW} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, isaGeneralTaxFreeLimitKRW: value }))} />
          <NumberInputField label="ISA 서민형 비과세 한도" value={taxPolicy.isaLowIncomeTaxFreeLimitKRW} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, isaLowIncomeTaxFreeLimitKRW: value }))} />
          <NumberInputField label="ISA 분리과세율" suffix="%" value={taxPolicy.isaSeparateTaxRate * 100} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, isaSeparateTaxRate: value / 100 }))} />
          <NumberInputField label="금융소득 종합과세 기준" value={taxPolicy.financialIncomeComprehensiveThresholdKRW} onChange={(value) => setTaxPolicy((prev) => ({ ...prev, financialIncomeComprehensiveThresholdKRW: value }))} />
          <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm leading-6 text-amber-100">
            증권사 HTS의 실제 세금 내역은 증권사별 계산 방식, 환율, 수수료, 손익통산, 계좌유형에 따라 달라질 수 있습니다. 이 앱은 기본 세법 룰을 기반으로 한 예상 계산기이며, 실제 신고 및 매도 전에는 증권사 세금내역을 확인하세요.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={saveTaxPolicy} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">수동 수정 저장</Button>
            <Button onClick={resetTaxPolicy} className="h-12 rounded-xl bg-slate-700 text-base font-bold text-white">기본값 복원</Button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="증권사별 세율 프로필">
        <div className="grid gap-3">
          {brokerProfiles.map((profile, index) => (
            <div key={profile.brokerName} className="rounded-2xl border border-slate-700 bg-[#111827] p-3">
              <div className="mb-2 font-bold text-white">{profile.brokerName}</div>
              <NumberInputField label="미국 배당세율" suffix="%" value={profile.usDividendTaxRate * 100} onChange={(value) => setBrokerProfiles((prev) => prev.map((item, i) => i === index ? { ...item, usDividendTaxRate: value / 100 } : item))} />
              <NumberInputField label="국내 배당세율" suffix="%" value={profile.domesticDividendTaxRate * 100} onChange={(value) => setBrokerProfiles((prev) => prev.map((item, i) => i === index ? { ...item, domesticDividendTaxRate: value / 100 } : item))} />
              <NumberInputField label="ISA 분리과세율" suffix="%" value={profile.isaSeparateTaxRate * 100} onChange={(value) => setBrokerProfiles((prev) => prev.map((item, i) => i === index ? { ...item, isaSeparateTaxRate: value / 100 } : item))} />
            </div>
          ))}
          <Button onClick={saveBrokerProfiles} className="h-12 rounded-xl bg-blue-500 text-base font-bold text-white">
            증권사 프로필 저장
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
