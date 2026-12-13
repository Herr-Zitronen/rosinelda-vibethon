"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";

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

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-[15px] font-semibold">Correo</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="username" spellCheck={false} required className="h-12 w-full rounded-xl border border-border bg-surface px-4 text-fg" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-[15px] font-semibold">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="h-12 w-full rounded-xl border border-border bg-surface px-4 text-fg" />
      </div>
      <p role="alert" className="min-h-5 text-sm font-semibold text-red">{error}</p>
      <button type="submit" disabled={loading} className="press flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red font-display text-lg font-bold text-white transition-colors hover:brightness-110 disabled:opacity-70">
        {loading && <Loader2 className="size-5 animate-spin" aria-hidden />} {loading ? "Ingresando…" : "Ingresar al panel"}
      </button>
      <details className="rounded-xl bg-surface-2 p-3 text-[13px] text-fg-muted">
        <summary className="cursor-pointer font-semibold">Credenciales de demostración</summary>
        <p className="mt-2">Admin: admin@rosinelda.ec · Rosinelda2026!</p>
        <p>Cajero: cajero@rosinelda.ec · Cajero2026!</p>
      </details>
    </form>
  );
}
