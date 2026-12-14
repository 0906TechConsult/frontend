import type { FinancialRecord } from "./api/types";

export function formatMoney(cents: number, currency = "NGN"): string {
  const code = (currency || "NGN").toUpperCase();
  const locale = code === "NGN" ? "en-NG" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

/**
 * Aggregates financial amounts per currency so multi-currency invoices
 * (NGN, USD, GBP, EUR) are never summed into a single misleading figure.
 */
export function formatMultiCurrencyTotal(
  records: Pick<FinancialRecord, "amount_cents" | "currency">[]
): string {
  if (records.length === 0) return formatMoney(0, "NGN");

  const totals = new Map<string, number>();
  for (const r of records) {
    const cur = (r.currency || "NGN").toUpperCase();
    totals.set(cur, (totals.get(cur) ?? 0) + r.amount_cents);
  }

  return Array.from(totals.entries())
    .map(([cur, cents]) => formatMoney(cents, cur))
    .join(" + ");
}
