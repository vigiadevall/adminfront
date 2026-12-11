"use client";

import { Pencil, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth";
import { Shell } from "@/components/shell";
import { Alert, Card, Input, PageHeader, Spinner, StatusBadge, cx } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { fmtDate, type Client } from "@/lib/clients";

type ListResp = { items: Client[]; total: number; counts: { active: number; inactive: number } };
const PAGE = 20;

export default function ClientesPage() {
  const { user, loading, openLogin } = useAuth();
  return (
    <Shell>
      {loading ? (
        <Spinner />
      ) : !user ? (
        <Alert tone="warn">
          Inicia sesión para ver los clientes.{" "}
          <button type="button" onClick={openLogin} className="font-semibold underline">
            Iniciar sesión
          </button>
        </Alert>
      ) : (
        <Clientes canEdit={user.user_type !== "basic"} />
      )}
    </Shell>
  );
}

function Clientes({ canEdit }: { canEdit: boolean }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState<"" | "true" | "false">("true");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResp | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), page_size: String(PAGE) });
    if (q.trim()) params.set("q", q.trim());
    if (active) params.set("active", active);
    const t = setTimeout(() => {
      api<ListResp>(`/clients?${params}`)
        .then((d) => {
          setData(d);
          setError(null);
        })
        .catch((e) => setError(errorMessage(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [q, active, page]);

  const counts = data?.counts;
  const chip = (value: "" | "true" | "false", label: string, n?: number) => (
    <button
      key={value || "all"}
      type="button"
      aria-pressed={active === value}
      onClick={() => {
        setActive(value);
        setPage(1);
      }}
      className={cx(
        "inline-flex h-9 items-center gap-2 rounded-full border px-3 text-body-sm font-medium",
        active === value
          ? "border-brand bg-brand text-on-brand"
          : "border-line-strong bg-surface-raised text-ink hover:bg-surface-sunken",
      )}
    >
      {label}
      <span
        className={cx(
          "rounded-full px-2 font-mono text-[12px]",
          active === value ? "bg-on-brand/20" : "bg-surface-sunken text-ink-muted",
        )}
      >
        {n === undefined ? "–" : n}
      </span>
    </button>
  );
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE)) : 1;

  return (
    <>
      <PageHeader
        eyebrow="Clientes"
        title="Lista de clientes"
        description="Empresas registradas, sus datos de contacto y su estado."
        actions={
          canEdit ? (
            <Link
              href="/clientes/nuevo"
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-brand px-4 text-body font-semibold text-on-brand hover:bg-brand-deep"
            >
              <Plus size={18} strokeWidth={2} />
              Nuevo cliente
            </Link>
          ) : null
        }
      />
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-3 sm:flex-row sm:items-center">
          <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
            {chip("true", "Activos", counts?.active)}
            {chip("false", "Inactivos", counts?.inactive)}
            {chip("", "Todos", counts ? counts.active + counts.inactive : undefined)}
          </div>
          <div className="relative flex-1 sm:max-w-sm sm:ml-auto">
            <Search
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
            />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Nombre, identificación, correo o contacto"
              aria-label="Buscar"
              className="pl-9"
            />
          </div>
        </div>
        {data === null ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <p className="px-6 py-12 text-center text-body text-ink-muted">No hay clientes con esos filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-body-sm">
              <thead>
                <tr className="bg-surface-sunken">
                  {["Cliente", "Identificación", "Teléfono / correo", "Contactos", "Estado", "Registrado", ""].map(
                    (h) => (
                      <th key={h} scope="col" className="label-caps px-4 py-2.5 font-normal text-ink-muted">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c.id} className="border-t border-line align-top">
                    <td className="px-4 py-3">
                      <span className="block font-semibold">{c.name}</span>
                      {c.address && <span className="line-clamp-1 text-[12px] text-ink-muted">{c.address}</span>}
                    </td>
                    <td className="px-4 py-3 font-mono">{c.identification}</td>
                    <td className="px-4 py-3">
                      <span className="block">{c.phone ?? "—"}</span>
                      <span className="block text-[12px] text-ink-muted">{c.email ?? ""}</span>
                    </td>
                    <td className="px-4 py-3">
                      {c.contacts.length === 0 ? (
                        <span className="text-ink-muted">—</span>
                      ) : (
                        <span
                          title={c.contacts.map((p) => `${p.name}${p.position ? ` (${p.position})` : ""}`).join(", ")}
                        >
                          {c.contacts[0].name}
                          {c.contacts.length > 1 && <span className="text-ink-muted"> +{c.contacts.length - 1}</span>}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {c.active ? (
                        <StatusBadge tone="ok">Activo</StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral">Inactivo</StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap">{fmtDate(c.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/clientes/${c.id}`}
                        aria-label={canEdit ? `Editar ${c.name}` : `Ver ${c.name}`}
                        className="inline-flex size-9 items-center justify-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink"
                      >
                        <Pencil size={16} strokeWidth={1.75} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.total > PAGE && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-body-sm">
            <span className="text-ink-muted">
              Página {page} de {pages} · {data.total} clientes
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="rounded-md border border-line-strong px-3 py-1.5 disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= pages}
                onClick={() => setPage(page + 1)}
                className="rounded-md border border-line-strong px-3 py-1.5 disabled:opacity-50"
              >
                Siguiente
              </button>
            </span>
          </div>
        )}
      </Card>
    </>
  );
}
