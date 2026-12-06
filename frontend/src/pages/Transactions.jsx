import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency, formatDate } from "../utils/format";
import Modal from "../components/Modal";
import TransactionForm from "../components/TransactionForm";

export default function Transactions() {
  const { currency, format: formatAmount, formatBase } = useCurrency();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ search: "", type: "", category: "" });
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const load = async () => {
    try { const { data } = await api.get("/transactions", { params: Object.fromEntries(Object.entries(filters).filter(([, value]) => value)) }); setItems(data.transactions); setError(""); }
    catch (err) { setError(getErrorMessage(err)); }
  };
  useEffect(() => { load(); }, [filters.search, filters.type, filters.category]);

  const save = async (payload) => {
    if (editing) await api.put(`/transactions/${editing._id}`, payload);
    else await api.post("/transactions", payload);
    setModal(false); setEditing(null); await load();
  };
  const remove = async (id) => { try { await api.delete(`/transactions/${id}`); setConfirmId(null); await load(); } catch (err) { setError(getErrorMessage(err)); } };

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="text-sm text-slate-500">Keep every rupee accounted for.</p><h2 className="mt-1 text-xl font-bold text-white">All transactions</h2></div><button className="btn-primary" onClick={() => { setEditing(null); setModal(true); }}><Plus size={17} /> Add transaction</button></div>
    <div className="panel flex flex-col gap-3 p-4 md:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={17} /><input className="input pl-10" placeholder="Search description or category…" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></div><select className="input md:w-44" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select><select className="input md:w-48" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{["Food & Dining", "Transport", "Shopping", "Bills & Utilities", "Entertainment", "Health", "Education", "Groceries", "Rent", "Travel", "Salary", "Freelance", "Other"].map((c) => <option key={c}>{c}</option>)}</select></div>
    {error && <p className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
    <section className="panel overflow-hidden"><div className="flex items-center justify-between border-b border-slate-800 px-5 py-4"><p className="text-sm font-semibold text-white">Transaction history <span className="ml-1 text-slate-500">({items.length})</span></p><button onClick={load} className="text-xs text-slate-400 hover:text-white">Refresh</button></div>
      {items.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#0d1523] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Details</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Method</th><th className="px-4 py-3 text-right">Amount</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item._id} className="table-row"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className={`rounded-lg p-2 ${item.type === "income" ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{item.type === "income" ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</div><div><p className="font-semibold text-slate-200">{item.description || item.category}</p><p className="mt-1 text-xs capitalize text-slate-500">{item.type}</p></div></div></td><td className="px-4 py-4 text-slate-400">{item.category}</td><td className="px-4 py-4 text-slate-500">{formatDate(item.date)}</td><td className="px-4 py-4 capitalize text-slate-400">{item.paymentMethod}</td><td className={`px-4 py-4 text-right font-bold ${item.type === "income" ? "text-emerald-300" : "text-rose-300"}`}>{item.type === "income" ? "+" : "−"}{formatBase(item.baseAmount ?? item.amount)}<div className="mt-1 text-[10px] font-normal text-slate-500">Original: {formatAmount(item.amount, item.currency || "INR")}</div></td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-emerald-300" title="Edit" onClick={() => { setEditing(item); setModal(true); }}><Pencil size={16} /></button><button className="btn-danger" title="Delete" onClick={() => setConfirmId(item._id)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div> : <div className="p-12 text-center text-sm text-slate-500">No transactions match your filters.</div>}
    </section>
    <Modal open={modal} title={editing ? "Edit transaction" : "Add transaction"} onClose={() => { setModal(false); setEditing(null); }}><TransactionForm initial={editing} onSubmit={save} onCancel={() => { setModal(false); setEditing(null); }} /></Modal>
    <Modal open={!!confirmId} title="Delete transaction?" onClose={() => setConfirmId(null)}><p className="text-sm text-slate-400">This action cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={() => setConfirmId(null)}>Cancel</button><button className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-bold text-white" onClick={() => remove(confirmId)}>Delete</button></div></Modal>
  </div>;
}
