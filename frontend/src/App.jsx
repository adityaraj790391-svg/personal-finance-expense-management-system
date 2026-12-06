import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Recurring from "./pages/Recurring";
import Savings from "./pages/Savings";
import Reports from "./pages/Reports";
import Calendar from "./pages/Calendar";
import { CurrencyProvider } from "./context/CurrencyContext";

function NotFound() {
  return <div className="grid min-h-screen place-items-center bg-[#080d18] p-6 text-center"><div><h1 className="text-5xl font-extrabold text-white">404</h1><p className="mt-3 text-slate-400">This page does not exist.</p><a className="mt-5 inline-block text-emerald-300" href="/">Go to dashboard</a></div></div>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><CurrencyProvider><Routes>
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route element={<ProtectedRoute />}><Route element={<AppLayout />}>
      <Route index element={<Dashboard />} />
      <Route path="transactions" element={<Transactions />} />
      <Route path="calendar" element={<Calendar />} />
      <Route path="budgets" element={<Budgets />} />
      <Route path="recurring" element={<Recurring />} />
      <Route path="savings" element={<Savings />} />
      <Route path="reports" element={<Reports />} />
    </Route></Route>
    <Route path="/404" element={<NotFound />} />
    <Route path="*" element={<Navigate to="/404" replace />} />
  </Routes></CurrencyProvider></AuthProvider></BrowserRouter>;
}
