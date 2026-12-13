"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, PackagePlus, Plus, SlidersHorizontal, Pencil } from "lucide-react";
import { formatDateTime } from "@/domain/dates";
import { formatMoney } from "@/domain/pricing";
import { cn } from "@/lib/cn";
import { api, btnGhost, btnPrimary, centsToDollars, dollarsToCents, Dialog, ErrorNote, Field, inputCls, Skeleton, useToast } from "../catalogo/ui";

type Insumo = { id: number; nombre: string; unidad: "g" | "ml" | "u"; stock: number; stockMinimo: number; costoCents: number };
type Movement = { id: number; insumoId: number; insumoNombre: string; unidad: string; tipo: "ingreso" | "salida_venta" | "entrada_anulacion" | "ajuste"; cantidad: number; saleId: string | null; nota: string | null; userNombre: string | null; createdAt: number | string };

const TIPO_LABEL: Record<Movement["tipo"], string> = { ingreso: "Ingreso", salida_venta: "Salida por venta", entrada_anulacion: "Entrada por anulación", ajuste: "Ajuste" };
const TIPO_CLS: Record<Movement["tipo"], string> = {
  ingreso: "bg-sky text-brown",
  salida_venta: "bg-brown-light text-white",
  entrada_anulacion: "bg-yellow text-brown",
  ajuste: "bg-beige text-brown",
};
const isLow = (i: Insumo) => i.stock <= i.stockMinimo;
const suggestion = (i: Insumo) => Math.max(i.stockMinimo * 2 - i.stock, 0);

type Modal = { kind: "ingreso" | "ajuste"; insumo: Insumo } | { kind: "edit"; insumo: Insumo } | { kind: "new" } | null;

