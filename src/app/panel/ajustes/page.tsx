import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { getAllSettings, getIvaRateBp } from "@/server/settings";
import { getSession } from "@/server/session";
import { can } from "@/server/permissions";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AjustesPage() {
  const session = await getSession();
  if (!session || !can(session.rol, "settings:write")) redirect("/panel/pos");
  const db = getDb();
  const [all, bp] = await Promise.all([getAllSettings(db), getIvaRateBp(db)]);
  return <SettingsForm values={all} ivaPercent={String(bp / 100)} />;
}
