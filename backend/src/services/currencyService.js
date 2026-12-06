import { BASE_CURRENCY, SUPPORTED_CURRENCIES } from "../constants/currencies.js";

// Rates are expressed as INR per one unit of the foreign currency.
// The fallback is only for development resilience; the live provider refreshes it when reachable.
const FALLBACK_RATES_TO_INR = {
  INR: 1, USD: 83.5, EUR: 90.5, GBP: 105.5, AED: 22.75,
  CAD: 61.5, AUD: 55.0, SGD: 62.0, JPY: 0.56
};

let cachedRates = null;
let cachedAt = 0;
let cachedFallback = false;
const CACHE_TTL_MS = 60 * 60 * 1000;

export async function getRatesToINR(forceRefresh = false) {
  if (!forceRefresh && cachedRates && Date.now() - cachedAt < CACHE_TTL_MS) {
    return { base: BASE_CURRENCY, ratesToINR: cachedRates, source: cachedFallback ? "fallback-estimates-cache" : "cache", fetchedAt: new Date(cachedAt).toISOString(), fallback: cachedFallback };
  }

  try {
    const response = await fetch("https://open.er-api.com/v6/latest/INR", { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Currency provider returned ${response.status}`);
    const payload = await response.json();
    if (payload.result !== "success" || !payload.rates) throw new Error("Currency provider returned an invalid response");

    const ratesToINR = { INR: 1 };
    for (const code of SUPPORTED_CURRENCIES) {
      if (code !== "INR" && Number(payload.rates[code]) > 0) {
        ratesToINR[code] = 1 / Number(payload.rates[code]);
      }
    }
    cachedRates = ratesToINR;
    cachedAt = Date.now();
    cachedFallback = false;
    return { base: BASE_CURRENCY, ratesToINR, source: "open.er-api.com", fetchedAt: new Date(cachedAt).toISOString(), fallback: false };
  } catch (error) {
    if (cachedRates) return { base: BASE_CURRENCY, ratesToINR: cachedRates, source: cachedFallback ? "fallback-estimates-cache" : "last-known-cache", fetchedAt: new Date(cachedAt).toISOString(), fallback: cachedFallback };
    cachedRates = FALLBACK_RATES_TO_INR;
    cachedAt = Date.now();
    cachedFallback = true;
    return { base: BASE_CURRENCY, ratesToINR: cachedRates, source: "fallback-estimates", fetchedAt: null, fallback: true, warning: "Live rates are unavailable. Fallback rates are approximate and should not be used for real financial settlement." };
  }
}

export async function convertToINR(amount, currency = BASE_CURRENCY) {
  if (!SUPPORTED_CURRENCIES.includes(currency)) {
    const error = new Error(`Unsupported currency: ${currency}`);
    error.statusCode = 400;
    throw error;
  }
  if (currency === BASE_CURRENCY) return { baseAmount: Number(Number(amount).toFixed(2)), exchangeRateToBase: 1 };
  const rates = await getRatesToINR();
  const rateToINR = rates.ratesToINR[currency];
  if (!Number.isFinite(rateToINR) || rateToINR <= 0) {
    const error = new Error(`Exchange rate for ${currency} is unavailable`);
    error.statusCode = 503;
    throw error;
  }
  return { baseAmount: Number((Number(amount) * rateToINR).toFixed(2)), exchangeRateToBase: rateToINR };
}
