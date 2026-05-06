export function parseMoneyInput(value: string) {
  const number = Number(value.replace(/[^\d.-]/g, ""));
  return Number.isFinite(number) ? number : 0;
}

export function formatKRW(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return "0원";
  return `${new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 }).format(value)}원`;
}

export function formatUSD(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return "0.00%";
  return `${value.toFixed(2)}%`;
}

export function inputMoneyValue(value: number) {
  if (!value) return "";
  return new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 }).format(value);
}
