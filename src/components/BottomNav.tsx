"use client";

import type { LucideIcon } from "lucide-react";

export type AppTab = "home" | "alerts" | "portfolio" | "tax" | "settings";

type BottomNavProps = {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
  items: Array<{ value: AppTab; label: string; icon: LucideIcon }>;
};

export function BottomNav({ activeTab, onChange, items }: BottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-700/80 bg-[#111827]/95 px-3 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2 backdrop-blur">
      <div className="mx-auto grid max-w-[430px] grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold transition ${
                active ? "bg-blue-500 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
