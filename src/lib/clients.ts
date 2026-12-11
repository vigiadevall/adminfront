// Clientes (adminback: admin.clients).

export type ClientContact = { name: string; phone: string; email: string; position: string };

export type Client = {
  id: string;
  name: string;
  identification: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  contacts: ClientContact[];
  contacts_count: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  created_by_name: string | null;
  /** Servidor de la base del cliente (las credenciales se guardan cifradas y nunca se exponen). */
  db_host: string | null;
  has_database: boolean;
  db_url_updated_at: string | null;
};

export type ClientInput = {
  name: string;
  identification: string;
  address: string;
  phone: string;
  email: string;
  contacts: ClientContact[];
  active: boolean;
};

export const emptyContact = (): ClientContact => ({ name: "", phone: "", email: "", position: "" });

export const fmtDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(new Date(iso)) : "—";
