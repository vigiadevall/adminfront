"use client";

import { CircleCheck, CircleMinus, LoaderCircle, OctagonX, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// ---------- Button ----------

type ButtonVariant = "primary" | "secondary" | "ghost" | "signal" | "danger";

const BTN: Record<ButtonVariant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-deep",
  secondary: "bg-surface-raised text-ink border border-line-strong hover:bg-surface-sunken",
  ghost: "text-brand-text hover:bg-brand-soft",
  signal: "bg-signal text-on-signal hover:brightness-95",
  danger: "bg-status-critical text-white hover:brightness-95",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: LucideIcon;
  loading?: boolean;
  block?: boolean;
};

export function Button({
  variant = "primary",
  icon: Icon,
  loading,
  block,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-body font-semibold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-60 max-sm:min-h-11",
        BTN[variant],
        block && "w-full",
        className,
      )}
      {...rest}
    >
      {loading ? (
        <LoaderCircle size={18} strokeWidth={1.75} className="animate-spin" />
      ) : (
        Icon && <Icon size={18} strokeWidth={1.75} />
      )}
      {children}
    </button>
  );
}

export function IconButton({
  icon: Icon,
  label,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex size-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink max-sm:size-11",
        className,
      )}
      {...rest}
    >
      <Icon size={18} strokeWidth={1.75} />
    </button>
  );
}

// ---------- Field ----------

type FieldProps = {
  label: string;
  help?: string;
  error?: string | null;
  required?: boolean;
  children: (id: string, describedBy: string | undefined) => React.ReactNode;
  className?: string;
};

export function Field({ label, help, error, required, children, className }: FieldProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const errId = `${id}-err`;
  const describedBy = [help && helpId, error && errId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <label htmlFor={id} className="text-body font-semibold text-ink">
        {label}
        {required && <span className="text-ink-muted"> *</span>}
      </label>
      {children(id, describedBy)}
      {help && !error && (
        <p id={helpId} className="text-body-sm text-ink-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={errId} className="flex items-center gap-1 text-body-sm font-medium text-status-critical">
          <OctagonX size={14} strokeWidth={1.75} /> {error}
        </p>
      )}
    </div>
  );
}

const control =
  "w-full rounded-md border border-line-strong bg-surface-raised px-3 text-body text-ink placeholder:text-ink-muted/70 disabled:bg-surface-sunken disabled:text-ink-muted aria-[invalid=true]:border-status-critical";

export function Input({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(control, "h-10 max-sm:h-11", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(control, "min-h-20 py-2", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(control, "h-10 max-sm:h-11", className)} {...rest}>
      {children}
    </select>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id?: string;
}) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-3 text-body text-ink">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked ? "border-brand bg-brand" : "border-line-strong bg-surface-sunken",
        )}
      >
        <span
          className={cx(
            "absolute top-0.5 size-[18px] rounded-full bg-surface-raised shadow-1 transition-all",
            checked ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
      {label}
    </label>
  );
}

// ---------- StatusBadge ----------

export type Tone = "ok" | "warn" | "critical" | "neutral" | "brand";

const TONES: Record<Tone, { cls: string; icon: LucideIcon }> = {
  ok: { cls: "bg-status-ok-soft text-status-ok", icon: CircleCheck },
  warn: { cls: "bg-status-warn-soft text-status-warn", icon: TriangleAlert },
  critical: { cls: "bg-status-critical-soft text-status-critical", icon: OctagonX },
  neutral: { cls: "bg-surface-sunken text-ink-muted", icon: CircleMinus },
  brand: { cls: "bg-brand-soft text-brand-text", icon: CircleCheck },
};

export function StatusBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const { cls, icon: Icon } = TONES[tone];
  return (
    <span className={cx("label-caps inline-flex items-center gap-1 rounded-sm px-2 py-1 whitespace-nowrap", cls)}>
      <Icon size={13} strokeWidth={2} /> {children}
    </span>
  );
}

// ---------- Card / Page ----------

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cx("rounded-lg border border-line bg-surface-raised", className)}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="label-caps mb-1 text-ink-muted">{eyebrow}</p>}
        <h1 className="font-display text-heading-1 font-bold tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-body text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Alert({ tone = "critical", children }: { tone?: Tone; children: React.ReactNode }) {
  const { cls, icon: Icon } = TONES[tone];
  return (
    <div role="alert" className={cx("flex items-start gap-2 rounded-md px-3 py-2 text-body", cls)}>
      <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function Spinner({ label = "Cargando" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-body text-ink-muted" role="status">
      <LoaderCircle size={20} strokeWidth={1.75} className="animate-spin" /> {label}
    </div>
  );
}

// ---------- Modal ----------

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  wide,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // Si la ruta se oculta (Activity) con el diálogo abierto, ciérralo.
  useEffect(() => {
    const d = ref.current;
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={cx(
        "m-auto w-[calc(100%-32px)] rounded-lg border border-line bg-surface-raised p-0 text-ink shadow-2 backdrop:bg-[#0D1B17]/50",
        wide ? "max-w-3xl" : "max-w-xl",
      )}
    >
      {open && (
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 className="font-display text-heading-2 font-semibold">{title}</h2>
              {description && <p className="mt-1 text-body-sm text-ink-muted">{description}</p>}
            </div>
            <IconButton icon={X} label="Cerrar" onClick={onClose} />
          </div>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
          {footer && (
            <div className="flex flex-col-reverse gap-2 border-t border-line px-6 py-4 sm:flex-row sm:justify-end">
              {footer}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

export { cx };
