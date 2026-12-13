import { OrdersBoard } from "./orders-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pedidos · La Rosinelda" };

export default function PedidosPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <header>
        <h1 className="font-display text-3xl font-bold">Pedidos</h1>
        <p className="text-fg-muted">Cocina y entrega de hoy. Se actualiza cada 5 segundos.</p>
      </header>
      <OrdersBoard />
    </div>
  );
}
