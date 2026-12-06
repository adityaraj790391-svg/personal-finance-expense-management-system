import { asyncHandler } from "../utils/asyncHandler.js";
import { getRateToINR, normalizeCurrency, SUPPORTED_CURRENCIES } from "../utils/currency.js";

export const listCurrencies = asyncHandler(async (_req, res) => {
  res.json({ success: true, defaultCurrency: "INR", currencies: SUPPORTED_CURRENCIES });
});

export const getCurrencyRate = asyncHandler(async (req, res) => {
  const base = normalizeCurrency(req.query.base || "INR");
  const result = await getRateToINR(base);
  res.json({ success: true, base, quote: "INR", rate: result.rate, rateDate: result.date });
});
