import { Scale, UserCheck, Warehouse, type LucideIcon } from "lucide-react";
import { Isotipo } from "./brand";

// Vitrina del módulo Procura. Es informativa: la gestión se hace en Vigía.

export type ProcuraFeature = { icon: LucideIcon; title: string; text: string; tags: string[] };

export const PROCURA_FEATURES: ProcuraFeature[] = [
  {
    icon: UserCheck,
    title: "Aprobadores",
    text: "Quién puede aprobar, en qué departamentos y en qué nivel: inicial, básico, medio o alto.",
    tags: ["Por departamento", "Niveles"],
  },
  {
    icon: Scale,
    title: "Montos de aprobación",
    text: "Tres rangos enteros en orden: básico, medio y alto. Un monto cae en un solo tramo.",
    tags: ["Rangos", "Sin solapes"],
  },
];

export function ProcuraShowcase() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
      <div className="relative overflow-hidden bg-sidebar px-6 py-8 text-sidebar-ink sm:px-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-sidebar-hover px-3 py-1 text-[12px] font-semibold tracking-[0.08em] text-sidebar-muted uppercase">
          <Isotipo size={16} negative /> Módulo Procura
        </span>
        <h2 className="mt-4 max-w-2xl font-display text-[32px] leading-9 font-bold tracking-tight">
          Compras y almacén con <span className="text-[#3FC79A]">quién aprueba</span> y hasta qué monto.
        </h2>
        <p className="mt-3 max-w-xl text-body text-sidebar-muted">
          Se licencia como el módulo HSE. En Vigía, el administrador lo activa con el token y configura aprobadores y
          montos.
        </p>
        <Warehouse className="absolute -right-4 -bottom-6 size-32 text-sidebar-hover" strokeWidth={1} aria-hidden />
      </div>
      <ul className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
        {PROCURA_FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <li key={f.title} className="flex flex-col rounded-lg border border-line p-5">
              <span className="inline-flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand-text">
                <Icon size={22} strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 font-display text-heading-3 font-bold">{f.title}</h3>
              <p className="mt-1 flex-1 text-body-sm text-ink-muted">{f.text}</p>
              <span className="mt-4 flex flex-wrap gap-1.5">
                {f.tags.map((t) => (
                  <span key={t} className="rounded-full bg-surface-sunken px-2.5 py-0.5 text-[12px] font-medium text-ink-muted">
                    {t}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
