import { redirect } from "next/navigation";
import { getSession } from "@/server/session";
import { Sidebar } from "./sidebar";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="min-h-dvh bg-surface-2 lg:flex">
      <Sidebar rol={session.rol} nombre={session.nombre} />
      <main id="contenido" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
