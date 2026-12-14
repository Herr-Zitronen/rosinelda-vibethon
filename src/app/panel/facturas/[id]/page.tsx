import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getDb } from "@/db/client";
import { getSession } from "@/server/session";
import { can } from "@/server/permissions";
import { getAllSettings } from "@/server/settings";
import { signReceiptToken } from "@/server/receipt-token";
import { siteOrigin } from "@/server/site-origin";
import { getInvoiceDetail } from "../data";
import { InvoiceView } from "./invoice-view";

export const dynamic = "force-dynamic";

export default async function FacturaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || !can(session.rol, "invoices:read")) notFound();
  const db = getDb();
  const d = await getInvoiceDetail(db, id);
  if (!d) notFound();
  const st = await getAllSettings(db);
  const origin = await siteOrigin();
  const qr = await QRCode.toDataURL(`${origin}/comprobante/${signReceiptToken(d.invoice.id)}`, { margin: 1, width: 160 });
  const ser = (x: Date | null) => (x ? x.getTime() : null);
  return (
    <InvoiceView
      canVoid={can(session.rol, "invoices:void")}
      qr={qr}
      empresa={{ razonSocial: st.razon_social ?? "La Rosinelda", ruc: st.ruc ?? "", direccion: st.direccion ?? "", telefono: st.telefono ?? "" }}
      data={{
        id: d.invoice.id,
        numero: d.invoice.numero,
        estado: d.invoice.estado,
        createdAt: d.invoice.createdAt.getTime(),
        clienteNombre: d.invoice.clienteNombre,
        clienteIdentificacion: d.invoice.clienteIdentificacion,
        metodoPago: d.invoice.metodoPago,
        motivoAnulacion: d.invoice.motivoAnulacion,
        anuladaAt: ser(d.invoice.anuladaAt),
        anuladaPorNombre: d.anuladaPorNombre,
        turno: d.sale.turno,
        cajero: d.cajero,
        subtotalCents: d.sale.subtotalCents,
        descuentoCents: d.sale.descuentoCents,
        baseCents: d.sale.baseCents,
        ivaRateBp: d.sale.ivaRateBp,
        ivaCents: d.sale.ivaCents,
        totalCents: d.sale.totalCents,
        items: d.items.map((i) => ({ id: i.id, nombre: i.nombreSnapshot, cantidad: i.cantidad, precioUnitCents: i.precioUnitCents, totalCents: i.totalCents })),
        pago: d.payment && {
          metodo: d.payment.metodo,
          recibidoCents: d.payment.recibidoCents,
          vueltoCents: d.payment.vueltoCents,
          last4: d.payment.tarjetaLast4,
          referencia: d.payment.referencia,
        },
      }}
    />
  );
}
