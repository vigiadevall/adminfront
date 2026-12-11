"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LoginModal } from "./login-modal";

// Sesión del panel: la cookie httpOnly la maneja adminback; aquí solo se lee /api/auth/me.

export type UserType = "admin" | "power" | "basic";

export type SessionUser = {
  id: string;
  full_name: string;
  alias: string;
  email: string;
  user_type: UserType;
  photo?: string;
};

type AuthCtx = {
  user: SessionUser | null;
  /** true mientras se consulta la sesión al abrir la app. */
  loading: boolean;
  refresh: () => Promise<SessionUser | null>;
  logout: () => Promise<void>;
  /** Abre el acceso (modal). */
  openLogin: () => void;
};

const Ctx = createContext<AuthCtx>({
  user: null,
  loading: true,
  refresh: async () => null,
  logout: async () => {},
  openLogin: () => {},
});

export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginOpen, setLoginOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const r = await api<{ user: SessionUser }>("/auth/me");
      setUser(r.user);
      return r.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
  }, []);

  // Al abrir la app: la sesión de la cookie (si la hay).
  useEffect(() => {
    let alive = true;
    api<{ user: SessionUser }>("/auth/me")
      .then((r) => alive && setUser(r.user))
      .catch(() => alive && setUser(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const openLogin = useCallback(() => setLoginOpen(true), []);

  return (
    <Ctx.Provider value={{ user, loading, refresh, logout, openLogin }}>
      {children}
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onLoggedIn={() => void refresh()} />
    </Ctx.Provider>
  );
}

export const USER_TYPES: { value: UserType; label: string; hint: string }[] = [
  { value: "admin", label: "Admin", hint: "Todo el panel, incluida la gestión de usuarios" },
  { value: "power", label: "Power", hint: "Consulta avanzada" },
  { value: "basic", label: "Basic", hint: "Consulta" },
];

export const userTypeLabel = (t: string) => USER_TYPES.find((u) => u.value === t)?.label ?? t;

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
