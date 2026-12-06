import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, ArrowLeftRight, Wallet, Repeat2, Target, ChartNoAxesCombined, LogOut, Menu, X, CircleHelp, CalendarDays } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";

const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/calendar", label: "Financial calendar", icon: CalendarDays },
  { to: "/budgets", label: "Budgets", icon: Wallet },
  { to: "/recurring", label: "Recurring", icon: Repeat2 },
  { to: "/savings", label: "Savings goals", icon: Target },
  { to: "/reports", label: "Reports & analytics", icon: ChartNoAxesCombined }
];

const pageTitles = {
  "/": "Overview", "/transactions": "Transactions", "/calendar": "Financial calendar", "/budgets": "Monthly budgets",
  "/recurring": "Recurring transactions", "/savings": "Savings goals", "/reports": "Reports & analytics"
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { currency, setCurrency, rateInfo } = useCurrency();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const title = pageTitles[location.pathname] || "SpendWise";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400 text-[#06281e]"><Wallet size={22} /></div>
        <div><p className="font-extrabold tracking-tight text-white">SpendWise</p><p className="text-[11px] text-slate-500">PERSONAL FINANCE</p></div>
      </div>
      <div className="px-4 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-600">Workspace</div>
      <nav className="flex-1 space-y-1 px-3">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon size={18} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mx-4 mb-4 rounded-xl border border-slate-800 bg-[#0c1422] p-3">
        <div className="mb-2 flex items-center gap-2 text-emerald-300"><CircleHelp size={16} /><span className="text-xs font-semibold">A healthier money habit</span></div>
        <p className="text-xs leading-5 text-slate-500">Track consistently. Small insights can lead to better decisions.</p>
      </div>
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-700 font-bold text-white">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white">{user?.name}</p><p className="truncate text-xs text-slate-500">{user?.email}</p></div>
          <button onClick={handleLogout} title="Log out" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-300"><LogOut size={17} /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] border-r border-slate-800 bg-[#0b1220] lg:block"><SidebarContent /></aside>
      {mobileOpen && <div className="fixed inset-0 z-50 bg-black/65 lg:hidden" onClick={() => setMobileOpen(false)}>
        <aside className="h-full w-[280px] border-r border-slate-800 bg-[#0b1220]" onClick={(event) => event.stopPropagation()}><div className="flex justify-end px-4 pt-3"><button onClick={() => setMobileOpen(false)} className="p-2 text-slate-400"><X /></button></div><SidebarContent /></aside>
      </div>}
      <main className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-800/90 bg-[#080d18]/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div><p className="text-xs text-slate-500">SpendWise / Workspace</p><h1 className="mt-0.5 text-lg font-bold text-white">{title}</h1></div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 md:inline">Display currency</span>
            <select aria-label="Display currency" className="input !w-[92px] !py-2 text-xs" value={currency} onChange={(event) => setCurrency(event.target.value).catch(() => {})}>
              {["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD", "SGD", "JPY"].map((code) => <option key={code}>{code}</option>)}
            </select>
            {rateInfo.fallback && <span title="Live exchange rates are unavailable. Approximate fallback rates are being used." className="hidden text-[10px] text-amber-300 lg:inline">Estimated rates</span>}
          </div>
        </header>
        <div className="mx-auto max-w-[1440px] p-4 sm:p-7"><Outlet /></div>
      </main>
    </div>
  );
}
