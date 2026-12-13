import { InvoicesClient } from "./invoices-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Facturas · La Rosinelda" };

export default function FacturasPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header>
        <h1 className="font-display text-3xl font-bold">Facturas</h1>
        <p className="text-fg-muted">Busca por número, nombre o identificación del cliente.</p>
      </header>
      <InvoicesClient />
    </div>
  );
}
