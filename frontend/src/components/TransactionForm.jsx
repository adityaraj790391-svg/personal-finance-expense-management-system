import { useEffect, useState } from "react";
import { getErrorMessage } from "../services/api";
import api from "../services/api";
import { formatCurrency } from "../utils/format";

const expenseCategories = ["Food & Dining", "Transport", "Shopping", "Bills & Utilities", "Entertainment", "Health", "Education", "Groceries", "Rent", "Travel", "Other"];
const incomeCategories = ["Salary", "Freelance", "Business", "Investment", "Gift", "Other"];
const currencies = ["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD", "JPY", "CNY", "CHF", "NZD", "HKD", "KRW", "ZAR"];
const today = new Date().toISOString().slice(0, 10);

export default function TransactionForm({ initial = null, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    type: initial?.type || "expense", amount: initial?.amount ?? "", currency: initial?.currency || "INR",
    exchangeRateToINR: initial?.exchangeRateToINR ?? 1, category: initial?.category || "Food & Dining",
    description: initial?.description || "", date: initial?.date ? new Date(initial.date).toISOString().slice(0, 10) : today,
    paymentMethod: initial?.paymentMethod || "upi"
  });
  const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const [rateLoading, setRateLoading] = useState(false); const [rateDate, setRateDate] = useState("");

  useEffect(() => {
    let active = true;
    async function loadRate() {
      if (form.currency === "INR") { setForm((old) => ({ ...old, exchangeRateToINR: 1 })); setRateDate("INR base currency"); return; }
      if (initial && form.currency === initial.currency && initial.exchangeRateToINR) { setForm((old) => ({ ...old, exchangeRateToINR: initial.exchangeRateToINR })); setRateDate("Saved transaction rate"); return; }
      setRateLoading(true);
      try {
        const { data } = await api.get("/currency/rate", { params: { base: form.currency } });
        if (active) { setForm((old) => ({ ...old, exchangeRateToINR: data.rate })); setRateDate(`Reference rate dated ${data.rateDate || "latest available"}`); }
      } catch (err) { if (active) setError(getErrorMessage(err)); }
      finally { if (active) setRateLoading(false); }
    }
    loadRate(); return () => { active = false; };
  }, [form.currency]);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value, ...(name === "type" ? { category: value === "income" ? "Salary" : "Food & Dining" } : {}), ...(name === "currency" ? { exchangeRateToINR: value === "INR" ? 1 : "" } : {}) }));
  };

  const submit = async (event) => {
    event.preventDefault(); setError("");
    if (!Number(form.amount) || Number(form.amount) <= 0) return setError("Enter an amount greater than zero.");
    if (!Number(form.exchangeRateToINR) || Number(form.exchangeRateToINR) <= 0) return setError("A valid INR exchange rate is required.");
    setSaving(true);
    try { await onSubmit({ ...form, amount: Number(form.amount), exchangeRateToINR: Number(form.exchangeRateToINR) }); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  };
  const categories = form.type === "income" ? incomeCategories : expenseCategories;
  const amountINR = (Number(form.amount) || 0) * (Number(form.exchangeRateToINR) || 0);

  return <form onSubmit={submit} className="space-y-4">
    <div><label className="label">Transaction type</label><div className="grid grid-cols-2 gap-2">{["expense", "income"].map((type) => <button type="button" key={type} onClick={() => setForm((old) => ({ ...old, type, category: type === "income" ? "Salary" : "Food & Dining" }))} className={`rounded-xl border p-3 text-sm font-bold capitalize ${form.type === type ? (type === "income" ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300" : "border-rose-400/50 bg-rose-400/10 text-rose-300") : "border-slate-700 text-slate-400"}`}>{type}</button>)}</div></div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_130px]">
      <div><label className="label">Amount</label><input className="input" name="amount" type="number" min="0.01" step="0.01" placeholder="e.g. 1250" value={form.amount} onChange={change} required /></div>
      <div><label className="label">Currency</label><select className="input" name="currency" value={form.currency} onChange={change}>{currencies.map((currency) => <option key={currency}>{currency}</option>)}</select></div>
    </div>
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-slate-500">Converted reporting value</span><strong className="text-sm text-emerald-300">{formatCurrency(amountINR, "INR")}</strong></div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500"><span>1 {form.currency} = {Number(form.exchangeRateToINR || 0).toFixed(4)} INR</span><span>{rateLoading ? "Refreshing rate…" : rateDate}</span></div>
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div><label className="label">Category</label><select className="input" name="category" value={form.category} onChange={change}>{categories.map((category) => <option key={category}>{category}</option>)}</select></div>
      <div><label className="label">Date</label><input className="input" name="date" type="date" value={form.date} onChange={change} required /></div>
    </div>
    <div><label className="label">Description (optional)</label><input className="input" name="description" maxLength="180" placeholder="What was this for?" value={form.description} onChange={change} /></div>
    <div><label className="label">Payment method</label><select className="input" name="paymentMethod" value={form.paymentMethod} onChange={change}><option value="upi">UPI</option><option value="cash">Cash</option><option value="card">Card</option><option value="bank">Bank transfer</option><option value="other">Other</option></select></div>
    {error && <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
    <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button><button className="btn-primary" disabled={saving || rateLoading}>{saving ? "Saving…" : initial ? "Save changes" : "Add transaction"}</button></div>
  </form>;
}
