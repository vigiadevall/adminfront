"use client";

import { Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth";
import { Shell } from "@/components/shell";
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  Spinner,
  StatusBadge,
  Switch,
  Textarea,
} from "@/components/ui";
import { api, errorMessage, type ListResponse } from "@/lib/api";
import { money, TERMS, type AdminModule } from "@/lib/licensing";

export default function ModulosPage() {
  const { user, loading } = useAuth();
  return (
    <Shell>
      {loading ? (
        <Spinner />
      ) : !user ? (
        <Alert tone="warn">Inicia sesión para ver los módulos.</Alert>
      ) : (
        <Modulos canEdit={user.user_type === "admin"} />
      )}
    </Shell>
  );
}

function Modulos({ canEdit }: { canEdit: boolean }) {
  const [data, setData] = useState<AdminModule[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminModule | "new" | null>(null);

  const load = useCallback(() => {
    api<ListResponse<AdminModule>>("/modules")
      .then((d) => {
        setData(d.items);
        setError(null);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  return (
    <>
      <PageHeader
        eyebrow="Módulos"
        title="Catálogo y costos"
        description="Módulos que se asignan a los clientes y su costo por plazo: 3 meses, 6 meses y 1 año."
        actions={
          canEdit ? (
            <Button icon={Plus} onClick={() => setEditing("new")}>
              Nuevo módulo
            </Button>
          ) : null
        }
      />
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      {data === null ? (
        <Spinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((m) => (
            <Card key={m.id} className="flex flex-col p-5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[12px] text-ink-muted">{m.code}</p>
                  <h2 className="font-display text-heading-3 font-bold">{m.name}</h2>
                  {m.description && <p className="mt-1 text-body-sm text-ink-muted">{m.description}</p>}
                </div>
                {m.active ? (
                  <StatusBadge tone="ok">Activo</StatusBadge>
                ) : (
                  <StatusBadge tone="neutral">Inactivo</StatusBadge>
                )}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setEditing(m)}
                    aria-label={`Editar ${m.name}`}
                    className="inline-flex size-9 items-center justify-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink"
                  >
                    <Pencil size={16} strokeWidth={1.75} />
                  </button>
                )}
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {TERMS.map((t) => (
                  <div key={t.value} className="rounded-md bg-surface-sunken px-3 py-2 text-center">
                    <dt className="text-[12px] text-ink-muted">{t.label}</dt>
                    <dd className="font-mono text-body font-semibold font-tabular">
                      {money(t.value === "3m" ? m.price_3m : t.value === "6m" ? m.price_6m : m.price_12m, m.currency)}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-body-sm text-ink-muted">
                {m.active_clients}{" "}
                {m.active_clients === 1 ? "cliente con licencia vigente" : "clientes con licencia vigente"}
              </p>
            </Card>
          ))}
        </div>
      )}
      {editing && (
        <ModuleModal
          module={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

type Form = {
  code: string;
  name: string;
  description: string;
  currency: string;
  price_3m: string;
  price_6m: string;
  price_12m: string;
  active: boolean;
};

function ModuleModal({
  module,
  onClose,
  onSaved,
}: {
  module: AdminModule | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const str = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));
  const [form, setForm] = useState<Form>(() => ({
    code: module?.code ?? "",
    name: module?.name ?? "",
    description: module?.description ?? "",
    currency: module?.currency ?? "USD",
    price_3m: str(module?.price_3m),
    price_6m: str(module?.price_6m),
    price_12m: str(module?.price_12m),
    active: module?.active ?? true,
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api(module ? `/modules/${module.id}` : "/modules", {
        method: module ? "PUT" : "POST",
        body: { ...form, price_3m: num(form.price_3m), price_6m: num(form.price_6m), price_12m: num(form.price_12m) },
      });
      onSaved();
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
      title={module ? "Editar módulo" : "Nuevo módulo"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="module-form" loading={saving}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="module-form" onSubmit={save} className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
          <Field label="Código" required help="El mismo del módulo en la plataforma (p.ej. hse).">
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                required
                className="font-mono"
                value={form.code}
                onChange={(e) => set("code", e.target.value)}
              />
            )}
          </Field>
          <Field label="Nombre" required>
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
            )}
          </Field>
        </div>
        <Field label="Descripción">
          {(id, d) => (
            <Textarea
              id={id}
              aria-describedby={d}
              rows={2}
              maxLength={500}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          )}
        </Field>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Moneda" required>
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                required
                maxLength={3}
                className="font-mono uppercase"
                value={form.currency}
                onChange={(e) => set("currency", e.target.value)}
              />
            )}
          </Field>
          {TERMS.map((t) => {
            const key = `price_${t.value}` as "price_3m" | "price_6m" | "price_12m";
            return (
              <Field key={t.value} label={t.label}>
                {(id, d) => (
                  <Input
                    id={id}
                    aria-describedby={d}
                    inputMode="decimal"
                    type="number"
                    step="0.01"
                    min={0}
                    className="text-right font-mono"
                    value={form[key]}
                    onChange={(e) => set(key, e.target.value)}
                  />
                )}
              </Field>
            );
          })}
        </div>
        <Switch checked={form.active} onChange={(v) => set("active", v)} label="Disponible para asignar" />
      </form>
    </Modal>
  );
}
