import ApiError from "./ApiError.js";

export const SUPPORTED_CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD", "JPY", "CNY", "CHF", "NZD", "HKD", "KRW", "ZAR"];

export function normalizeCurrency(value = "INR") {
  const currency = String(value).trim().toUpperCase();
  if (!SUPPORTED_CURRENCIES.includes(currency)) {
    throw new ApiError(400, `Currency must be one of: ${SUPPORTED_CURRENCIES.join(", ")}`);
  }
  return currency;
}

export async function getRateToINR(currency) {
  const base = normalizeCurrency(currency);
  if (base === "INR") return { rate: 1, date: new Date().toISOString().slice(0, 10) };
  const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(base)}&symbols=INR`;
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch {
    throw new ApiError(502, "Exchange-rate service is temporarily unavailable. Please try again.");
  }
  if (!response.ok) throw new ApiError(502, "Could not retrieve the latest exchange rate.");
  const data = await response.json();
  const rate = Number(data?.rates?.INR);
  if (!Number.isFinite(rate) || rate <= 0) throw new ApiError(502, `No INR rate is currently available for ${base}.`);
  return { rate, date: data.date || null };
}

export function resolveRate(currency, suppliedRate) {
  const code = normalizeCurrency(currency);
  const rate = code === "INR" ? 1 : Number(suppliedRate);
  if (!Number.isFinite(rate) || rate <= 0 || rate > 100000000) {
    throw new ApiError(400, "A valid exchange rate to INR is required for this currency.");
  }
  return { currency: code, rate };
}
