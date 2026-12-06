import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, ArrowDownLeft, ArrowUpRight, Clock3 } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency, formatDate, monthValue } from "../utils/format";

function shiftMonth(value, offset) {
  const [year, month] = value.split("-").map(Number);
  const next = new Date(year, month - 1 + offset, 1);
  return monthValue(next);
}

export default function Calendar() {
  const [month, setMonth] = useState(monthValue());
  const [events, setEvents] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => {
    let active = true; setLoading(true);
    api.get("/calendar", { params: { month } }).then(({ data }) => { if (active) { setEvents(data.events || []); setError(""); } })
      .catch((err) => { if (active) setError(getErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month]);

  const { year, monthNumber, daysInMonth, firstDay } = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    return { year: y, monthNumber: m, daysInMonth: new Date(y, m, 0).getDate(), firstDay: new Date(y, m - 1, 1).getDay() };
  }, [month]);
  const byDay = useMemo(() => {
    const map = new Map();
    for (const event of events) { const day = new Date(event.date).getDate(); map.set(day, [...(map.get(day) || []), event]); }
    return map;
  }, [events]);
  const todayKey = monthValue(); const selectedToday = todayKey === month;
  const monthName = new Date(year, monthNumber - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const monthCells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  while (monthCells.length % 7) monthCells.push(null);
  const totalIncome = events.filter((e) => e.type === "income").reduce((sum, e) => sum + (e.amountINR || e.amount), 0);
  const totalExpense = events.filter((e) => e.type === "expense").reduce((sum, e) => sum + (e.amountINR || e.amount), 0);

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-500">Plan ahead and review your money activity.</p><h2 className="mt-1 text-2xl font-extrabold text-white">Financial calendar</h2></div><div className="flex items-center gap-2"><button className="btn-secondary" onClick={() => setMonth(monthValue())}>Today</button><button className="icon-button" onClick={() => setMonth((v) => shiftMonth(v, -1))} aria-label="Previous month"><ChevronLeft size={18}/></button><span className="min-w-36 text-center font-semibold text-white">{monthName}</span><button className="icon-button" onClick={() => setMonth((v) => shiftMonth(v, 1))} aria-label="Next month"><ChevronRight size={18}/></button></div></div>
    <div className="grid gap-4 sm:grid-cols-3"><div className="panel p-4"><p className="text-xs text-slate-500">Scheduled and recorded events</p><p className="mt-2 text-2xl font-extrabold text-white">{events.length}</p></div><div className="panel p-4"><p className="text-xs text-slate-500">Income · INR equivalent</p><p className="mt-2 text-2xl font-extrabold text-emerald-300">{formatCurrency(totalIncome)}</p></div><div className="panel p-4"><p className="text-xs text-slate-500">Expenses · INR equivalent</p><p className="mt-2 text-2xl font-extrabold text-rose-300">{formatCurrency(totalExpense)}</p></div></div>
    {error && <div className="panel p-4 text-sm text-rose-300">{error}</div>}
    <section className="panel overflow-hidden"><div className="grid grid-cols-7 border-b border-slate-800 bg-slate-900/40">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day) => <div key={day} className="p-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">{day}</div>)}</div>
      {loading ? <div className="p-16 text-center text-sm text-slate-500">Loading calendar…</div> : <div className="grid grid-cols-7">{monthCells.map((day, index) => {
        const dayEvents = day ? (byDay.get(day) || []) : [];
        const isToday = selectedToday && day === new Date().getDate();
        return <div key={`${month}-${index}`} className={`min-h-28 border-b border-r border-slate-800/80 p-2 sm:min-h-36 ${day ? "bg-[#0d1523]/30" : "bg-black/10"}`}>
          {day && <><div className={`mb-2 grid h-7 w-7 place-items-center rounded-full text-xs ${isToday ? "bg-emerald-400 font-extrabold text-slate-950" : "text-slate-400"}`}>{day}</div><div className="space-y-1">{dayEvents.slice(0, 3).map((event) => <div key={event.id} title={`${event.label} · ${event.currency} ${event.amount}`} className={`truncate rounded-md px-1.5 py-1 text-[10px] font-medium ${event.type === "income" ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{event.kind === "scheduled" ? "↻ " : ""}{event.label}</div>)}{dayEvents.length > 3 && <p className="px-1 text-[10px] text-slate-500">+{dayEvents.length - 3} more</p>}</div></>}
        </div>;
      })}</div>}
    </section>
    <section className="panel p-5"><div className="mb-4 flex items-center justify-between"><div><h3 className="font-bold text-white">Activity this month</h3><p className="mt-1 text-xs text-slate-500">Recorded transactions and upcoming recurring entries</p></div><CalendarDays className="text-emerald-300" size={20}/></div>
      {events.length ? <div className="divide-y divide-slate-800">{events.map((event) => <div key={event.id} className="flex items-center gap-3 py-3"><div className={`grid h-9 w-9 place-items-center rounded-xl ${event.type === "income" ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{event.type === "income" ? <ArrowDownLeft size={17}/> : <ArrowUpRight size={17}/>}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-200">{event.label}</p><p className="mt-1 text-xs text-slate-500">{formatDate(event.date)} · {event.category} · {event.kind === "scheduled" ? "Scheduled" : "Recorded"}</p></div><div className={`text-right text-sm font-bold ${event.type === "income" ? "text-emerald-300" : "text-rose-300"}`}>{event.type === "income" ? "+" : "−"}{formatCurrency(event.amount, event.currency || "INR")}<p className="mt-1 text-[10px] font-normal text-slate-500">{event.currency !== "INR" ? `≈ ${formatCurrency(event.amountINR)}` : event.kind === "scheduled" ? <span className="inline-flex items-center gap-1"><Clock3 size={10}/> Upcoming</span> : ""}</p></div></div>)}</div> : <div className="py-10 text-center text-sm text-slate-500">No activity for this month yet.</div>}
    </section>
  </div>;
}
