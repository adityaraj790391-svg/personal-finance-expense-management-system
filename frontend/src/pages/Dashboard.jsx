import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Wallet, Plus, ArrowRight, AlertTriangle, ReceiptText } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import api, { getErrorMessage } from "../services/api";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency, formatDate } from "../utils/format";
import StatCard from "../components/StatCard";
import Modal from "../components/Modal";
import TransactionForm from "../components/TransactionForm";

const chartColors = ["#34d399", "#60a5fa", "#c084fc", "#fbbf24", "#fb7185", "#22d3ee", "#a3e635", "#f97316"];

export default function Dashboard() {
  const { currency, format: formatAmount, formatBase } = useCurrency();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    try { const { data } = await api.get("/dashboard/summary"); setSummary(data.summary); setError(""); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const addTransaction = async (payload) => {
    await api.post("/transactions", payload);
    setModalOpen(false);
    await load();
  };

  if (loading) return <div className="py-20 text-center text-slate-500">Loading your overview…</div>;
  if (error) return <div className="panel p-6 text-rose-300">{error}<button onClick={load} className="btn-secondary ml-3">Retry</button></div>;

  const balancePositive = summary.totalBalance >= 0;
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Here’s your financial snapshot</p><h2 className="mt-1 font-[Manrope] text-2xl font-extrabold text-white">Good to see you again.</h2><p className="mt-1 text-sm text-slate-500">A quick look at how your money is moving.</p></div><button className="btn-primary" onClick={() => setModalOpen(true)}><Plus size={17} /> Add transaction</button></div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total balance" value={formatBase(summary.totalBalance)} detail="Lifetime income minus expenses" icon={Wallet} tone="emerald" />
        <StatCard label="Income this month" value={formatBase(summary.monthlyIncome)} detail="Money received this month" icon={ArrowDownLeft} tone="blue" />
        <StatCard label="Expenses this month" value={formatBase(summary.monthlyExpense)} detail="Money spent this month" icon={ArrowUpRight} tone="rose" />
        <StatCard label="Lifetime income" value={formatBase(summary.totalIncome)} detail="All recorded income" icon={ReceiptText} tone="violet" />
      </div>

      {summary.budgetAlerts?.length > 0 && <div className="panel flex items-start gap-3 border-amber-400/20 bg-amber-400/[.04] p-4"><AlertTriangle className="mt-0.5 shrink-0 text-amber-300" size={19} /><div><p className="font-semibold text-amber-200">Budget attention needed</p><p className="mt-1 text-sm text-slate-400">{summary.budgetAlerts.map((item) => `${item.category} is at ${Math.round(item.percentage)}%`).join(" · ")}</p><Link to="/budgets" className="mt-2 inline-block text-xs font-bold text-amber-300">Review budgets <ArrowRight className="inline" size={13} /></Link></div></div>}

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="panel p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h3 className="font-bold text-white">Cash flow</h3><p className="mt-1 text-xs text-slate-500">Income and expenses · last 6 months</p></div><span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">6 months</span></div>
          <div className="h-[270px] w-full">{summary.monthlyTrend?.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={summary.monthlyTrend} margin={{ top: 8, right: 5, left: -18, bottom: 0 }}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34d399" stopOpacity={.25} /><stop offset="95%" stopColor="#34d399" stopOpacity={0} /></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fb7185" stopOpacity={.18} /><stop offset="95%" stopColor="#fb7185" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#243044" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis tickFormatter={(v) => `${currency} ${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => formatBase(value)} contentStyle={{ background: "#111827", border: "1px solid #334155", borderRadius: 12, color: "#e5e7eb" }} /><Area type="monotone" dataKey="income" name="Income" stroke="#34d399" strokeWidth={2.5} fill="url(#incomeFill)" /><Area type="monotone" dataKey="expense" name="Expenses" stroke="#fb7185" strokeWidth={2.5} fill="url(#expenseFill)" /></AreaChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-sm text-slate-500">Add transactions to see your cash flow.</div>}</div>
          <div className="mt-4 flex gap-5 text-xs text-slate-400"><span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />Income</span><span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-rose-400" />Expenses</span></div>
        </section>
        <section className="panel p-5 sm:p-6"><div><h3 className="font-bold text-white">Spending by category</h3><p className="mt-1 text-xs text-slate-500">This month’s expense mix</p></div>
          {summary.categoryBreakdown?.length ? <><div className="relative mt-3 h-[205px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={summary.categoryBreakdown} dataKey="amount" nameKey="category" innerRadius={58} outerRadius={84} paddingAngle={3} stroke="none">{summary.categoryBreakdown.map((entry, index) => <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value) => formatBase(value)} contentStyle={{ background: "#111827", border: "1px solid #334155", borderRadius: 12 }} /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-[11px] text-slate-500">Total spent</span><strong className="mt-1 text-lg text-white">{formatBase(summary.monthlyExpense)}</strong></div></div><div className="space-y-2">{summary.categoryBreakdown.slice(0, 5).map((item, index) => <div className="flex items-center justify-between gap-2 text-xs" key={item.category}><span className="flex min-w-0 items-center gap-2 text-slate-400"><i className="h-2 w-2 shrink-0 rounded-full" style={{ background: chartColors[index % chartColors.length] }} />{item.category}</span><strong className="text-slate-200">{formatBase(item.amount)}</strong></div>)}</div></> : <div className="grid h-[280px] place-items-center text-sm text-slate-500">No expenses recorded this month.</div>}
        </section>
      </div>

      <section className="panel overflow-hidden"><div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6"><div><h3 className="font-bold text-white">Recent transactions</h3><p className="mt-1 text-xs text-slate-500">Your latest recorded activity</p></div><Link to="/transactions" className="text-xs font-bold text-emerald-300 hover:text-emerald-200">View all <ArrowRight className="inline" size={13} /></Link></div>
        {summary.recentTransactions?.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-6 py-3 font-semibold">Transaction</th><th className="px-4 py-3 font-semibold">Category</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-6 py-3 text-right font-semibold">Amount</th></tr></thead><tbody>{summary.recentTransactions.map((item) => <tr key={item._id} className="table-row"><td className="px-6 py-4"><div className="font-semibold text-slate-200">{item.description || item.category}</div><div className="mt-1 text-xs capitalize text-slate-500">{item.paymentMethod || "other"}</div></td><td className="px-4 py-4 text-slate-400">{item.category}</td><td className="px-4 py-4 text-slate-500">{formatDate(item.date)}</td><td className={`px-6 py-4 text-right font-bold ${item.type === "income" ? "text-emerald-300" : "text-rose-300"}`}>{item.type === "income" ? "+" : "−"}{formatBase(item.baseAmount ?? item.amount)}</td></tr>)}</tbody></table></div> : <div className="p-10 text-center"><p className="text-sm text-slate-400">No transactions yet.</p><button onClick={() => setModalOpen(true)} className="mt-3 text-sm font-bold text-emerald-300">Add your first transaction</button></div>}
      </section>
      <Modal open={modalOpen} title="Add a transaction" onClose={() => setModalOpen(false)}><TransactionForm onCancel={() => setModalOpen(false)} onSubmit={addTransaction} /></Modal>
    </div>
  );
}
