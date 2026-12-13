"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Search, Star, Trash2, ImageOff, IceCreamCone } from "lucide-react";
import { EmptyState } from "../empty-state";
import { formatMoney } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import { api, btnGhost, btnPrimary, centsToDollars, dollarsToCents, ErrorNote, Field, ImageUpload, inputCls, Sheet, Switch, useToast } from "./ui";

export type ProductRow = {
  id: number; categoryId: number; nombre: string; descripcion: string; precioCents: number;
  imagenUrl: string | null; imagenRecorteUrl: string | null; activo: boolean; destacado: boolean; recipe: { insumoId: number; cantidad: number }[];
};
type Cat = { id: number; nombre: string };
type Ins = { id: number; nombre: string; unidad: string };
type Draft = { nombre: string; descripcion: string; categoryId: string; precio: string; imagenUrl: string | null; imagenRecorteUrl: string | null; activo: boolean; destacado: boolean; recipe: { insumoId: string; cantidad: string }[] };

const emptyDraft = (cat: number | undefined): Draft => ({ nombre: "", descripcion: "", categoryId: String(cat ?? ""), precio: "", imagenUrl: null, imagenRecorteUrl: null, activo: true, destacado: false, recipe: [] });

export function CatalogClient({ products, categories, insumos, canEdit }: { products: ProductRow[]; categories: Cat[]; insumos: Ins[]; canEdit: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<{ id: number | null; draft: Draft } | null>(null);
  const catName = useMemo(() => new Map(categories.map((c) => [c.id, c.nombre])), [categories]);

  const list = products.filter((p) => {
    if (!showInactive && !p.activo) return false;
    if (cat && p.categoryId !== Number(cat)) return false;
    return !q.trim() || p.nombre.toLowerCase().includes(q.trim().toLowerCase());
  });

  async function quick(p: ProductRow, patch: Partial<Pick<ProductRow, "activo" | "destacado">>) {
    setBusyId(p.id);
    setRowError(null);
    try {
      await api(`/api/products/${p.id}`, "PATCH", patch);
      toast.show("Producto actualizado");
      router.refresh();
    } catch (e) {
      setRowError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  function openEdit(p: ProductRow) {
    setSheet({
      id: p.id,
      draft: { nombre: p.nombre, descripcion: p.descripcion, categoryId: String(p.categoryId), precio: centsToDollars(p.precioCents), imagenUrl: p.imagenUrl, imagenRecorteUrl: p.imagenRecorteUrl, activo: p.activo, destacado: p.destacado, recipe: p.recipe.map((r) => ({ insumoId: String(r.insumoId), cantidad: String(r.cantidad) })) },
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-fg">Catálogo</h1>
          <p className="text-sm text-fg-muted">{canEdit ? "Administra productos, precios y recetas." : "Consulta de productos (solo lectura)."}</p>
        </div>
        {canEdit && (
          <button type="button" className={btnPrimary} onClick={() => setSheet({ id: null, draft: emptyDraft(categories[0]?.id) })}>
            <Plus className="h-4 w-4" /> Nuevo producto
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-[20px] border border-border bg-surface p-3">
        <div className="min-w-48 flex-1">
          <label htmlFor="cat-q" className="mb-1 block text-[13px] font-semibold text-fg-muted">Buscar</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" aria-hidden />
            <input id="cat-q" type="search" autoComplete="off" className={cn(inputCls, "pl-9")} placeholder="Nombre del producto" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label htmlFor="cat-f" className="mb-1 block text-[13px] font-semibold text-fg-muted">Categoría</label>
          <select id="cat-f" className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Todas</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-fg">
          <input type="checkbox" className="h-5 w-5 accent-[var(--brand-red)]" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
          Mostrar inactivos
        </label>
      </div>

      <ErrorNote message={rowError} />

      {list.length === 0 ? (
        <EmptyState icon={IceCreamCone} title="No hay productos que coincidan" hint="Cambia la búsqueda o la categoría para ver más productos." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <li key={p.id} className={cn("flex gap-3 rounded-[20px] border border-border bg-surface p-3", !p.activo && "opacity-60")}>
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                {p.imagenUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imagenUrl} alt={p.nombre} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-fg-muted"><ImageOff className="h-7 w-7" aria-hidden /></div>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-bold text-fg">{p.nombre}</h3>
                  {canEdit ? (
                    <button type="button" disabled={busyId === p.id} onClick={() => quick(p, { destacado: !p.destacado })} aria-pressed={p.destacado} aria-label={p.destacado ? `Quitar destacado de ${p.nombre}` : `Destacar ${p.nombre}`} className="inline-flex min-h-11 min-w-11 items-center justify-center -mt-2 -mr-2 disabled:opacity-60">
                      <Star className={cn("h-5 w-5", p.destacado ? "fill-yellow text-brown" : "text-fg-muted")} />
                    </button>
                  ) : p.destacado ? <Star className="h-5 w-5 fill-yellow text-brown" aria-label="Destacado" /> : null}
                </div>
                <p className="text-[13px] text-fg-muted">{catName.get(p.categoryId)}</p>
                <p className="font-display text-lg font-bold text-fg">{formatMoney(p.precioCents)}</p>
                <div className="mt-auto flex items-center justify-between gap-2">
                  {p.activo ? <span className="text-[13px] font-semibold text-fg-muted">Activo</span> : <span className="rounded-full bg-beige px-2 py-0.5 text-[13px] font-bold text-brown">Inactivo</span>}
                  {canEdit && (
                    <div className="flex items-center gap-1">
                      {busyId === p.id && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                      <Switch checked={p.activo} disabled={busyId === p.id} label={p.activo ? `Desactivar ${p.nombre}` : `Activar ${p.nombre}`} onChange={(v) => quick(p, { activo: v })} />
                      <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-red hover:bg-surface-2" onClick={() => openEdit(p)} aria-label={`Editar ${p.nombre}`}>Editar</button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {canEdit && sheet && (
        <ProductSheet key={sheet.id ?? "new"} id={sheet.id} initial={sheet.draft} categories={categories} insumos={insumos} onClose={() => setSheet(null)} onSaved={() => { setSheet(null); toast.show("Producto guardado"); router.refresh(); }} />
      )}
      {toast.node}
    </div>
  );
}

function ProductSheet({ id, initial, categories, insumos, onClose, onSaved }: { id: number | null; initial: Draft; categories: Cat[]; insumos: Ins[]; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const unit = (iid: string) => insumos.find((i) => String(i.id) === iid)?.unidad ?? "";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const precioCents = dollarsToCents(d.precio);
    if (!d.nombre.trim()) return setErr("El nombre es obligatorio");
    if (precioCents === null) return setErr("Precio inválido: usa un número con máximo 2 decimales (ej. 3.50)");
    if (!d.categoryId) return setErr("Selecciona una categoría");
    const recipe: { insumoId: number; cantidad: number }[] = [];
    for (const r of d.recipe) {
      const cantidad = Number(r.cantidad);
      if (!r.insumoId || !Number.isInteger(cantidad) || cantidad <= 0) return setErr("Cada fila de receta necesita un insumo y una cantidad entera mayor a 0");
      recipe.push({ insumoId: Number(r.insumoId), cantidad });
    }
    if (new Set(recipe.map((r) => r.insumoId)).size !== recipe.length) return setErr("Hay insumos repetidos en la receta");
    setSaving(true);
    try {
      const body = { nombre: d.nombre.trim(), descripcion: d.descripcion.trim(), categoryId: Number(d.categoryId), precioCents, imagenUrl: d.imagenUrl, imagenRecorteUrl: d.imagenRecorteUrl, activo: d.activo, destacado: d.destacado, recipe };
      await api(id ? `/api/products/${id}` : "/api/products", id ? "PATCH" : "POST", body);
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
      setSaving(false);
    }
  }

  return (
    <Sheet open onClose={saving ? () => {} : onClose} title={id ? "Editar producto" : "Nuevo producto"}>
      <form onSubmit={save} className="space-y-4" noValidate>
        <Field label="Nombre" htmlFor="p-nombre"><input id="p-nombre" className={inputCls} value={d.nombre} maxLength={120} onChange={(e) => set("nombre", e.target.value)} /></Field>
        <Field label="Descripción" htmlFor="p-desc"><textarea id="p-desc" rows={3} className={cn(inputCls, "py-2")} value={d.descripcion} maxLength={500} onChange={(e) => set("descripcion", e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Categoría" htmlFor="p-cat">
            <select id="p-cat" className={inputCls} value={d.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </Field>
          <Field label="Precio (USD)" htmlFor="p-precio" hint="Ej. 3.50">
            <input id="p-precio" inputMode="decimal" autoComplete="off" className={inputCls} value={d.precio} onChange={(e) => set("precio", e.target.value)} />
          </Field>
        </div>
        <div>
          <span className="mb-1 block text-sm font-semibold text-fg">Imagen</span>
          <ImageUpload id="p-img" value={d.imagenUrl} onChange={(u) => set("imagenUrl", u)} />
        </div>
        <div>
          <span className="mb-1 block text-sm font-semibold text-fg">Imagen recortada (PNG/WebP sin fondo)</span>
          <ImageUpload id="p-img-recorte" value={d.imagenRecorteUrl} onChange={(u) => set("imagenRecorteUrl", u)} />
        </div>
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2"><Switch checked={d.activo} onChange={(v) => set("activo", v)} label="Activo" /><span className="text-sm font-semibold">Activo</span></div>
          <div className="flex items-center gap-2"><Switch checked={d.destacado} onChange={(v) => set("destacado", v)} label="Destacado" /><span className="text-sm font-semibold">Destacado</span></div>
        </div>

        <fieldset className="space-y-2 rounded-[20px] border border-border p-3">
          <legend className="px-1 text-sm font-bold text-fg">Receta (insumos por unidad vendida)</legend>
          {d.recipe.length === 0 && <p className="text-[13px] text-fg-muted">Sin receta: no descontará inventario al vender.</p>}
          {d.recipe.map((r, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor={`r-i-${i}`} className="mb-1 block text-[13px] font-semibold text-fg-muted">Insumo</label>
                <select id={`r-i-${i}`} className={inputCls} value={r.insumoId} onChange={(e) => set("recipe", d.recipe.map((x, j) => (j === i ? { ...x, insumoId: e.target.value } : x)))}>
                  <option value="">Selecciona un insumo…</option>
                  {insumos.map((n) => <option key={n.id} value={n.id}>{n.nombre}</option>)}
                </select>
              </div>
              <div className="w-28">
                <label htmlFor={`r-c-${i}`} className="mb-1 block text-[13px] font-semibold text-fg-muted">Cantidad{unit(r.insumoId) && ` (${unit(r.insumoId)})`}</label>
                <input id={`r-c-${i}`} inputMode="numeric" autoComplete="off" className={inputCls} value={r.cantidad} onChange={(e) => set("recipe", d.recipe.map((x, j) => (j === i ? { ...x, cantidad: e.target.value } : x)))} />
              </div>
              <button type="button" aria-label="Quitar fila de receta" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-red hover:bg-surface-2" onClick={() => set("recipe", d.recipe.filter((_, j) => j !== i))}>
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </div>
          ))}
          <button type="button" className={btnGhost} onClick={() => set("recipe", [...d.recipe, { insumoId: "", cantidad: "" }])}><Plus className="h-4 w-4" /> Agregar insumo</button>
        </fieldset>

        <ErrorNote message={err} />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose} disabled={saving}>Cancelar</button>
          <button type="submit" className={btnPrimary} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}{saving ? "Guardando…" : "Guardar producto"}</button>
        </div>
      </form>
    </Sheet>
  );
}
