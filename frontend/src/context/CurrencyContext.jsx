import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const CurrencyContext = createContext(null);
const FALLBACK_RATES = { INR: 1, USD: 83.5, EUR: 90.5, GBP: 105.5, AED: 22.75, CAD: 61.5, AUD: 55, SGD: 62, JPY: 0.56 };

export function CurrencyProvider({ children }) {
  const { user, updatePreferences } = useAuth();
  const [ratesToINR, setRatesToINR] = useState(FALLBACK_RATES);
  const [rateInfo, setRateInfo] = useState({ fallback: true, fetchedAt: null, source: "fallback-estimates" });
  const currency = user?.preferredCurrency || "INR";

  useEffect(() => {
    let active = true;
    api.get("/currencies/rates").then(({ data }) => {
      if (active) { setRatesToINR(data.ratesToINR || FALLBACK_RATES); setRateInfo(data); }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    currency, ratesToINR, rateInfo,
    setCurrency: (nextCurrency) => updatePreferences({ preferredCurrency: nextCurrency }),
    format: (amount, sourceCurrency = "INR") => {
      const sourceRate = ratesToINR[sourceCurrency] || 1;
      const targetRate = ratesToINR[currency] || 1;
      const displayAmount = sourceCurrency === currency ? Number(amount || 0) : Number(amount || 0) * sourceRate / targetRate;
      return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(displayAmount);
    },
    formatBase: (inrAmount) => {
      const displayAmount = Number(inrAmount || 0) / (ratesToINR[currency] || 1);
      return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(displayAmount);
    },
    toINR: (amount, sourceCurrency) => Number(amount || 0) * (ratesToINR[sourceCurrency] || 1)
  }), [currency, ratesToINR, rateInfo, updatePreferences]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const value = useContext(CurrencyContext);
  if (!value) throw new Error("useCurrency must be used inside CurrencyProvider");
  return value;
}
