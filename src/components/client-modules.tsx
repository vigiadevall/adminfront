"use client";

import { Ban, Check, Copy, Database, KeyRound, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api, errorMessage, type ListResponse } from "@/lib/api";
import { fmtDate } from "@/lib/clients";
import {
  LICENSE_STATUS,
  money,
  priceFor,
  TERMS,
  termLabel,
  type AdminModule,
  type ClientModule,
  type Term,
} from "@/lib/licensing";
import { Alert, Button, Card, Field, Input, Modal, Select, Spinner, StatusBadge, Textarea, cx } from "./ui";

/** Botón para copiar un texto (token) al portapapeles. */
function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-[12px] font-semibold hover:bg-surface-sunken"
    >
      {done ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.75} />}
      {done ? "Copiado" : "Copiar"}
    </button>
  );
}

/** Base de datos del cliente: si ya hay credenciales guardadas, el campo es opcional. */
type SavedDb = { has: boolean; host: string | null };

function DatabaseField({ value, onChange, saved }: { value: string; onChange: (v: string) => void; saved?: SavedDb }) {
  return (
    <Field
      label="Base de datos del cliente"
      required={!saved?.has}
      help={
        saved?.has
          ? `Vacío = usar las credenciales guardadas (${saved.host ?? "servidor guardado"}).`
          : "URL de conexión (postgres://usuario:clave@servidor/base)."
      }
    >
      {(id, d) => (
        <Input
          id={id}
          aria-describedby={d}
          type="password"
          required={!saved?.has}
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          placeholder="postgres://…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

/** Módulos contratados por un cliente: historial, asignar (Admin) y revocar (Admin). */
export function ClientModules({
  clientId,
  isAdmin,
  saved,
  onDatabaseChanged,
}: {
  clientId: string;
  isAdmin: boolean;
  saved: SavedDb;
  onDatabaseChanged: () => void;
}) {
  const [items, setItems] = useState<ClientModule[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [revoking, setRevoking] = useState<ClientModule | null>(null);
  const [issued, setIssued] = useState<ClientModule | null>(null);

  const load = useCallback(() => {
    api<ListResponse<ClientModule>>(`/clients/${clientId}/modules`)
      .then((d) => {
        setItems(d.items);
        setError(null);
      })
      .catch((e) => setError(errorMessage(e)));
  }, [clientId]);
  useEffect(load, [load]);

  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-heading-3 font-semibold">Módulos contratados</h2>
          <p className="text-body-sm text-ink-muted">
            Licencias por plazo. El token se escribe en la base del cliente y su administrador lo ingresa para activar
            el módulo.
          </p>
        </div>
        {isAdmin && (
          <Button icon={Plus} onClick={() => setAssigning(true)}>
            Asignar módulo
          </Button>
        )}
      </div>
      {error && <Alert>{error}</Alert>}
      {issued && (
        <div className="mb-4 rounded-lg border border-status-ok bg-status-ok-soft p-4">
          <p className="flex items-center gap-2 font-semibold text-status-ok">
            <KeyRound size={16} strokeWidth={2} /> {issued.module_name} asignado hasta el {fmtDate(issued.expires_at)}
          </p>
          <p className="mt-1 text-body-sm text-ink">
            Entrega este token al administrador del cliente: en su plataforma, Configuración → Módulos → token de
            licencia.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="rounded-md bg-surface-raised px-2 py-1 font-mono text-[13px] break-all">
              {issued.token_admin}
            </code>
            <CopyButton text={issued.token_admin} />
          </div>
        </div>
      )}
      {items === null ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="rounded-md bg-surface-sunken px-4 py-3 text-body-sm text-ink-muted">Sin módulos asignados.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((cm) => {
            const st = LICENSE_STATUS[cm.status];
            const live = cm.status === "vigente" || cm.status === "por_vencer" || cm.status === "programado";
            return (
              <li
                key={cm.id}
                className={cx("flex flex-col gap-2 py-3 md:flex-row md:items-center", !live && "opacity-70")}
              >
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{cm.module_name}</span>
                    <StatusBadge tone={st.tone}>{st.label}</StatusBadge>
                    <span className="text-body-sm text-ink-muted">
                      {termLabel(cm.term)} · {money(cm.price, cm.currency)}
                    </span>
                  </p>
                  <p className="text-body-sm text-ink-muted">
                    Del {fmtDate(cm.starts_at)} al {fmtDate(cm.expires_at)}
                    {cm.revoked_at && ` · revocado el ${fmtDate(cm.revoked_at)}`}
                    {cm.created_by_name && ` · asignó ${cm.created_by_name}`}
                    {cm.db_host && ` · base ${cm.db_host}`}
                  </p>
                  {cm.notes && <p className="text-body-sm">{cm.notes}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="rounded-md bg-surface-sunken px-2 py-1 font-mono text-[12px]">
                    {cm.token_admin.slice(0, 12)}…
                  </code>
                  {isAdmin && <CopyButton text={cm.token_admin} />}
                  {isAdmin && live && (
                    <button
                      type="button"
                      onClick={() => setRevoking(cm)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-semibold text-status-critical hover:bg-status-critical-soft"
                    >
                      <Ban size={14} strokeWidth={1.75} /> Revocar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {assigning && (
        <AssignModal
          clientId={clientId}
          saved={saved}
          onClose={() => setAssigning(false)}
          onAssigned={(cm, savedDb) => {
            setAssigning(false);
            setIssued(cm);
            load();
            if (savedDb) onDatabaseChanged();
          }}
        />
      )}
      {revoking && (
        <RevokeModal
          item={revoking}
          saved={saved}
          onClose={() => setRevoking(null)}
          onDone={() => {
            setRevoking(null);
            load();
          }}
        />
      )}
    </Card>
  );
}

function AssignModal({
  clientId,
  saved,
  onClose,
  onAssigned,
}: {
  clientId: string;
  saved: SavedDb;
  onClose: () => void;
  onAssigned: (cm: ClientModule, savedDb: boolean) => void;
}) {
  const [saveDb, setSaveDb] = useState(!saved.has);
  const [modules, setModules] = useState<AdminModule[] | null>(null);
  const [moduleId, setModuleId] = useState("");
  const [term, setTerm] = useState<Term>("12m");
  const [price, setPrice] = useState("");
  const [startsOn, setStartsOn] = useState(() => new Date().toISOString().slice(0, 10));
  const [dbUrl, setDbUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<ListResponse<AdminModule>>("/modules?active=true")
      .then((d) => {
        setModules(d.items);
        if (d.items[0]) setModuleId(d.items[0].id);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const mod = modules?.find((m) => m.id === moduleId);
  const catalog = mod ? priceFor(mod, term) : null;
  const ends = (() => {
    const d = new Date(`${startsOn}T00:00:00Z`);
    if (isNaN(d.getTime())) return null;
    d.setUTCMonth(d.getUTCMonth() + (TERMS.find((t) => t.value === term)?.months ?? 0));
    return d.toISOString();
  })();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const cm = await api<ClientModule>(`/clients/${clientId}/modules`, {
        method: "POST",
        body: {
          module_id: moduleId,
          term,
          price: price.trim() === "" ? null : Number(price.replace(",", ".")),
          starts_on: startsOn,
          database_url: dbUrl,
          save_database: saveDb && dbUrl.trim() !== "",
          notes,
        },
      });
      const stored = saveDb && dbUrl.trim() !== "";
      setDbUrl("");
      onAssigned(cm, stored);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Asignar módulo"
      description="Se genera el token de licencia y se escribe en la base del cliente."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="assign-form" loading={saving} disabled={!moduleId}>
            Asignar y generar token
          </Button>
        </>
      }
    >
      {modules === null && !error ? (
        <Spinner />
      ) : (
        <form id="assign-form" onSubmit={save} className="flex flex-col gap-4">
          {error && <Alert>{error}</Alert>}
          <Field label="Módulo" required>
            {(id, d) => (
              <Select
                id={id}
                aria-describedby={d}
                required
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
              >
                {(modules ?? []).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <fieldset>
            <legend className="mb-1.5 text-body font-semibold">Plazo *</legend>
            <div className="grid grid-cols-3 gap-2">
              {TERMS.map((t) => {
                const p = mod ? priceFor(mod, t.value) : null;
                const on = term === t.value;
                return (
                  <label
                    key={t.value}
                    className={cx(
                      "cursor-pointer rounded-lg border p-3 text-center transition-colors",
                      on
                        ? "border-brand bg-brand-soft ring-1 ring-brand"
                        : "border-line-strong hover:bg-surface-sunken",
                    )}
                  >
                    <input
                      type="radio"
                      name="term"
                      value={t.value}
                      checked={on}
                      onChange={() => setTerm(t.value)}
                      className="sr-only"
                    />
                    <span className="block font-semibold">{t.label}</span>
                    <span className="block font-mono text-body-sm text-ink-muted">
                      {mod ? money(p, mod.currency) : "—"}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Inicio" required help={ends ? `Vence el ${fmtDate(ends)}` : undefined}>
              {(id, d) => (
                <Input
                  id={id}
                  aria-describedby={d}
                  type="date"
                  required
                  className="font-mono"
                  value={startsOn}
                  onChange={(e) => setStartsOn(e.target.value)}
                />
              )}
            </Field>
            <Field
              label={`Precio acordado${mod ? ` (${mod.currency})` : ""}`}
              help={
                catalog !== null && catalog !== undefined
                  ? `Vacío = ${money(catalog, mod!.currency)} del catálogo`
                  : "Sin costo de catálogo: indícalo"
              }
            >
              {(id, d) => (
                <Input
                  id={id}
                  aria-describedby={d}
                  type="number"
                  step="0.01"
                  min={0}
                  inputMode="decimal"
                  className="text-right font-mono"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              )}
            </Field>
          </div>
          <DatabaseField value={dbUrl} onChange={setDbUrl} saved={saved} />
          {dbUrl.trim() !== "" && (
            <label className="-mt-2 flex items-center gap-2 text-body-sm">
              <input
                type="checkbox"
                className="size-4"
                checked={saveDb}
                onChange={(e) => setSaveDb(e.target.checked)}
              />
              {saved.has
                ? "Reemplazar las credenciales guardadas por estas"
                : "Guardar estas credenciales (cifradas) para próximas veces"}
            </label>
          )}
          <Field label="Notas del acuerdo">
            {(id, d) => (
              <Textarea
                id={id}
                aria-describedby={d}
                rows={2}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            )}
          </Field>
          <p className="rounded-md bg-surface-sunken px-3 py-2 text-body-sm text-ink-muted">
            Si el cliente ya tenía este módulo vigente, la nueva asignación lo reemplaza: el token anterior deja de
            valer.
          </p>
        </form>
      )}
    </Modal>
  );
}

function RevokeModal({
  item,
  saved,
  onClose,
  onDone,
}: {
  item: ClientModule;
  saved: SavedDb;
  onClose: () => void;
  onDone: () => void;
}) {
  const [dbUrl, setDbUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api(`/client-modules/${item.id}/revoke`, { method: "POST", body: { database_url: dbUrl } });
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Revocar ${item.module_name}`}
      description="El módulo se desactiva en la plataforma del cliente y el token deja de valer."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="revoke-form" variant="danger" loading={saving}>
            Revocar licencia
          </Button>
        </>
      }
    >
      <form id="revoke-form" onSubmit={save} className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <DatabaseField value={dbUrl} onChange={setDbUrl} saved={saved} />
      </form>
    </Modal>
  );
}

/** Credenciales de la base del cliente: se guardan cifradas; aquí solo se ve el servidor. */
export function ClientDatabase({
  clientId,
  saved,
  updatedAt,
  onChanged,
}: {
  clientId: string;
  saved: SavedDb;
  updatedAt: string | null;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [dbUrl, setDbUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(`/clients/${clientId}/database`, { method: "PUT", body: { database_url: dbUrl } });
      setDbUrl("");
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/clients/${clientId}/database`, { method: "DELETE" });
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-soft text-brand-text">
            <Database size={20} strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="font-display text-heading-3 font-semibold">Base de datos del cliente</h2>
            {saved.has ? (
              <p className="text-body-sm text-ink-muted">
                Credenciales guardadas (cifradas) · servidor <span className="font-mono text-ink">{saved.host}</span>
                {updatedAt && ` · actualizadas el ${fmtDate(updatedAt)}`}
              </p>
            ) : (
              <p className="text-body-sm text-ink-muted">
                Sin credenciales guardadas: se pedirán al asignar o revocar módulos.
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={KeyRound} onClick={() => setEditing(true)}>
            {saved.has ? "Actualizar" : "Guardar credenciales"}
          </Button>
          {saved.has && (
            <Button variant="secondary" icon={Trash2} loading={busy && !editing} onClick={() => void remove()}>
              Eliminar
            </Button>
          )}
        </div>
      </div>
      {error && !editing && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {editing && (
        <Modal
          open
          onClose={() => setEditing(false)}
          title="Credenciales de la base del cliente"
          description="Se prueba la conexión y se guardan cifradas. Nunca se vuelven a mostrar."
          footer={
            <>
              <Button variant="secondary" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
              <Button type="submit" form="db-form" loading={busy}>
                Probar y guardar
              </Button>
            </>
          }
        >
          <form id="db-form" onSubmit={save} className="flex flex-col gap-4">
            {error && <Alert>{error}</Alert>}
            <DatabaseField value={dbUrl} onChange={setDbUrl} />
          </form>
        </Modal>
      )}
    </Card>
  );
}
