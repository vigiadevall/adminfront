"use client";

import { Building2, LogIn, MailCheck, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/auth";
import { ModuleHome } from "@/components/module-home";
import { Shell } from "@/components/shell";
import { Card, Spinner } from "@/components/ui";

// Inicio: con sesión, el resumen del módulo HSE; sin sesión, la presentación y el acceso.
export default function Home() {
  const { user, loading, openLogin } = useAuth();
  return (
    <Shell>
      {loading ? (
        <Spinner label="Cargando" />
      ) : user ? (
        <ModuleHome user={user} />
      ) : (
        <section className="grid items-center gap-10 py-6 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="label-caps text-brand-text">Vigía · Administración</p>
            <h1 className="mt-2 font-display text-[40px] leading-[46px] font-bold">
              Lo que se observa, <span className="text-brand">se mejora.</span>
            </h1>
            <p className="mt-4 max-w-xl text-body text-ink-muted">
              Panel de administración de la plataforma Vigía: clientes, sus contactos y los usuarios que administran el
              panel, organizados por módulos.
            </p>
            <button
              type="button"
              onClick={openLogin}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-brand px-5 text-body font-semibold text-on-brand hover:bg-brand-deep"
            >
              <LogIn size={18} strokeWidth={2} />
              Iniciar sesión
            </button>
          </div>
          <div className="grid gap-3">
            {[
              {
                icon: Building2,
                t: "Clientes",
                d: "Registra empresas con sus contactos y controla su estado.",
              },
              {
                icon: MailCheck,
                t: "Acceso con código",
                d: "Entras con tu alias o correo y un código de 6 dígitos que llega a tu email.",
              },
              {
                icon: ShieldCheck,
                t: "Usuarios por perfil",
                d: "Admin, Power y Basic: cada uno ve lo que le corresponde.",
              },
            ].map(({ icon: Icon, t, d }) => (
              <Card key={t} className="flex items-start gap-4 p-5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-text">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="text-body-sm text-ink-muted">{d}</span>
                </span>
              </Card>
            ))}
          </div>
        </section>
      )}
    </Shell>
  );
}
