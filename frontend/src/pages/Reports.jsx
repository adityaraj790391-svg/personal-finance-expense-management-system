import { useEffect, useState } from "react";
import { Download, ChartNoAxesCombined, TrendingUp, TrendingDown } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import api, { getErrorMessage } from "../services/api";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/format";

const colors = ["#34d399", "#60a5fa", "#c084fc", "#fbbf24", "#fb7185", "#22d3ee", "#a3e635", "#f97316"];

export default function Reports() {
  const { currency, format: formatAmount, formatBase } = useCurrency();
  const [months, setMonths] = useState("6"); const [report, setReport] = useState(null); const [error, setError] = useState("");
  const load = async () => { try { const { data } = await api.get("/reports/overview", { params: { months } }); setReport(data.report); setError(""); } catch (err) { setError(getErrorMessage(err)); } };
  useEffect(() => { load(); }, [months]);
  const exportCsv = () => {
    if (!report) return;
    const rows = [["Month", "Income (INR)", "Expenses (INR)"], ...report.monthly.map((row) => [row.month, row.income, row.expense])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = "spendwise-report.csv"; link.click(); URL.revokeObjectURL(url);
  };
  if (error) return <div className="panel p-5 text-rose-300">{error}<button onClick={load} className="btn-secondary ml-3">Retry</button></div>;
  if (!report) return <div className="py-20 text-center text-slate-500">Preparing your report…</div>;
  const net = report.totals.income - report.totals.expense;
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Understand the bigger picture.</p><h2 className="mt-1 text-xl font-bold text-white">Financial reports</h2></div><div className="flex gap-2"><select className="input sm:w-40" value={months} onChange={(e) => setMonths(e.target.value)}><option value="3">Last 3 months</option><option value="6">Last 6 months</option><option value="12">Last 12 months</option><option value="24">Last 24 months</option></select><button className="btn-secondary" onClick={exportCsv}><Download size={16} /> Export CSV</button></div></div>
    <div className="grid gap-4 sm:grid-cols-3"><div className="panel p-5"><div className="flex items-center gap-2 text-xs text-slate-500"><TrendingUp size={15} className="text-emerald-300" /> Total income</div><p className="mt-3 text-2xl font-extrabold text-emerald-300">{formatBase(report.totals.income)}</p></div><div className="panel p-5"><div className="flex items-center gap-2 text-xs text-slate-500"><TrendingDown size={15} className="text-rose-300" /> Total expenses</div><p className="mt-3 text-2xl font-extrabold text-rose-300">{formatBase(report.totals.expense)}</p></div><div className="panel p-5"><div className="flex items-center gap-2 text-xs text-slate-500"><ChartNoAxesCombined size={15} className="text-blue-300" /> Net cash flow</div><p className={`mt-3 text-2xl font-extrabold ${net >= 0 ? "text-white" : "text-rose-300"}`}>{formatBase(net)}</p></div></div>
    <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]"><section className="panel p-5 sm:p-6"><h3 className="font-bold text-white">Monthly cash flow</h3><p className="mt-1 text-xs text-slate-500">Income compared with expenses</p><div className="mt-5 h-[310px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={report.monthly} margin={{ top: 8, right: 5, left: -15, bottom: 0 }}><CartesianGrid stroke="#243044" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis tickFormatter={(v) => `${currency} ${v >= 1000 ? `${Math.round(v/1000)}k` : v}`} axisLine={false} tickLine={false} /><Tooltip formatter={(v) => formatBase(v)} contentStyle={{ background: "#111827", border: "1px solid #334155", borderRadius: 12 }} /><Bar dataKey="income" name="Income" fill="#34d399" radius={[5,5,0,0]} /><Bar dataKey="expense" name="Expenses" fill="#fb7185" radius={[5,5,0,0]} /></BarChart></ResponsiveContainer></div></section>
      <section className="panel p-5 sm:p-6"><h3 className="font-bold text-white">Expense categories</h3><p className="mt-1 text-xs text-slate-500">Across the selected period</p>{report.categories.length ? <><div className="mt-3 h-[220px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={report.categories} dataKey="amount" nameKey="category" innerRadius={55} outerRadius={86} paddingAngle={3} stroke="none">{report.categories.map((row, index) => <Cell key={row.category} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(v) => formatBase(v)} contentStyle={{ background: "#111827", border: "1px solid #334155", borderRadius: 12 }} /></PieChart></ResponsiveContainer></div><div className="space-y-3">{report.categories.slice(0, 7).map((row, index) => <div key={row.category} className="flex items-center justify-between gap-2 text-xs"><span className="flex items-center gap-2 text-slate-400"><i className="h-2 w-2 rounded-full" style={{ background: colors[index % colors.length] }} />{row.category}</span><strong className="text-slate-200">{formatBase(row.amount)}</strong></div>)}</div></> : <div className="grid h-[280px] place-items-center text-sm text-slate-500">No expense data in this period.</div>}</section></div>
  </div>;
}
