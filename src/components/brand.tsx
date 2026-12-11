// Isotipo y logotipo de Vigía: chequeo (dos brazos) + punto ámbar de observación.
// Los colores salen de los tokens, así el negativo se resuelve solo en el tema oscuro.

type IsotipoProps = { size?: number; className?: string; negative?: boolean; mono?: boolean };

export function Isotipo({ size = 32, className, negative, mono }: IsotipoProps) {
  const deep = mono ? "currentColor" : negative ? "#2A9A76" : "var(--brand-deep)";
  const main = mono ? "currentColor" : negative ? "#3FC79A" : "var(--brand)";
  const dot = mono ? "currentColor" : "var(--signal)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <polygon points="4,35 14,25 30,41 30,59" fill={deep} />
      <polygon points="30,41 52,13 62,22 30,59" fill={main} />
      <circle cx="17" cy="13" r="6.5" fill={dot} />
    </svg>
  );
}

type LogoProps = { className?: string; negative?: boolean; size?: "sm" | "md" | "lg" };

const SIZES = {
  sm: { icon: 24, text: "text-[20px]" },
  md: { icon: 30, text: "text-[26px]" },
  lg: { icon: 44, text: "text-[38px]" },
};

export function Logo({ className = "", negative, size = "md" }: LogoProps) {
  const s = SIZES[size];
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label="Vigía" role="img">
      <Isotipo size={s.icon} negative={negative} />
      <Logotipo className={`${s.text} ${negative ? "text-[#EEF2EE]" : "text-ink"}`} />
    </span>
  );
}

/** Solo el nombre. La tilde de la Í es un paralelogramo ámbar. */
export function Logotipo({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`font-display font-extrabold leading-none tracking-[0.08em] ${className}`}>
      VIG
      <span className="relative inline-block">
        I
        <span
          className="absolute left-1/2 top-[-0.32em] h-[0.16em] w-[0.42em] bg-signal"
          style={{ transform: "translateX(-30%) skewX(-35deg)" }}
        />
      </span>
      A
    </span>
  );
}
