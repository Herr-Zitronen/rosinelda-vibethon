import { and, eq, sql } from "drizzle-orm";
import type { DB } from "@/db/client";
import * as s from "@/db/schema";

export type VoidResult =
  | { ok: true }
  | { ok: false; code: "INVALID" | "NOT_FOUND" | "ALREADY_VOIDED"; message: string };

/**
 * Anula una factura con motivo y devuelve exactamente lo que la venta descontó
 * (según sus movimientos, no la receta actual). Todo en un batch; idempotente.
 */
export async function voidInvoice(
  db: DB,
  args: { invoiceId: string; motivo: string; userId: number; now?: Date },
): Promise<VoidResult> {
  const motivo = (args.motivo ?? "").trim();
  if (motivo.length < 3) return { ok: false, code: "INVALID", message: "Indica el motivo de la anulación" };
  const now = args.now ?? new Date();

  const [inv] = await db.select().from(s.invoices).where(eq(s.invoices.id, args.invoiceId));
  if (!inv) return { ok: false, code: "NOT_FOUND", message: "Factura no encontrada" };
  if (inv.estado === "anulada") return { ok: false, code: "ALREADY_VOIDED", message: "La factura ya está anulada" };

  const outs = await db
    .select()
    .from(s.stockMovements)
    .where(and(eq(s.stockMovements.saleId, inv.saleId), eq(s.stockMovements.tipo, "salida_venta")));

  const stillEmitted = sql`(select estado from invoices where id = ${inv.id}) = 'emitida'`;
  const stmts = [
    ...outs.flatMap((m) => [
      db
        .update(s.insumos)
        .set({ stock: sql`${s.insumos.stock} + ${-m.cantidad}` })
        .where(and(eq(s.insumos.id, m.insumoId), stillEmitted)),
      db.run(sql`insert into stock_movements (insumo_id, tipo, cantidad, sale_id, nota, user_id, created_at)
                 select ${m.insumoId}, 'entrada_anulacion', ${-m.cantidad}, ${inv.saleId}, ${"Anulación: " + motivo}, ${args.userId}, ${now.getTime()}
                 where ${stillEmitted}`),
    ]),
    db.update(s.sales).set({ estado: "anulada" }).where(and(eq(s.sales.id, inv.saleId), stillEmitted)),
    // Va al final: las sentencias anteriores dependen de que siga 'emitida'.
    db
      .update(s.invoices)
      .set({ estado: "anulada", motivoAnulacion: motivo, anuladaPor: args.userId, anuladaAt: now })
      .where(and(eq(s.invoices.id, inv.id), eq(s.invoices.estado, "emitida"))),
  ];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const results = (await db.batch(stmts as any)) as { rowsAffected?: number }[];
  const last = results[results.length - 1];
  if (!last?.rowsAffected) return { ok: false, code: "ALREADY_VOIDED", message: "La factura ya está anulada" };
  return { ok: true };
}
