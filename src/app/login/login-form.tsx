"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/site/button";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo iniciar sesión");
      router.replace(next && next.startsWith("/panel") ? next : data.rol === "admin" ? "/panel/dashboard" : "/panel/pos");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  const errId = "login-error";
  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-6">
      <div>
        <label htmlFor="email" className="block font-display text-label font-bold uppercase tracking-wide">Correo</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="username" spellCheck={false} required aria-invalid={error ? true : undefined} aria-describedby={`email-help${error ? ` ${errId}` : ""}`} className="field-line" />
        <p id="email-help" className="mt-1 text-sm text-fg-muted">El correo con el que te dieron acceso.</p>
      </div>
      <div>
        <label htmlFor="password" className="block font-display text-label font-bold uppercase tracking-wide">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={error ? true : undefined} aria-describedby={`password-help${error ? ` ${errId}` : ""}`} className="field-line" />
        <p id="password-help" className="mt-1 text-sm text-fg-muted">Distingue mayúsculas y minúsculas.</p>
      </div>
      <p id={errId} role="alert" className="min-h-5 text-sm font-semibold text-red">{error}</p>
      <Button type="submit" loading={loading} className="w-full">{loading ? "Ingresando" : "Ingresar al panel"}</Button>
      <details className="rounded-xl bg-surface-2 p-3 text-[13px] text-fg-muted">
        <summary className="cursor-pointer font-semibold">Credenciales de demostración</summary>
        <p className="mt-2">Admin: admin@rosinelda.ec · Rosinelda2026!</p>
        <p>Cajero: cajero@rosinelda.ec · Cajero2026!</p>
      </details>
    </form>
  );
}
