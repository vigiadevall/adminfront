"use client";

import { Boxes, Building2, LayoutDashboard, LogIn, LogOut, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { initialsOf, useAuth, userTypeLabel } from "./auth";
import { Logo } from "./brand";
import { cx } from "./ui";

/** Avatar: foto o iniciales. */
export function Avatar({ photo, name, size = 32 }: { photo?: string | null; name: string; size?: number }) {
  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element -- data URI guardado en la base
    <img
      src={photo}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-text"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initialsOf(name)}
    </span>
  );
}

/** Barra superior del panel: marca, navegación y sesión. */
export function Shell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, openLogin } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const nav = [
    { href: "/", label: "Inicio", icon: LayoutDashboard, show: true },
    { href: "/clientes", label: "Clientes", icon: Building2, show: true },
    { href: "/modulos", label: "Módulos", icon: Boxes, show: true },
    { href: "/usuarios", label: "Usuarios", icon: Users, show: user?.user_type === "admin" },
  ].filter((n) => n.show && user);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface-raised">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2" aria-label="Vigía Admin, inicio">
            <Logo size="sm" />
            <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] text-brand-text uppercase">
              Admin
            </span>
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-1 max-sm:hidden">
            {nav.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "inline-flex h-9 items-center gap-2 rounded-md px-3 text-body-sm font-medium",
                    active ? "bg-brand-soft text-brand-text" : "text-ink-muted hover:bg-surface-sunken hover:text-ink",
                  )}
                >
                  <Icon size={16} strokeWidth={1.75} />
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {loading ? null : user ? (
              <>
                <span className="flex items-center gap-2">
                  <Avatar photo={user.photo} name={user.full_name} />
                  <span className="hidden text-right leading-4 sm:block">
                    <span className="block text-body-sm font-semibold">{user.full_name}</span>
                    <span className="text-[12px] text-ink-muted">{userTypeLabel(user.user_type)}</span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    router.replace("/");
                  }}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                  className="inline-flex size-9 items-center justify-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink"
                >
                  <LogOut size={18} strokeWidth={1.75} />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className="inline-flex min-h-9 items-center gap-2 rounded-md bg-brand px-4 text-body-sm font-semibold text-on-brand hover:bg-brand-deep"
              >
                <LogIn size={16} strokeWidth={2} />
                Iniciar sesión
              </button>
            )}
          </div>
        </div>
        {nav.length > 1 && (
          <nav aria-label="Principal" className="flex gap-1 border-t border-line px-4 py-1.5 sm:hidden">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="rounded-md px-3 py-1.5 text-body-sm font-medium text-ink-muted"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
