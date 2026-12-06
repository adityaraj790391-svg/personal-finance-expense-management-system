import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => { sessionStorage.removeItem("spendwise_access_token"); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    if (data.token) sessionStorage.setItem("spendwise_access_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (details) => {
    const { data } = await api.post("/auth/register", details);
    if (data.token) sessionStorage.setItem("spendwise_access_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const updatePreferences = async (preferences) => {
    const { data } = await api.patch("/auth/preferences", preferences);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); }
    finally { sessionStorage.removeItem("spendwise_access_token"); setUser(null); }
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, updatePreferences }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
