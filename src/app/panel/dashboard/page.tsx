import { getDb } from "@/db/client";
import { getDashboard } from "@/server/reports";
import { getLast7Days } from "@/server/reports-extra";
import { getSession } from "@/server/session";
import { DashboardView } from "./dashboard-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel de gestión | La Rosinelda" };

export default async function DashboardPage() {
  const session = await getSession();
  const db = getDb();
  const [data, last7] = await Promise.all([getDashboard(db), getLast7Days(db)]);
  return (
    <DashboardView
      nombre={session?.nombre ?? ""}
      isAdmin={session?.rol === "admin"}
      data={data}
      last7={last7}
      fetchedAt={Date.now()}
    />
  );
}
