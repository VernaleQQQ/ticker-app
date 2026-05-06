export function formatKRW(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `${new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 }).format(safeValue)}원`;
}

export function formatCompactKRW(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const absolute = Math.abs(safeValue);

  if (absolute >= 100_000_000) {
    return `${(safeValue / 100_000_000).toFixed(2)}억 원`;
  }

  if (absolute >= 10_000) {
    return `${(safeValue / 10_000).toFixed(1)}만 원`;
  }

  return formatKRW(safeValue);
}

export function formatUSD(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(safeValue);
}

export function formatPercent(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `${safeValue.toFixed(2)}%`;
}

export function parseNumberInput(value: string): number {
  const number = Number(value.replace(/[^\d.-]/g, ""));
  return Number.isFinite(number) ? number : 0;
}

export function formatInputNumber(value: number): string {
  if (!value) return "";
  return new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 }).format(value);
}
