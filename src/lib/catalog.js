export const CURRENCIES = {
  USD: { symbol: "$", rate: 1, label: "USD" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP" },
  CAD: { symbol: "CA$", rate: 1.36, label: "CAD" },
};

export function formatMoney(usdAmount, currency = "USD") {
  const meta = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = usdAmount * meta.rate;
  return `${meta.symbol}${converted.toFixed(2)}`;
}
