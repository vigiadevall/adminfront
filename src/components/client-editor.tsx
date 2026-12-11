"use client";

import { ArrowLeft, Plus, Save, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { emptyContact, fmtDate, type Client, type ClientContact, type ClientInput } from "@/lib/clients";
import { useAuth } from "./auth";
import { ClientDatabase, ClientModules } from "./client-modules";
import { Shell } from "./shell";
import { Alert, Button, Card, Field, Input, Spinner, Switch, Textarea } from "./ui";

const EMPTY: ClientInput = {
  name: "",
  identification: "",
  address: "",
  phone: "",
  email: "",
  contacts: [],
  active: true,
};

/** Crear (/clientes/nuevo) o editar (/clientes/<id>) un cliente con sus contactos. */
export function ClientEditor() {
  const { user, loading } = useAuth();
  return (
    <Shell>
      {loading ? (
        <Spinner />
      ) : !user ? (
        <Alert tone="warn">Inicia sesión para ver los clientes.</Alert>
      ) : (
        <Editor canEdit={user.user_type !== "basic"} isAdmin={user.user_type === "admin"} />
      )}
    </Shell>
  );
}

function Editor({ canEdit, isAdmin }: { canEdit: boolean; isAdmin: boolean }) {
  const params = useParams<{ id?: string }>();
  const id = params.id && params.id !== "nuevo" ? params.id : null;
  const router = useRouter();
  const [form, setForm] = useState<ClientInput>(EMPTY);
  const [client, setClient] = useState<Client | null>(null);
  const [loaded, setLoaded] = useState(!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const readOnly = !canEdit;

  useEffect(() => {
    if (!id) return;
    api<Client>(`/clients/${id}`)
      .then((c) => {
        setClient(c);
        setForm({
          name: c.name,
          identification: c.identification,
          address: c.address ?? "",
          phone: c.phone ?? "",
          email: c.email ?? "",
          contacts: c.contacts ?? [],
          active: c.active,
        });
        setLoaded(true);
      })
      .catch((e) => {
        setError(errorMessage(e));
        setLoaded(true);
      });
  }, [id]);

  const set = <K extends keyof ClientInput>(k: K, v: ClientInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  // Recarga solo los datos de servidor (credenciales), sin tocar lo que se está editando.
  const reloadClient = () => {
    if (id)
      void api<Client>(`/clients/${id}`)
        .then(setClient)
        .catch(() => undefined);
  };
  const setContact = (i: number, p: Partial<ClientContact>) =>
    set(
      "contacts",
      form.contacts.map((c, j) => (j === i ? { ...c, ...p } : c)),
    );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await api<Client>(id ? `/clients/${id}` : "/clients", { method: id ? "PUT" : "POST", body: form });
      if (!id) router.replace(`/clientes/${saved.id}`);
      else {
        setClient(saved);
        setNotice("Cambios guardados.");
      }
    } catch (err) {
      setError(errorMessage(err));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) return <Spinner />;

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={save} className="flex flex-col gap-6">
        <div>
          <Link
            href="/clientes"
            className="inline-flex items-center gap-1 text-body-sm font-semibold text-brand-text hover:underline"
          >
            <ArrowLeft size={14} strokeWidth={2} /> Clientes
          </Link>
          <h1 className="mt-2 font-display text-[28px] leading-9 font-bold">
            {id ? form.name || "Cliente" : "Nuevo cliente"}
          </h1>
          {client && (
            <p className="text-body-sm text-ink-muted">
              Registrado el {fmtDate(client.created_at)}
              {client.created_by_name && ` por ${client.created_by_name}`} · actualizado el {fmtDate(client.updated_at)}
            </p>
          )}
        </div>
        {error && <Alert>{error}</Alert>}
        {notice && <Alert tone="ok">{notice}</Alert>}
        {readOnly && <Alert tone="neutral">Tu perfil (Basic) solo permite consultar.</Alert>}

        <Card className="p-6">
          <h2 className="mb-4 font-display text-heading-3 font-semibold">Datos del cliente</h2>
          <fieldset disabled={readOnly} className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre" required className="md:col-span-2">
              {(fid, d) => (
                <Input
                  id={fid}
                  aria-describedby={d}
                  required
                  maxLength={200}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              )}
            </Field>
            <Field label="Identificación" required help="RIF, NIT, RUC u otro documento fiscal. No se repite.">
              {(fid, d) => (
                <Input
                  id={fid}
                  aria-describedby={d}
                  required
                  maxLength={40}
                  className="font-mono uppercase"
                  value={form.identification}
                  onChange={(e) => set("identification", e.target.value)}
                />
              )}
            </Field>
            <Field label="Teléfono">
              {(fid, d) => (
                <Input
                  id={fid}
                  aria-describedby={d}
                  type="tel"
                  maxLength={40}
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                />
              )}
            </Field>
            <Field label="Correo">
              {(fid, d) => (
                <Input
                  id={fid}
                  aria-describedby={d}
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              )}
            </Field>
            <div className="flex items-end pb-2">
              <Switch checked={form.active} onChange={(v) => set("active", v)} label="Cliente activo" />
            </div>
            <Field label="Dirección" className="md:col-span-2">
              {(fid, d) => (
                <Textarea
                  id={fid}
                  aria-describedby={d}
                  rows={2}
                  maxLength={400}
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                />
              )}
            </Field>
          </fieldset>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-heading-3 font-semibold">Contactos ({form.contacts.length})</h2>
            <p className="text-body-sm text-ink-muted">
              Personas de contacto del cliente: nombre, cargo, teléfono y correo.
            </p>
          </div>
          <fieldset disabled={readOnly} className="flex flex-col gap-3">
            {form.contacts.length === 0 && (
              <p className="rounded-md bg-surface-sunken px-4 py-3 text-body-sm text-ink-muted">
                Sin contactos todavía.
              </p>
            )}
            {form.contacts.map((c, i) => (
              <div
                key={i}
                className="grid gap-3 rounded-md border border-line p-4 md:grid-cols-[2rem_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] md:items-end"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand-soft text-brand-text md:mb-1">
                  <UserRound size={16} strokeWidth={1.75} />
                </span>
                <Field label="Nombre" required>
                  {(fid, d) => (
                    <Input
                      id={fid}
                      aria-describedby={d}
                      required
                      maxLength={160}
                      value={c.name}
                      onChange={(e) => setContact(i, { name: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Cargo">
                  {(fid, d) => (
                    <Input
                      id={fid}
                      aria-describedby={d}
                      maxLength={120}
                      value={c.position}
                      onChange={(e) => setContact(i, { position: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Teléfono">
                  {(fid, d) => (
                    <Input
                      id={fid}
                      aria-describedby={d}
                      type="tel"
                      maxLength={40}
                      value={c.phone}
                      onChange={(e) => setContact(i, { phone: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Correo">
                  {(fid, d) => (
                    <Input
                      id={fid}
                      aria-describedby={d}
                      type="email"
                      maxLength={254}
                      value={c.email}
                      onChange={(e) => setContact(i, { email: e.target.value })}
                    />
                  )}
                </Field>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "contacts",
                        form.contacts.filter((_, j) => j !== i),
                      )
                    }
                    aria-label={`Quitar contacto ${i + 1}`}
                    className="inline-flex size-10 items-center justify-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-status-critical"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                )}
              </div>
            ))}
            {!readOnly && (
              <div>
                <Button
                  variant="secondary"
                  icon={Plus}
                  disabled={form.contacts.length >= 30}
                  onClick={() => set("contacts", [...form.contacts, emptyContact()])}
                >
                  Agregar contacto
                </Button>
              </div>
            )}
          </fieldset>
        </Card>

        {!readOnly && (
          <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
            <Button variant="secondary" onClick={() => router.push("/clientes")}>
              Cancelar
            </Button>
            <Button type="submit" icon={Save} loading={saving}>
              {id ? "Guardar cambios" : "Registrar cliente"}
            </Button>
          </div>
        )}
      </form>
      {/* Fuera del formulario del cliente: sus modales tienen formularios propios (no se anidan <form>). */}
      {id && client && isAdmin && (
        <ClientDatabase
          clientId={id}
          saved={{ has: client.has_database, host: client.db_host }}
          updatedAt={client.db_url_updated_at}
          onChanged={reloadClient}
        />
      )}
      {id && client && (
        <ClientModules
          clientId={id}
          isAdmin={isAdmin}
          saved={{ has: client.has_database, host: client.db_host }}
          onDatabaseChanged={reloadClient}
        />
      )}
    </div>
  );
}
