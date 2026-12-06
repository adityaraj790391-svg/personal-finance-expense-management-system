import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Wallet, ArrowUpRight, ShieldCheck, ChartNoAxesCombined } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;
  const change = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      if (isRegister) await register(form); else await login({ email: form.email, password: form.password });
      navigate("/");
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#080d18] text-white lg:grid lg:grid-cols-2">
      <section className="relative hidden overflow-hidden border-r border-slate-800 bg-[#0b1422] p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-[100px]" />
        <div className="relative flex items-center gap-3"><div className="rounded-xl bg-emerald-400 p-3 text-[#06281e]"><Wallet size={23} /></div><span className="text-xl font-extrabold">SpendWise</span></div>
        <div className="relative max-w-xl"><p className="mb-5 text-xs font-bold uppercase tracking-[.2em] text-emerald-300">Make your money make sense</p><h1 className="font-[Manrope] text-5xl font-extrabold leading-tight">A clearer view of your <span className="text-emerald-300">financial life.</span></h1><p className="mt-6 max-w-md leading-7 text-slate-400">Bring your spending, budgets and savings goals together in one calm, focused workspace.</p>
          <div className="mt-10 grid max-w-md grid-cols-2 gap-3"><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><ChartNoAxesCombined className="mb-3 text-emerald-300" /><p className="font-bold">See the pattern</p><p className="mt-1 text-xs text-slate-500">Understand where it goes.</p></div><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><ShieldCheck className="mb-3 text-blue-300" /><p className="font-bold">Stay in control</p><p className="mt-1 text-xs text-slate-500">Keep records in one place.</p></div></div>
        </div>
        <p className="relative text-xs text-slate-600">SpendWise · Personal finance workspace</p>
      </section>
      <section className="flex min-h-screen items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 lg:hidden"><div className="rounded-xl bg-emerald-400 p-2.5 text-[#06281e]"><Wallet size={21} /></div><span className="text-xl font-extrabold">SpendWise</span></div>
          <p className="mb-2 text-sm font-semibold text-emerald-300">Welcome {isRegister ? "aboard" : "back"}</p>
          <h2 className="font-[Manrope] text-3xl font-extrabold">{isRegister ? "Create your account" : "Sign in to SpendWise"}</h2>
          <p className="mt-2 text-sm text-slate-500">{isRegister ? "Start building a healthier money habit." : "Your financial overview is one step away."}</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {isRegister && <div><label className="label">Full name</label><input className="input" name="name" autoComplete="name" value={form.name} onChange={change} placeholder="Your name" required maxLength="80" /></div>}
            <div><label className="label">Email address</label><input className="input" name="email" type="email" autoComplete="email" value={form.email} onChange={change} placeholder="you@example.com" required /></div>
            <div><label className="label">Password</label><input className="input" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={form.password} onChange={change} placeholder={isRegister ? "At least 8 characters" : "Enter your password"} required minLength={isRegister ? 8 : 1} /></div>
            {error && <p className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
            <button className="btn-primary w-full py-3" disabled={loading}>{loading ? "Please wait…" : isRegister ? "Create account" : "Sign in"}<ArrowUpRight size={17} /></button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">{isRegister ? "Already have an account?" : "New to SpendWise?"} <Link className="font-bold text-emerald-300 hover:text-emerald-200" to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
          <p className="mt-10 text-center text-[11px] leading-5 text-slate-600">Your account is for personal record-keeping. SpendWise does not connect to banks or move money.</p>
        </div>
      </section>
    </div>
  );
}
