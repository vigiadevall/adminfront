// Módulos del panel y sus submódulos (tarjetas del inicio). Para agregar uno nuevo,
// suma una entrada aquí y crea sus rutas en src/app/.

import { HSE_FEATURES } from "@/components/hse-showcase";
import { PROCURA_FEATURES } from "@/components/procura-showcase";
import {
  Boxes,
  Building2,
  HardHat,
  Warehouse,
  KeyRound,
  ListOrdered,
  Tags,
  Settings2,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { UserType } from "@/components/auth";

export type Submodule = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Tipos de usuario que lo ven (vacío = todos). */
  types?: UserType[];
};

export type Module = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  types?: UserType[];
  submodules: Submodule[];
  /** Vitrina visual en lugar de enlaces. Valor = cantidad que muestra la tarjeta. */
  showcase?: number;
  /** Qué vitrina abre la tarjeta. */
  vitrina?: "hse" | "procura";
};

export const MODULES: Module[] = [
  {
    id: "hse",
    title: "Módulo HSE",
    description: "Seguridad, salud y ambiente: todo lo que incluye, en una vitrina visual.",
    icon: HardHat,
    submodules: [],
    showcase: HSE_FEATURES.length,
    vitrina: "hse",
  },
  {
    id: "procura",
    title: "Módulo Procura",
    description: "Compras y almacén: aprobadores y montos de aprobación, para licenciar como el HSE.",
    icon: Warehouse,
    submodules: [],
    showcase: PROCURA_FEATURES.length,
    vitrina: "procura",
  },
  {
    id: "clientes",
    title: "Clientes",
    description: "Empresas que usan la plataforma: datos, contactos y estado.",
    icon: Building2,
    submodules: [
      {
        href: "/clientes",
        label: "Lista de clientes",
        description: "Busca, filtra por estado y edita los clientes.",
        icon: ListOrdered,
      },
      {
        href: "/clientes/nuevo",
        label: "Nuevo cliente",
        description: "Registra un cliente con sus contactos.",
        icon: UserPlus,
        types: ["admin", "power"],
      },
    ],
  },
  {
    id: "modulos",
    title: "Módulos",
    description: "Catálogo de módulos con su costo por plazo y licencias de los clientes.",
    icon: Boxes,
    submodules: [
      {
        href: "/modulos",
        label: "Catálogo y costos",
        description: "Módulos disponibles y su costo a 3 meses, 6 meses y 1 año.",
        icon: Tags,
      },
      {
        href: "/clientes",
        label: "Asignar a un cliente",
        description: "Abre el cliente y, en «Módulos contratados», asigna el módulo y su plazo.",
        icon: KeyRound,
        types: ["admin"],
      },
    ],
  },
  {
    id: "administracion",
    title: "Administración",
    description: "Usuarios que entran a este panel y sus perfiles.",
    icon: Settings2,
    types: ["admin"],
    submodules: [
      {
        href: "/usuarios",
        label: "Usuarios",
        description: "Alta, perfil (Admin, Power, Basic), foto y estado.",
        icon: Users,
      },
    ],
  },
];

/** Módulos y submódulos visibles para un tipo de usuario. */
export function modulesFor(type: UserType): Module[] {
  const can = (t?: UserType[]) => !t || t.length === 0 || t.includes(type);
  return MODULES.filter((m) => can(m.types))
    .map((m) => ({ ...m, submodules: m.submodules.filter((s) => can(s.types)) }))
    .filter((m) => m.submodules.length > 0 || m.showcase);
}