export function InventoryClient({ insumos, canEdit }: { insumos: Insumo[]; canEdit: boolean }) {
  const [tab, setTab] = useState<"stock" | "hist">("stock");
  const [modal, setModal] = useState<Modal>(null);
  const router = useRouter();
  const toast = useToast();
  const low = insumos.filter(isLow);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-fg">Inventario</h1>
          <p className="text-sm text-fg-muted">{canEdit ? "Controla insumos, ingresos y ajustes." : "Consulta de stock (solo lectura)."}</p>
        </div>
        {canEdit && <button type="button" className={btnPrimary} onClick={() => setModal({ kind: "new" })}><Plus className="h-4 w-4" /> Nuevo insumo</button>}
      </div>

      {low.length > 0 && (
        <div role="alert" className="flex gap-3 rounded-[20px] border border-red/40 bg-red/10 p-4 text-sm">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red" aria-hidden />
          <div>
            <p className="font-bold text-red">Stock bajo en {low.length} insumo{low.length > 1 ? "s" : ""}</p>
            <p className="text-fg">{low.map((i) => `${i.nombre} (${i.stock} ${i.unidad})`).join(", ")}</p>
          </div>
        </div>
      )}

      <div role="tablist" aria-label="Secciones de inventario" className="flex gap-2 border-b border-border">
        {([["stock", "Insumos"], ["hist", "Historial de movimientos"]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={cn("min-h-11 border-b-2 px-4 text-sm font-semibold", tab === k ? "border-red text-red" : "border-transparent text-fg-muted hover:text-fg")}>{l}</button>
        ))}
      </div>

      {tab === "stock" ? (
        <div className="overflow-x-auto rounded-[20px] border border-border bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface-2 text-[13px] text-fg-muted">
              <tr>
                <th className="p-3">Insumo</th><th className="p-3">Unidad</th><th className="p-3 text-right">Stock</th><th className="p-3 text-right">Mínimo</th><th className="p-3">Nivel</th><th className="p-3">Estado</th>
                {canEdit && <th className="p-3"><span className="sr-only">Acciones</span></th>}
              </tr>
            </thead>
            <tbody>
              {insumos.map((i) => {
                const pct = i.stockMinimo > 0 ? Math.min(100, Math.round((i.stock / (i.stockMinimo * 2)) * 100)) : i.stock > 0 ? 100 : 0;
                const bajo = isLow(i);
                return (
                  <tr key={i.id} className="border-t border-border">
                    <td className="p-3 font-semibold text-fg">{i.nombre}</td>
                    <td className="p-3 text-fg-muted">{i.unidad}</td>
                    <td className="p-3 text-right tabular-nums">{i.stock}</td>
                    <td className="p-3 text-right tabular-nums text-fg-muted">{i.stockMinimo}</td>
                    <td className="p-3">
                      <div className="h-2.5 w-32 overflow-hidden rounded-full bg-beige/50" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Nivel de ${i.nombre}`}>
                        <div className={cn("h-full rounded-full", bajo ? "bg-red" : "bg-sky")} style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="p-3">
                      {bajo ? (
                        <div>
                          <span className="rounded-full bg-red px-2 py-0.5 text-[13px] font-bold text-white">Bajo</span>
                          <p className="mt-1 text-[13px] text-fg-muted">Sugerencia de reposición: {suggestion(i)} {i.unidad}</p>
                        </div>
                      ) : <span className="rounded-full bg-sky px-2 py-0.5 text-[13px] font-bold text-brown">Suficiente</span>}
                    </td>
                    {canEdit && (
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" className={cn(btnGhost, "px-3")} onClick={() => setModal({ kind: "ingreso", insumo: i })}><PackagePlus className="h-4 w-4" /><span className="hidden xl:inline">Ingreso</span><span className="sr-only xl:hidden">Ingreso de {i.nombre}</span></button>
                          <button type="button" className={cn(btnGhost, "px-3")} onClick={() => setModal({ kind: "ajuste", insumo: i })}><SlidersHorizontal className="h-4 w-4" /><span className="hidden xl:inline">Ajuste</span><span className="sr-only xl:hidden">Ajuste de {i.nombre}</span></button>
                          <button type="button" className={cn(btnGhost, "px-3")} onClick={() => setModal({ kind: "edit", insumo: i })} aria-label={`Editar ${i.nombre}`}><Pencil className="h-4 w-4" /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {insumos.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-fg-muted">Aún no hay insumos.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <History insumos={insumos} />
      )}

      {modal && <InsumoModal modal={modal} onClose={() => setModal(null)} onDone={(m) => { setModal(null); toast.show(m); router.refresh(); }} />}
      {toast.node}
    </div>
  );
}

function History({ insumos }: { insumos: Insumo[] }) {
  const [insumoId, setInsumoId] = useState("");
  const [tipo, setTipo] = useState("");
  const [rows, setRows] = useState<Movement[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => {
    setErr(null);
    setRows(null);
    const qs = new URLSearchParams();
    if (insumoId) qs.set("insumoId", insumoId);
    if (tipo) qs.set("tipo", tipo);
    try {
      setRows(await api<Movement[]>(`/api/movements?${qs}`, "GET"));
    } catch (e) {
      setErr((e as Error).message);
      setRows([]);
    }
  }, [insumoId, tipo]);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <div>
          <label htmlFor="h-ins" className="mb-1 block text-[13px] font-semibold text-fg-muted">Insumo</label>
          <select id="h-ins" className={inputCls} value={insumoId} onChange={(e) => setInsumoId(e.target.value)}>
            <option value="">Todos</option>
            {insumos.map((i) => <option key={i.id} value={i.id}>{i.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="h-tipo" className="mb-1 block text-[13px] font-semibold text-fg-muted">Tipo</label>
          <select id="h-tipo" className={inputCls} value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>
            {(Object.keys(TIPO_LABEL) as Movement["tipo"][]).map((t) => <option key={t} value={t}>{TIPO_LABEL[t]}</option>)}
          </select>
        </div>
      </div>
      <ErrorNote message={err} />
      {rows === null ? (
        <div className="space-y-2" aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-border bg-surface">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-surface-2 text-[13px] text-fg-muted">
              <tr><th className="p-3">Fecha</th><th className="p-3">Insumo</th><th className="p-3">Tipo</th><th className="p-3 text-right">Cantidad</th><th className="p-3">Venta</th><th className="p-3">Usuario</th><th className="p-3">Nota</th></tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="border-t border-border">
                  <td className="p-3 whitespace-nowrap">{formatDateTime(new Date(m.createdAt))}</td>
                  <td className="p-3 font-semibold">{m.insumoNombre}</td>
                  <td className="p-3"><span className={cn("rounded-full px-2 py-0.5 text-[13px] font-bold", TIPO_CLS[m.tipo])}>{TIPO_LABEL[m.tipo]}</span></td>
                  <td className={cn("p-3 text-right tabular-nums font-semibold", m.cantidad < 0 ? "text-red" : "text-fg")}>{m.cantidad > 0 ? "+" : ""}{m.cantidad} {m.unidad}</td>
                  <td className="p-3 text-[13px]">{m.saleId ? m.saleId.slice(0, 8) : "—"}</td>
                  <td className="p-3">{m.userNombre ?? "—"}</td>
                  <td className="p-3 text-fg-muted">{m.nota ?? "—"}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-fg-muted">Sin movimientos.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function InsumoModal({ modal, onClose, onDone }: { modal: NonNullable<Modal>; onClose: () => void; onDone: (msg: string) => void }) {
  const ins = modal.kind === "new" ? null : modal.insumo;
  const [nombre, setNombre] = useState(ins?.nombre ?? "");
  const [unidad, setUnidad] = useState<string>(ins?.unidad ?? "g");
  const [minimo, setMinimo] = useState(String(ins?.stockMinimo ?? 0));
  const [stockIni, setStockIni] = useState("0");
  const [costo, setCosto] = useState(centsToDollars(ins?.costoCents ?? 0));
  const [cantidad, setCantidad] = useState("");
  const [nota, setNota] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const title = modal.kind === "ingreso" ? `Ingreso de mercadería: ${modal.insumo.nombre}` : modal.kind === "ajuste" ? `Ajuste: ${modal.insumo.nombre}` : modal.kind === "edit" ? "Editar insumo" : "Nuevo insumo";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      if (modal.kind === "ingreso" || modal.kind === "ajuste") {
        const n = Number(cantidad);
        if (!Number.isInteger(n)) return setErr("La cantidad debe ser un número entero");
        if (modal.kind === "ingreso" && n <= 0) return setErr("El ingreso debe ser mayor a 0");
        if (modal.kind === "ajuste" && n === 0) return setErr("El ajuste no puede ser 0");
        setBusy(true);
        await api(`/api/insumos/${modal.insumo.id}/movements`, "POST", { tipo: modal.kind, cantidad: n, nota: nota.trim() || undefined });
        return onDone(modal.kind === "ingreso" ? "Ingreso registrado" : "Ajuste registrado");
      }
      const min = Number(minimo);
      const costoCents = dollarsToCents(costo);
      if (!nombre.trim()) return setErr("El nombre es obligatorio");
      if (!Number.isInteger(min) || min < 0) return setErr("El mínimo debe ser un entero >= 0");
      if (costoCents === null) return setErr("Costo inválido: máximo 2 decimales");
      setBusy(true);
      if (modal.kind === "edit") {
        await api(`/api/insumos/${modal.insumo.id}`, "PATCH", { nombre: nombre.trim(), unidad, stockMinimo: min, costoCents });
        return onDone("Insumo actualizado");
      }
      const st = Number(stockIni);
      if (!Number.isInteger(st) || st < 0) { setBusy(false); return setErr("El stock inicial debe ser un entero >= 0"); }
      await api("/api/insumos", "POST", { nombre: nombre.trim(), unidad, stockMinimo: min, costoCents, stock: st });
      onDone("Insumo creado");
    } catch (e2) {
      setErr((e2 as Error).message);
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? () => {} : onClose} title={title}>
      <form onSubmit={submit} className="space-y-3" noValidate>
        {modal.kind === "ingreso" || modal.kind === "ajuste" ? (
          <>
            <p className="text-sm text-fg-muted">Stock actual: {modal.insumo.stock} {modal.insumo.unidad}</p>
            <Field label={modal.kind === "ingreso" ? `Cantidad a ingresar (${modal.insumo.unidad})` : `Cantidad (+ suma, - resta) (${modal.insumo.unidad})`} htmlFor="m-cant">
              <input id="m-cant" inputMode="numeric" autoComplete="off" className={inputCls} value={cantidad} onChange={(e) => setCantidad(e.target.value)} autoFocus />
            </Field>
            <Field label="Nota" htmlFor="m-nota"><input id="m-nota" autoComplete="off" className={inputCls} maxLength={200} value={nota} onChange={(e) => setNota(e.target.value)} /></Field>
          </>
        ) : (
          <>
            <Field label="Nombre" htmlFor="i-nombre"><input id="i-nombre" autoComplete="off" className={inputCls} maxLength={80} value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unidad" htmlFor="i-unidad">
                <select id="i-unidad" className={inputCls} value={unidad} onChange={(e) => setUnidad(e.target.value)}>
                  <option value="g">g (gramos)</option><option value="ml">ml (mililitros)</option><option value="u">u (unidades)</option>
                </select>
              </Field>
              <Field label="Stock mínimo" htmlFor="i-min"><input id="i-min" inputMode="numeric" autoComplete="off" className={inputCls} value={minimo} onChange={(e) => setMinimo(e.target.value)} /></Field>
              <Field label="Costo unitario (USD)" htmlFor="i-costo"><input id="i-costo" inputMode="decimal" autoComplete="off" className={inputCls} value={costo} onChange={(e) => setCosto(e.target.value)} /></Field>
              {modal.kind === "new" && <Field label="Stock inicial" htmlFor="i-stock"><input id="i-stock" inputMode="numeric" autoComplete="off" className={inputCls} value={stockIni} onChange={(e) => setStockIni(e.target.value)} /></Field>}
            </div>
            {modal.kind === "edit" && <p className="text-[13px] text-fg-muted">Costo actual: {formatMoney(modal.insumo.costoCents)}. El stock solo cambia con ingresos o ajustes.</p>}
          </>
        )}
        <ErrorNote message={err} />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose} disabled={busy}>Cancelar</button>
          <button type="submit" className={btnPrimary} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? "Guardando…" : "Guardar insumo"}</button>
        </div>
      </form>
    </Dialog>
  );
}
