"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { NumberInputField } from "@/src/components/NumberInputField";
import type { AssetGoalSettings } from "@/src/types/finance";

type AssetGoalEditModalProps = {
  open: boolean;
  settings: AssetGoalSettings;
  onClose: () => void;
  onSave: (settings: AssetGoalSettings) => void;
};

const FIELDS: Array<{ key: keyof AssetGoalSettings; label: string }> = [
  { key: "targetNetWorthKRW", label: "목표자산" },
  { key: "currentCashKRW", label: "현재 현금" },
  { key: "overseasStockValueKRW", label: "해외주식 평가금액" },
  { key: "isaValueKRW", label: "ISA 평가금액" },
  { key: "pensionValueKRW", label: "연금 평가금액" },
  { key: "otherAssetKRW", label: "기타자산" },
  { key: "debtKRW", label: "부채" },
];

export function AssetGoalEditModal({ open, settings, onClose, onSave }: AssetGoalEditModalProps) {
  const [draft, setDraft] = useState(settings);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    if (!open) return;
    const timeout = window.setTimeout(() => {
      setDraft(settings);
      setSavedMessage("");
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [open, settings]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 px-3 pb-3 sm:items-center">
      <div className="max-h-[88vh] w-full max-w-[430px] overflow-y-auto rounded-3xl border border-slate-700 bg-[#111827] p-4 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-white">목표자산 수정</h2>
            <p className="mt-1 text-sm text-slate-400">저장하면 Home에 바로 반영됩니다.</p>
          </div>
          <Button variant="outline" onClick={onClose} className="h-11 rounded-xl border-slate-600 bg-transparent text-slate-200">
            취소
          </Button>
        </div>
        <div className="grid gap-3">
          {FIELDS.map((field) => (
            <NumberInputField
              key={field.key}
              label={field.label}
              value={draft[field.key]}
              onChange={(value) => setDraft((prev) => ({ ...prev, [field.key]: value }))}
            />
          ))}
        </div>
        <Button
          onClick={() => {
            onSave(draft);
            setSavedMessage("저장되었습니다");
          }}
          className="mt-4 h-12 w-full rounded-xl bg-blue-500 text-base font-bold text-white hover:bg-blue-600"
        >
          저장
        </Button>
        {savedMessage && <div className="mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-200">{savedMessage}</div>}
      </div>
    </div>
  );
}
