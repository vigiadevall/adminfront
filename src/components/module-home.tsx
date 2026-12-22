"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { modulesFor } from "@/lib/modules";
import type { SessionUser } from "./auth";
import { HseShowcase } from "./hse-showcase";
import { ProcuraShowcase } from "./procura-showcase";
import { cx } from "./ui";

/**
 * Inicio con sesión: una tarjeta por módulo; al pulsarla se despliegan sus submódulos
 * (enlaces) debajo de la fila de tarjetas.
 */
export function ModuleHome({ user }: { user: SessionUser }) {
  const modules = modulesFor(user.user_type);
  const [openId, setOpenId] = useState<string | null>(modules.length === 1 ? modules[0].id : null);
  const open = modules.find((m) => m.id === openId) ?? null;

  return (
    <section aria-labelledby="home-title">
      <p className="label-caps text-ink-muted">Panel de administración</p>
      <h1 id="home-title" className="mt-1 font-display text-[28px] leading-9 font-bold">
        Hola, {user.full_name.split(" ")[0]}
      </h1>
      <p className="mt-1 text-body text-ink-muted">Elige un módulo para ver sus opciones.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((m) => {
          const Icon = m.icon;
          const active = m.id === openId;
          return (
            <button
              key={m.id}
              type="button"
              aria-expanded={active}
              aria-controls={`mod-${m.id}`}
              onClick={() => setOpenId(active ? null : m.id)}
              className={cx(
                "group flex items-start gap-4 rounded-lg border bg-surface-raised p-5 text-left transition",
                active
                  ? "border-brand ring-1 ring-brand"
                  : "border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-1",
              )}
            >
              <span
                className={cx(
                  "inline-flex size-12 shrink-0 items-center justify-center rounded-lg transition-colors",
                  active ? "bg-brand text-on-brand" : "bg-brand-soft text-brand-text",
                )}
              >
                <Icon size={24} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-display text-heading-3 font-bold">{m.title}</span>
                  <span className="rounded-full bg-surface-sunken px-2 font-mono text-[12px] text-ink-muted">
                    {m.showcase ?? m.submodules.length}
                  </span>
                </span>
                <span className="mt-1 block text-body-sm text-ink-muted">{m.description}</span>
              </span>
              <ChevronDown
                size={18}
                strokeWidth={1.75}
                className={cx("mt-1 shrink-0 text-ink-muted transition-transform", active && "rotate-180")}
              />
            </button>
          );
        })}
      </div>

      {open?.vitrina === "hse" && (
        <div id={`mod-${open.id}`} className="mt-4 animate-[fadeUp_200ms_ease-out] motion-reduce:animate-none">
          <HseShowcase />
        </div>
      )}
      {open?.vitrina === "procura" && (
        <div id={`mod-${open.id}`} className="mt-4 animate-[fadeUp_200ms_ease-out] motion-reduce:animate-none">
          <ProcuraShowcase />
        </div>
      )}
      {open && !open.vitrina && (
        <div
          id={`mod-${open.id}`}
          className="mt-4 animate-[fadeUp_200ms_ease-out] rounded-lg border border-line bg-surface-raised p-2 motion-reduce:animate-none"
        >
          <p className="label-caps px-3 pt-2 pb-1 text-ink-muted">{open.title}</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {open.submodules.map((s) => {
              const Icon = s.icon;
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className="group flex items-center gap-3 rounded-md px-3 py-3 hover:bg-surface-sunken"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-brand-text group-hover:bg-brand-soft">
                      <Icon size={18} strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{s.label}</span>
                      <span className="block text-body-sm text-ink-muted">{s.description}</span>
                    </span>
                    <ChevronRight size={16} strokeWidth={1.75} className="text-ink-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
