import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Wallet, AlertTriangle } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency, monthValue } from "../utils/format";
import Modal from "../components/Modal";

const categories = ["Food & Dining", "Transport", "Shopping", "Bills & Utilities", "Entertainment", "Health", "Education", "Groceries", "Rent", "Travel", "Other"];

export default function Budgets() {
  const { currency, format: formatAmount, formatBase } = useCurrency();
  const [month, setMonth] = useState(monthValue());
  const [budgets, setBudgets] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ category: "Food & Dining", limitAmount: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => { try { const { data } = await api.get("/budgets", { params: { month } }); setBudgets(data.budgets); setError(""); } catch (err) { setError(getErrorMessage(err)); } };
  useEffect(() => { load(); }, [month]);
  const openCreate = () => { setEditing(null); setForm({ category: "Food & Dining", limitAmount: "" }); setModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ category: item.category, limitAmount: item.limitAmount }); setModal(true); };
  const save = async (event) => { event.preventDefault(); setError(""); setSaving(true); try {
    const payload = { ...form, limitAmount: Number(form.limitAmount), month };
    if (!payload.limitAmount || payload.limitAmount <= 0) throw new Error("Enter a budget limit greater than zero.");
    if (editing) await api.put(`/budgets/${editing._id}`, payload); else await api.post("/budgets", payload);
    setModal(false); await load();
  } catch (err) { setError(getErrorMessage(err)); } finally { setSaving(false); } };
  const remove = async (id) => { try { await api.delete(`/budgets/${id}`); await load(); } catch (err) { setError(getErrorMessage(err)); } };
  const totalLimit = budgets.reduce((sum, item) => sum + item.limitAmount, 0);
  const totalSpent = budgets.reduce((sum, item) => sum + item.spent, 0);

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Give every category a sensible spending boundary.</p><h2 className="mt-1 text-xl font-bold text-white">Your monthly budgets</h2></div><div className="flex gap-2"><input type="month" className="input sm:w-44" value={month} onChange={(e) => setMonth(e.target.value)} /><button className="btn-primary" onClick={openCreate}><Plus size={17} /> Add budget</button></div></div>
    <div className="grid gap-4 sm:grid-cols-3"><div className="panel p-5"><p className="text-xs text-slate-500">Total planned</p><p className="mt-2 text-2xl font-extrabold text-white">{formatBase(totalLimit)}</p></div><div className="panel p-5"><p className="text-xs text-slate-500">Tracked in budgets</p><p className="mt-2 text-2xl font-extrabold text-white">{formatBase(totalSpent)}</p></div><div className="panel p-5"><p className="text-xs text-slate-500">Remaining across budgets</p><p className={`mt-2 text-2xl font-extrabold ${totalLimit-totalSpent < 0 ? "text-rose-300" : "text-emerald-300"}`}>{formatBase(totalLimit-totalSpent)}</p></div></div>
    {error && <p className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
    {budgets.length ? <div className="grid gap-4 md:grid-cols-2">{budgets.map((item) => { const percent = Math.min(item.percentage, 100); const over = item.percentage >= 100; const warn = item.percentage >= 80; return <div key={item._id} className="panel p-5"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="rounded-xl bg-blue-400/10 p-3 text-blue-300"><Wallet size={19} /></div><div><h3 className="font-bold text-white">{item.category}</h3><p className="mt-1 text-xs text-slate-500">{Math.round(item.percentage)}% used</p></div></div><div className="flex gap-1"><button onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-emerald-300"><Pencil size={15} /></button><button onClick={() => remove(item._id)} className="btn-danger"><Trash2 size={15} /></button></div></div><div className="mt-6 flex items-end justify-between"><div><p className="text-xs text-slate-500">Spent</p><p className="mt-1 text-lg font-bold text-white">{formatBase(item.spent)}</p></div><div className="text-right"><p className="text-xs text-slate-500">Limit</p><p className="mt-1 text-sm font-semibold text-slate-300">{formatBase(item.limitAmount)}</p></div></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${over ? "bg-rose-400" : warn ? "bg-amber-300" : "bg-emerald-400"}`} style={{ width: `${percent}%` }} /></div>{warn && <p className={`mt-3 flex items-center gap-2 text-xs ${over ? "text-rose-300" : "text-amber-300"}`}><AlertTriangle size={14} />{over ? "Budget exceeded. Review this category." : "You have used at least 80% of this budget."}</p>}</div>; })}</div> : <div className="panel p-12 text-center"><Wallet className="mx-auto mb-3 text-slate-600" size={30} /><p className="font-semibold text-slate-300">No budgets for this month</p><p className="mt-1 text-sm text-slate-500">Create a category budget to keep your spending on track.</p><button onClick={openCreate} className="btn-primary mt-5"><Plus size={16} /> Create budget</button></div>}
    <Modal open={modal} title={editing ? "Edit budget" : "Create budget"} onClose={() => setModal(false)}><form onSubmit={save} className="space-y-4"><div><label className="label">Category</label><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select></div><div><label className="label">Monthly limit (₹)</label><input className="input" type="number" min="1" step="0.01" value={form.limitAmount} onChange={(e) => setForm({ ...form, limitAmount: e.target.value })} placeholder="e.g. 5000" required /></div><div><label className="label">Month</label><input className="input" type="month" value={month} onChange={(e) => setMonth(e.target.value)} required /></div><div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save budget"}</button></div></form></Modal>
  </div>;
}
