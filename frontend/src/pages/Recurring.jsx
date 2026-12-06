import { useEffect, useState } from "react";
import { Plus, Repeat2, Trash2, CalendarClock } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency, formatDate } from "../utils/format";
import Modal from "../components/Modal";

const categories = ["Rent", "Bills & Utilities", "Subscriptions", "Salary", "Insurance", "Other"];
const currencies = ["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD", "JPY", "CNY", "CHF", "NZD", "HKD", "KRW", "ZAR"];
const blank = { title: "", type: "expense", amount: "", currency: "INR", exchangeRateToINR: 1, category: "Rent", description: "", frequency: "monthly", startDate: new Date().toISOString().slice(0, 10) };

export default function Recurring() {
  const [items, setItems] = useState([]); const [open, setOpen] = useState(false); const [form, setForm] = useState(blank);
  const [error, setError] = useState(""); const [saving, setSaving] = useState(false); const [rateLoading, setRateLoading] = useState(false);
  const load = async () => { try { const { data } = await api.get("/recurring"); setItems(data.recurring); setError(""); } catch (err) { setError(getErrorMessage(err)); } };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    let active = true;
    if (form.currency === "INR") { setForm((old) => ({ ...old, exchangeRateToINR: 1 })); return; }
    setRateLoading(true);
    api.get("/currency/rate", { params: { base: form.currency } })
      .then(({ data }) => { if (active) setForm((old) => ({ ...old, exchangeRateToINR: data.rate })); })
      .catch((err) => { if (active) setError(getErrorMessage(err)); })
      .finally(() => { if (active) setRateLoading(false); });
    return () => { active = false; };
  }, [form.currency]);
  const save = async (event) => { event.preventDefault(); setSaving(true); setError(""); try { await api.post("/recurring", { ...form, amount: Number(form.amount), exchangeRateToINR: Number(form.exchangeRateToINR) }); setOpen(false); setForm(blank); await load(); } catch (err) { setError(getErrorMessage(err)); } finally { setSaving(false); } };
  const toggle = async (item) => { try { await api.put(`/recurring/${item._id}`, { active: !item.active }); await load(); } catch (err) { setError(getErrorMessage(err)); } };
  const remove = async (id) => { try { await api.delete(`/recurring/${id}`); await load(); } catch (err) { setError(getErrorMessage(err)); } };
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Set it once; SpendWise records each due occurrence.</p><h2 className="mt-1 text-xl font-bold text-white">Recurring transactions</h2></div><button className="btn-primary" onClick={() => setOpen(true)}><Plus size={17} /> Add recurring</button></div>
    <div className="panel flex gap-3 p-4"><div className="rounded-xl bg-violet-400/10 p-3 text-violet-300"><CalendarClock size={20} /></div><p className="text-sm leading-6 text-slate-400">Due recurring entries are added when you open this page or your dashboard. This starter version does not run a background scheduler.</p></div>
    {error && <p className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
    {items.length ? <div className="grid gap-4 md:grid-cols-2">{items.map((item) => <div key={item._id} className="panel p-5"><div className="flex items-start justify-between"><div className="flex items-center gap-3"><div className="rounded-xl bg-violet-400/10 p-3 text-violet-300"><Repeat2 size={20} /></div><div><h3 className="font-bold text-white">{item.title}</h3><p className="mt-1 text-xs capitalize text-slate-500">{item.frequency} · {item.category}</p></div></div><button className="btn-danger" onClick={() => remove(item._id)}><Trash2 size={15} /></button></div><div className="mt-5 flex items-end justify-between"><div><p className="text-xs text-slate-500">Amount</p><p className={`mt-1 text-xl font-extrabold ${item.type === "income" ? "text-emerald-300" : "text-rose-300"}`}>{item.type === "income" ? "+" : "−"}{formatCurrency(item.amount, item.currency || "INR")}</p><p className="mt-1 text-[11px] text-slate-500">≈ {formatCurrency(item.amountINR ?? item.amount)}</p></div><div className="text-right"><p className="text-xs text-slate-500">Next run</p><p className="mt-1 text-sm font-semibold text-slate-300">{formatDate(item.nextRunAt)}</p></div></div><div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3"><span className={`text-xs font-semibold ${item.active ? "text-emerald-300" : "text-slate-500"}`}>{item.active ? "Active" : "Paused"}</span><button className="btn-secondary py-1.5 text-xs" onClick={() => toggle(item)}>{item.active ? "Pause" : "Resume"}</button></div></div>)}</div> : <div className="panel p-12 text-center"><Repeat2 className="mx-auto mb-3 text-slate-600" size={30} /><p className="font-semibold text-slate-300">No recurring transactions yet</p><p className="mt-1 text-sm text-slate-500">Add a recurring rule for rent, salary, subscriptions or bills.</p></div>}
    <Modal open={open} title="Add recurring transaction" onClose={() => setOpen(false)}><form className="space-y-4" onSubmit={save}>
      <div><label className="label">Name</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Monthly rent" required maxLength="100" /></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label">Type</label><select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="expense">Expense</option><option value="income">Income</option></select></div><div><label className="label">Amount</label><input className="input" type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div></div>
      <div><label className="label">Currency</label><select className="input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value, exchangeRateToINR: e.target.value === "INR" ? 1 : "" })}>{currencies.map((c) => <option key={c}>{c}</option>)}</select><p className="mt-1 text-xs text-slate-500">1 {form.currency} = {Number(form.exchangeRateToINR || 0).toFixed(4)} INR {rateLoading ? "· Updating rate…" : ""}</p></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="label">Category</label><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select></div><div><label className="label">Frequency</label><select className="input" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></div></div>
      <div><label className="label">Start date / first occurrence</label><input className="input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></div>
      <div><label className="label">Description (optional)</label><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength="180" /></div>
      <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary" disabled={saving || rateLoading}>{saving ? "Saving…" : "Create rule"}</button></div>
    </form></Modal>
  </div>;
}
