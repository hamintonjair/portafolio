import { CurrencyCode } from "./types";

export function formatPrice(
  amountCop: number,
  currency: CurrencyCode,
  rate = 4200
): string {
  if (currency === "USD") {
    const usd = Math.round(amountCop / Math.max(100, rate));
    return `$${new Intl.NumberFormat("en-US").format(usd)} USD`;
  }
  return `$${new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 0,
  }).format(amountCop)} COP`;
}
