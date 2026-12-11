// Catálogo de módulos y asignaciones a clientes (adminback: admin.modules, admin.client_modules).

import type { Tone } from "@/components/ui";

export type Term = "3m" | "6m" | "12m";

export const TERMS: { value: Term; label: string; months: number }[] = [
  { value: "3m", label: "3 meses", months: 3 },
  { value: "6m", label: "6 meses", months: 6 },
  { value: "12m", label: "1 año", months: 12 },
];
export const termLabel = (t: string) => TERMS.find((x) => x.value === t)?.label ?? t;

export type AdminModule = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  currency: string;
  price_3m: number | null;
  price_6m: number | null;
  price_12m: number | null;
  active: boolean;
  active_clients: number;
};

export const priceFor = (m: AdminModule, t: Term) => (t === "3m" ? m.price_3m : t === "6m" ? m.price_6m : m.price_12m);

export type LicenseStatus = "vigente" | "por_vencer" | "vencido" | "revocado" | "programado";

export const LICENSE_STATUS: Record<LicenseStatus, { label: string; tone: Tone }> = {
  vigente: { label: "Vigente", tone: "ok" },
  por_vencer: { label: "Por vencer", tone: "warn" },
  programado: { label: "Programado", tone: "brand" },
  vencido: { label: "Vencido", tone: "critical" },
  revocado: { label: "Revocado", tone: "neutral" },
};

export type ClientModule = {
  id: string;
  client_id: string;
  module_id: string;
  module_code: string;
  module_name: string;
  term: Term;
  price: number;
  currency: string;
  starts_at: string;
  expires_at: string;
  token_admin: string;
  db_host: string | null;
  notes: string | null;
  revoked_at: string | null;
  created_at: string;
  created_by_name: string | null;
  status: LicenseStatus;
};

export const money = (n: number | null | undefined, currency: string) =>
  n === null || n === undefined
    ? "—"
    : new Intl.NumberFormat("es", { style: "currency", currency, minimumFractionDigits: 2 }).format(n);
