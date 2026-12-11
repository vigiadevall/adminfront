import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  ClipboardCheck,
  FileDown,
  FileSearch,
  GraduationCap,
  LayoutTemplate,
  ListChecks,
  MapPin,
  PenLine,
  PieChart,
  ScrollText,
  Siren,
  type LucideIcon,
} from "lucide-react";
import { Isotipo } from "./brand";

// Vitrina del módulo HSE (estilo presentación comercial): qué hace el módulo, cómo fluye
// el trabajo y cada una de sus funciones. Es informativa: el módulo se usa en Vigía.

export type HseFeature = { icon: LucideIcon; title: string; text: string; tags: string[] };

export const HSE_FEATURES: HseFeature[] = [
  {
    icon: Siren,
    title: "Reporte de incidentes",
    text: "Actos y condiciones inseguras, casi incidentes y pérdidas con su matriz de riesgo (probabilidad × severidad) y evidencias.",
    tags: ["Matriz de riesgo", "Fotos y PDF"],
  },
  {
    icon: ListChecks,
    title: "Acciones y seguimiento",
    text: "Cada hallazgo genera acciones con responsable, fecha límite, comentarios, transferencias e historial.",
    tags: ["Responsables", "Vencimientos"],
  },
  {
    icon: FileSearch,
    title: "Auditorías",
    text: "Planifica y registra auditorías internas o externas con líder auditor, involucrados, soporte obligatorio y acciones.",
    tags: ["Líder auditor", "Departamento auditado"],
  },
  {
    icon: ClipboardCheck,
    title: "Inspecciones",
    text: "Inspecciones por sede y departamento, con prioridad, fecha límite y acciones correctivas.",
    tags: ["Prioridad", "Por sede"],
  },
  {
    icon: ScrollText,
    title: "Permisos de trabajo",
    text: "En frío o caliente y en espacios confinados: formulario completo o carga del documento, con número correlativo.",
    tags: ["Frío / caliente", "Espacios confinados"],
  },
  {
    icon: PenLine,
    title: "Firmas electrónicas",
    text: "Emisor, receptor y ejecutor firman desde su usuario; el cierre y la cancelación se confirman con firma y quedan trazados.",
    tags: ["Huella SHA-256", "Cierre por firmas"],
  },
  {
    icon: LayoutTemplate,
    title: "Formatos dinámicos",
    text: "Arma tus propios formatos con elementos y campos (texto, fecha, hora, número, sí/no) y ordénalos arrastrando.",
    tags: ["Sin programar", "Arrastrar y soltar"],
  },
  {
    icon: FileDown,
    title: "PDF con tu marca",
    text: "Cada permiso se descarga en PDF con el logo de la organización y su número, listo para imprimir o archivar.",
    tags: ["Logo", "Número correlativo"],
  },
  {
    icon: GraduationCap,
    title: "Cursos y certificados",
    text: "Registra cursos dictados, participantes y certificados con su vigencia: válidos, por expirar y expirados.",
    tags: ["Vigencias", "Historial"],
  },
  {
    icon: BadgeCheck,
    title: "Plan de cursos",
    text: "Asigna los cursos que cada colaborador debe tener y mide el cumplimiento por persona y departamento.",
    tags: ["% de cumplimiento", "Por colaborador"],
  },
  {
    icon: BellRing,
    title: "Alertas automáticas",
    text: "Avisos por correo y en la campana: certificados por vencer, firmas pendientes, cierres a 30 min y acciones sin movimiento.",
    tags: ["Correo", "Semanal"],
  },
  {
    icon: PieChart,
    title: "Indicadores y pirámide",
    text: "Panel con estados, tipos de reporte, nivel de riesgo y pirámide de seguridad; reportes por departamento y locación.",
    tags: ["Pirámide de riesgo", "Por departamento"],
  },
];

const FLOW = [
  { step: "Observa", text: "Reporta en campo" },
  { step: "Asigna", text: "Acciones con responsable" },
  { step: "Controla", text: "Permisos y firmas" },
  { step: "Mide", text: "Indicadores y alertas" },
];

