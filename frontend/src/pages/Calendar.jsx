import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, Clock3, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useCurrency } from "../context/CurrencyContext";
import { formatDate, monthValue } from "../utils/format";

const pad = (value) => String(value).padStart(2, "0");
const toMonth = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

export default function Calendar() {
  const { formatBase } = useCurrency();
  const [monthDate, setMonthDate] = useState(() => new Date(`${monthValue()}-01T12:00:00`));
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const month = toMonth(monthDate);

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get("/calendar", { params: { month } }); setEvents(data.events || []); setError(""); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [month]);

  const calendarDays = useMemo(() => {
    const first = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startOffset; i += 1) cells.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
    while (cells.length % 7) cells.push(null);
    return cells;
  }, [monthDate]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      const key = new Date(event.date).toISOString().slice(0, 10);
      map.set(key, [...(map.get(key) || []), event]);
    });
    return map;
  }, [events]);
  const selectedEvents = eventsByDay.get(selectedDate) || [];
  const monthLabel = monthDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const changeMonth = (delta) => {
    const next = new Date(monthDate.getFullYear(), monthDate.getMonth() + delta, 1, 12);
    setMonthDate(next);
    setSelectedDate(`${toMonth(next)}-01`);
  };

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div><p className="text-sm text-slate-500">Plan ahead and understand your cash flow.</p><h2 className="mt-1 text-xl font-bold text-white">Financial calendar</h2></div>
      <div className="flex items-center gap-2"><button className="btn-secondary !p-2" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={18}/></button><div className="min-w-36 text-center font-semibold text-white">{monthLabel}</div><button className="btn-secondary !p-2" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={18}/></button><button className="btn-secondary" onClick={() => { const now = new Date(); setMonthDate(now); setSelectedDate(now.toISOString().slice(0,10)); }}>Today</button></div>
    </div>
    {error && <div className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>}
    <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
      <section className="panel p-4 sm:p-5">
        <div className="mb-3 grid grid-cols-7 gap-2">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day) => <div key={day} className="py-2 text-center text-xs font-bold uppercase tracking-wide text-slate-500">{day}</div>)}</div>
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day, index) => {
            if (!day) return <div key={`blank-${index}`} className="min-h-[86px] rounded-xl bg-[#0c1422]/50 sm:min-h-[108px]"/>;
            const dateKey = `${month}-${pad(day)}`;
            const dayEvents = eventsByDay.get(dateKey) || [];
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === new Date().toISOString().slice(0,10);
            const hasIncome = dayEvents.some((event) => event.type === "income");
            const hasExpense = dayEvents.some((event) => event.type === "expense");
            return <button key={dateKey} onClick={() => setSelectedDate(dateKey)} className={`min-h-[86px] rounded-xl border p-2 text-left transition sm:min-h-[108px] ${isSelected ? "border-emerald-400/70 bg-emerald-400/[.09]" : "border-slate-800 bg-[#0c1422] hover:border-slate-600"}`}>
              <div className="flex items-center justify-between"><span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${isToday ? "bg-emerald-400 text-[#06281e]" : "text-slate-300"}`}>{day}</span>{dayEvents.length > 0 && <span className="text-[10px] text-slate-500">{dayEvents.length}</span>}</div>
              <div className="mt-3 flex flex-wrap gap-1">{hasIncome && <i className="h-2 w-2 rounded-full bg-emerald-400"/>}{hasExpense && <i className="h-2 w-2 rounded-full bg-rose-400"/>}{dayEvents.some((event) => event.kind === "scheduled") && <i className="h-2 w-2 rounded-full bg-blue-400"/>}</div>
              {dayEvents.length > 0 && <p className="mt-2 truncate text-[10px] text-slate-500">{dayEvents[0].title}</p>}
            </button>;
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-800 pt-4 text-xs text-slate-400"><span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400"/>Income</span><span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-rose-400"/>Expense</span><span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-blue-400"/>Scheduled</span></div>
      </section>
      <section className="panel p-5">
        <div className="mb-4 flex items-center gap-3"><div className="rounded-xl bg-blue-400/10 p-3 text-blue-300"><CalendarDays size={20}/></div><div><h3 className="font-bold text-white">Day details</h3><p className="text-xs text-slate-500">{formatDate(`${selectedDate}T12:00:00`)}</p></div></div>
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading calendar…</p> : selectedEvents.length ? <div className="space-y-3">{selectedEvents.map((event) => <div key={event.id} className="rounded-xl border border-slate-800 bg-[#0c1422] p-4"><div className="flex items-start gap-3"><div className={`rounded-lg p-2 ${event.type === "income" ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{event.type === "income" ? <ArrowDownLeft size={17}/> : <ArrowUpRight size={17}/>}</div><div className="min-w-0 flex-1"><p className="truncate font-semibold text-slate-200">{event.title}</p><p className="mt-1 text-xs text-slate-500">{event.category} · {event.kind === "scheduled" ? "Scheduled" : "Recorded"}</p></div><strong className={event.type === "income" ? "text-emerald-300" : "text-rose-300"}>{event.type === "income" ? "+" : "−"}{formatBase(event.baseAmount ?? event.amount)}</strong></div>{event.kind === "scheduled" && <p className="mt-3 flex items-center gap-2 text-[11px] text-blue-300"><Clock3 size={13}/>Upcoming recurring entry · {event.frequency}</p>}</div>)}</div> : <div className="py-12 text-center"><CalendarDays className="mx-auto mb-3 text-slate-600" size={30}/><p className="text-sm font-semibold text-slate-300">Nothing scheduled</p><p className="mt-1 text-xs text-slate-500">No transactions or recurring entries on this date.</p></div>}
      </section>
    </div>
    <p className="text-xs text-slate-600">Scheduled entries are projections from active recurring rules. They are not posted transactions until their due date is processed.</p>
  </div>;
}
