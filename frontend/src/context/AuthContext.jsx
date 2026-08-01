import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("repodoctor-token"));
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const saved = localStorage.getItem("repodoctor-token");
    if (!saved) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/api/auth/me", {
        headers: { Authorization: `Bearer ${saved}` },
      });
      setUser(res.data);
      setToken(saved);
    } catch (e) {
      localStorage.removeItem("repodoctor-token");
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = useCallback((tokenValue, userValue) => {
    localStorage.setItem("repodoctor-token", tokenValue);
    setToken(tokenValue);
    setUser(userValue);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("repodoctor-token");
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updated) => {
    setUser((u) => ({ ...u, ...updated }));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, updateUser, refresh: fetchMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
