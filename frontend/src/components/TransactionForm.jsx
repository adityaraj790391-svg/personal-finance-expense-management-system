import { useState } from "react";
import { getErrorMessage } from "../services/api";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/format";

const expenseCategories = ["Food & Dining", "Transport", "Shopping", "Bills & Utilities", "Entertainment", "Health", "Education", "Groceries", "Rent", "Travel", "Other"];
const incomeCategories = ["Salary", "Freelance", "Business", "Investment", "Gift", "Other"];
const today = new Date().toISOString().slice(0, 10);

export default function TransactionForm({ initial = null, onSubmit, onCancel }) {
  const { currency, toINR } = useCurrency();
  const [form, setForm] = useState({
    type: initial?.type || "expense", amount: initial?.amount ?? "", category: initial?.category || "Food & Dining",
    description: initial?.description || "", date: initial?.date ? new Date(initial.date).toISOString().slice(0, 10) : today,
    paymentMethod: initial?.paymentMethod || "upi", currency: initial?.currency || currency
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((old) => ({ ...old, [name]: value, ...(name === "type" ? { category: value === "income" ? "Salary" : "Food & Dining" } : {}) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!Number(form.amount) || Number(form.amount) <= 0) return setError("Enter an amount greater than zero.");
    setSaving(true);
    try { await onSubmit({ ...form, amount: Number(form.amount) }); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setSaving(false); }
  };

  const categories = form.type === "income" ? incomeCategories : expenseCategories;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label">Transaction type</label><div className="grid grid-cols-2 gap-2">
        {["expense", "income"].map((type) => <button type="button" key={type} onClick={() => setForm((old) => ({ ...old, type, category: type === "income" ? "Salary" : "Food & Dining" }))} className={`rounded-xl border p-3 text-sm font-bold capitalize ${form.type === type ? (type === "income" ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300" : "border-rose-400/50 bg-rose-400/10 text-rose-300") : "border-slate-700 text-slate-400"}`}>{type}</button>)}
      </div></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_130px]"><div><label className="label">Amount</label><input className="input" name="amount" type="number" min="0.01" step="0.01" placeholder="e.g. 1250" value={form.amount} onChange={change} required /></div><div><label className="label">Currency</label><select className="input" name="currency" value={form.currency} onChange={change}>{["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD", "JPY"].map((code) => <option key={code}>{code}</option>)}</select></div></div>
      {Number(form.amount) > 0 && <p className="-mt-2 text-xs text-slate-500">Approximate INR value: {formatCurrency(toINR(Number(form.amount), form.currency), "INR")} (saved in INR)</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div><label className="label">Category</label><select className="input" name="category" value={form.category} onChange={change}>{categories.map((category) => <option key={category}>{category}</option>)}</select></div>
        <div><label className="label">Date</label><input className="input" name="date" type="date" value={form.date} onChange={change} required /></div>
      </div>
      <div><label className="label">Description (optional)</label><input className="input" name="description" maxLength="180" placeholder="What was this for?" value={form.description} onChange={change} /></div>
      <div><label className="label">Payment method</label><select className="input" name="paymentMethod" value={form.paymentMethod} onChange={change}><option value="upi">UPI</option><option value="cash">Cash</option><option value="card">Card</option><option value="bank">Bank transfer</option><option value="other">Other</option></select></div>
      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? "Saving…" : initial ? "Save changes" : "Add transaction"}</button></div>
    </form>
  );
}
