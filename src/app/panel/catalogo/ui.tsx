"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, X } from "lucide-react";
import { cn } from "@/lib/cn";

/** "3.50" -> 350. Devuelve null si no es válido (máx. 2 decimales, >= 0). */
export function dollarsToCents(raw: string): number | null {
  const t = raw.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}
export const centsToDollars = (c: number) => (c / 100).toFixed(2);

export async function api<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? "Ocurrió un error. Intenta de nuevo.");
  return data as T;
}

export const inputCls =
  "min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-fg placeholder:text-fg-muted/60 disabled:opacity-60";
export const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 border-2 border-brown bg-brown px-4 text-sm font-bold text-white shadow-[4px_4px_0_var(--brand-brown)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--brand-brown)] active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-red disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-[4px_4px_0_var(--brand-brown)] disabled:hover:translate-x-0 disabled:hover:translate-y-0";
export const btnGhost =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-fg hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60";

export function Field({ label, htmlFor, children, hint }: { label: string; htmlFor: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-fg">{label}</label>
      {children}
      {hint && <p className="text-[13px] text-fg-muted">{hint}</p>}
    </div>
  );
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 min-w-11 items-center justify-center disabled:opacity-60"
    >
      <span className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-red" : "bg-beige")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left]", checked ? "left-[22px]" : "left-0.5")} />
      </span>
    </button>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  return (
    <div aria-live="polite">
      {message && <p role="alert" className="rounded-xl border border-red/40 bg-red/10 px-3 py-2 text-sm font-semibold text-red">{message}</p>}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="absolute right-0 top-0 flex h-full w-full max-w-lg flex-col bg-surface shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <header className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-lg font-bold text-fg">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Cerrar" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-surface-2">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative w-full max-w-md rounded-[20px] bg-surface p-5 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <h2 className="mb-4 text-lg font-bold text-fg">{title}</h2>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = (m: string) => {
    setMsg(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(null), 3500);
  };
  useEffect(() => () => clearTimeout(t.current), []);
  const node = (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 left-1/2 z-[60] -translate-x-1/2">
      <AnimatePresence>
        {msg && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl bg-brown px-4 py-3 text-sm font-semibold text-white shadow-lg">
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
  return { show, node };
}

export function ImageUpload({ value, onChange, id }: { value: string | null; onChange: (url: string | null) => void; id: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function onFile(f: File | undefined) {
    if (!f) return;
    setErr(null);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", f);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo subir la imagen");
      onChange(data.url);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="Vista previa" className="h-full w-full object-cover" /> : <ImagePlus className="h-8 w-8 text-fg-muted" aria-hidden />}
        </div>
        <div className="space-y-2">
          <label htmlFor={id} className={cn(btnGhost, "cursor-pointer", busy && "pointer-events-none opacity-60")}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ImagePlus className="h-4 w-4" aria-hidden />}
            {busy ? "Subiendo…" : value ? "Cambiar imagen" : "Subir imagen"}
          </label>
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          {value && <button type="button" onClick={() => onChange(null)} className="inline-flex min-h-11 items-center text-[13px] font-semibold text-red underline">Quitar imagen</button>}
        </div>
      </div>
      <p className="text-[13px] text-fg-muted">JPG, PNG o WEBP, máx. 4 MB.</p>
      <ErrorNote message={err} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}
