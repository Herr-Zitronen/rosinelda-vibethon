"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageOff, Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { api, btnGhost, btnPrimary, Dialog, ErrorNote, Field, ImageUpload, inputCls, Sheet, Switch, useToast } from "../catalogo/ui";

type Promo = { id: number; titulo: string; descripcion: string; imagenUrl: string | null; etiqueta: string | null; productId: number | null; activa: boolean; orden: number };
type Prod = { id: number; nombre: string };

export function PromoClient({ promos, products }: { promos: Promo[]; products: Prod[] }) {
  const router = useRouter();
  const toast = useToast();
  const [edit, setEdit] = useState<Promo | "new" | null>(null);
  const [del, setDel] = useState<Promo | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function toggle(p: Promo, activa: boolean) {
    setBusyId(p.id);
    setErr(null);
    try {
      await api(`/api/promotions/${p.id}`, "PATCH", { activa });
      toast.show(activa ? "Promoción activada" : "Promoción desactivada");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-fg">Promociones</h1>
          <p className="text-sm text-fg-muted">Se muestran en el sitio público cuando están activas.</p>
        </div>
        <button type="button" className={btnPrimary} onClick={() => setEdit("new")}><Plus className="h-4 w-4" /> Nueva promoción</button>
      </div>
      <ErrorNote message={err} />
      {promos.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-border p-8 text-center text-fg-muted">Aún no hay promociones.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {promos.map((p) => (
            <li key={p.id} className={cn("overflow-hidden rounded-[20px] border border-border bg-surface", !p.activa && "opacity-60")}>
              <div className="relative h-36 bg-surface-2">
                {p.imagenUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imagenUrl} alt={p.titulo} className="h-full w-full object-cover" />
                ) : <div className="flex h-full items-center justify-center text-fg-muted"><ImageOff className="h-8 w-8" aria-hidden /></div>}
                {p.etiqueta && <span className="absolute left-2 top-2 rounded-full bg-yellow px-3 py-1 text-[13px] font-bold text-brown">{p.etiqueta}</span>}
              </div>
              <div className="space-y-2 p-4">
                <h3 className="font-bold text-fg">{p.titulo}</h3>
                <p className="line-clamp-2 text-sm text-fg-muted">{p.descripcion || "Sin descripción"}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Switch checked={p.activa} disabled={busyId === p.id} onChange={(v) => toggle(p, v)} label={p.activa ? `Desactivar ${p.titulo}` : `Activar ${p.titulo}`} />
                    <span className="text-[13px] font-semibold text-fg-muted">{p.activa ? "Activa" : "Inactiva"}</span>
                  </div>
                  <div className="flex">
                    <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-red hover:bg-surface-2" onClick={() => setEdit(p)} aria-label={`Editar ${p.titulo}`}>Editar</button>
                    <button type="button" aria-label={`Eliminar ${p.titulo}`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-red hover:bg-surface-2" onClick={() => setDel(p)}><Trash2 className="h-4 w-4" aria-hidden /></button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {edit && <PromoSheet key={edit === "new" ? "new" : edit.id} promo={edit === "new" ? null : edit} products={products} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); toast.show("Promoción guardada"); router.refresh(); }} />}
      {del && <DeleteDialog promo={del} onClose={() => setDel(null)} onDeleted={() => { setDel(null); toast.show("Promoción eliminada"); router.refresh(); }} />}
      {toast.node}
    </div>
  );
}

function PromoSheet({ promo, products, onClose, onSaved }: { promo: Promo | null; products: Prod[]; onClose: () => void; onSaved: () => void }) {
  const [titulo, setTitulo] = useState(promo?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(promo?.descripcion ?? "");
  const [etiqueta, setEtiqueta] = useState(promo?.etiqueta ?? "");
  const [imagenUrl, setImagenUrl] = useState<string | null>(promo?.imagenUrl ?? null);
  const [productId, setProductId] = useState(promo?.productId ? String(promo.productId) : "");
  const [orden, setOrden] = useState(String(promo?.orden ?? 0));
  const [activa, setActiva] = useState(promo?.activa ?? true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const o = Number(orden);
    if (!titulo.trim()) return setErr("El título es obligatorio");
    if (!Number.isInteger(o) || o < 0) return setErr("El orden debe ser un entero >= 0");
    setBusy(true);
    try {
      const body = { titulo: titulo.trim(), descripcion: descripcion.trim(), etiqueta: etiqueta.trim() || null, imagenUrl, productId: productId ? Number(productId) : null, orden: o, activa };
      await api(promo ? `/api/promotions/${promo.id}` : "/api/promotions", promo ? "PATCH" : "POST", body);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
      setBusy(false);
    }
  }

  return (
    <Sheet open onClose={busy ? () => {} : onClose} title={promo ? "Editar promoción" : "Nueva promoción"}>
      <form onSubmit={save} className="space-y-4" noValidate>
        <Field label="Título" htmlFor="pr-t"><input id="pr-t" className={inputCls} maxLength={120} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></Field>
        <Field label="Descripción" htmlFor="pr-d"><textarea id="pr-d" rows={3} className={cn(inputCls, "py-2")} maxLength={500} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} /></Field>
        <Field label="Etiqueta" htmlFor="pr-e" hint="Ej. 2x1, Nuevo, -20%"><input id="pr-e" className={inputCls} maxLength={40} value={etiqueta} onChange={(e) => setEtiqueta(e.target.value)} /></Field>
        <div><span className="mb-1 block text-sm font-semibold text-fg">Imagen</span><ImageUpload id="pr-img" value={imagenUrl} onChange={setImagenUrl} /></div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Producto (opcional)" htmlFor="pr-p">
            <select id="pr-p" className={inputCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Ninguno</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </Field>
          <Field label="Orden" htmlFor="pr-o"><input id="pr-o" inputMode="numeric" autoComplete="off" className={inputCls} value={orden} onChange={(e) => setOrden(e.target.value)} /></Field>
        </div>
        <div className="flex items-center gap-2"><Switch checked={activa} onChange={setActiva} label="Activa" /><span className="text-sm font-semibold">Activa</span></div>
        <ErrorNote message={err} />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose} disabled={busy}>Cancelar</button>
          <button type="submit" className={btnPrimary} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? "Guardando…" : "Guardar promoción"}</button>
        </div>
      </form>
    </Sheet>
  );
}

function DeleteDialog({ promo, onClose, onDeleted }: { promo: Promo; onClose: () => void; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function go() {
    setBusy(true);
    setErr(null);
    try {
      await api(`/api/promotions/${promo.id}`, "DELETE");
      onDeleted();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <Dialog open onClose={busy ? () => {} : onClose} title="Eliminar promoción">
      <p className="mb-3 text-sm text-fg">¿Eliminar &ldquo;{promo.titulo}&rdquo;? Esta acción no se puede deshacer.</p>
      <ErrorNote message={err} />
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className={btnGhost} onClick={onClose} disabled={busy}>Cancelar</button>
        <button type="button" className={btnPrimary} onClick={go} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}Eliminar promoción</button>
      </div>
    </Dialog>
  );
}
