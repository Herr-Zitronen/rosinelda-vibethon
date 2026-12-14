"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api, btnPrimary, ErrorNote, Field, inputCls, useToast } from "../catalogo/ui";

const FIELDS: { key: string; label: string; textarea?: boolean }[] = [
  { key: "nombre_local", label: "Nombre del local" },
  { key: "slogan", label: "Eslogan" },
  { key: "fundacion", label: "Año de fundación" },
  { key: "razon_social", label: "Razón social" },
  { key: "ruc", label: "RUC" },
  { key: "direccion", label: "Dirección" },
  { key: "maps_query", label: "Búsqueda en Google Maps" },
  { key: "telefono", label: "Teléfono" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "email", label: "Correo electrónico" },
  { key: "horario", label: "Horario", textarea: true },
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "tiktok", label: "TikTok" },
];

const ATTRS: Record<string, React.InputHTMLAttributes<HTMLInputElement>> = {
  telefono: { type: "tel", inputMode: "tel", autoComplete: "off" },
  whatsapp: { type: "tel", inputMode: "tel", autoComplete: "off" },
  email: { type: "email", inputMode: "email", autoComplete: "off", spellCheck: false },
  ruc: { inputMode: "numeric", autoComplete: "off" },
  fundacion: { inputMode: "numeric", autoComplete: "off", maxLength: 4, placeholder: "1988" },
};

export function SettingsForm({ values, ivaPercent }: { values: Record<string, string>; ivaPercent: string }) {
  const router = useRouter();
  const toast = useToast();
  const [iva, setIva] = useState(ivaPercent);
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map((f) => [f.key, values[f.key] ?? ""])));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const t = iva.trim().replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(t) || Number(t) > 100) return setErr("El IVA debe ser un porcentaje entre 0 y 100 con máximo 2 decimales");
    if (v.fundacion.trim() && !/^\d{4}$/.test(v.fundacion.trim())) return setErr("El año de fundación debe tener 4 dígitos (por ejemplo 1988)");
    setBusy(true);
    try {
      await api("/api/settings", "PATCH", { ivaPercent: Number(t), ...v });
      toast.show("Ajustes guardados");
      router.refresh();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-6" noValidate>
      <div>
        <h1 className="font-display text-3xl font-bold text-fg">Ajustes</h1>
        <p className="text-sm text-fg-muted">Impuestos e información del local.</p>
      </div>
      <section className="space-y-3 rounded-[20px] border border-border bg-surface p-5">
        <h2 className="font-bold text-fg">Impuestos</h2>
        <Field label="IVA (%)" htmlFor="s-iva" hint="Por defecto 15% (Ecuador). Se aplica a las nuevas ventas; las facturas emitidas no cambian.">
          <input id="s-iva" inputMode="decimal" autoComplete="off" className={inputCls + " max-w-40"} value={iva} onChange={(e) => setIva(e.target.value)} />
        </Field>
      </section>
      <section className="space-y-3 rounded-[20px] border border-border bg-surface p-5">
        <h2 className="font-bold text-fg">Información del local</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.textarea ? "sm:col-span-2" : undefined}>
              <Field label={f.label} htmlFor={`s-${f.key}`}>
                {f.textarea ? (
                  <textarea id={`s-${f.key}`} rows={3} maxLength={300} className={inputCls + " py-2"} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
                ) : (
                  <input id={`s-${f.key}`} maxLength={300} {...ATTRS[f.key]} className={inputCls} value={v[f.key]} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
                )}
              </Field>
            </div>
          ))}
        </div>
      </section>
      <ErrorNote message={err} />
      <button type="submit" className={btnPrimary} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? "Guardando…" : "Guardar ajustes"}</button>
      {toast.node}
    </form>
  );
}
