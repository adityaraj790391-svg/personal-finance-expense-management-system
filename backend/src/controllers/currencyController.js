import { asyncHandler } from "../utils/asyncHandler.js";
import { getRatesToINR } from "../services/currencyService.js";
import { SUPPORTED_CURRENCIES } from "../constants/currencies.js";

export const getCurrencyRates = asyncHandler(async (_req, res) => {
  const rates = await getRatesToINR();
  res.json({ success: true, supportedCurrencies: SUPPORTED_CURRENCIES, ...rates });
});
