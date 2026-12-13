import { OrdersBoard } from "./orders-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pedidos · La Rosinelda" };

export default function PedidosPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <header>
        <h1 className="text-2xl font-bold sm:text-3xl">Pedidos</h1>
        <p className="text-fg-muted">Cocina y entrega de hoy. Se actualiza cada 5 segundos.</p>
      </header>
      <OrdersBoard />
    </div>
  );
}