const HIGHLIGHTS = [
  { value: `${HSE_FEATURES.length}`, label: "funciones" },
  { value: "2", label: "tipos de permiso" },
  { value: "24/7", label: "alertas automáticas" },
];

export function HseShowcase() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
      {/* Portada */}
      <div className="relative grid gap-8 overflow-hidden bg-sidebar px-6 py-8 text-sidebar-ink sm:px-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-sidebar-hover px-3 py-1 text-[12px] font-semibold tracking-[0.08em] text-sidebar-muted uppercase">
            <Isotipo size={16} negative /> Módulo HSE
          </span>
          <h2 className="mt-4 font-display text-[34px] leading-[40px] font-bold tracking-tight sm:text-[40px] sm:leading-[46px]">
            Seguridad, salud y ambiente <span className="text-[#3FC79A]">bajo control</span>, desde el campo.
          </h2>
          <p className="mt-4 max-w-xl text-body-lg text-sidebar-muted">
            Lo que se observa, se mejora: reportes, acciones, permisos de trabajo, cursos e indicadores en un mismo
            lugar, con trazabilidad para ISO 45001, 14001 y 9001.
          </p>
          <dl className="mt-6 flex flex-wrap gap-6">
            {HIGHLIGHTS.map((h) => (
              <div key={h.label}>
                <dt className="sr-only">{h.label}</dt>
                <dd className="font-display text-[32px] leading-9 font-bold">{h.value}</dd>
                <dd className="text-body-sm text-sidebar-muted">{h.label}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* Flujo de trabajo */}
        <ol className="grid gap-3" aria-label="Cómo funciona">
          {FLOW.map((f, i) => (
            <li key={f.step} className="flex items-center gap-4 rounded-lg bg-sidebar-hover px-4 py-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand font-display font-bold text-on-brand">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{f.step}</span>
                <span className="text-body-sm text-sidebar-muted">{f.text}</span>
              </span>
              {i < FLOW.length - 1 && (
                <ArrowRight size={16} strokeWidth={1.75} className="text-[#3FC79A]" aria-hidden />
              )}
              {i === FLOW.length - 1 && <span aria-hidden className="size-3 rounded-full bg-signal" />}
            </li>
          ))}
        </ol>
        {/* Retícula de puntos de la marca */}
        <div aria-hidden className="pointer-events-none absolute -right-6 -bottom-6 grid grid-cols-8 gap-3 opacity-40">
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              className={i % 7 === 2 ? "size-2 rounded-full bg-signal" : "size-1 rounded-full bg-[#3FC79A]"}
            />
          ))}
        </div>
      </div>

      {/* Funciones */}
      <div className="p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="label-caps text-brand-text">Todo lo que incluye</p>
            <h3 className="font-display text-heading-2 font-bold">Funciones del módulo</h3>
          </div>
          <p className="flex items-center gap-1.5 text-body-sm text-ink-muted">
            <MapPin size={14} strokeWidth={1.75} /> Por sede, departamento y locación
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {HSE_FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <li
                key={f.title}
                className="group flex animate-[fadeUp_260ms_ease-out_both] flex-col rounded-lg border border-line p-5 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-1 motion-reduce:animate-none"
                style={{ animationDelay: `${i * 35}ms` }}
              >
                <span className="inline-flex size-11 items-center justify-center rounded-lg bg-brand-soft text-brand-text transition-colors group-hover:bg-brand group-hover:text-on-brand">
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <h4 className="mt-4 font-display text-heading-3 font-bold">{f.title}</h4>
                <p className="mt-1 flex-1 text-body-sm text-ink-muted">{f.text}</p>
                <span className="mt-4 flex flex-wrap gap-1.5">
                  {f.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-surface-sunken px-2.5 py-0.5 text-[12px] font-medium text-ink-muted"
                    >
                      {t}
                    </span>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
