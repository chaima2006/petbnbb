"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import api from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const initialized           = useRef(false);

  // ─── Restore session on mount ─────────────────────────────────────────────
  useEffect(() => {
    // Guard: only run once (StrictMode double-invoke protection)
    if (initialized.current) return;
    initialized.current = true;

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("auth_token")
        : null;

    if (!token) {
      setLoading(false);
      return;
    }

    // Token exists → verify it with the API before deciding user state
    api
      .get("/api/user")
      .then(({ data }) => setUser(data))
      .catch(() => {
        // Token is invalid/expired — clean up
        localStorage.removeItem("auth_token");
        document.cookie = "auth_token=; Max-Age=0; path=/; SameSite=Lax";
      })
      .finally(() => setLoading(false));
  }, []);

  // ─── Token helpers ────────────────────────────────────────────────────────
  const saveToken = (token) => {
    localStorage.setItem("auth_token", token);
    // Mirror in cookie so Next.js middleware can read it server-side
    document.cookie = `auth_token=${token}; path=/; SameSite=Lax; Max-Age=${
      60 * 60 * 24 * 7
    }`;
  };

  const clearToken = () => {
    localStorage.removeItem("auth_token");
    document.cookie = "auth_token=; Max-Age=0; path=/; SameSite=Lax";
  };

  // ─── Auth actions ─────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/api/login", { email, password });
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (formData) => {
    const { data } = await api.post("/api/register", formData);
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/api/logout");
    } catch {
      /* ignore network errors */
    }
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
