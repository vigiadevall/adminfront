"use client";

import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { Isotipo } from "./brand";
import { Alert, Button, Field, Input, Modal, cx } from "./ui";

const LENGTH = 6;

/**
 * Código de 6 dígitos en casillas: avanza solo al escribir, retrocede con Borrar,
 * acepta pegar el código completo y se puede mover con las flechas.
 */
export function CodeBoxes({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete: (v: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? "");

  // Al mostrarse: foco en la primera casilla libre.
  useEffect(() => {
    refs.current[Math.min(value.length, LENGTH - 1)]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, []);

  const setAt = (i: number, d: string) => {
    const next = (value.slice(0, i) + d + value.slice(i + 1)).slice(0, LENGTH);
    onChange(next);
    return next;
  };

  const fill = (raw: string, from: number) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;
    const next = (value.slice(0, from) + clean).slice(0, LENGTH);
    onChange(next);
    refs.current[Math.min(next.length, LENGTH - 1)]?.focus();
    if (next.length === LENGTH) onComplete(next);
  };

  return (
    <div className="flex justify-between gap-2" role="group" aria-label="Código de 6 dígitos">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={LENGTH}
          aria-label={`Dígito ${i + 1} de ${LENGTH}`}
          aria-invalid={invalid || undefined}
          onFocus={(e) => {
            // Los dígitos se escriben en orden: no se salta a una casilla más allá de la siguiente libre.
            if (i > value.length) return refs.current[value.length]?.focus();
            e.currentTarget.select();
          }}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "");
            if (raw.length > 1) return fill(raw, i); // autocompletar o pegar en una casilla
            if (!raw) return;
            const next = setAt(i, raw);
            if (i < LENGTH - 1) refs.current[i + 1]?.focus();
            if (next.length === LENGTH) onComplete(next);
          }}
          onPaste={(e) => {
            e.preventDefault();
            fill(e.clipboardData.getData("text"), i);
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              if (digits[i]) onChange(value.slice(0, i) + value.slice(i + 1));
              else if (i > 0) {
                onChange(value.slice(0, i - 1) + value.slice(i));
                refs.current[i - 1]?.focus();
              }
            } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            else if (e.key === "ArrowRight" && i < LENGTH - 1) refs.current[i + 1]?.focus();
          }}
          className={cx(
            "h-14 w-full min-w-0 rounded-md border bg-surface-raised text-center font-mono text-[26px] font-semibold text-ink",
            "transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 disabled:opacity-60",
            invalid ? "border-status-critical" : d ? "border-brand" : "border-line-strong",
          )}
        />
      ))}
    </div>
  );
}

/** Acceso en modal: alias o correo → código de 6 dígitos enviado por email (vence en 15 min). */
export function LoginModal({
  open,
  onClose,
  onLoggedIn,
}: {
  open: boolean;
  onClose: () => void;
  onLoggedIn: () => void;
}) {
  const [step, setStep] = useState<"login" | "code">("login");
  const [login, setLogin] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const loginRef = useRef<HTMLFormElement>(null);

  // El diálogo enfoca la X al abrirse: el foco va al campo de alias o correo.
  useEffect(() => {
    if (!open || step !== "login") return;
    const t = setTimeout(() => loginRef.current?.querySelector("input")?.focus(), 30);
    return () => clearTimeout(t);
  }, [open, step]);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const close = () => {
    onClose();
    // Al reabrir empieza de cero.
    setStep("login");
    setCode("");
    setError(null);
    setNotice(null);
  };

  const requestCode = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ message: string }>("/auth/request-code", { method: "POST", body: { login } });
      setNotice(r.message);
      setStep("code");
      setCode("");
      setWait(60);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (value = code) => {
    if (value.length !== LENGTH || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api("/auth/verify", { method: "POST", body: { login, code: value } });
      onLoggedIn();
      close();
    } catch (e) {
      setError(errorMessage(e));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={step === "login" ? "Iniciar sesión" : "Escribe tu código"}
      description={
        step === "login"
          ? "Te enviaremos un código de 6 dígitos a tu correo."
          : `Revisa el correo de ${login} (y la carpeta de spam). El código vence en 15 minutos.`
      }
    >
      <div className="flex flex-col gap-5">
        <span className="inline-flex items-center gap-3">
          <Isotipo size={36} />
          <span className="inline-flex size-9 items-center justify-center rounded-md bg-brand-soft text-brand-text">
            {step === "login" ? <Mail size={18} strokeWidth={1.75} /> : <KeyRound size={18} strokeWidth={1.75} />}
          </span>
        </span>
        {error && <Alert>{error}</Alert>}
        {notice && step === "code" && !error && <Alert tone="ok">{notice}</Alert>}

        {step === "login" ? (
          <form
            ref={loginRef}
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void requestCode();
            }}
          >
            <Field label="Alias o correo" required>
              {(id, d) => (
                <Input
                  id={id}
                  aria-describedby={d}
                  required
                  autoComplete="username"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="tu.alias o tu@empresa.com"
                />
              )}
            </Field>
            <Button type="submit" loading={busy} block disabled={!login.trim()}>
              Enviar código
            </Button>
          </form>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void verify();
            }}
          >
            <CodeBoxes
              value={code}
              onChange={(v) => {
                setCode(v);
                if (error) setError(null);
              }}
              onComplete={(v) => void verify(v)}
              disabled={busy}
              invalid={!!error}
            />
            <Button type="submit" loading={busy} block disabled={code.length !== LENGTH}>
              Entrar
            </Button>
            <div className="flex items-center justify-between text-body-sm">
              <button
                type="button"
                onClick={() => {
                  setStep("login");
                  setError(null);
                }}
                className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline"
              >
                <ArrowLeft size={14} strokeWidth={2} /> Cambiar usuario
              </button>
              <button
                type="button"
                disabled={wait > 0 || busy}
                onClick={() => void requestCode()}
                className="font-semibold text-brand-text hover:underline disabled:cursor-not-allowed disabled:text-ink-muted disabled:no-underline"
              >
                {wait > 0 ? `Reenviar en ${wait} s` : "Reenviar código"}
              </button>
            </div>
          </form>
        )}
        <p className="text-center text-[12px] text-ink-muted">La sesión dura 5 días en este equipo.</p>
      </div>
    </Modal>
  );
}
