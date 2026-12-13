import { redirect } from "next/navigation";
import { getSession } from "@/server/session";
import { Sidebar } from "./sidebar";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="panel-root min-h-dvh bg-surface-2 lg:flex">
      {/* El fondo del panel llena todo el documento (sin franja blanca bajo el contenido) */}
      <style>{"html,body{background:var(--surface-2)}"}</style>
      <Sidebar rol={session.rol} nombre={session.nombre} />
      <main id="contenido" className="min-h-dvh min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
