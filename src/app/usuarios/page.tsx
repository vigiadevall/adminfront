"use client";

import { ImagePlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { USER_TYPES, useAuth, userTypeLabel, type UserType } from "@/components/auth";
import { Avatar, Shell } from "@/components/shell";
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Spinner,
  StatusBadge,
  Switch,
} from "@/components/ui";
import { api, errorMessage, type ListResponse } from "@/lib/api";

type User = {
  id: string;
  full_name: string;
  alias: string;
  email: string;
  user_type: UserType;
  photo: string | null;
  active: boolean;
  created_at: string;
  last_login_at: string | null;
};

type Form = { full_name: string; alias: string; email: string; user_type: UserType; active: boolean; photo: string };

const EMPTY: Form = { full_name: "", alias: "", email: "", user_type: "basic", active: true, photo: "" };

const fmtDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)) : "—";

/** Reduce la imagen elegida a 256 px (WebP) y la devuelve como data URI. */
async function toPhoto(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const side = 256;
  const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL("image/webp", 0.85);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.85);
}

export default function UsuariosPage() {
  const { user, loading } = useAuth();
  return (
    <Shell>
      {loading ? (
        <Spinner />
      ) : user?.user_type !== "admin" ? (
        <Alert tone="warn">Esta sección es solo para usuarios Admin.</Alert>
      ) : (
        <Usuarios meId={user.id} />
      )}
    </Shell>
  );
}

function Usuarios({ meId }: { meId: string }) {
  const [q, setQ] = useState("");
  const [data, setData] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<User | "new" | null>(null);

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    api<ListResponse<User>>(`/users?${params}`)
      .then((d) => {
        setData(d.items);
        setError(null);
      })
      .catch((e) => setError(errorMessage(e)));
  }, [q]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <>
      <PageHeader
        eyebrow="Administración"
        title="Usuarios"
        description="Quienes pueden entrar al panel. Entran con su alias o correo y un código enviado por email."
        actions={
          <Button icon={Plus} onClick={() => setEditing("new")}>
            Nuevo usuario
          </Button>
        }
      />
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <Card>
        <div className="border-b border-line p-3">
          <div className="relative max-w-sm">
            <Search
              size={16}
              strokeWidth={1.75}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
            />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nombre, alias o correo"
              aria-label="Buscar"
              className="pl-9"
            />
          </div>
        </div>
        {data === null ? (
          <Spinner />
        ) : data.length === 0 ? (
          <p className="px-6 py-12 text-center text-body text-ink-muted">No hay usuarios con esa búsqueda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-body-sm">
              <thead>
                <tr className="bg-surface-sunken">
                  {["Usuario", "Alias", "Tipo", "Estado", "Creado", "Último acceso", ""].map((h) => (
                    <th key={h} scope="col" className="label-caps px-4 py-2.5 font-normal text-ink-muted">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="border-t border-line">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <Avatar photo={u.photo} name={u.full_name} size={34} />
                        <span className="min-w-0">
                          <span className="block font-semibold">{u.full_name}</span>
                          <span className="block text-[12px] text-ink-muted">{u.email}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">@{u.alias}</td>
                    <td className="px-4 py-3">{userTypeLabel(u.user_type)}</td>
                    <td className="px-4 py-3">
                      {u.active ? (
                        <StatusBadge tone="ok">Activo</StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral">Inactivo</StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap">{fmtDate(u.created_at)}</td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap">{fmtDate(u.last_login_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(u)}
                        aria-label={`Editar ${u.full_name}`}
                        className="inline-flex size-9 items-center justify-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink"
                      >
                        <Pencil size={16} strokeWidth={1.75} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {editing && (
        <UserModal
          user={editing === "new" ? null : editing}
          isMe={editing !== "new" && editing.id === meId}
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

function UserModal({
  user,
  isMe,
  onClose,
  onSaved,
}: {
  user: User | null;
  isMe: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Form>(() =>
    user
      ? {
          full_name: user.full_name,
          alias: user.alias,
          email: user.email,
          user_type: user.user_type,
          active: user.active,
          photo: user.photo ?? "",
        }
      : EMPTY,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return setError("La imagen debe ser PNG, JPEG o WebP.");
    try {
      set("photo", await toPhoto(file));
      setError(null);
    } catch {
      setError("No se pudo leer la imagen.");
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api(user ? `/users/${user.id}` : "/users", { method: user ? "PUT" : "POST", body: form });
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
      title={user ? "Editar usuario" : "Nuevo usuario"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="user-form" loading={saving}>
            Guardar
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={save} className="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <div className="flex items-center gap-4">
          <Avatar photo={form.photo || null} name={form.full_name || "?"} size={64} />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={ImagePlus} onClick={() => fileRef.current?.click()}>
              {form.photo ? "Cambiar imagen" : "Cargar imagen"}
            </Button>
            {form.photo && (
              <Button variant="secondary" icon={Trash2} onClick={() => set("photo", "")}>
                Quitar
              </Button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </div>
        <Field label="Nombre completo" required>
          {(id, d) => (
            <Input
              id={id}
              aria-describedby={d}
              required
              maxLength={160}
              value={form.full_name}
              onChange={(e) => set("full_name", e.target.value)}
            />
          )}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Alias" required help="3 a 40 caracteres, sin espacios.">
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                required
                pattern="[A-Za-z0-9._\-]{3,40}"
                value={form.alias}
                onChange={(e) => set("alias", e.target.value)}
              />
            )}
          </Field>
          <Field label="Correo" required>
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                type="email"
                required
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
            )}
          </Field>
        </div>
        <Field label="Tipo de usuario" required help={USER_TYPES.find((t) => t.value === form.user_type)?.hint}>
          {(id, d) => (
            <Select
              id={id}
              aria-describedby={d}
              value={form.user_type}
              disabled={isMe}
              onChange={(e) => set("user_type", e.target.value as UserType)}
            >
              {USER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {!isMe && (
          <Switch checked={form.active} onChange={(v) => set("active", v)} label="Activo (puede entrar al panel)" />
        )}
      </form>
    </Modal>
  );
}
