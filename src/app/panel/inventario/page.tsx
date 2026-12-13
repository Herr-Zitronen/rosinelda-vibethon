import { asc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { insumos } from "@/db/schema";
import { getSession } from "@/server/session";
import { can } from "@/server/permissions";
import { InventoryClient } from "./inventory-client";

export const dynamic = "force-dynamic";

export default async function InventarioPage() {
  const session = await getSession();
  if (!session) return null;
  const rows = await getDb().select().from(insumos).orderBy(asc(insumos.nombre));
  return <InventoryClient insumos={rows} canEdit={can(session.rol, "inventory:write")} />;
}
